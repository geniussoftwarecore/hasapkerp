import {
  users,
  customers,
  products,
  invoices,
  invoiceItems,
  type UpsertUser,
  type User,
  type InsertCustomer,
  type Customer,
  type InsertProduct,
  type Product,
  type InsertInvoice,
  type Invoice,
  type InsertInvoiceItem,
  type InvoiceItem,
  type InvoiceWithDetails,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, like, and } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Customer operations
  getCustomers(search?: string, status?: string): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer>;
  deleteCustomer(id: string): Promise<void>;

  // Product operations
  getProducts(search?: string, category?: string): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  // Invoice operations
  getInvoices(customerId?: string): Promise<InvoiceWithDetails[]>;
  getInvoice(id: string): Promise<InvoiceWithDetails | undefined>;
  createInvoice(invoice: InsertInvoice, items: (InsertInvoiceItem & { invoiceId?: string })[]): Promise<InvoiceWithDetails>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice>;
  deleteInvoice(id: string): Promise<void>;

  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalCustomers: number;
    totalProducts: number;
    monthlySales: string;
    pendingOrders: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Customer operations
  async getCustomers(search?: string, status?: string): Promise<Customer[]> {
    const conditions = [];
    if (search) {
      conditions.push(
        sql`${customers.name} ILIKE ${`%${search}%`} OR ${customers.email} ILIKE ${`%${search}%`} OR ${customers.company} ILIKE ${`%${search}%`}`
      );
    }
    if (status && status !== 'all') {
      conditions.push(eq(customers.status, status));
    }
    
    let query = db.select().from(customers);
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(customers.createdAt));
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db
      .insert(customers)
      .values(customer)
      .returning();
    return newCustomer;
  }

  async updateCustomer(id: string, customer: Partial<InsertCustomer>): Promise<Customer> {
    const [updatedCustomer] = await db
      .update(customers)
      .set({ ...customer, updatedAt: new Date() })
      .where(eq(customers.id, id))
      .returning();
    return updatedCustomer;
  }

  async deleteCustomer(id: string): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Product operations
  async getProducts(search?: string, category?: string): Promise<Product[]> {
    const conditions = [];
    if (search) {
      conditions.push(
        sql`${products.name} ILIKE ${`%${search}%`} OR ${products.description} ILIKE ${`%${search}%`} OR ${products.sku} ILIKE ${`%${search}%`}`
      );
    }
    if (category && category !== 'all') {
      conditions.push(eq(products.category, category));
    }
    
    let query = db.select().from(products);
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(products.createdAt));
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db
      .insert(products)
      .values(product)
      .returning();
    return newProduct;
  }

  async updateProduct(id: string, product: Partial<InsertProduct>): Promise<Product> {
    const [updatedProduct] = await db
      .update(products)
      .set({ ...product, updatedAt: new Date() })
      .where(eq(products.id, id))
      .returning();
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Invoice operations
  async getInvoices(customerId?: string): Promise<InvoiceWithDetails[]> {
    let baseQuery = db
      .select()
      .from(invoices)
      .leftJoin(customers, eq(invoices.customerId, customers.id));
    
    if (customerId) {
      baseQuery = baseQuery.where(eq(invoices.customerId, customerId));
    }
    
    const invoiceResults = await baseQuery.orderBy(desc(invoices.createdAt));
    
    const invoicesWithDetails: InvoiceWithDetails[] = [];
    
    for (const result of invoiceResults) {
      const invoice = result.invoices;
      const customer = result.customers!;
      
      const items = await db
        .select()
        .from(invoiceItems)
        .leftJoin(products, eq(invoiceItems.productId, products.id))
        .where(eq(invoiceItems.invoiceId, invoice.id));
      
      invoicesWithDetails.push({
        ...invoice,
        customer,
        items: items.map(item => ({
          ...item.invoice_items,
          product: item.products!,
        })),
      });
    }
    
    return invoicesWithDetails;
  }

  async getInvoice(id: string): Promise<InvoiceWithDetails | undefined> {
    const [invoiceResult] = await db
      .select()
      .from(invoices)
      .leftJoin(customers, eq(invoices.customerId, customers.id))
      .where(eq(invoices.id, id));
    
    if (!invoiceResult) return undefined;
    
    const invoice = invoiceResult.invoices;
    const customer = invoiceResult.customers!;
    
    const items = await db
      .select()
      .from(invoiceItems)
      .leftJoin(products, eq(invoiceItems.productId, products.id))
      .where(eq(invoiceItems.invoiceId, invoice.id));
    
    return {
      ...invoice,
      customer,
      items: items.map(item => ({
        ...item.invoice_items,
        product: item.products!,
      })),
    };
  }

  async createInvoice(invoice: InsertInvoice, items: (InsertInvoiceItem & { invoiceId?: string })[]): Promise<InvoiceWithDetails> {
    // Generate invoice number
    const invoiceCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(invoices);
    
    const invoiceNumber = `INV-${Date.now()}-${(invoiceCount[0]?.count || 0) + 1}`;
    
    const [newInvoice] = await db
      .insert(invoices)
      .values({
        ...invoice,
        invoiceNumber,
      })
      .returning();
    
    // Insert invoice items
    const invoiceItemsWithId = items.map(item => ({
      ...item,
      invoiceId: newInvoice.id,
    }));
    
    await db.insert(invoiceItems).values(invoiceItemsWithId);
    
    // Return the complete invoice with details
    return (await this.getInvoice(newInvoice.id))!;
  }

  async updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice> {
    const [updatedInvoice] = await db
      .update(invoices)
      .set({ ...invoice, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return updatedInvoice;
  }

  async deleteInvoice(id: string): Promise<void> {
    // Delete invoice items first (foreign key constraint)
    await db.delete(invoiceItems).where(eq(invoiceItems.invoiceId, id));
    await db.delete(invoices).where(eq(invoices.id, id));
  }

  // Dashboard statistics
  async getDashboardStats(): Promise<{
    totalCustomers: number;
    totalProducts: number;
    monthlySales: string;
    pendingOrders: number;
  }> {
    const [customerCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(customers);
    
    const [productCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products);
    
    const [monthlySales] = await db
      .select({ 
        total: sql<string>`COALESCE(SUM(${invoices.totalAmount}), 0)::text`
      })
      .from(invoices)
      .where(
        sql`${invoices.createdAt} >= date_trunc('month', CURRENT_DATE) AND ${invoices.createdAt} < date_trunc('month', CURRENT_DATE) + interval '1 month'`
      );
    
    const [pendingCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(invoices)
      .where(eq(invoices.status, 'pending'));
    
    return {
      totalCustomers: customerCount?.count || 0,
      totalProducts: productCount?.count || 0,
      monthlySales: monthlySales?.total || '0',
      pendingOrders: pendingCount?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();

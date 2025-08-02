import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Sidebar from "@/components/layout/sidebar";
import Navbar from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema } from "@shared/schema";
import { z } from "zod";
import { Plus, Save, Printer, X, Trash2 } from "lucide-react";
import type { Customer, Product } from "@shared/schema";

interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

const invoiceFormSchema = insertInvoiceSchema.extend({
  customerId: z.string().min(1, "العميل مطلوب"),
  invoiceDate: z.string().min(1, "تاريخ الفاتورة مطلوب"),
  dueDate: z.string().optional(),
  notes: z.string().optional(),
});

type InvoiceFormData = z.infer<typeof invoiceFormSchema>;

export default function Sales() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "غير مخول",
        description: "تم تسجيل خروجك. جاري تسجيل الدخول مرة أخرى...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
    enabled: isAuthenticated,
    retry: false,
  });

  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      customerId: "",
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: "",
      notes: "",
    },
  });

  const createInvoiceMutation = useMutation({
    mutationFn: async (data: { invoice: any; items: any[] }) => {
      const response = await apiRequest("POST", "/api/invoices", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      form.reset();
      setInvoiceItems([]);
      toast({
        title: "تم بنجاح",
        description: "تم إنشاء الفاتورة بنجاح",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "غير مخول",
          description: "تم تسجيل خروجك. جاري تسجيل الدخول مرة أخرى...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "خطأ",
        description: "فشل في إنشاء الفاتورة",
        variant: "destructive",
      });
    },
  });

  const addInvoiceItem = () => {
    setInvoiceItems([
      ...invoiceItems,
      {
        productId: "",
        productName: "",
        quantity: 1,
        unitPrice: 0,
        totalPrice: 0,
      },
    ]);
  };

  const updateInvoiceItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const updatedItems = [...invoiceItems];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    if (field === 'productId') {
      const product = products?.find((p: Product) => p.id === value);
      if (product) {
        updatedItems[index].productName = product.name || "";
        updatedItems[index].unitPrice = parseFloat(product.price || "0");
      }
    }
    
    if (field === 'quantity' || field === 'unitPrice') {
      updatedItems[index].totalPrice = updatedItems[index].quantity * updatedItems[index].unitPrice;
    }
    
    setInvoiceItems(updatedItems);
  };

  const removeInvoiceItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const calculateSubtotal = () => {
    return invoiceItems.reduce((sum, item) => sum + item.totalPrice, 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.15; // 15% VAT
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax();
  };

  const handleSubmit = (data: InvoiceFormData) => {
    if (invoiceItems.length === 0) {
      toast({
        title: "خطأ",
        description: "يجب إضافة عنصر واحد على الأقل للفاتورة",
        variant: "destructive",
      });
      return;
    }

    const subtotal = calculateSubtotal();
    const taxAmount = calculateTax();
    const totalAmount = calculateTotal();

    const invoice = {
      ...data,
      invoiceDate: new Date(data.invoiceDate),
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      subtotal: subtotal.toString(),
      taxAmount: taxAmount.toString(),
      totalAmount: totalAmount.toString(),
    };

    const items = invoiceItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toString(),
      totalPrice: item.totalPrice.toString(),
    }));

    createInvoiceMutation.mutate({ invoice, items });
  };

  if (isLoading || !isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      <Navbar />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">إنشاء فاتورة مبيعات</h1>
            <p className="text-gray-600">إنشاء فاتورة مبيعات جديدة للعملاء</p>
          </div>

          <Card>
            <CardContent className="p-6">
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                {/* Customer Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="customerId">العميل *</Label>
                    <Select 
                      value={form.watch("customerId")} 
                      onValueChange={(value) => form.setValue("customerId", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر العميل" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers?.map((customer: Customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name} - {customer.company}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.customerId && (
                      <p className="text-sm text-red-600 mt-1">
                        {form.formState.errors.customerId.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="invoiceDate">تاريخ الفاتورة *</Label>
                    <Input
                      id="invoiceDate"
                      type="date"
                      {...form.register("invoiceDate")}
                      className="number"
                      dir="ltr"
                    />
                    {form.formState.errors.invoiceDate && (
                      <p className="text-sm text-red-600 mt-1">
                        {form.formState.errors.invoiceDate.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Invoice Items */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">عناصر الفاتورة</h3>
                    <Button type="button" onClick={addInvoiceItem} className="bg-blue-500 hover:bg-blue-600">
                      <Plus className="ml-2" size={16} />
                      إضافة عنصر
                    </Button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            المنتج
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            الكمية
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            سعر الوحدة
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            الإجمالي
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                            الإجراءات
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {invoiceItems.map((item, index) => (
                          <tr key={index}>
                            <td className="px-4 py-4">
                              <Select
                                value={item.productId}
                                onValueChange={(value) => updateInvoiceItem(index, 'productId', value)}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="اختر المنتج" />
                                </SelectTrigger>
                                <SelectContent>
                                  {products?.map((product: Product) => (
                                    <SelectItem key={product.id} value={product.id}>
                                      {product.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="px-4 py-4">
                              <Input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => updateInvoiceItem(index, 'quantity', parseInt(e.target.value) || 0)}
                                min="1"
                                className="w-full number"
                                dir="ltr"
                              />
                            </td>
                            <td className="px-4 py-4">
                              <Input
                                type="number"
                                value={item.unitPrice}
                                onChange={(e) => updateInvoiceItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                                step="0.01"
                                className="w-full number"
                                dir="ltr"
                              />
                            </td>
                            <td className="px-4 py-4">
                              <span className="text-sm font-medium text-gray-900 number">
                                {item.totalPrice.toLocaleString()} ريال
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeInvoiceItem(index)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <Trash2 size={16} />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Invoice Summary */}
                <div className="border-t border-gray-200 pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="notes">ملاحظات</Label>
                      <Textarea
                        id="notes"
                        {...form.register("notes")}
                        placeholder="ملاحظات إضافية..."
                        rows={4}
                      />
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">ملخص الفاتورة</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">المجموع الفرعي:</span>
                          <span className="font-medium number">{calculateSubtotal().toLocaleString()} ريال</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">ضريبة القيمة المضافة (15%):</span>
                          <span className="font-medium number">{calculateTax().toLocaleString()} ريال</span>
                        </div>
                        <div className="border-t border-gray-200 pt-2">
                          <div className="flex justify-between">
                            <span className="text-base font-semibold text-gray-900">الإجمالي:</span>
                            <span className="text-base font-semibold text-gray-900 number">
                              {calculateTotal().toLocaleString()} ريال
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
                  <Button 
                    type="submit" 
                    disabled={createInvoiceMutation.isPending}
                    className="bg-blue-500 hover:bg-blue-600"
                  >
                    <Save className="ml-2" size={16} />
                    {createInvoiceMutation.isPending ? "جاري الحفظ..." : "حفظ الفاتورة"}
                  </Button>
                  <Button type="button" variant="outline" className="bg-green-500 hover:bg-green-600 text-white">
                    <Printer className="ml-2" size={16} />
                    طباعة الفاتورة
                  </Button>
                  <Button type="button" variant="outline">
                    <X className="ml-2" size={16} />
                    إلغاء
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}

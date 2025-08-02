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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSupplierSchema } from "@shared/schema";
import { z } from "zod";
import { Plus, Search, Truck, ShoppingCart, Users, Package } from "lucide-react";
import type { Supplier, PurchaseOrder } from "@shared/schema";

const supplierFormSchema = insertSupplierSchema.extend({
  name: z.string().min(1, "اسم المورد مطلوب"),
});

type SupplierFormData = z.infer<typeof supplierFormSchema>;

export default function Purchasing() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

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

  const { data: suppliers, isLoading: suppliersLoading } = useQuery({
    queryKey: ["/api/suppliers", { search, status }],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: purchaseOrders } = useQuery({
    queryKey: ["/api/purchase-orders"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: purchaseStats } = useQuery({
    queryKey: ["/api/purchasing/stats"],
    enabled: isAuthenticated,
    retry: false,
  });

  const form = useForm<SupplierFormData>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      address: "",
      contactPerson: "",
      paymentTerms: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: SupplierFormData) => {
      const response = await apiRequest("POST", "/api/suppliers", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/suppliers"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "تم بنجاح",
        description: "تم إضافة المورد بنجاح",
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
        description: "فشل في إضافة المورد",
        variant: "destructive",
      });
    },
  });

  const handleAddNew = () => {
    setEditingSupplier(null);
    form.reset();
    setIsDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'نشط';
      case 'inactive': return 'غير نشط';
      case 'suspended': return 'معلق';
      default: return status;
    }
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
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">الشراء والموردين</h1>
              <p className="text-gray-600">إدارة الموردين وأوامر الشراء</p>
            </div>
            <Button onClick={handleAddNew} className="bg-blue-500 hover:bg-blue-600">
              <Plus className="ml-2" size={16} />
              مورد جديد
            </Button>
          </div>

          {/* Purchase Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي الموردين</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      {Array.isArray(suppliers) ? suppliers.length : "0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="text-blue-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">أوامر الشراء</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      {Array.isArray(purchaseOrders) ? purchaseOrders.length : "0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <ShoppingCart className="text-green-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">أوامر معلقة</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      {Array.isArray(purchaseOrders) ? 
                        purchaseOrders.filter((order: any) => order.status === 'pending').length : "0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Package className="text-yellow-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي المشتريات</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      0 ريال
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Truck className="text-purple-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Purchase Tabs */}
          <Tabs defaultValue="suppliers" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="suppliers">الموردين</TabsTrigger>
              <TabsTrigger value="orders">أوامر الشراء</TabsTrigger>
              <TabsTrigger value="receipts">استلام البضائع</TabsTrigger>
            </TabsList>

            <TabsContent value="suppliers" className="space-y-6">
              {/* Search and Filter */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="البحث عن الموردين..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pr-10"
                      />
                    </div>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger className="w-full sm:w-48">
                        <SelectValue placeholder="حالة المورد" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الموردين</SelectItem>
                        <SelectItem value="active">نشط</SelectItem>
                        <SelectItem value="inactive">غير نشط</SelectItem>
                        <SelectItem value="suspended">معلق</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Suppliers Table */}
              <Card>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          المورد
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          الشركة
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          الهاتف
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          إجمالي المشتريات
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                          الحالة
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {suppliersLoading ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                            جاري التحميل...
                          </td>
                        </tr>
                      ) : !suppliers || !Array.isArray(suppliers) || suppliers.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                            لا توجد موردين
                          </td>
                        </tr>
                      ) : (
                        Array.isArray(suppliers) ? suppliers.map((supplier: Supplier) => (
                          <tr key={supplier.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center ml-4">
                                  <span className="text-blue-700 font-medium text-sm">
                                    {supplier.name.charAt(0)}
                                  </span>
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {supplier.name}
                                  </div>
                                  <div className="text-sm text-gray-500">{supplier.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {supplier.company || "-"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 number">
                              {supplier.phone || "-"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 number">
                              {parseFloat(supplier.totalPurchases || "0").toLocaleString()} ريال
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge className={getStatusColor(supplier.status || 'active')}>
                                {getStatusText(supplier.status || 'active')}
                              </Badge>
                            </td>
                          </tr>
                        )) : []
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="orders" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>أوامر الشراء</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">سيتم تطوير هذا القسم قريباً...</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="receipts" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>استلام البضائع</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">سيتم تطوير هذا القسم قريباً...</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Supplier Dialog */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[500px]" dir="rtl">
              <DialogHeader>
                <DialogTitle>
                  {editingSupplier ? "تعديل المورد" : "إضافة مورد جديد"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <div>
                  <Label htmlFor="name">اسم المورد *</Label>
                  <Input
                    id="name"
                    {...form.register("name")}
                    placeholder="أدخل اسم المورد"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register("email")}
                      placeholder="أدخل البريد الإلكتروني"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">رقم الهاتف</Label>
                    <Input
                      id="phone"
                      {...form.register("phone")}
                      placeholder="أدخل رقم الهاتف"
                      className="number"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="company">اسم الشركة</Label>
                  <Input
                    id="company"
                    {...form.register("company")}
                    placeholder="أدخل اسم الشركة"
                  />
                </div>

                <div>
                  <Label htmlFor="contactPerson">الشخص المسؤول</Label>
                  <Input
                    id="contactPerson"
                    {...form.register("contactPerson")}
                    placeholder="أدخل اسم الشخص المسؤول"
                  />
                </div>

                <div>
                  <Label htmlFor="paymentTerms">شروط الدفع</Label>
                  <Input
                    id="paymentTerms"
                    {...form.register("paymentTerms")}
                    placeholder="مثال: 30 يوم"
                  />
                </div>

                <div>
                  <Label htmlFor="address">العنوان</Label>
                  <Textarea
                    id="address"
                    {...form.register("address")}
                    placeholder="أدخل العنوان"
                    rows={3}
                  />
                </div>

                <div className="flex justify-end space-x-2 space-x-reverse">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    إلغاء
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending}>
                    {createMutation.isPending ? "جاري الحفظ..." : "حفظ"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </main>
      </div>
    </div>
  );
}
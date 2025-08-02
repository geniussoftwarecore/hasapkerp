import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Navbar from "@/components/layout/navbar";
import StatCard from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Package, TrendingUp, Clock, UserPlus, Plus, FileText, BarChart3 } from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: recentInvoices } = useQuery({
    queryKey: ["/api/invoices"],
    enabled: isAuthenticated,
    retry: false,
  });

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
            <h1 className="text-2xl font-bold text-gray-900 mb-2">لوحة التحكم</h1>
            <p className="text-gray-600">نظرة عامة على أداء النظام</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="إجمالي العملاء"
              value={statsLoading ? "..." : stats?.totalCustomers?.toString() || "0"}
              icon={Users}
              trend="+12%"
              trendLabel="من الشهر الماضي"
              color="blue"
            />
            
            <StatCard
              title="إجمالي المنتجات"
              value={statsLoading ? "..." : stats?.totalProducts?.toString() || "0"}
              icon={Package}
              trend="+8%"
              trendLabel="من الشهر الماضي"
              color="green"
            />
            
            <StatCard
              title="المبيعات الشهرية"
              value={statsLoading ? "..." : `${stats?.monthlySales || "0"} ريال`}
              icon={TrendingUp}
              trend="+15%"
              trendLabel="من الشهر الماضي"
              color="yellow"
            />
            
            <StatCard
              title="الطلبات المعلقة"
              value={statsLoading ? "..." : stats?.pendingOrders?.toString() || "0"}
              icon={Clock}
              trend="-5%"
              trendLabel="من الشهر الماضي"
              color="red"
            />
          </div>

          {/* Charts and Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Sales Chart Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>المبيعات الشهرية</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <BarChart3 className="mx-auto text-4xl text-gray-400 mb-2" size={48} />
                    <p className="text-gray-500">مخطط المبيعات</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Orders */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>أحدث الطلبات</CardTitle>
                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700">
                  عرض الكل
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentInvoices?.slice(0, 3).map((invoice: any, index: number) => (
                    <div key={invoice.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center ml-3">
                          <FileText className="text-blue-600 text-sm" size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{invoice.customer?.name || "عميل غير محدد"}</p>
                          <p className="text-xs text-gray-500">طلب رقم {invoice.invoiceNumber}</p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-medium text-gray-900">
                          <span className="number">{parseFloat(invoice.totalAmount).toLocaleString()}</span> ريال
                        </p>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          invoice.status === 'completed' ? 'bg-green-100 text-green-800' :
                          invoice.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {invoice.status === 'completed' ? 'مكتمل' :
                           invoice.status === 'pending' ? 'قيد المعالجة' : 'جديد'}
                        </span>
                      </div>
                    </div>
                  )) || (
                    <div className="text-center py-8 text-gray-500">
                      لا توجد طلبات حديثة
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>الإجراءات السريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-6 h-auto hover:bg-gray-50"
                  onClick={() => window.location.href = "/customers"}
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                    <UserPlus className="text-blue-600" size={24} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">إضافة عميل جديد</span>
                </Button>
                
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-6 h-auto hover:bg-gray-50"
                  onClick={() => window.location.href = "/products"}
                >
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                    <Plus className="text-green-600" size={24} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">إضافة منتج جديد</span>
                </Button>
                
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-6 h-auto hover:bg-gray-50"
                  onClick={() => window.location.href = "/sales"}
                >
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-3">
                    <FileText className="text-yellow-600" size={24} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">إنشاء فاتورة جديدة</span>
                </Button>
                
                <Button
                  variant="outline"
                  className="flex flex-col items-center p-6 h-auto hover:bg-gray-50"
                >
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                    <BarChart3 className="text-purple-600" size={24} />
                  </div>
                  <span className="text-sm font-medium text-gray-700">عرض التقارير</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3 } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100" dir="rtl">
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-8 pb-8 px-8">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-blue-500 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="text-white text-2xl" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">حاسبك ERP</h1>
            <p className="text-gray-600">نظام إدارة موارد المؤسسة</p>
          </div>
          
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-gray-600 mb-6">
                نظام شامل لإدارة العملاء والمنتجات والمبيعات
              </p>
              
              <Button 
                onClick={handleLogin}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded-lg transition-colors"
                size="lg"
              >
                تسجيل الدخول
              </Button>
            </div>
            
            <div className="text-center text-sm text-gray-500">
              <p>مدعوم بتقنيات حديثة آمنة</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

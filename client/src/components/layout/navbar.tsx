import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { BarChart3, Bell } from "lucide-react";

export default function Navbar() {
  const { user } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "م";
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <BarChart3 className="text-white text-sm" size={20} />
              </div>
              <span className="mr-3 text-xl font-bold text-gray-900">حاسبك ERP</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 space-x-reverse">
            <Button variant="ghost" size="sm" className="p-2 rounded-full hover:bg-gray-100 relative">
              <Bell className="text-gray-600" size={20} />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
            </Button>
            
            <div className="flex items-center space-x-3 space-x-reverse">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {user?.firstName && user?.lastName 
                    ? `${user.firstName} ${user.lastName}`
                    : user?.email || "مستخدم"}
                </div>
                <div className="text-xs text-gray-500">مدير النظام</div>
              </div>
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center cursor-pointer">
                <span className="text-blue-700 text-sm font-medium">
                  {getInitials(user?.firstName, user?.lastName)}
                </span>
              </div>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="text-gray-500 hover:text-gray-700"
              >
                تسجيل الخروج
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

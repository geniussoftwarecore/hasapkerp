import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Users, 
  Package, 
  Warehouse, 
  FileText, 
  TrendingUp, 
  UserCog, 
  Settings 
} from "lucide-react";

const navigation = [
  { name: "لوحة التحكم", href: "/", icon: BarChart3 },
  { name: "إدارة العملاء", href: "/customers", icon: Users },
  { name: "إدارة المنتجات", href: "/products", icon: Package },
  { name: "إدارة المخزون", href: "/inventory", icon: Warehouse },
  { name: "المبيعات والفواتير", href: "/sales", icon: FileText },
  { name: "الموارد البشرية", href: "/hr", icon: UserCog },
  { name: "الشراء والموردين", href: "/purchasing", icon: Warehouse },
  { name: "إدارة المشاريع", href: "/projects", icon: TrendingUp },
  { name: "الدعم الفني", href: "/support", icon: Settings },
];

const settingsNavigation = [
  { name: "إدارة المستخدمين", href: "/users", icon: UserCog },
  { name: "إعدادات النظام", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-white shadow-sm min-h-screen">
      <nav className="mt-8 px-4">
        <div className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div
                  className={cn(
                    "group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                    isActive
                      ? "bg-blue-50 text-blue-700"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <item.icon 
                    className={cn(
                      "ml-3",
                      isActive ? "text-blue-500" : "text-gray-400"
                    )}
                    size={20}
                  />
                  {item.name}
                </div>
              </Link>
            );
          })}
          
          <div className="pt-6">
            <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              الإعدادات
            </h3>
            <div className="mt-2 space-y-1">
              {settingsNavigation.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link key={item.name} href={item.href}>
                    <div
                      className={cn(
                        "group flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                        isActive
                          ? "bg-blue-50 text-blue-700"
                          : "text-gray-700 hover:bg-gray-50"
                      )}
                    >
                      <item.icon 
                        className={cn(
                          "ml-3",
                          isActive ? "text-blue-500" : "text-gray-400"
                        )}
                        size={20}
                      />
                      {item.name}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </aside>
  );
}

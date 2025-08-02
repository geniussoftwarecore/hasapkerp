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
import { Progress } from "@/components/ui/progress";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProjectSchema } from "@shared/schema";
import { z } from "zod";
import { Plus, Search, FolderOpen, CheckSquare, Calendar, DollarSign } from "lucide-react";
import type { Project, Customer } from "@shared/schema";

const projectFormSchema = insertProjectSchema.extend({
  name: z.string().min(1, "اسم المشروع مطلوب"),
  managerId: z.string().min(1, "مدير المشروع مطلوب"),
});

type ProjectFormData = z.infer<typeof projectFormSchema>;

export default function Projects() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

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

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects", { search, status }],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: employees } = useQuery({
    queryKey: ["/api/employees"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: tasks } = useQuery({
    queryKey: ["/api/tasks"],
    enabled: isAuthenticated,
    retry: false,
  });

  const { data: projectStats } = useQuery({
    queryKey: ["/api/projects/stats"],
    enabled: isAuthenticated,
    retry: false,
  });

  const form = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: "",
      description: "",
      status: "planning",
      priority: "medium",
      startDate: "",
      endDate: "",
      budget: "",
      managerId: "",
      customerId: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ProjectFormData) => {
      const response = await apiRequest("POST", "/api/projects", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "تم بنجاح",
        description: "تم إنشاء المشروع بنجاح",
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
        description: "فشل في إنشاء المشروع",
        variant: "destructive",
      });
    },
  });

  const handleAddNew = () => {
    setEditingProject(null);
    form.reset();
    setIsDialogOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'on-hold': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'planning': return 'التخطيط';
      case 'in-progress': return 'قيد التنفيذ';
      case 'completed': return 'مكتمل';
      case 'on-hold': return 'معلق';
      case 'cancelled': return 'ملغي';
      default: return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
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
              <h1 className="text-2xl font-bold text-gray-900 mb-2">إدارة المشاريع</h1>
              <p className="text-gray-600">إدارة المشاريع والمهام والفرق</p>
            </div>
            <Button onClick={handleAddNew} className="bg-blue-500 hover:bg-blue-600">
              <Plus className="ml-2" size={16} />
              مشروع جديد
            </Button>
          </div>

          {/* Project Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي المشاريع</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      {projectStats?.totalProjects || "0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FolderOpen className="text-blue-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">قيد التنفيذ</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      {projectStats?.activeProjects || "0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Calendar className="text-green-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">المهام المفتوحة</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      {projectStats?.openTasks || "0"}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <CheckSquare className="text-yellow-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي الميزانية</p>
                    <p className="text-2xl font-bold text-gray-900 number">
                      {projectStats?.totalBudget || "0"} ريال
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-purple-600" size={24} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Project Tabs */}
          <Tabs defaultValue="projects" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="projects">المشاريع</TabsTrigger>
              <TabsTrigger value="tasks">المهام</TabsTrigger>
              <TabsTrigger value="gantt">مخطط جانت</TabsTrigger>
            </TabsList>

            <TabsContent value="projects" className="space-y-6">
              {/* Search and Filter */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                      <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="البحث عن المشاريع..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pr-10"
                      />
                    </div>
                    <Select value={status} onValueChange={setStatus}>
                      <SelectTrigger className="w-full sm:w-48">
                        <SelectValue placeholder="حالة المشروع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع المشاريع</SelectItem>
                        <SelectItem value="planning">التخطيط</SelectItem>
                        <SelectItem value="in-progress">قيد التنفيذ</SelectItem>
                        <SelectItem value="completed">مكتمل</SelectItem>
                        <SelectItem value="on-hold">معلق</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Projects Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projectsLoading ? (
                  <div className="col-span-full text-center py-8 text-gray-500">
                    جاري التحميل...
                  </div>
                ) : !projects || projects.length === 0 ? (
                  <div className="col-span-full text-center py-8 text-gray-500">
                    لا توجد مشاريع
                  </div>
                ) : (
                  projects.map((project: Project) => (
                    <Card key={project.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{project.name}</CardTitle>
                            <p className="text-sm text-gray-600 mt-1">
                              {project.description?.substring(0, 100)}...
                            </p>
                          </div>
                          <Badge className={getStatusColor(project.status || 'planning')}>
                            {getStatusText(project.status || 'planning')}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span className="text-gray-600">التقدم</span>
                              <span className="font-medium number">{project.progress || 0}%</span>
                            </div>
                            <Progress value={project.progress || 0} className="h-2" />
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">الميزانية:</span>
                            <span className="font-medium number">
                              {parseFloat(project.budget || "0").toLocaleString()} ريال
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">تاريخ البداية:</span>
                            <span className="number">
                              {project.startDate ? new Date(project.startDate).toLocaleDateString('ar-SA') : "-"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">تاريخ الانتهاء:</span>
                            <span className="number">
                              {project.endDate ? new Date(project.endDate).toLocaleDateString('ar-SA') : "-"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <Badge className={getPriorityColor(project.priority || 'medium')}>
                              {project.priority === 'high' ? 'عالية' : 
                               project.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                            </Badge>
                            <Button variant="outline" size="sm">
                              عرض التفاصيل
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="tasks" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>إدارة المهام</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">سيتم تطوير هذا القسم قريباً...</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="gantt" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>مخطط جانت</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">سيتم تطوير هذا القسم قريباً...</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Project Dialog */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="sm:max-w-[600px]" dir="rtl">
              <DialogHeader>
                <DialogTitle>
                  {editingProject ? "تعديل المشروع" : "إنشاء مشروع جديد"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <div>
                  <Label htmlFor="name">اسم المشروع *</Label>
                  <Input
                    id="name"
                    {...form.register("name")}
                    placeholder="أدخل اسم المشروع"
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">وصف المشروع</Label>
                  <Textarea
                    id="description"
                    {...form.register("description")}
                    placeholder="أدخل وصف المشروع"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="status">الحالة</Label>
                    <Select value={form.watch("status")} onValueChange={(value) => form.setValue("status", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الحالة" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="planning">التخطيط</SelectItem>
                        <SelectItem value="in-progress">قيد التنفيذ</SelectItem>
                        <SelectItem value="completed">مكتمل</SelectItem>
                        <SelectItem value="on-hold">معلق</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority">الأولوية</Label>
                    <Select value={form.watch("priority")} onValueChange={(value) => form.setValue("priority", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الأولوية" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">عالية</SelectItem>
                        <SelectItem value="medium">متوسطة</SelectItem>
                        <SelectItem value="low">منخفضة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate">تاريخ البداية</Label>
                    <Input
                      id="startDate"
                      type="date"
                      {...form.register("startDate")}
                      className="number"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <Label htmlFor="endDate">تاريخ الانتهاء</Label>
                    <Input
                      id="endDate"
                      type="date"
                      {...form.register("endDate")}
                      className="number"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="budget">الميزانية</Label>
                  <Input
                    id="budget"
                    type="number"
                    {...form.register("budget")}
                    placeholder="0.00"
                    className="number"
                    dir="ltr"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="managerId">مدير المشروع *</Label>
                    <Select value={form.watch("managerId")} onValueChange={(value) => form.setValue("managerId", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر المدير" />
                      </SelectTrigger>
                      <SelectContent>
                        {employees?.map((employee: any) => (
                          <SelectItem key={employee.id} value={employee.id}>
                            {employee.firstName} {employee.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.managerId && (
                      <p className="text-sm text-red-600 mt-1">
                        {form.formState.errors.managerId.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="customerId">العميل</Label>
                    <Select value={form.watch("customerId")} onValueChange={(value) => form.setValue("customerId", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر العميل" />
                      </SelectTrigger>
                      <SelectContent>
                        {customers?.map((customer: Customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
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
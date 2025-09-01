import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, ShieldX, Users, Package, AlertTriangle, TrendingUp } from "lucide-react";

interface ReportWithDetails {
  id: number;
  reason: string;
  createdAt: string;
  book: {
    id: number;
    title: string;
    author: string;
  };
  reporter: {
    id: number;
    name: string;
  };
}

export default function AdminPage() {
  const { toast } = useToast();

  const { data: reports, isLoading } = useQuery<ReportWithDetails[]>({
    queryKey: ["/api/reports"],
  });

  const deleteReportMutation = useMutation({
    mutationFn: async (reportId: number) => {
      await apiRequest("DELETE", `/api/reports/${reportId}`);
    },
    onSuccess: () => {
      toast({ title: "Denúncia removida com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
    },
    onError: () => {
      toast({ 
        title: "Erro ao remover denúncia", 
        variant: "destructive" 
      });
    },
  });

  const handleApproveReport = (reportId: number) => {
    // In a real app, this would mark the report as approved and potentially take action
    deleteReportMutation.mutate(reportId);
  };

  const handleDismissReport = (reportId: number) => {
    deleteReportMutation.mutate(reportId);
  };

  // Mock stats - in a real app these would come from the API
  const stats = {
    totalBooks: 1247,
    activeUsers: 89,
    pendingReports: reports?.length || 0,
    salesThisMonth: 324,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Painel Administrativo</h1>
          <p className="text-muted-foreground">Gerencie usuários, livros e moderação da plataforma</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Livros</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary" data-testid="admin-stat-books">
                {stats.totalBooks.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuários Ativos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-secondary" data-testid="admin-stat-users">
                {stats.activeUsers}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Denúncias Pendentes</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive" data-testid="admin-stat-reports">
                {stats.pendingReports}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vendas Este Mês</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary" data-testid="admin-stat-sales">
                {stats.salesThisMonth}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reports Section */}
        <Card>
          <CardHeader>
            <CardTitle>Denúncias Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 border border-border rounded">
                    <Skeleton className="h-16 w-12" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                    <Skeleton className="h-8 w-20" />
                    <Skeleton className="h-8 w-20" />
                  </div>
                ))}
              </div>
            ) : reports && reports.length > 0 ? (
              <div className="space-y-4">
                {reports.map((report) => (
                  <div 
                    key={report.id} 
                    className="flex items-center space-x-4 p-4 border border-border rounded hover:bg-accent transition-colors"
                    data-testid={`report-item-${report.id}`}
                  >
                    <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
                      📖
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground" data-testid={`report-book-title-${report.id}`}>
                        {report.book.title}
                      </h4>
                      <p className="text-sm text-muted-foreground" data-testid={`report-book-author-${report.id}`}>
                        por {report.book.author}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1" data-testid={`report-reason-${report.id}`}>
                        <strong>Motivo:</strong> {report.reason}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1" data-testid={`report-reporter-${report.id}`}>
                        Denunciado por {report.reporter.name} em {new Date(report.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        size="sm" 
                        onClick={() => handleApproveReport(report.id)}
                        disabled={deleteReportMutation.isPending}
                        data-testid={`button-approve-${report.id}`}
                      >
                        <ShieldCheck className="h-4 w-4 mr-1" />
                        Aprovar
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDismissReport(report.id)}
                        disabled={deleteReportMutation.isPending}
                        data-testid={`button-dismiss-${report.id}`}
                      >
                        <ShieldX className="h-4 w-4 mr-1" />
                        Descartar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhuma denúncia pendente.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

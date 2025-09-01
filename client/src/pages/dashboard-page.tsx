import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import Navbar from "@/components/layout/navbar";
import AddBookForm from "@/components/books/add-book-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Trash2, DollarSign, Package, TrendingUp, Star } from "lucide-react";
import type { Book } from "@shared/schema";

export default function DashboardPage() {
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: userBooks, isLoading } = useQuery<Book[]>({
    queryKey: ["/api/user/books"],
  });

  const stats = {
    totalBooks: userBooks?.length || 0,
    soldBooks: 0, // Would need to track this in the database
    totalRevenue: 0, // Would need to track this in the database
    averageRating: 4.8, // Mock data
  };

  const getConditionBadge = (condition: string) => {
    const variants = {
      excellent: "bg-green-100 text-green-800",
      good: "bg-blue-100 text-blue-800", 
      fair: "bg-yellow-100 text-yellow-800",
      poor: "bg-red-100 text-red-800"
    } as const;
    
    const labels = {
      excellent: "Excelente",
      good: "Bom",
      fair: "Regular", 
      poor: "Ruim"
    } as const;

    return (
      <Badge className={variants[condition as keyof typeof variants] || variants.good}>
        {labels[condition as keyof typeof labels] || condition}
      </Badge>
    );
  };

  if (showAddForm) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Button 
              variant="outline" 
              onClick={() => setShowAddForm(false)}
              data-testid="button-back-dashboard"
            >
              ← Voltar ao Dashboard
            </Button>
          </div>
          <AddBookForm onSuccess={() => setShowAddForm(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Bem-vindo, {user?.name}!</p>
          </div>
          <Button onClick={() => setShowAddForm(true)} data-testid="button-add-book">
            <Plus className="mr-2 h-4 w-4" />
            Novo Anúncio
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview" data-testid="tab-overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="books" data-testid="tab-books">Meus Livros</TabsTrigger>
            <TabsTrigger value="messages" data-testid="tab-messages">Mensagens</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Livros Anunciados</CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-total-books">
                    {stats.totalBooks}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Livros Vendidos</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-sold-books">
                    {stats.soldBooks}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Faturamento</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-revenue">
                    R$ {stats.totalRevenue.toFixed(2)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avaliação</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="stat-rating">
                    {stats.averageRating} ⭐
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <Button onClick={() => setShowAddForm(true)} data-testid="button-quick-add">
                    <Plus className="mr-2 h-4 w-4" />
                    Novo Anúncio
                  </Button>
                  <Button variant="outline" data-testid="button-quick-messages">
                    Mensagens
                  </Button>
                  <Button variant="outline" data-testid="button-quick-reports">
                    Relatórios
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="books" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Meus Anúncios</CardTitle>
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
                        </div>
                        <Skeleton className="h-8 w-20" />
                        <Skeleton className="h-8 w-20" />
                      </div>
                    ))}
                  </div>
                ) : userBooks && userBooks.length > 0 ? (
                  <div className="space-y-4">
                    {userBooks.map((book) => (
                      <div 
                        key={book.id} 
                        className="flex items-center space-x-4 p-4 border border-border rounded hover:bg-accent transition-colors"
                        data-testid={`book-item-${book.id}`}
                      >
                        <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
                          📖
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground" data-testid={`book-title-${book.id}`}>
                            {book.title}
                          </h4>
                          <p className="text-sm text-muted-foreground" data-testid={`book-author-${book.id}`}>
                            {book.author}
                          </p>
                          <div className="flex items-center space-x-2 mt-1">
                            {getConditionBadge(book.condition)}
                            <span className="text-sm font-medium text-primary" data-testid={`book-price-${book.id}`}>
                              R$ {book.price.toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" data-testid={`button-edit-${book.id}`}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" data-testid={`button-delete-${book.id}`}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">Você ainda não tem livros anunciados.</p>
                    <Button onClick={() => setShowAddForm(true)} data-testid="button-first-book">
                      <Plus className="mr-2 h-4 w-4" />
                      Anunciar seu primeiro livro
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Mensagens</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Sistema de mensagens em desenvolvimento.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

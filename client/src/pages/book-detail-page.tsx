import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, MessageCircle, Flag, User } from "lucide-react";

interface BookWithDetails {
  id: number;
  title: string;
  author: string;
  publisher?: string;
  year?: number;
  condition: string;
  description?: string;
  price: number;
  seller: {
    id: number;
    name: string;
    email: string;
  };
  images: Array<{
    id: number;
    url: string;
  }>;
}

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedImage, setSelectedImage] = useState(0);
  const [reportReason, setReportReason] = useState("");

  const { data: book, isLoading } = useQuery<BookWithDetails>({
    queryKey: ["/api/books", id],
    queryFn: async () => {
      const response = await fetch(`/api/books/${id}`);
      if (!response.ok) throw new Error("Failed to fetch book");
      return response.json();
    },
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cart/items", { bookId: parseInt(id!) });
    },
    onSuccess: () => {
      toast({ title: "Livro adicionado ao carrinho!" });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({ 
        title: "Erro ao adicionar ao carrinho", 
        variant: "destructive" 
      });
    },
  });

  const reportMutation = useMutation({
    mutationFn: async (reason: string) => {
      await apiRequest("POST", "/api/reports", { 
        bookId: parseInt(id!), 
        reason 
      });
    },
    onSuccess: () => {
      toast({ title: "Denúncia enviada com sucesso!" });
      setReportReason("");
    },
    onError: () => {
      toast({ 
        title: "Erro ao enviar denúncia", 
        variant: "destructive" 
      });
    },
  });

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

  const handleAddToCart = () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    addToCartMutation.mutate();
  };

  const handleContactSeller = () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    // In a real app, this would open a chat or messaging interface
    toast({ title: "Funcionalidade de chat em desenvolvimento" });
  };

  const handleReport = () => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (!reportReason.trim()) {
      toast({ title: "Por favor, descreva o motivo da denúncia", variant: "destructive" });
      return;
    }
    reportMutation.mutate(reportReason);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="h-96 w-full" />
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Livro não encontrado</h1>
            <Button onClick={() => navigate("/")} data-testid="button-back-home">
              Voltar ao início
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Book Images */}
          <div>
            <div className="mb-4">
              <img
                src={book.images[selectedImage]?.url || "/api/placeholder/600/800"}
                alt={book.title}
                className="w-full h-96 object-cover rounded-lg"
                data-testid="img-book-main"
              />
            </div>
            
            {book.images.length > 1 && (
              <div className="flex space-x-2">
                {book.images.map((image, index) => (
                  <img
                    key={image.id}
                    src={image.url}
                    alt={`${book.title} - Imagem ${index + 1}`}
                    className={`w-16 h-20 object-cover rounded cursor-pointer border-2 ${
                      selectedImage === index ? "border-primary" : "border-border"
                    }`}
                    onClick={() => setSelectedImage(index)}
                    data-testid={`img-thumbnail-${index}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Book Information */}
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-book-title">
              {book.title}
            </h1>
            <p className="text-xl text-muted-foreground mb-4" data-testid="text-book-author">
              {book.author}
            </p>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              {book.publisher && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Editora</Label>
                  <p className="text-foreground" data-testid="text-book-publisher">{book.publisher}</p>
                </div>
              )}
              {book.year && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Ano</Label>
                  <p className="text-foreground" data-testid="text-book-year">{book.year}</p>
                </div>
              )}
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Estado</Label>
                <div data-testid="badge-book-condition">{getConditionBadge(book.condition)}</div>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Preço</Label>
                <p className="text-3xl font-bold text-primary" data-testid="text-book-price">
                  R$ {book.price.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Description */}
            {book.description && (
              <div className="mb-6">
                <Label className="text-sm font-medium text-muted-foreground mb-2 block">Descrição</Label>
                <p className="text-foreground" data-testid="text-book-description">
                  {book.description}
                </p>
              </div>
            )}

            {/* Seller Information */}
            <div className="bg-muted rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-foreground mb-3">Informações do Vendedor</h4>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground" data-testid="text-seller-name">
                    {book.seller.name}
                  </p>
                  <p className="text-sm text-muted-foreground">Vendedor verificado</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                className="w-full" 
                onClick={handleAddToCart}
                disabled={addToCartMutation.isPending || (user && user.id === book.seller.id)}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {user && user.id === book.seller.id 
                  ? "Você é o vendedor" 
                  : "Adicionar ao Carrinho"
                }
              </Button>
              
              <Button 
                variant="secondary" 
                className="w-full"
                onClick={handleContactSeller}
                disabled={user && user.id === book.seller.id}
                data-testid="button-contact-seller"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                Conversar com Vendedor
              </Button>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    disabled={user && user.id === book.seller.id}
                    data-testid="button-report-book"
                  >
                    <Flag className="mr-2 h-4 w-4" />
                    Reportar Anúncio
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reportar Anúncio</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="report-reason">Motivo da denúncia</Label>
                      <Textarea
                        id="report-reason"
                        placeholder="Descreva o motivo da denúncia..."
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        data-testid="textarea-report-reason"
                      />
                    </div>
                    <Button 
                      onClick={handleReport} 
                      className="w-full"
                      disabled={reportMutation.isPending}
                      data-testid="button-submit-report"
                    >
                      Enviar Denúncia
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

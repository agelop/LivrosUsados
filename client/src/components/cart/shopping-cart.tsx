import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Trash2, ShoppingBag } from "lucide-react";

interface CartItem {
  id: number;
  book: {
    id: number;
    title: string;
    author: string;
    price: number;
    seller: {
      id: number;
      name: string;
    };
    images: Array<{
      id: number;
      url: string;
    }>;
  };
}

interface CartData {
  cart: {
    id: number;
  };
  items: CartItem[];
}

interface ShoppingCartProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ShoppingCartModal({ open, onOpenChange }: ShoppingCartProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: cartData, isLoading } = useQuery<CartData>({
    queryKey: ["/api/cart"],
    enabled: !!user && open,
  });

  const removeItemMutation = useMutation({
    mutationFn: async (bookId: number) => {
      await apiRequest("DELETE", `/api/cart/items/${bookId}`);
    },
    onSuccess: () => {
      toast({ title: "Item removido do carrinho" });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: () => {
      toast({ 
        title: "Erro ao remover item", 
        variant: "destructive" 
      });
    },
  });

  const handleRemoveItem = (bookId: number) => {
    removeItemMutation.mutate(bookId);
  };

  const handleCheckout = () => {
    // In a real app, this would redirect to a payment page
    toast({ title: "Funcionalidade de pagamento em desenvolvimento" });
  };

  const items = cartData?.items || [];
  const total = items.reduce((sum, item) => sum + item.book.price, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center" data-testid="cart-title">
            <ShoppingBag className="mr-2 h-5 w-5" />
            Carrinho de Compras
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-4 p-4 border border-border rounded-lg">
                  <Skeleton className="h-16 w-12" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>
          ) : items.length > 0 ? (
            <>
              <div className="space-y-4">
                {items.map((item) => (
                  <div 
                    key={item.id} 
                    className="flex items-center space-x-4 p-4 border border-border rounded-lg"
                    data-testid={`cart-item-${item.book.id}`}
                  >
                    <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
                      {item.book.images[0] ? (
                        <img
                          src={item.book.images[0].url}
                          alt={item.book.title}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <span className="text-xl">📖</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground" data-testid={`cart-book-title-${item.book.id}`}>
                        {item.book.title}
                      </h4>
                      <p className="text-sm text-muted-foreground" data-testid={`cart-book-author-${item.book.id}`}>
                        {item.book.author}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Vendido por <span data-testid={`cart-seller-${item.book.id}`}>{item.book.seller.name}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary" data-testid={`cart-price-${item.book.id}`}>
                        R$ {item.book.price.toFixed(2)}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveItem(item.book.id)}
                        disabled={removeItemMutation.isPending}
                        className="text-destructive hover:text-destructive/80 mt-1"
                        data-testid={`button-remove-${item.book.id}`}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remover
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Cart Summary */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-foreground">Subtotal ({items.length} itens):</span>
                  <span className="font-bold text-lg" data-testid="cart-subtotal">
                    R$ {total.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-foreground">Total:</span>
                  <span className="text-xl font-bold text-primary" data-testid="cart-total">
                    R$ {total.toFixed(2)}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <Button 
                    className="w-full" 
                    onClick={handleCheckout}
                    data-testid="button-checkout"
                  >
                    Finalizar Compra
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => onOpenChange(false)}
                    data-testid="button-continue-shopping"
                  >
                    Continuar Comprando
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4" data-testid="cart-empty-message">
                Seu carrinho está vazio
              </p>
              <Button 
                onClick={() => onOpenChange(false)}
                data-testid="button-start-shopping"
              >
                Começar a Comprar
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

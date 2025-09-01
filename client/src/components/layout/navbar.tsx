import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingCart, User, Menu, LogOut, Settings, Package } from "lucide-react";
import ShoppingCartModal from "@/components/cart/shopping-cart";

interface CartData {
  cart: {
    id: number;
  };
  items: Array<{
    id: number;
    book: {
      id: number;
      title: string;
      price: number;
    };
  }>;
}

export default function Navbar() {
  const [, navigate] = useLocation();
  const { user, logoutMutation } = useAuth();
  const [showCart, setShowCart] = useState(false);

  const { data: cartData } = useQuery<CartData>({
    queryKey: ["/api/cart"],
    enabled: !!user,
  });

  const cartItemCount = cartData?.items?.length || 0;

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => navigate("/")
    });
  };

  return (
    <>
      <nav className="bg-card shadow-sm border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="flex-shrink-0">
                <h1 className="text-xl font-bold text-primary" data-testid="logo">📚 LivrosUsados</h1>
              </Link>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  <Link href="/" className="text-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium">
                    Início
                  </Link>
                  <span className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-md text-sm font-medium cursor-pointer">
                    Categorias
                  </span>
                  <span className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-md text-sm font-medium cursor-pointer">
                    Como Funciona
                  </span>
                </div>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button variant="secondary" data-testid="button-sell-book">
                      Vender Livro
                    </Button>
                  </Link>
                  
                  <button 
                    className="relative text-muted-foreground hover:text-foreground"
                    onClick={() => setShowCart(true)}
                    data-testid="button-cart"
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                      <Badge 
                        className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
                        data-testid="badge-cart-count"
                      >
                        {cartItemCount}
                      </Badge>
                    )}
                  </button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" data-testid="dropdown-user">
                        <User className="h-4 w-4 mr-2" />
                        {user.name}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate("/dashboard")} data-testid="menu-dashboard">
                        <Package className="mr-2 h-4 w-4" />
                        Dashboard
                      </DropdownMenuItem>
                      <DropdownMenuItem data-testid="menu-settings">
                        <Settings className="mr-2 h-4 w-4" />
                        Configurações
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout} data-testid="menu-logout">
                        <LogOut className="mr-2 h-4 w-4" />
                        Sair
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <Link href="/auth">
                  <Button data-testid="button-login">Entrar / Cadastrar</Button>
                </Link>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <div className="flex flex-col space-y-4 mt-8">
                    <Link href="/" className="text-foreground hover:text-primary px-3 py-2 rounded-md text-base font-medium">
                      Início
                    </Link>
                    <span className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-md text-base font-medium cursor-pointer">
                      Categorias
                    </span>
                    <span className="text-muted-foreground hover:text-foreground px-3 py-2 rounded-md text-base font-medium cursor-pointer">
                      Como Funciona
                    </span>
                    
                    {user ? (
                      <>
                        <div className="border-t border-border pt-4">
                          <Link href="/dashboard">
                            <Button className="w-full mb-2" variant="secondary">
                              Vender Livro
                            </Button>
                          </Link>
                          <div className="flex items-center space-x-4 px-3">
                            <button 
                              className="relative text-muted-foreground hover:text-foreground"
                              onClick={() => setShowCart(true)}
                            >
                              <ShoppingCart className="h-5 w-5" />
                              {cartItemCount > 0 && (
                                <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                                  {cartItemCount}
                                </Badge>
                              )}
                            </button>
                            <Button variant="ghost" onClick={handleLogout}>
                              <LogOut className="h-4 w-4 mr-2" />
                              Sair
                            </Button>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="border-t border-border pt-4">
                        <Link href="/auth">
                          <Button className="w-full">Entrar / Cadastrar</Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      <ShoppingCartModal open={showCart} onOpenChange={setShowCart} />
    </>
  );
}

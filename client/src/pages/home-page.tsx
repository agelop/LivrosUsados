import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/navbar";
import BookSearch from "@/components/books/book-search";
import BookCard from "@/components/books/book-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Book } from "@shared/schema";

export default function HomePage() {
  const [searchParams, setSearchParams] = useState({
    search: "",
    condition: "",
    minPrice: undefined as number | undefined,
    maxPrice: undefined as number | undefined,
  });

  const { data: books, isLoading } = useQuery<Book[]>({
    queryKey: ["/api/books", searchParams],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchParams.search) params.append("search", searchParams.search);
      if (searchParams.condition) params.append("condition", searchParams.condition);
      if (searchParams.minPrice) params.append("minPrice", searchParams.minPrice.toString());
      if (searchParams.maxPrice) params.append("maxPrice", searchParams.maxPrice.toString());
      
      const response = await fetch(`/api/books?${params}`);
      if (!response.ok) throw new Error("Failed to fetch books");
      return response.json();
    },
  });

  const categories = [
    { name: "Didáticos", icon: "fas fa-graduation-cap", count: 245 },
    { name: "Técnicos", icon: "fas fa-code", count: 189 },
    { name: "Literatura", icon: "fas fa-book-open", count: 342 },
    { name: "Romance", icon: "fas fa-heart", count: 156 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Hero Section with Search */}
        <div className="bg-gradient-to-r from-primary to-primary/80 rounded-lg text-primary-foreground p-8 mb-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Encontre o livro que você procura</h2>
            <p className="text-lg opacity-90">Milhares de livros usados com preços incríveis</p>
          </div>
          
          <BookSearch onSearch={setSearchParams} />
        </div>

        {/* Featured Books Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-foreground">Livros em Destaque</h3>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-48 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {books?.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}

          {books && books.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Nenhum livro encontrado com os filtros aplicados.</p>
            </div>
          )}
        </section>

        {/* Categories Section */}
        <section className="mb-12">
          <h3 className="text-2xl font-bold text-foreground mb-6">Categorias Populares</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((category) => (
              <div 
                key={category.name}
                className="bg-card border border-border rounded-lg p-6 text-center hover:shadow-md transition-shadow cursor-pointer"
                data-testid={`category-${category.name.toLowerCase()}`}
              >
                <i className={`${category.icon} text-3xl text-primary mb-3`}></i>
                <h4 className="font-semibold text-foreground">{category.name}</h4>
                <p className="text-sm text-muted-foreground mt-1">{category.count} livros</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4">📚 LivrosUsados</h3>
              <p className="text-muted-foreground text-sm">
                A maior plataforma de compra e venda de livros usados do Brasil. 
                Conectando leitores em todo o país.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Para Compradores</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Como Comprar</a></li>
                <li><a href="#" className="hover:text-foreground">Garantias</a></li>
                <li><a href="#" className="hover:text-foreground">Frete</a></li>
                <li><a href="#" className="hover:text-foreground">Devolução</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Para Vendedores</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Como Vender</a></li>
                <li><a href="#" className="hover:text-foreground">Taxas</a></li>
                <li><a href="#" className="hover:text-foreground">Dicas de Venda</a></li>
                <li><a href="#" className="hover:text-foreground">Suporte</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Contato</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-foreground">Fale Conosco</a></li>
                <li><a href="#" className="hover:text-foreground">WhatsApp</a></li>
                <li><a href="#" className="hover:text-foreground">Email</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2023 LivrosUsados. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

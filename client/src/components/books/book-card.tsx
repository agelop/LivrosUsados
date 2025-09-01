import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Book } from "@shared/schema";

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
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

  return (
    <div 
      className="bg-card rounded-lg shadow-sm border border-border overflow-hidden hover:shadow-md transition-shadow"
      data-testid={`book-card-${book.id}`}
    >
      <div className="w-full h-48 bg-muted flex items-center justify-center">
        <span className="text-4xl">📖</span>
      </div>
      <div className="p-4">
        <h4 className="font-semibold text-foreground mb-1 line-clamp-2" data-testid={`book-title-${book.id}`}>
          {book.title}
        </h4>
        <p className="text-muted-foreground text-sm mb-2 line-clamp-1" data-testid={`book-author-${book.id}`}>
          {book.author}
        </p>
        <div className="flex items-center justify-between mb-2">
          {getConditionBadge(book.condition)}
          <span className="text-lg font-bold text-primary" data-testid={`book-price-${book.id}`}>
            R$ {book.price.toFixed(2)}
          </span>
        </div>
        <Link href={`/book/${book.id}`}>
          <Button 
            className="w-full mt-3" 
            size="sm"
            data-testid={`button-view-details-${book.id}`}
          >
            Ver Detalhes
          </Button>
        </Link>
      </div>
    </div>
  );
}

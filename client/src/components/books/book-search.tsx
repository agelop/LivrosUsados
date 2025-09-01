import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

interface SearchParams {
  search: string;
  condition: string;
  minPrice?: number;
  maxPrice?: number;
}

interface BookSearchProps {
  onSearch: (params: SearchParams) => void;
}

export default function BookSearch({ onSearch }: BookSearchProps) {
  const [searchText, setSearchText] = useState("");
  const [condition, setCondition] = useState("");
  const [priceRange, setPriceRange] = useState("");

  const handleSearch = () => {
    const params: SearchParams = {
      search: searchText,
      condition: condition === "all" ? "" : condition,
    };

    // Parse price range
    if (priceRange && priceRange !== "all") {
      switch (priceRange) {
        case "0-20":
          params.minPrice = 0;
          params.maxPrice = 20;
          break;
        case "20-50":
          params.minPrice = 20;
          params.maxPrice = 50;
          break;
        case "50-100":
          params.minPrice = 50;
          params.maxPrice = 100;
          break;
        case "100+":
          params.minPrice = 100;
          break;
      }
    }

    onSearch(params);
  };

  const handleQuickFilter = (filterType: string, value: string) => {
    if (filterType === "price") {
      setPriceRange(value);
      const params: SearchParams = {
        search: searchText,
        condition,
      };
      
      switch (value) {
        case "0-20":
          params.minPrice = 0;
          params.maxPrice = 20;
          break;
      }
      
      onSearch(params);
    } else if (filterType === "category") {
      setSearchText(value);
      onSearch({
        search: value,
        condition,
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="text"
            placeholder="Buscar por título, autor ou editora..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="pl-10 bg-card text-foreground"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            data-testid="input-search"
          />
        </div>

        <Select value={condition} onValueChange={setCondition}>
          <SelectTrigger className="w-full md:w-40 bg-card" data-testid="select-condition">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="excellent">Excelente</SelectItem>
            <SelectItem value="good">Bom</SelectItem>
            <SelectItem value="fair">Regular</SelectItem>
            <SelectItem value="poor">Ruim</SelectItem>
          </SelectContent>
        </Select>

        <Select value={priceRange} onValueChange={setPriceRange}>
          <SelectTrigger className="w-full md:w-40 bg-card" data-testid="select-price">
            <SelectValue placeholder="Preço" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Qualquer preço</SelectItem>
            <SelectItem value="0-20">Até R$ 20</SelectItem>
            <SelectItem value="20-50">R$ 20 - R$ 50</SelectItem>
            <SelectItem value="50-100">R$ 50 - R$ 100</SelectItem>
            <SelectItem value="100+">Acima de R$ 100</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={handleSearch} data-testid="button-search">
          Buscar
        </Button>
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-2 justify-center">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleQuickFilter("price", "0-20")}
          className="bg-card/20 text-primary-foreground hover:bg-card/30"
          data-testid="filter-price-20"
        >
          Até R$ 20
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleQuickFilter("category", "técnico")}
          className="bg-card/20 text-primary-foreground hover:bg-card/30"
          data-testid="filter-category-technical"
        >
          Livros Técnicos
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleQuickFilter("category", "literatura")}
          className="bg-card/20 text-primary-foreground hover:bg-card/30"
          data-testid="filter-category-literature"
        >
          Literatura
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleQuickFilter("category", "didático")}
          className="bg-card/20 text-primary-foreground hover:bg-card/30"
          data-testid="filter-category-educational"
        >
          Didáticos
        </Button>
      </div>
    </div>
  );
}

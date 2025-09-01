import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBookSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CloudUpload, X, Loader2 } from "lucide-react";
import { z } from "zod";

const formSchema = insertBookSchema.extend({
  images: z.array(z.instanceof(File)).min(1, "Pelo menos uma imagem é obrigatória").max(5, "Máximo 5 imagens"),
});

type FormData = z.infer<typeof formSchema>;

interface AddBookFormProps {
  onSuccess?: () => void;
}

export default function AddBookForm({ onSuccess }: AddBookFormProps) {
  const { toast } = useToast();
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      author: "",
      publisher: "",
      year: undefined,
      condition: "",
      description: "",
      price: 0,
      images: [],
    },
  });

  const createBookMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const formData = new FormData();
      
      // Add book data
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'images' && value !== undefined && value !== "") {
          formData.append(key, value.toString());
        }
      });
      
      // Add images
      data.images.forEach((file) => {
        formData.append('images', file);
      });

      const response = await fetch('/api/books', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to create book');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Livro anunciado com sucesso!" });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/books"] });
      form.reset();
      setSelectedImages([]);
      setImagePreviews([]);
      onSuccess?.();
    },
    onError: (error) => {
      toast({ 
        title: "Erro ao anunciar livro", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      
      if (!isValidType) {
        toast({ 
          title: `Arquivo ${file.name} não é uma imagem válida`, 
          variant: "destructive" 
        });
        return false;
      }
      
      if (!isValidSize) {
        toast({ 
          title: `Arquivo ${file.name} é muito grande (máximo 5MB)`, 
          variant: "destructive" 
        });
        return false;
      }
      
      return true;
    });

    const totalFiles = selectedImages.length + validFiles.length;
    if (totalFiles > 5) {
      toast({ 
        title: "Máximo 5 imagens permitidas", 
        variant: "destructive" 
      });
      return;
    }

    // Create previews
    const newPreviews: string[] = [];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          newPreviews.push(e.target.result as string);
          if (newPreviews.length === validFiles.length) {
            setImagePreviews(prev => [...prev, ...newPreviews]);
          }
        }
      };
      reader.readAsDataURL(file);
    });

    const newSelectedImages = [...selectedImages, ...validFiles];
    setSelectedImages(newSelectedImages);
    form.setValue('images', newSelectedImages);
  };

  const removeImage = (index: number) => {
    const newImages = selectedImages.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    
    setSelectedImages(newImages);
    setImagePreviews(newPreviews);
    form.setValue('images', newImages);
  };

  const onSubmit = (data: FormData) => {
    createBookMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Anunciar Novo Livro</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Título do Livro *</Label>
              <Input
                id="title"
                placeholder="Ex: Clean Code"
                {...form.register("title")}
                data-testid="input-book-title"
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="author">Autor *</Label>
              <Input
                id="author"
                placeholder="Ex: Robert C. Martin"
                {...form.register("author")}
                data-testid="input-book-author"
              />
              {form.formState.errors.author && (
                <p className="text-sm text-destructive">{form.formState.errors.author.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="publisher">Editora</Label>
              <Input
                id="publisher"
                placeholder="Ex: Prentice Hall"
                {...form.register("publisher")}
                data-testid="input-book-publisher"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Ano de Publicação</Label>
              <Input
                id="year"
                type="number"
                placeholder="Ex: 2008"
                min="1900"
                max="2024"
                {...form.register("year", { valueAsNumber: true })}
                data-testid="input-book-year"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="condition">Estado de Conservação *</Label>
              <Select onValueChange={(value) => form.setValue("condition", value)}>
                <SelectTrigger data-testid="select-book-condition">
                  <SelectValue placeholder="Selecione o estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="excellent">Excelente</SelectItem>
                  <SelectItem value="good">Bom</SelectItem>
                  <SelectItem value="fair">Regular</SelectItem>
                  <SelectItem value="poor">Ruim</SelectItem>
                </SelectContent>
              </Select>
              {form.formState.errors.condition && (
                <p className="text-sm text-destructive">{form.formState.errors.condition.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Preço (R$) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                placeholder="Ex: 45.00"
                {...form.register("price", { valueAsNumber: true })}
                data-testid="input-book-price"
              />
              {form.formState.errors.price && (
                <p className="text-sm text-destructive">{form.formState.errors.price.message}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Descreva o estado do livro, detalhes importantes, etc."
              {...form.register("description")}
              data-testid="textarea-book-description"
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-4">
            <Label>Fotos do Livro *</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <CloudUpload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-2">Clique para adicionar fotos ou arraste e solte</p>
              <p className="text-sm text-muted-foreground mb-4">Máximo 5 fotos, até 5MB cada</p>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="book-images"
                data-testid="input-book-images"
              />
              <Button 
                type="button" 
                variant="outline"
                onClick={() => document.getElementById('book-images')?.click()}
                data-testid="button-choose-images"
              >
                Escolher Fotos
              </Button>
            </div>

            {/* Image Preview */}
            {imagePreviews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`Preview ${index + 1}`}
                      className="w-full h-24 object-cover rounded border border-border"
                      data-testid={`img-preview-${index}`}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeImage(index)}
                      data-testid={`button-remove-image-${index}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {form.formState.errors.images && (
              <p className="text-sm text-destructive">{form.formState.errors.images.message}</p>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex space-x-4 pt-6">
            <Button 
              type="submit" 
              disabled={createBookMutation.isPending}
              data-testid="button-publish-book"
            >
              {createBookMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publicar Anúncio
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={() => {
                form.reset();
                setSelectedImages([]);
                setImagePreviews([]);
                onSuccess?.();
              }}
              data-testid="button-cancel-book"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, PlusCircle, Quote as QuoteIcon, Library, X } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableItem } from "@/components/ui/sortable-item";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationModal } from "../../common/DeleteConfirmationModal";

interface QuoteCarouselEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  showErrors?: boolean;
  onOpenImageLibrary: (index: number) => void;
  renderImageEditor: (opts: {
    field?: "image" | string | number;
    alt: string;
    onAltChange: (val: string) => void;
    isCircular?: boolean;
  }) => React.ReactNode;
}

export default function QuoteCarouselEditor({
  block,
  onBlockUpdate,
  showErrors = false,
  onOpenImageLibrary,
  renderImageEditor,
}: QuoteCarouselEditorProps) {
  const { toast } = useToast();
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const quotes = Array.isArray(block?.content?.quotes) && block.content.quotes.length >= 2
    ? block.content.quotes
    : Array.isArray(block?.content?.quotes) && block.content.quotes.length === 1
      ? [...block.content.quotes, { id: `quote-${Math.random().toString(36).substr(2, 9)}`, text: "", author: "" }]
      : [
          { id: `quote-${Math.random().toString(36).substr(2, 9)}`, text: "", author: "" },
          { id: `quote-${Math.random().toString(36).substr(2, 9)}`, text: "", author: "" }
        ];

  useEffect(() => {
    if (!Array.isArray(block.content?.quotes) || block.content.quotes.length < 2) {
      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          quotes,
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = quotes.findIndex((q: any) => q.id === active.id);
      const newIndex = quotes.findIndex((q: any) => q.id === over.id);
      const newQuotes = arrayMove(quotes, oldIndex, newIndex);
      onBlockUpdate({
        ...block,
        content: { ...block.content, quotes: newQuotes },
      });
    }
  };

  const handleAddQuote = () => {
    if (quotes.length >= 10) {
      toast({
        variant: "destructive",
        title: "Maximum quotes reached",
        description: "You can add up to 10 quotes in the carousel.",
      });
      return;
    }

    const newQuote = {
      id: `quote-${Math.random().toString(36).substr(2, 9)}`,
      text: "",
      author: "",
    };
    onBlockUpdate({
      ...block,
      content: { ...block.content, quotes: [...quotes, newQuote] },
    });
  };

  const handleUpdateQuote = (index: number, field: string, value: any) => {
    const updatedQuotes = [...quotes];
    updatedQuotes[index] = { ...updatedQuotes[index], [field]: value };
    onBlockUpdate({
      ...block,
      content: { ...block.content, quotes: updatedQuotes },
    });
  };

  const handleDeleteQuote = (index: number) => {
    if (quotes.length <= 2) {
      toast({
        variant: "destructive",
        title: "At least two quotes required",
        description: "Carousel must have at least two quotes.",
      });
      return;
    }
    setDeleteIndex(index);
  };

  const confirmDelete = () => {
    if (deleteIndex === null) return;
    const updatedQuotes = quotes.filter((_: any, i: number) => i !== deleteIndex);
    onBlockUpdate({
      ...block,
      content: { ...block.content, quotes: updatedQuotes },
    });
    setDeleteIndex(null);
  };

  return (
    <div className="space-y-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={quotes.map((q: any) => q.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {quotes.map((quote: any, index: number) => (
              <SortableItem key={quote.id || index} id={quote.id}>
                <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <QuoteIcon className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-semibold text-sm">Quote {index + 1}</h3>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteQuote(index)}
                      className="h-7 w-7 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`author-${index}`} className="text-sm required">Author</Label>
                    <Input
                      id={`author-${index}`}
                      value={quote.author || ""}
                      onChange={(e) => handleUpdateQuote(index, "author", e.target.value)}
                      placeholder="Author name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`text-${index}`} className="text-sm required">Quote Text</Label>
                    <Textarea
                      id={`text-${index}`}
                      value={quote.text || ""}
                      onChange={(e) => handleUpdateQuote(index, "text", e.target.value)}
                      placeholder=' "Enter quote here..." '
                      rows={3}
                      className={showErrors && !quote.text ? "border-destructive" : ""}
                    />
                  </div>

                  {/* Image Section */}
                  <div className="space-y-4">
                    <Label className="text-xs uppercase text-muted-foreground font-semibold">Author Image</Label>
                    {renderImageEditor({
                      field: `carousel-${index}`,
                      alt: quote.image?.alt || "",
                      isCircular: true,
                      onAltChange: (val) => handleUpdateQuote(index, "image", { ...(quote.image || {}), alt: val }),
                    })}
                    {quote.image?.url && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-destructive"
                        onClick={() => handleUpdateQuote(index, "image", undefined)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove Author Image
                      </Button>
                    )}
                  </div>
                </div>
              </SortableItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddQuote}
          disabled={quotes.length >= 10}
          className="h-9"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Quote
        </Button>
        {quotes.length >= 10 && (
          <span className="text-xs text-muted-foreground">Maximum 10 quotes allowed.</span>
        )}
      </div>

      <DeleteConfirmationModal
        open={deleteIndex !== null}
        onOpenChange={() => setDeleteIndex(null)}
        onConfirm={confirmDelete}
        itemType="quote"
      />
    </div>
  );
}

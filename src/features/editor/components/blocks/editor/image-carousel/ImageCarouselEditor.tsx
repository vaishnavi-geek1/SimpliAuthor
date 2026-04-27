"use client";

import { useEffect, useState } from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Trash2, PlusCircle, Image as ImageIcon } from "lucide-react";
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

interface ImageCarouselEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  showErrors?: boolean;
  renderImageEditor: (opts: {
    field?: "image" | string | number;
    alt: string;
    onAltChange: (val: string) => void;
  }) => React.ReactNode;
}

export default function ImageCarouselEditor({
  block,
  onBlockUpdate,
  showErrors = false,
  renderImageEditor,
}: ImageCarouselEditorProps) {
  const { toast } = useToast();
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const carouselItems = Array.isArray(block?.content?.items) ? block.content.items : [];

  useEffect(() => {
    if (!Array.isArray(block.content?.items) || block.content.items.length === 0) {
      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          items: [
            { id: `img-${crypto.randomUUID()}`, url: "/polar-lights-5858656_1280.jpg", alt: "", caption: "", fileId: null, orderIndex: 1 },
            { id: `img-${crypto.randomUUID()}`, url: "/polar-lights-5858656_1280.jpg", alt: "", caption: "", fileId: null, orderIndex: 2 },
          ],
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
      const oldIndex = carouselItems.findIndex((img: any) => img.id === active.id || img.url === active.id);
      const newIndex = carouselItems.findIndex((img: any) => img.id === over.id || img.url === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const newImages = arrayMove(carouselItems, oldIndex, newIndex).map((img, idx) => ({
          ...(img as object),
          orderIndex: idx + 1
        }));
        onBlockUpdate({
          ...block,
          content: { ...block.content, items: newImages },
        });
      }
    }
  };

  const handleAddImage = () => {
    if (carouselItems.length >= 10) {
      toast({
        variant: "destructive",
        title: "Maximum images reached",
        description: "You can add up to 10 images in the carousel.",
      });
      return;
    }

    const newImage = {
      id: `img-${crypto.randomUUID()}`,
      url: "/polar-lights-5858656_1280.jpg",
      alt: "",
      caption: "",
      fileId: null,
      orderIndex: carouselItems.length + 1,
    };
    onBlockUpdate({
      ...block,
      content: { ...block.content, items: [...carouselItems, newImage] },
    });
  };

  const handleUpdateImage = (index: number, val: string) => {
    const newItems = [...carouselItems];
    newItems[index] = { ...newItems[index], alt: val };
    onBlockUpdate({
      ...block,
      content: { ...block.content, items: newItems },
    });
  };

  const handleUpdateCaption = (index: number, val: string) => {
    const newItems = [...carouselItems];
    newItems[index] = { ...newItems[index], caption: val };
    onBlockUpdate({
      ...block,
      content: { ...block.content, items: newItems },
    });
  };

  const handleDeleteImage = (index: number) => {
    if (carouselItems.length <= 2) {
      toast({
        variant: "destructive",
        title: "Minimum images required",
        description: "Carousel must have at least 2 images.",
      });
      return;
    }
    setDeleteIndex(index);
  };

  const confirmDelete = () => {
    if (deleteIndex === null) return;
    const newImages = carouselItems
      .filter((_: any, i: number) => i !== deleteIndex)
      .map((img: any, idx: number) => ({
        ...(img as object),
        orderIndex: idx + 1
      }));
    onBlockUpdate({
      ...block,
      content: { ...block.content, items: newImages },
    });
    setDeleteIndex(null);
  };

  return (
    <div className="space-y-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={carouselItems.map((img: any) => img.id || img.url)} strategy={verticalListSortingStrategy}>
          <div className="space-y-4">
            {carouselItems.map((img: any, index: number) => (
              <SortableItem key={img.id || index} id={img.id || img.url}>
                <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      <h3 className="font-semibold text-sm">Image {index + 1}</h3>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteImage(index)}
                      className="h-7 w-7 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {renderImageEditor({
                      field: index,
                      alt: img.alt || "",
                      onAltChange: (val) => handleUpdateImage(index, val),
                    })}
                    <div className="space-y-2">
                      <Label htmlFor={`caption-${index}`} className="text-xs font-semibold">Caption (Optional)</Label>
                      <Input
                        id={`caption-${index}`}
                        value={img.caption || ""}
                        onChange={(e) => handleUpdateCaption(index, e.target.value)}
                        placeholder="Enter image caption..."
                        className="h-9"
                      />
                    </div>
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
          onClick={handleAddImage}
          disabled={carouselItems.length >= 10}
          className="h-9"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Image
        </Button>
        {carouselItems.length >= 10 && (
          <span className="text-xs text-muted-foreground">Maximum 10 images allowed.</span>
        )}
      </div>

      <DeleteConfirmationModal
        open={deleteIndex !== null}
        onOpenChange={() => setDeleteIndex(null)}
        onConfirm={confirmDelete}
        itemType="image"
      />
    </div>
  );
}

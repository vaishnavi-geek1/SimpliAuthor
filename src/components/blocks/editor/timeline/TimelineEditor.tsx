"use client";

import { useEffect, useState } from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Trash2,
  PlusCircle,
  Image as ImageIcon,
  Video,
  Globe,
  Upload,
  Sparkles,
  Library,
  MoreVertical,
  ChevronDown
} from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export default function TimelineEditor({
  block,
  onBlockUpdate,
  showErrors = false,
  onOpenImageLibrary,
  onOpenVideoLibrary,
}: {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  showErrors?: boolean;
  onOpenImageLibrary?: (index: number) => void;
  onOpenVideoLibrary?: (index: number) => void;
}) {
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const items = Array.isArray(block.content?.items) && block.content.items.length > 0
    ? block.content.items
    : [{
        id: `item-${Math.random().toString(36).substr(2, 9)}`,
        date: "",
        title: "",
        summary: "",
        orderIndex: 0,
        media: null
      }];

  useEffect(() => {
    if (!Array.isArray(block.content?.items) || block.content.items.length === 0) {
      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          items,
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item: any) => item.id === active.id);
      const newIndex = items.findIndex((item: any) => item.id === over.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      const reindexedItems = newItems.map((item: any, index: number) => ({ ...item, orderIndex: index }));

      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          items: reindexedItems,
        },
      });
    }
  };

  const handleAddItem = () => {
    const newItem = {
      id: `item-${Math.random().toString(36).substr(2, 9)}`,
      date: "",
      title: "",
      summary: "",
      orderIndex: items.length,
      media: null
    };
    onBlockUpdate({
      ...block,
      content: {
        ...block.content,
        items: [...items, newItem],
      },
    });
  };

  const handleUpdateItem = (index: number, field: string, value: any) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    onBlockUpdate({
      ...block,
      content: {
        ...block.content,
        items: updatedItems,
      },
    });
  };

  const handleDeleteItem = (index: number) => {
    if (items.length <= 1) {
      toast({
        variant: "destructive",
        title: "At least one item required",
        description: "Timeline must have at least one event.",
      });
      return;
    }
    setDeleteId(index);
  };

  const confirmDelete = () => {
    if (deleteId === null) return;
    const updatedItems = items.filter((_: any, i: number) => i !== deleteId);
    const reindexedItems = updatedItems.map((item: any, idx: number) => ({
      ...item,
      orderIndex: idx,
    }));
    onBlockUpdate({
      ...block,
      content: {
        ...block.content,
        items: reindexedItems,
      },
    });
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={items.map((i: any) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4">
            {items.map((item: any, index: number) => (
              <SortableItem key={item.id} id={item.id}>
                <div className="border rounded-lg p-5 space-y-4 bg-muted/20 relative group">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-primary">ITEM {index + 1}</h3>
                    <div className="flex items-center gap-2">
                       <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteItem(index)}
                        disabled={items.length <= 1}
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`date-${index}`} className="text-xs uppercase font-semibold">Date / Time</Label>
                      <Input
                        id={`date-${index}`}
                        placeholder="e.g. Oct 2023 or 20th Century"
                        value={item.date || ""}
                        onChange={(e) => handleUpdateItem(index, "date", e.target.value)}
                        className={cn(showErrors && !item.date && "border-destructive")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`title-${index}`} className="text-xs uppercase font-semibold text-label required">Event Title</Label>
                      <Input
                        id={`title-${index}`}
                        placeholder="What happened?"
                        value={item.title || ""}
                        onChange={(e) => handleUpdateItem(index, "title", e.target.value)}
                        className={cn(showErrors && !item.title && "border-destructive")}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`summary-${index}`} className="text-xs uppercase font-semibold">Summary</Label>
                    <Textarea
                      id={`summary-${index}`}
                      placeholder="Provide some details about this event..."
                      value={item.summary || ""}
                      onChange={(e) => handleUpdateItem(index, "summary", e.target.value)}
                      rows={3}
                    />
                  </div>

                  {/* Media Section Based on User Request */}
                  <div className="pt-4 border-t space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Label className="text-xs uppercase font-bold">Media</Label>
                        <p className="text-[11px] text-muted-foreground">Upload an image or video file, or embed something from the web.</p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 group-hover:border-primary/30 border border-transparent">
                            <ImageIcon className="h-4 w-4 mr-2" />
                            <ChevronDown className="h-3 w-3 opacity-50" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuItem onClick={() => toast({ title: "Local Upload", description: "This will trigger local file picker." })}>
                            <Upload className="mr-2 h-4 w-4" />
                            <span>Upload media</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast({ title: "AI Generation", description: "Coming soon to timeline!" })}>
                            <Sparkles className="mr-2 h-4 w-4" />
                            <span>Generate with AI</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onOpenImageLibrary?.(index)}>
                            <Library className="mr-2 h-4 w-4" />
                            <span>Search Content Library</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => toast({ title: "Web Link", description: "This will open a URL input." })}>
                            <Globe className="mr-2 h-4 w-4" />
                            <span>Embed from web</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {item.media?.url && (
                      <div className="relative aspect-video rounded-md overflow-hidden bg-black/5 border">
                        {item.media.type === 'video' ? (
                          <video src={item.media.url} className="w-full h-full object-cover" controls />
                        ) : (
                          <img src={item.media.url} alt="Preview" className="w-full h-full object-contain" />
                        )}
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleUpdateItem(index, "media", null)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SortableItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button
        type="button"
        variant="outline"
        className="w-full border-dashed py-6 hover:bg-primary/5 hover:border-primary/50"
        onClick={handleAddItem}
      >
        <PlusCircle className="mr-2 h-4 w-4" />
        Add Timeline Event
      </Button>

      <DeleteConfirmationModal
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        itemType="timeline event"
      />
    </div>
  );
}

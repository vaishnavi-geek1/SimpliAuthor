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
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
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

  const items = Array.isArray(block.content) && block.content.length > 0
    ? block.content
    : [{
        id: `item-${Math.random().toString(36).substr(2, 9)}`,
        date: "",
        title: "",
        description: "",
        orderIndex: 1,
        media: null
      }];


  useEffect(() => {
    if (!Array.isArray(block.content) || block.content.length === 0) {
      onBlockUpdate({
        ...block,
        content: items,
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
      const reindexedItems = newItems.map((item: any, index: number) => ({ ...item, orderIndex: index + 1 }));


      onBlockUpdate({
        ...block,
        content: reindexedItems,
      });
    }
  };

  const handleAddItem = () => {
    const newItem = {
      id: `item-${Math.random().toString(36).substr(2, 9)}`,
      date: "",
      title: "",
      description: "",
      orderIndex: items.length + 1,

      media: null
    };
    onBlockUpdate({
      ...block,
      content: [...items, newItem],
    });
  };

  const handleUpdateItem = (index: number, field: string, value: any) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    onBlockUpdate({
      ...block,
      content: updatedItems,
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
      orderIndex: idx + 1,
    }));

    onBlockUpdate({
      ...block,
      content: reindexedItems,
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
                    <Label htmlFor={`description-${index}`} className="text-xs uppercase font-semibold">Description</Label>
                    <div className="rounded-md border bg-background overflow-hidden min-h-[150px]">
                      <TinyMCEEditor
                        id={`description-${index}`}
                        tinymceScriptSrc="/tinymce/tinymce.min.js"
                        value={item.description || ""}
                        onEditorChange={(newValue) => handleUpdateItem(index, "description", newValue)}
                        init={{
                          license_key: "gpl",
                          height: 200,
                          menubar: false,
                          statusbar: false,
                          branding: false,
                          plugins: ["autolink", "lists", "link"],
                          toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist | link",
                          placeholder: "Provide some details about this event...",
                          content_style: 'body { font-family: Inter, system-ui; font-size: 14px; }',
                        }}
                      />
                    </div>
                  </div>

                  {/* Media Section Commented Out for Now
                  <div className="pt-4 border-t space-y-4">
                    ...
                  </div>
                  */}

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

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
  DragStartEvent,
  DragOverlay,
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

  const [activeId, setActiveId] = useState<string | null>(null);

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

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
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

  const handleDragCancel = () => {
    setActiveId(null);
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

  const stripHtml = (html: string) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const handleUpdateItem = (index: number, field: string, value: any) => {
    const updatedItems = [...items];
    let finalValue = value;

    // Enforce limits
    if (field === "date" && value.length > 100) finalValue = value.substring(0, 100);
    if (field === "title" && value.length > 120) finalValue = value.substring(0, 120);
    if (field === "description") {
      const plainText = stripHtml(value);
      if (plainText.length > 1000) {
        // This is a bit tricky with MCE, usually we let the counter show red or truncate
        // but simple truncation can break HTML. We'll allow the editor to handle it
        // but the counter will warn. For now, we'll strip if it's way over.
      }
    }

    updatedItems[index] = { ...updatedItems[index], [field]: finalValue };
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

  const activeItem = activeId ? items.find((it: any) => it.id === activeId) : null;

  return (
    <div className="space-y-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <SortableContext
          items={items.map((i: any) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-4">
            {items.map((item: any, index: number) => (
              <SortableItem key={item.id} id={item.id}>
                {item.id === activeId ? (
                  <div className="border border-dashed rounded-lg p-5 bg-muted/5 min-h-[300px] flex items-center justify-center text-muted-foreground italic text-sm">
                    Reordering {item.title || `Item ${index + 1}`}...
                  </div>
                ) : (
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

                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label htmlFor={`date-${index}`} className="text-xs uppercase font-semibold required">Date</Label>
                          <span className={cn("text-[10px]", (item.date?.length || 0) > 100 ? "text-destructive" : "text-muted-foreground")}>
                            {item.date?.length || 0} / 100
                          </span>
                        </div>
                        <Input
                          id={`date-${index}`}
                          placeholder="e.g. Oct 2023 or 20th Century"
                          value={item.date || ""}
                          onChange={(e) => handleUpdateItem(index, "date", e.target.value)}
                          className={cn(showErrors && !item.date && "border-destructive focus-visible:ring-destructive")}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label htmlFor={`title-${index}`} className="text-xs uppercase font-semibold text-label required">Event Title</Label>
                          <span className={cn("text-[10px]", (item.title?.length || 0) > 120 ? "text-destructive" : "text-muted-foreground")}>
                            {item.title?.length || 0} / 120
                          </span>
                        </div>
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
                      <div className="flex justify-between items-center">
                        <Label htmlFor={`description-${index}`} className="text-xs uppercase font-semibold required">Description</Label>
                        <span className={cn("text-[10px]", stripHtml(item.description || "").length > 1000 ? "text-destructive" : "text-muted-foreground")}>
                          {stripHtml(item.description || "").length} / 1000
                        </span>
                      </div>
                      <div className={cn(
                        "rounded-md border bg-background overflow-hidden min-h-[150px]",
                        showErrors && !stripHtml(item.description || "") && "border-destructive ring-1 ring-destructive"
                      )}>
                        <TinyMCEEditor
                          id={`description-${item.id}`}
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
                            font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                            placeholder: "Provide some details about this event...",
                            content_style: 'body { font-family: Inter, system-ui; font-size: 14px; }',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </SortableItem>
            ))}
          </div>
        </SortableContext>

        <DragOverlay adjustScale={false}>
          {activeItem ? (
            <div className="border rounded-lg p-5 space-y-4 bg-background shadow-2xl opacity-90 border-primary/50 cursor-grabbing w-full">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-primary uppercase">Moving Event</h3>
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="text-sm font-semibold">{activeItem.title || "Untitled Event"}</div>
                <div className="text-xs text-muted-foreground">{activeItem.date || "No date set"}</div>
                {activeItem.description && (
                  <div
                    className="text-xs text-muted-foreground line-clamp-3 italic bg-muted/20 p-2 rounded"
                    dangerouslySetInnerHTML={{ __html: activeItem.description }}
                  />
                )}
              </div>
            </div>
          ) : null}
        </DragOverlay>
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

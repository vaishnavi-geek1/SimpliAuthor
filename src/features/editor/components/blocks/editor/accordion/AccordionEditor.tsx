"use client";

import { useEffect, useState } from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2, PlusCircle } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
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

export default function AccordionEditor({
  block,
  onBlockUpdate,
  showErrors = false,
}: {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  showErrors?: boolean;
}) {
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [accordionStatus, setAccordionStatus] = useState("");


  const iconStyle = block.content?.iconStyle || "arrow-up-down";
  const iconPosition = block.content?.iconPosition || "left";
  const items =
    Array.isArray(block.content?.items) && block.content.items.length > 0
      ? block.content.items
      : Array.from({ length: 1 }).map((_, idx) => ({
        id: `item-${Math.random().toString(36).substr(2, 9)}-${idx}`,
        title: ``,
        description: ``,
        orderIndex: idx,
      }));

  // Ensure we start with 3 default items when an accordion is first created
  useEffect(() => {
    if (!Array.isArray(block.content?.items) || block.content.items.length === 0) {
      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          iconStyle,
          iconPosition,
          items,
        },
      });
    } else {
      // Ensure orderIndex exists for all items
      const needsIndex = block.content.items.some((item: any) => typeof item.orderIndex !== 'number');
      if (needsIndex) {
        const reindexed = block.content.items.map((item: any, idx: number) => ({ ...item, orderIndex: idx }));
        onBlockUpdate({
          ...block,
          content: { ...block.content, items: reindexed }
        });
      }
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

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item: any) => item.id === active.id);
      const newIndex = items.findIndex((item: any) => item.id === over.id);
      const newItems = arrayMove(items, oldIndex, newIndex);
      const reindexedItems = newItems.map((item: any, index: number) => ({ ...item, orderIndex: index }));

      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          iconStyle,
          iconPosition,
          items: reindexedItems,
        },
      });
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const handleAddItem = () => {
    if (items.length >= 10) {
      toast({
        variant: "destructive",
        title: "Maximum items reached",
        description: "You can add up to 10 accordion items.",
      });
      return;
    }

    const newItem = {
      id: `item-${Math.random().toString(36).substr(2, 9)}`,
      title: ``,
      description: ``,
      orderIndex: items.length,
    };
    onBlockUpdate({
      ...block,
      content: {
        ...block.content,
        iconStyle,
        iconPosition,
        items: [...items, newItem],
      },
    });
    setAccordionStatus(`Accordion item ${items.length + 1} added.`);
  };

  const handleUpdateItem = (
    index: number,
    field: "title" | "description",
    value: string
  ) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    onBlockUpdate({
      ...block,
      content: {
        ...block.content,
        iconStyle,
        iconPosition,
        items: updatedItems,
      },
    });
  };

  const handleDeleteItem = (index: number) => {
    if (items.length <= 1) {
      toast({
        variant: "destructive",
        title: "At least one item required",
        description: "Accordion must have at least one item.",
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
        iconStyle,
        iconPosition,
        items: reindexedItems,
      },
    });
    setAccordionStatus(`Accordion item ${deleteId + 1} deleted.`);
    setDeleteId(null);
  };

  const handleIconStyleChange = (value: string) => {
    onBlockUpdate({
      ...block,
      content: {
        ...block.content,
        iconStyle: value,
        iconPosition,
        items,
      },
    });
  };

  const handleIconPositionChange = (value: string) => {
    onBlockUpdate({
      ...block,
      content: {
        ...block.content,
        iconStyle,
        iconPosition: value,
        items,
      },
    });
  };

  return (
    <div className="space-y-4">
      <Label htmlFor="accordion" className="text-sm font-medium uppercase text-label sr-only">
        Accordion Configuration
      </Label>
      <div className="sr-only" aria-live="polite">
        {accordionStatus}
      </div>
      <Input
        id="accordion"
        name="accordion"
        className='hidden'
      />

      {/* Icon Settings */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="icon-style" className="text-sm">
            Icon Style
          </Label>
          <Select value={iconStyle} onValueChange={handleIconStyleChange}>
            <SelectTrigger id="icon-style">
              <SelectValue placeholder="Select icon style" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="arrow-up-down">Arrow Up / Down</SelectItem>
              <SelectItem value="plus-minus">Plus / Minus</SelectItem>
              {/* <SelectItem value="chevron">Chevron</SelectItem> */}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="icon-position" className="text-sm">
            Icon Position
          </Label>
          <Select value={iconPosition} onValueChange={handleIconPositionChange}>
            <SelectTrigger id="icon-position">
              <SelectValue placeholder="Select position" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="left">Left</SelectItem>
              <SelectItem value="right">Right</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Add Item Button */}


      {/* Accordion Items */}
      {items.length === 0 && (
        <div className="text-center text-sm text-muted-foreground py-8 border border-dashed rounded-md">
          No items yet. Click &quot;Add Item&quot; to create one.
        </div>
      )}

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
          <div className="space-y-2">
            {items.map((item: any, index: number) => {
              const titleEmpty = !String(item?.title ?? "").trim();
              const descEmpty = !String(item?.description ?? "").trim();

              return (
                <SortableItem key={item.id || index} id={item.id}>
                  {item.id === activeId ? (
                    <div className="border border-dashed rounded-lg p-4 bg-muted/5 min-h-[150px] flex items-center justify-center text-muted-foreground italic text-sm">
                      Reordering {item.title || `Item ${index + 1}`}...
                    </div>
                  ) : (
                    <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-sm">
                            Item {index + 1}
                          </h3>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Delete Item ${index + 1}`}
                          onClick={() => handleDeleteItem(index)}
                          disabled={items.length <= 1}
                          className="h-7 w-7 text-destructive hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label htmlFor={`title-${index}`} className="text-sm">
                            Title
                          </Label>
                          <span className="text-xs text-muted-foreground">
                            {(item.title || "").length}/100
                          </span>
                        </div>
                        <Input
                          id={`title-${index}`}
                          placeholder="Item title"
                          value={item.title || ""}
                          onChange={(e) =>
                            handleUpdateItem(index, "title", e.target.value)
                          }
                          className={
                            showErrors && titleEmpty
                              ? "border-destructive focus-visible:ring-destructive/30"
                              : ""
                          }
                          maxLength={100}
                        />
                        {showErrors && titleEmpty && (
                          <p className="text-xs text-destructive">
                            Title is required.
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor={`description-${index}`}
                          className="text-sm"
                        >
                          Description
                        </Label>
                        <TinyMCEEditor
                          id={`description-${item.id}`}
                          tinymceScriptSrc="/tinymce/tinymce.min.js"
                          value={item.description || ""}
                          onEditorChange={(content) =>
                            handleUpdateItem(index, "description", content)
                          }
                          init={{
                            license_key: "gpl",
                            height: 200,
                            max_height: 300,
                            menubar: false,
                            statusbar: false,
                            branding: false,
                            plugins: ["autolink", "lists"],
                            toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                            font_family_formats:
                              "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                            placeholder: "Item description",
                            content_style:
                              'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                          }}
                        />
                        {showErrors && descEmpty && (
                          <p className="text-xs text-destructive">
                            Description is required.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </SortableItem>
              );
            })}
          </div>
        </SortableContext>

        <DragOverlay adjustScale={false}>
          {activeId ? (
            (() => {
              const activeItem = items.find((it: any) => it.id === activeId);
              return activeItem ? (
                <div className="border rounded-lg p-4 space-y-3 bg-background shadow-2xl opacity-90 border-primary/50 cursor-grabbing w-full">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm text-primary">Moving Item</h3>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm font-semibold">{activeItem.title || "Untitled Item"}</div>
                    {activeItem.description && (
                      <div
                        className="text-xs text-muted-foreground line-clamp-3 italic bg-muted/20 p-2 rounded"
                        dangerouslySetInnerHTML={{ __html: activeItem.description }}
                      />
                    )}
                  </div>
                </div>
              ) : null;
            })()
          ) : null}
        </DragOverlay>
      </DndContext>
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddItem}
          disabled={items.length >= 10}
          className="h-8"
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Item
        </Button>
        {items.length >= 10 && (
          <span className="text-xs text-muted-foreground">
            Maximum 10 items allowed.
          </span>
        )}
      </div>

      <DeleteConfirmationModal
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        itemType="accordion item"
      />
    </div>
  );
}

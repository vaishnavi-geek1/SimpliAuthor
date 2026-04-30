"use client";

import { Block } from "@/types/course";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, GripVertical } from "lucide-react";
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
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";

interface ButtonStackItem {
  id: string; // Internal DnD ID
  buttonText: string;
  supportingText: string;
  actionType: string;
  destination: string;
  orderIndex: number;
}

import { BlockEditorProps } from "../registry";
import { useState, useEffect } from "react";

function SortableButtonItem({
  item,
  index,
  onUpdateItem,
  onRemoveItem,
  canRemove,
  moduleLessons = [],
  isLessonTemplate = false,
}: {
  item: ButtonStackItem;
  index: number;
  onUpdateItem: (id: string, updates: Partial<ButtonStackItem>) => void;
  onRemoveItem: (id: string) => void;
  canRemove: boolean;
  moduleLessons?: any[];
  isLessonTemplate?: boolean;
}) {
  // Find initial module if destination is already set
  const initialModuleId = moduleLessons?.find(m => 
    m.lessons?.some((l: any) => l.lessonId === item.destination)
  )?.moduleId;

  const [selectedModuleId, setSelectedModuleId] = useState<string | undefined>(initialModuleId);

  // Sync selectedModuleId if destination changes externally
  useEffect(() => {
    if (item.actionType === 'NAVIGATE_LESSON' && item.destination) {
      const modId = moduleLessons?.find(m => 
        m.lessons?.some((l: any) => l.lessonId === item.destination)
      )?.moduleId;
      if (modId) setSelectedModuleId(modId);
    }
  }, [item.destination, item.actionType, moduleLessons]);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 0,
  };

  const actionTypes = [
    { value: "WEB_LINK", label: "External Webpage" },
    { value: "INTERNAL_LINK", label: "Relative URL" },
    { value: "EMAIL", label: "Email Address" },
    ...(!isLessonTemplate ? [{ value: "NAVIGATE_LESSON", label: "Lesson Navigation" }] : []),
    { value: "EXIT_COURSE", label: "Exit Course (LMS Only)" },
  ];

  const getDestinationPlaceholder = () => {
    switch (item.actionType) {
      case "WEB_LINK":
        return "example.com";
      case "INTERNAL_LINK":
        return "/lessons/next-steps";
      case "EMAIL":
        return "support@example.com";
      case "NAVIGATE_LESSON":
        return "Select a lesson from dropdown";
      default:
        return "";
    }
  };

  const getDisplayValue = () => {
    const dest = item.destination || "";
    if (item.actionType === "WEB_LINK") {
      if (dest.startsWith("https://")) return dest.substring(8);
      if (dest.startsWith("http://")) return dest.substring(7);
    }
    if (item.actionType === "EMAIL") {
      if (dest.startsWith("mailto:")) return dest.substring(7);
    }
    return dest;
  };

  const handleDisplayValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (item.actionType === "WEB_LINK") {
      if (val.startsWith("https://")) val = val.substring(8);
      else if (val.startsWith("http://")) val = val.substring(7);
      onUpdateItem(item.id, { destination: `https://${val}` });
    } else if (item.actionType === "EMAIL") {
      if (val.startsWith("mailto:")) val = val.substring(7);
      onUpdateItem(item.id, { destination: `mailto://${val}` });
    } else {
      onUpdateItem(item.id, { destination: val });
    }
  };


  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "p-4 border rounded-xl bg-background shadow-sm space-y-4 relative group transition-all",
        isDragging && "opacity-50 ring-2 ring-primary"
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b pb-2">
        <div className="flex items-center gap-2">
          <div {...attributes} {...listeners} className="cursor-grab hover:text-primary transition-colors">
            <GripVertical className="h-4 w-4" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Button {index + 1}
          </span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onRemoveItem(item.id)}
          disabled={!canRemove}
          className="h-8 w-8 text-destructive hover:bg-destructive/10"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex justify-between items-center h-5">
            <Label className="text-xs flex items-center gap-1">
              Button Text <span className="text-destructive">*</span>
            </Label>
            <span className={cn(
              "text-[10px]",
              item.buttonText?.length >= 100 ? "text-destructive font-bold" : "text-muted-foreground"
            )}>
              {item.buttonText?.length || 0}/100
            </span>
          </div>
          <Input
            value={item.buttonText || ""}
            onChange={(e) => onUpdateItem(item.id, { buttonText: e.target.value.slice(0, 100) })}
            placeholder="Enter label..."
            className="h-9 text-sm"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center h-5">
            <Label className="text-xs flex items-center gap-1">
              Action Type <span className="text-destructive">*</span>
            </Label>
          </div>
          <Select
            value={item.actionType || "WEB_LINK"}
            onValueChange={(val) => onUpdateItem(item.id, { actionType: val, destination: "" })}
          >
            <SelectTrigger className="h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {actionTypes.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {item.actionType !== "EXIT_COURSE" && (
        <div className="space-y-2">
          <Label className="text-xs flex items-center gap-1">
            Destination <span className="text-destructive">*</span>
          </Label>
          {item.actionType === "NAVIGATE_LESSON" ? (
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">1. Select Module</Label>
                <Select
                  value={selectedModuleId || ""}
                  onValueChange={(val) => {
                    setSelectedModuleId(val);
                    onUpdateItem(item.id, { destination: "" }); // Reset lesson when module changes
                  }}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Choose a module..." />
                  </SelectTrigger>
                  <SelectContent>
                    {moduleLessons?.map((m: any) => (
                      <SelectItem key={m.moduleId} value={m.moduleId}>
                        {m.moduleTitle}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">2. Select Lesson</Label>
                <Select
                  value={item.destination || ""}
                  onValueChange={(val) => onUpdateItem(item.id, { destination: val })}
                  disabled={!selectedModuleId}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder={selectedModuleId ? "Choose a lesson..." : "Select a module first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {moduleLessons
                      ?.find((m: any) => m.moduleId === selectedModuleId)
                      ?.lessons?.map((l: any) => (
                        <SelectItem key={l.lessonId} value={l.lessonId}>
                          {l.lessonTitle}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : item.actionType === "WEB_LINK" || item.actionType === "EMAIL" ? (
            <div className="flex rounded-md border border-input bg-white overflow-hidden focus-within:ring-2 focus-within:ring-black focus-within:ring-offset-2 h-9">
              <span className="flex items-center px-3 border-r bg-muted text-muted-foreground text-xs select-none">
                {item.actionType === "WEB_LINK" ? "https://" : "mailto:"}
              </span>
              <Input
                value={getDisplayValue()}
                onChange={handleDisplayValueChange}
                placeholder={getDestinationPlaceholder()}
                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-full text-sm"
              />
            </div>
          ) : (
            <Input
              value={item.destination || ""}
              onChange={(e) => onUpdateItem(item.id, { destination: e.target.value })}
              placeholder={getDestinationPlaceholder()}
              className="h-9 text-sm"
            />
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-xs">Supporting Text (Optional)</Label>
        <Textarea
          value={item.supportingText || ""}
          onChange={(e) => onUpdateItem(item.id, { supportingText: e.target.value })}
          placeholder="Description text..."
          className="text-sm min-h-[60px]"
          rows={2}
        />
      </div>
    </div>
  );
}

export default function ButtonStackEditor({
  block,
  onBlockUpdate,
  moduleLessons = [],
  isLessonTemplate = false,
}: BlockEditorProps & { moduleLessons?: any[], isLessonTemplate?: boolean }) {
  const content = block.content || { buttons: [] };
  const buttons: ButtonStackItem[] = (content.buttons || content.items || []).map((b: any, idx: number) => ({
    ...b,
    id: b.id || `btn-${idx}`,
    orderIndex: b.orderIndex ?? idx
  })).sort((a: any, b: any) => a.orderIndex - b.orderIndex);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = buttons.findIndex((i: any) => i.id === active.id);
      const newIndex = buttons.findIndex((i: any) => i.id === over.id);
      const newButtons = arrayMove(buttons, oldIndex, newIndex).map((b: ButtonStackItem, idx: number) => ({
        ...b,
        orderIndex: idx
      }));
      onBlockUpdate({ ...block, content: { ...content, buttons: newButtons } });
    }
  };

  const handleUpdateItem = (id: string, updates: Partial<ButtonStackItem>) => {
    const newButtons = buttons.map((item: any) =>
      item.id === id ? { ...item, ...updates } : item
    );
    onBlockUpdate({ ...block, content: { ...content, buttons: newButtons } });
  };

  const handleRemoveItem = (id: string) => {
    if (buttons.length <= 1) return;
    const newButtons = buttons
      .filter((item: any) => item.id !== id)
      .map((b: any, idx: number) => ({ ...b, orderIndex: idx }));
    onBlockUpdate({ ...block, content: { ...content, buttons: newButtons } });
  };

  const handleAddItem = () => {
    const newItem: ButtonStackItem = {
      id: crypto.randomUUID(),
      buttonText: `Button ${buttons.length + 1}`,
      supportingText: "",
      actionType: "WEB_LINK",
      destination: "",
      orderIndex: buttons.length
    };
    onBlockUpdate({ ...block, content: { ...content, buttons: [...buttons, newItem] } });
  };

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h3 className="text-lg font-semibold">Button Stack</h3>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={buttons.map((i: any) => i.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-6">
            {buttons.map((item: any, index: number) => (
              <SortableButtonItem
                key={item.id}
                item={item}
                index={index}
                onUpdateItem={handleUpdateItem}
                onRemoveItem={handleRemoveItem}
                canRemove={buttons.length > 1}
                moduleLessons={moduleLessons}
                isLessonTemplate={isLessonTemplate}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <Button variant={"outline"} onClick={handleAddItem} size="sm" className="gap-2">
        <Plus className="h-4 w-4" />
        Add Button
      </Button>
      {/* <div className="pt-8 border-t space-y-4">
        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Learner Preview</Label>
        <div className="space-y-4 p-6 border rounded-xl bg-slate-50">
          {items.map((item: any) => (
            <div key={item.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-lg bg-white border shadow-sm">
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "text-slate-600 text-sm",
                  !item.supportingText && "italic text-slate-400"
                )}>
                  {item.supportingText || "No description provided"}
                </p>
              </div>
              <Button size="sm" className="md:w-32 truncate">
                {item.buttonText?.length > 20 ? `${item.buttonText.slice(0, 20)}...` : (item.buttonText || "Label")}
              </Button>
            </div>
          ))}
        </div>
      </div> */}
    </div>
  );
}

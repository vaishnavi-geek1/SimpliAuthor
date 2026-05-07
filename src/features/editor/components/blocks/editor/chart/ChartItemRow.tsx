"use client";

import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { GripVertical, Trash2 } from "lucide-react";
import { ChartColorPicker } from "./ChartColorPicker";
import { cn } from "@/lib/utils";
import { MAX_CHART_ITEM_TITLE_LENGTH, resolveChartColor } from "../../chart/chartUtils";

interface ChartItemRowProps {
  id: string;
  index: number;
  title: string;
  value: number;
  color?: string;
  isPie: boolean;
  showErrors: boolean;
  onUpdate: (patch: Partial<{ title: string; value: number; color: string }>) => void;
  onDelete: () => void;
  isOnlyItem: boolean;
}

export function ChartItemRow({
  id,
  index,
  title,
  value,
  color,
  isPie,
  showErrors,
  onUpdate,
  onDelete,
  isOnlyItem,
}: ChartItemRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  const labelEmpty = !String(title || "").trim();
  const valueInvalid = !Number.isFinite(Number(value));

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group flex items-center gap-3 p-2 rounded-lg border bg-card transition-colors",
        isDragging ? "shadow-lg border-primary/50 bg-accent/50 opacity-80" : "hover:border-primary/20"
      )}
    >
      {/* Reorder Handle */}
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-accent text-muted-foreground transition-colors"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {/* Inputs Section */}
      <div className="flex-1 grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <Input
            value={String(title || "").slice(0, MAX_CHART_ITEM_TITLE_LENGTH)}
            onChange={(e) =>
              onUpdate({ title: e.target.value.slice(0, MAX_CHART_ITEM_TITLE_LENGTH) })
            }
            onKeyDown={(e) => {
              if (e.key === " ") {
                e.stopPropagation();
              }
            }}
            placeholder="Item title"
            maxLength={MAX_CHART_ITEM_TITLE_LENGTH}
            className={cn(
              "h-9",
              showErrors && labelEmpty ? "border-destructive focus-visible:ring-destructive/30" : ""
            )}
          />
          {isPie && (
            <ChartColorPicker
              color={resolveChartColor(color, index)}
              onChange={(newColor) => onUpdate({ color: newColor })}
              className="shrink-0"
            />
          )}
        </div>

        <Input
          type="number"
          inputMode="numeric"
          min={isPie ? 0 : undefined}
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            const next = v === "" ? 0 : Number(v);
            const finalValue = isPie ? Math.max(0, next) : next;
            onUpdate({ value: Number.isFinite(finalValue) ? finalValue : 0 });
          }}
          placeholder="0"
          className={cn(
            "h-9",
            showErrors && valueInvalid
              ? "border-destructive focus-visible:ring-destructive/30"
              : ""
          )}
        />
      </div>

      {/* Delete Button at the end */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        onClick={onDelete}
        disabled={isOnlyItem}
        aria-label="Delete item"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

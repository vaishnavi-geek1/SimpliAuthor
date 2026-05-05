"use client";

import * as React from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle } from "lucide-react";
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
import {
  DEFAULT_CHART_COLORS,
  MAX_CHART_ITEMS,
} from "../../chart/chartUtils";
import { ChartItemRow } from "./ChartItemRow";
import { cn } from "@/lib/utils";

type ChartItem = { id: string; title: string; value: number; color?: string; orderIndex: number };

const ensureChartContent = (block: Block) => {
  const c = (block.content && typeof block.content === "object") ? block.content : {};
  const items = Array.isArray(c.items) ? c.items : [];
  const normalizedItems: ChartItem[] = items.map((it: any, idx: number) => ({
    id: String(it?.id || `chart-item-${Date.now()}-${idx}`),
    title: String(it?.title ?? it?.label ?? it?.name ?? `Item ${idx + 1}`).trim(),
    value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
    color: typeof it?.color === "string" ? it.color : DEFAULT_CHART_COLORS[idx % DEFAULT_CHART_COLORS.length],
    orderIndex: Number.isFinite(it?.orderIndex) ? it.orderIndex : idx + 1,
  }));

  return {
    chartTitle: typeof c.chartTitle === "string" ? c.chartTitle : (typeof c.title === "string" ? c.title : "Chart Title"),
    xAxisLabel: typeof c.xAxisLabel === "string" ? c.xAxisLabel : (typeof c.itemsLabel === "string" ? c.itemsLabel : "xaxis label"),
    yAxisLabel: typeof c.yAxisLabel === "string" ? c.yAxisLabel : (typeof c.valuesLabel === "string" ? c.valuesLabel : "yaxis label"),
    items:
      normalizedItems.length > 0
        ? normalizedItems
        : [
          { id: `chart-item-${crypto.randomUUID()}`, title: "Item 1", value: 42, orderIndex: 1 },
          { id: `chart-item-${crypto.randomUUID()}`, title: "Item 2", value: 81, orderIndex: 2 },
          { id: `chart-item-${crypto.randomUUID()}`, title: "Item 3", value: 17, orderIndex: 3 },
        ],
  };
};

export default function ChartEditor({
  block,
  onBlockUpdate,
  showErrors = false,
}: {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  showErrors?: boolean;
}) {
  const content = React.useMemo(() => ensureChartContent(block), [block]);

  React.useEffect(() => {
    const raw = block.content || {};
    const hasLegacyFields = 'title' in raw || 'itemsLabel' in raw || 'valuesLabel' in raw;
    const hasLegacyItems = Array.isArray(raw.items) && raw.items.some((it: any) => 'label' in it);

    if (!block.content || typeof block.content !== "object" || !Array.isArray((block.content as any).items) || hasLegacyFields || hasLegacyItems) {
      onBlockUpdate({ ...block, content });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.id]);

  const updateContent = (patch: Partial<typeof content>) => {
    onBlockUpdate({
      ...block,
      content: {
        ...content,
        ...patch,
      },
    });
  };

  const items: ChartItem[] = content.items;
  const maxItems = MAX_CHART_ITEMS;
  const isPie = block.type === "PIE_CHART" || block.type === "DISTRIBUTION_CHAT" || block.type === "pie-chart";

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((i) => i.id === active.id);
      const newIndex = items.findIndex((i) => i.id === over.id);
      const reordered = arrayMove(items, oldIndex, newIndex).map((item, idx) => ({
        ...item,
        orderIndex: idx + 1,
      }));
      updateContent({ items: reordered });
    }
  };

  const addItem = () => {
    if (items.length >= maxItems) return;
    updateContent({
      items: [
        ...items,
        {
          id: `chart-item-${crypto.randomUUID()}`,
          title: `Item ${items.length + 1}`,
          value: isPie ? 10 : 0,
          color: DEFAULT_CHART_COLORS[items.length % DEFAULT_CHART_COLORS.length],
          orderIndex: items.length + 1,
        },
      ],
    });
  };

  const deleteItem = (id: string) => {
    const next = items
      .filter((i) => i.id !== id)
      .map((item, idx) => ({ ...item, orderIndex: idx + 1 }));
    updateContent({
      items:
        next.length > 0
          ? next
          : [
            {
              id: `chart-item-${crypto.randomUUID()}`,
              title: "Item 1",
              value: 0,
              color: DEFAULT_CHART_COLORS[0],
              orderIndex: 1,
            },
          ],
    });
  };

  const updateItem = (id: string, patch: Partial<ChartItem>) => {
    updateContent({
      items: items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="chart-title" className="text-sm font-semibold tracking-tight">
          Chart Title <span className="text-destructive" aria-hidden="true">*</span>
        </Label>
        <Input
          id="chart-title"
          value={content.chartTitle}
          onChange={(e) => updateContent({ chartTitle: e.target.value })}
          placeholder="Chart Title"
          className={cn(
            "h-10 text-base font-medium border-primary/20 focus-visible:ring-primary/30",
            showErrors && !content.chartTitle?.trim() ? "border-destructive focus-visible:ring-destructive/30" : ""
          )}
        />
      </div>

      {!isPie && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="chart-items-label" className="text-sm font-semibold tracking-tight">
              X Axis Label
            </Label>
            <Input
              id="chart-items-label"
              value={content.xAxisLabel}
              onChange={(e) => updateContent({ xAxisLabel: e.target.value })}
              placeholder="X Axis Label"
              className="h-9 border-primary/20"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="chart-values-label" className="text-sm font-semibold tracking-tight">
              Y Axis Label
            </Label>
            <Input
              id="chart-values-label"
              value={content.yAxisLabel}
              onChange={(e) => updateContent({ yAxisLabel: e.target.value })}
              placeholder="Y Axis Label"
              className="h-9 border-primary/20"
            />
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 shrink-0" /> {/* Spacer for grip handle */}
          <div className="flex-1 grid grid-cols-2 gap-3 px-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            <div>
              Label <span className="text-destructive" aria-hidden="true">*</span>
            </div>
            <div>
              Value <span className="text-destructive" aria-hidden="true">*</span>
            </div>
          </div>
          <div className="w-8 shrink-0" /> {/* Spacer for delete button */}
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {items.map((it, index) => (
                <ChartItemRow
                  key={it.id}
                  id={it.id}
                  index={index}
                  title={it.title}
                  value={it.value}
                  color={it.color}
                  isPie={isPie}
                  showErrors={showErrors}
                  onUpdate={(patch) => updateItem(it.id, patch)}
                  onDelete={() => deleteItem(it.id)}
                  isOnlyItem={items.length <= 1}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <div className="flex items-center justify-between pt-2 border-t">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={addItem}
          disabled={items.length >= maxItems}
          className="gap-2"
        >
          <PlusCircle className="h-4 w-4" />
          Add Item
        </Button>
        {items.length >= maxItems && (
          <span className="text-[10px] font-medium text-muted-foreground uppercase bg-muted px-2 py-1 rounded">
            Maximum {maxItems} items reached
          </span>
        )}
      </div>
    </div>
  );
}

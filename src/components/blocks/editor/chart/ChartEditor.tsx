"use client";

import * as React from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, PlusCircle, ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DEFAULT_CHART_COLORS,
  resolveChartColor,
  MAX_CHART_ITEMS,
  MAX_CHART_ITEM_TITLE_LENGTH,
} from "../../chart/chartUtils";

type ChartItem = { id: string; label: string; value: number; color?: string };

const ensureChartContent = (block: Block) => {
  const c = (block.content && typeof block.content === "object") ? block.content : {};
  const items = Array.isArray(c.items) ? c.items : [];
  const normalizedItems: ChartItem[] = items.map((it: any, idx: number) => ({
    id: String(it?.id || `chart-item-${Date.now()}-${idx}`),
    label: String(it?.label ?? ""),
    value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
    color: typeof it?.color === "string" ? it.color : DEFAULT_CHART_COLORS[idx % DEFAULT_CHART_COLORS.length],
  }));

  return {
    title: typeof c.title === "string" ? c.title : "Chart Title",
    itemsLabel: typeof c.itemsLabel === "string" ? c.itemsLabel : "Items",
    valuesLabel: typeof c.valuesLabel === "string" ? c.valuesLabel : "Values",
    items:
      normalizedItems.length > 0
        ? normalizedItems
        : [
            { id: `chart-item-${crypto.randomUUID()}`, label: "Item 1", value: 42 },
            { id: `chart-item-${crypto.randomUUID()}`, label: "Item 2", value: 81 },
            { id: `chart-item-${crypto.randomUUID()}`, label: "Item 3", value: 17 },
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
    // Ensure content shape is always present when block is first created / migrated.
    if (!block.content || typeof block.content !== "object" || !Array.isArray((block.content as any).items)) {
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
  const isPie = block.type === "pie-chart";

  const addItem = () => {
    if (items.length >= maxItems) return;
    updateContent({
      items: [
        ...items,
        {
          id: `chart-item-${crypto.randomUUID()}`,
          label: `Item ${items.length + 1}`,
          value: isPie ? 10 : 0,
          color: DEFAULT_CHART_COLORS[items.length % DEFAULT_CHART_COLORS.length],
        },
      ],
    });
  };

  const deleteItem = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    updateContent({
      items:
        next.length > 0
          ? next
          : [
              {
                id: `chart-item-${crypto.randomUUID()}`,
                label: "Item 1",
                value: 0,
                color: DEFAULT_CHART_COLORS[0],
              },
            ],
    });
  };

  const updateItem = (id: string, patch: Partial<ChartItem>) => {
    updateContent({
      items: items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    });
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const nextItems = [...items];
    const current = nextItems[index];
    nextItems[index] = nextItems[nextIndex];
    nextItems[nextIndex] = current;
    updateContent({ items: nextItems });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="chart-title" className="text-sm">
          Chart Title
        </Label>
        <Input
          id="chart-title"
          value={content.title}
          onChange={(e) => updateContent({ title: e.target.value })}
          placeholder="Bar Chart Title"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="chart-items-label" className="text-sm">
            Items Label
          </Label>
          <Input
            id="chart-items-label"
            value={content.itemsLabel}
            onChange={(e) => updateContent({ itemsLabel: e.target.value })}
            placeholder="Items"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="chart-values-label" className="text-sm">
            Values Label
          </Label>
          <Input
            id="chart-values-label"
            value={content.valuesLabel}
            onChange={(e) => updateContent({ valuesLabel: e.target.value })}
            placeholder="Values"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="text-sm font-medium text-muted-foreground">{content.itemsLabel}</div>
        <div className="text-sm font-medium text-muted-foreground">{content.valuesLabel}</div>

        {items.map((it, index) => {
          const labelEmpty = !String(it.label || "").trim();
          const valueInvalid = !Number.isFinite(Number(it.value));

          return (
            <React.Fragment key={it.id}>
              <div className="flex items-center gap-2">
                <Input
                  value={String(it.label || "").slice(0, MAX_CHART_ITEM_TITLE_LENGTH)}
                  onChange={(e) =>
                    updateItem(it.id, { label: e.target.value.slice(0, MAX_CHART_ITEM_TITLE_LENGTH) })
                  }
                  placeholder="Item label"
                  maxLength={MAX_CHART_ITEM_TITLE_LENGTH}
                  className={cn(
                    showErrors && labelEmpty ? "border-destructive focus-visible:ring-destructive/30" : ""
                  )}
                />
                {isPie && (
                  <Input
                    type="color"
                    value={resolveChartColor(it.color, index)}
                    onChange={(e) => updateItem(it.id, { color: e.target.value })}
                    className="h-9 w-12 p-1"
                    aria-label="Slice color"
                  />
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => moveItem(index, -1)}
                  disabled={index === 0}
                  aria-label="Move item up"
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => moveItem(index, 1)}
                  disabled={index === items.length - 1}
                  aria-label="Move item down"
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => deleteItem(it.id)}
                  aria-label="Delete item"
                  disabled={items.length <= 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <Input
                inputMode="numeric"
                value={String(it.value)}
                onChange={(e) => {
                  const v = e.target.value;
                  const next = v === "" ? 0 : Number(v);
                  updateItem(it.id, { value: Number.isFinite(next) ? next : 0 });
                }}
                placeholder="0"
                className={cn(
                  showErrors && (valueInvalid || labelEmpty)
                    ? "border-destructive focus-visible:ring-destructive/30"
                    : ""
                )}
              />
            </React.Fragment>
          );
        })}
      </div>

      <div className="flex items-center gap-4">
        <Button type="button" variant="outline" size="sm" onClick={addItem} disabled={items.length >= maxItems}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Item
        </Button>
        {items.length >= maxItems && (
          <span className="text-xs text-muted-foreground">Maximum {maxItems} items allowed.</span>
        )}
      </div>
    </div>
  );
}

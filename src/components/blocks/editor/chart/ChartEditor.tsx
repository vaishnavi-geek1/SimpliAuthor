"use client";

import * as React from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type ChartItem = { id: string; label: string; value: number };

const ensureChartContent = (block: Block) => {
  const c = (block.content && typeof block.content === "object") ? block.content : {};
  const items = Array.isArray(c.items) ? c.items : [];
  const normalizedItems: ChartItem[] = items.map((it: any, idx: number) => ({
    id: String(it?.id || `chart-item-${Date.now()}-${idx}`),
    label: String(it?.label ?? ""),
    value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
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
  const maxItems = 10;

  const addItem = () => {
    if (items.length >= maxItems) return;
    updateContent({
      items: [
        ...items,
        { id: `chart-item-${crypto.randomUUID()}`, label: `Item ${items.length + 1}`, value: 0 },
      ],
    });
  };

  const deleteItem = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    updateContent({
      items: next.length > 0 ? next : [{ id: `chart-item-${crypto.randomUUID()}`, label: "Item 1", value: 0 }],
    });
  };

  const updateItem = (id: string, patch: Partial<ChartItem>) => {
    updateContent({
      items: items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    });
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

        {items.map((it) => {
          const labelEmpty = !String(it.label || "").trim();
          const valueInvalid = !Number.isFinite(Number(it.value));

          return (
            <React.Fragment key={it.id}>
              <div className="flex items-center gap-2">
                <Input
                  value={it.label}
                  onChange={(e) => updateItem(it.id, { label: e.target.value })}
                  placeholder="Item label"
                  className={cn(
                    showErrors && labelEmpty ? "border-destructive focus-visible:ring-destructive/30" : ""
                  )}
                />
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

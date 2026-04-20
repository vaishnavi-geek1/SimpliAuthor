"use client";

export type ChartKind = "bar-chart" | "line-chart" | "pie-chart";

export type ChartItem = {
  id: string;
  label: string;
  value: number;
  color?: string;
};

export type ChartContent = {
  title: string;
  itemsLabel: string;
  valuesLabel: string;
  items: ChartItem[];
};

export const MAX_CHART_ITEMS = 13;
export const MIN_CHART_ITEMS = 1;
export const MAX_CHART_ITEM_TITLE_LENGTH = 30;

export const DEFAULT_CHART_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export const DEFAULT_CHART_PICKER_COLORS = [
  "#f97316",
  "#ef4444",
  "#991b1b",
  "#9b59b6",
  "#7c0a90",
  "#4b0055",
  "#4a90d9",
  "#2468b3",
  "#0b3d75",
  "#2ca58d",
  "#0a7a62",
  "#0a6d59",
];

export const resolveChartColor = (rawColor: unknown, index: number) => {
  if (typeof rawColor !== "string" || rawColor.trim().length === 0) {
    return DEFAULT_CHART_PICKER_COLORS[index % DEFAULT_CHART_PICKER_COLORS.length];
  }
  const color = rawColor.trim();
  if (color.includes("var(--chart-")) {
    return DEFAULT_CHART_PICKER_COLORS[index % DEFAULT_CHART_PICKER_COLORS.length];
  }
  return color;
};

const fallbackItems = (): ChartItem[] => [
  { id: `chart-item-${crypto.randomUUID()}`, label: "Item 1", value: 42 },
  { id: `chart-item-${crypto.randomUUID()}`, label: "Item 2", value: 81 },
  { id: `chart-item-${crypto.randomUUID()}`, label: "Item 3", value: 17 },
];

export const normalizeChartContent = (raw: any): ChartContent => {
  const c = raw && typeof raw === "object" ? raw : {};
  const items = Array.isArray(c.items) ? c.items : [];
  const normalized: ChartItem[] = items.map((it: any, idx: number) => ({
    id: String(it?.id || `chart-item-${crypto.randomUUID()}-${idx}`),
    label: String(it?.label ?? it?.name ?? ""),
    value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
    color: typeof it?.color === "string" && it.color.trim() ? it.color : undefined,
  }));

  return {
    title: typeof c.title === "string" ? c.title : "Chart Title",
    itemsLabel: typeof c.itemsLabel === "string" ? c.itemsLabel : "Items",
    valuesLabel: typeof c.valuesLabel === "string" ? c.valuesLabel : "Values",
    items: normalized.length > 0 ? normalized.slice(0, MAX_CHART_ITEMS) : fallbackItems(),
  };
};

export const toValidChartData = (items: ChartItem[]) => {
  return (Array.isArray(items) ? items : [])
    .map((it, idx) => ({
      id: String(it?.id || `chart-item-${idx}`),
      name: String(it?.label ?? "").trim(),
      value: Number(it?.value),
      color: it?.color,
    }))
    .filter((it) => it.name.length > 0 && it.name.length <= MAX_CHART_ITEM_TITLE_LENGTH && Number.isFinite(it.value));
};

export const truncateLabel = (label: string, max = MAX_CHART_ITEM_TITLE_LENGTH) => {
  if (label.length <= max) return label;
  return `${label.slice(0, Math.max(0, max - 1))}…`;
};


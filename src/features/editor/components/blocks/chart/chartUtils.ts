"use client";

export type ChartKind = "bar-chart" | "line-chart" | "pie-chart" | "BAR_CHART" | "LINE_CHART" | "PIE_CHART" | "TREND_CHAT" | "DISTRIBUTION_CHAT";

export type ChartItem = {
  id: string;
  title: string;
  value: number;
  color?: string;
  orderIndex: number;
};

export type ChartContent = {
  chartTitle: string;
  xAxisLabel: string;
  yAxisLabel: string;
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
  { id: `chart-item-${crypto.randomUUID()}`, title: "Item 1", value: 42, orderIndex: 1 },
  { id: `chart-item-${crypto.randomUUID()}`, title: "Item 2", value: 81, orderIndex: 2 },
  { id: `chart-item-${crypto.randomUUID()}`, title: "Item 3", value: 17, orderIndex: 3 },
];

export const normalizeChartContent = (raw: any): ChartContent => {
  const c = raw && typeof raw === "object" ? raw : {};
  const items = Array.isArray(c.items) ? c.items : [];
  const normalized: ChartItem[] = items.map((it: any, idx: number) => ({
    id: String(it?.id || `chart-item-${crypto.randomUUID()}-${idx}`),
    title: String(it?.title ?? it?.label ?? it?.name ?? `Item ${idx + 1}`).trim(),
    value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
    color: typeof it?.color === "string" && it.color.trim() ? it.color : undefined,
    orderIndex: Number.isFinite(it?.orderIndex) ? it.orderIndex : idx + 1,
  }));

  return {
    chartTitle: typeof c.chartTitle === "string" ? c.chartTitle : (typeof c.title === "string" ? c.title : "Chart Title"),
    xAxisLabel: typeof c.xAxisLabel === "string" ? c.xAxisLabel : (typeof c.itemsLabel === "string" ? c.itemsLabel : "Items"),
    yAxisLabel: typeof c.yAxisLabel === "string" ? c.yAxisLabel : (typeof c.valuesLabel === "string" ? c.valuesLabel : "Values"),
    items: normalized.length > 0 ? normalized.slice(0, MAX_CHART_ITEMS) : fallbackItems(),
  };
};

export const toValidChartData = (items: ChartItem[]) => {
  return (Array.isArray(items) ? items : [])
    .map((it, idx) => ({
      id: String(it?.id || `chart-item-${idx}`),
      name: String(it?.title ?? "").trim(),
      title: String(it?.title ?? "").trim(),
      value: Number(it?.value),
      color: it?.color,
      orderIndex: it.orderIndex || idx + 1,
    }))
    .filter((it) => it.title.length > 0 && it.title.length <= MAX_CHART_ITEM_TITLE_LENGTH && Number.isFinite(it.value));
};

export const truncateLabel = (label: string, max = MAX_CHART_ITEM_TITLE_LENGTH) => {
  if (label.length <= max) return label;
  return `${label.slice(0, Math.max(0, max - 1))}…`;
};

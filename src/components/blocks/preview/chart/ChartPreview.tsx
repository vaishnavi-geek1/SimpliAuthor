"use client";

import * as React from "react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Tooltip } from "recharts";
import { cn } from "@/lib/utils";
import { DEFAULT_CHART_COLORS, MAX_CHART_ITEM_TITLE_LENGTH, resolveChartColor } from "../../chart/chartUtils";

type ChartKind = "bar-chart" | "line-chart" | "pie-chart";

export default function ChartPreview({
  type,
  content,
  className,
}: {
  type: ChartKind;
  content: any;
  className?: string;
}) {
  const title = typeof content?.title === "string" ? content.title : "Chart";
  const items = Array.isArray(content?.items) ? content.items : [];
  const data = items
    .map((it: any, idx: number) => ({
      id: String(it?.id || `chart-item-${idx}`),
      name: String(it?.label ?? `Item ${idx + 1}`).trim(),
      value: Number(it?.value),
      color: resolveChartColor(it?.color || DEFAULT_CHART_COLORS[idx % DEFAULT_CHART_COLORS.length], idx),
    }))
    .filter((it: any) => it.name.length > 0 && it.name.length <= MAX_CHART_ITEM_TITLE_LENGTH && Number.isFinite(it.value));

  const pieData = data.filter((it: any) => it.value > 0);
  const pieLegendData = data;
  const truncate = (s: string, max = 28) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
  const isPie = type === "pie-chart";

  return (
    <div className={cn("my-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4", className)}>
      <div className="text-center font-semibold mb-4">{title}</div>
      {!isPie && (
        <div className="w-full h-64">
          <ResponsiveContainer>
            {type === "bar-chart" ? (
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
              </BarChart>
            ) : (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="linear" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={2} dot />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
      {isPie && (
        pieData.length > 0 ? (
          <div className="mt-2 grid grid-cols-1 lg:grid-cols-[420px_240px] gap-3 lg:gap-4 items-center justify-center">
            <div className="h-[360px] w-full min-w-0 lg:w-[420px]">
              <ResponsiveContainer>
                <PieChart>
                  <Tooltip formatter={(value: any, _name: any, payload: any) => [String(value), payload?.payload?.name || "Item"]} />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={145}
                    label={({ value }) => `${value}`}
                    labelLine={false}
                  >
                    {pieData.map((entry: any, i: number) => (
                      <Cell key={entry.id || i} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full max-w-[240px] max-h-[360px] overflow-y-auto pr-1 space-y-3">
              {pieLegendData.map((item: any, i: number) => (
                <div key={item.id || i} className="flex items-center gap-3 text-sm text-foreground font-medium leading-5">
                  <span className="inline-block h-4 w-4 rounded-[3px] shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="break-words whitespace-normal" title={item.name}>{truncate(item.name, 40)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-3 h-16 w-full rounded-md border border-dashed flex items-center justify-center text-sm text-muted-foreground">
            No valid pie data to render.
          </div>
        )
      )}
    </div>
  );
}


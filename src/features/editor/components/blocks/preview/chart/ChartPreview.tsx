"use client";

import * as React from "react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Tooltip } from "recharts";
import { cn } from "@/lib/utils";
import { DEFAULT_CHART_COLORS, MAX_CHART_ITEM_TITLE_LENGTH, resolveChartColor, type ChartKind } from "../../chart/chartUtils";

export default function ChartPreview({
  type,
  content,
  className,
}: {
  type: ChartKind;
  content: any;
  className?: string;
}) {
  const chartTitle = typeof content?.chartTitle === "string" ? content.chartTitle : (typeof content?.title === "string" ? content.title : "Chart");
  const xAxisLabel = typeof content?.xAxisLabel === "string" ? content.xAxisLabel : (typeof content?.itemsLabel === "string" ? content.itemsLabel : "");
  const yAxisLabel = typeof content?.yAxisLabel === "string" ? content.yAxisLabel : (typeof content?.valuesLabel === "string" ? content.valuesLabel : "");
  const items = Array.isArray(content?.items) ? content.items : [];
  const data = items
    .map((it: any, idx: number) => ({
      id: String(it?.id || `chart-item-${idx}`),
      name: String(it?.title ?? it?.label ?? it?.name ?? `Item ${idx + 1}`).trim(),
      value: Number(it?.value),
      color: resolveChartColor(it?.color || DEFAULT_CHART_COLORS[idx % DEFAULT_CHART_COLORS.length], idx),
      orderIndex: Number(it?.orderIndex || idx + 1),
    }))
    .filter((it: any) => it.name.length > 0 && it.name.length <= MAX_CHART_ITEM_TITLE_LENGTH && Number.isFinite(it.value))
    .sort((a: any, b: any) => a.orderIndex - b.orderIndex);

  const pieData = data.filter((it: any) => it.value > 0);
  const pieLegendData = data;
  const truncate = (s: string, max = 28) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);
  const isPie = type === "PIE_CHART" || type === "pie-chart" || type === "DISTRIBUTION_CHAT";

  return (
    <div className={cn("my-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4", className)}>
      <p className="font-medium text-foreground break-all whitespace-normal mb-4 text-center">{chartTitle}</p>
      {!isPie && (
        <div className="w-full flex gap-2">
          {/* Y-axis label — rendered as HTML, vertically rotated */}
          {yAxisLabel && (
            <div className="flex items-center justify-center shrink-0" style={{ width: 28 }}>
              <span
                className="text-xs font-semibold text-muted-foreground text-center whitespace-normal break-words leading-tight"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', maxHeight: 260 }}
              >
                {yAxisLabel}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0 flex flex-col">
            {/* Chart */}
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={320}>
                {type === "bar-chart" || type === "BAR_CHART" ? (
                  <BarChart data={data} margin={{ top: 20, right: 20, left: 10, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 10, angle: -45, textAnchor: 'end' }} 
                      interval={0}
                      height={60}
                      tickFormatter={(val) => truncate(val, 15)}
                    />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      formatter={(value: any) => [value, "Value"]}
                    />
                    <Bar dataKey="value" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <LineChart data={data} margin={{ top: 20, right: 20, left: 10, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 10, angle: -45, textAnchor: 'end' }} 
                      interval={0}
                      height={60}
                      tickFormatter={(val) => truncate(val, 15)}
                      padding={{ left: 20, right: 20 }}
                    />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      formatter={(value: any) => [value, "Value"]}
                    />
                    <Line type="monotone" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={3} dot={{ r: 5, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 7 }} />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
            {/* X-axis label — rendered as HTML, wraps and centers */}
            {xAxisLabel && (
              <p className="text-xs font-semibold text-muted-foreground text-center mt-1 break-words whitespace-normal leading-snug px-4">
                {xAxisLabel}
              </p>
            )}
          </div>
        </div>
      )}
      {isPie && (
        pieData.length > 0 ? (
          <div className="mt-2 grid grid-cols-1 lg:grid-cols-[500px_1fr] gap-6 items-center justify-items-start">
            <div className="h-[300px] sm:h-[400px] lg:h-[450px] w-full min-w-0 lg:w-[500px]">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Tooltip formatter={(value: any, _name: any, payload: any) => [String(value), payload?.payload?.name || "Item"]} />
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius="80%"
                    innerRadius={0}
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
            <div className="w-full max-w-[300px] max-h-[450px] overflow-y-auto pr-2 space-y-4 py-4">
              {pieLegendData.map((item: any, i: number) => (
                <div key={item.id || i} className="flex items-center gap-4 text-sm text-foreground font-semibold leading-5 group transition-all">
                  <span
                    className="inline-block h-5 w-5 rounded-sm shrink-0 shadow-sm border border-black/5"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="break-words whitespace-normal group-hover:text-primary transition-colors" title={item.name}>
                    {truncate(item.name, 50)}
                  </span>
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


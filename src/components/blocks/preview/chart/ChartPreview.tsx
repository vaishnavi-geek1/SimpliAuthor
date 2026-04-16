"use client";

import * as React from "react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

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
  const data = items.map((it: any, idx: number) => ({
    name: String(it?.label ?? `Item ${idx + 1}`),
    value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
  }));

  const colors = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
    "hsl(var(--chart-3))",
    "hsl(var(--chart-4))",
    "hsl(var(--chart-5))",
  ];

  return (
    <div className={cn("my-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4", className)}>
      <div className="text-center font-semibold mb-4">{title}</div>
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
          ) : type === "line-chart" ? (
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="hsl(var(--chart-1))" strokeWidth={2} dot />
            </LineChart>
          ) : (
            <PieChart>
              <Tooltip />
              <Pie data={data} dataKey="value" nameKey="name" outerRadius={90}>
                {data.map((_, i) => (
                  <Cell key={i} fill={colors[i % colors.length]} />
                ))}
              </Pie>
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}


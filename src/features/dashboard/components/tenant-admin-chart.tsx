'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ChartTooltip } from 'recharts';

const COLORS = ['#0F172A', '#F59E0B', '#10B981', '#EF4444'];

interface TenantAdminChartProps {
  chartData: { name: string; value: number }[];
}

export default function TenantAdminChart({ chartData }: TenantAdminChartProps) {
  if (!chartData.length || !chartData.some(d => d.value > 0)) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        No usage data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={180}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={40}
          outerRadius={60}
          fill="#8884d8"
          paddingAngle={0}
          dataKey="value"
          strokeWidth={0}
        >
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <ChartTooltip />
      </PieChart>
    </ResponsiveContainer>
  );
}

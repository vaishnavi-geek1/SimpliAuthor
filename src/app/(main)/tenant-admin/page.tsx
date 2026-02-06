"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { BookOpen, BarChart3, FilePlus2, Wand2, Image as ImageIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function TenantAdminDashboard() {
  // Static data for the chart
  const data = [
    { name: 'Courses', value: 400 },
    { name: 'Templates', value: 300 },
    { name: 'Images', value: 300 },
    { name: 'Other', value: 200 },
  ];

  const COLORS = ['#0F172A', '#F59E0B', '#10B981', '#EF4444'];

  return (
    <div className="container-fluid mx-auto p-4 md:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          A summary of your creative work and usage.
        </p>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Overview</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Course Templates</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lesson Templates</CardTitle>
              <FilePlus2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">3</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* AI Usage */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Usage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Wand2 className="h-4 w-4" />
                <span>AI Generated Courses</span>
              </div>
              <span className="font-bold">0</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ImageIcon className="h-4 w-4" />
                <span>AI Generated Images</span>
              </div>
              <span className="font-bold">3</span>
            </div>
          </CardContent>
        </Card>

        {/* Feature Usage Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Feature Usage</CardTitle>
            <p className="text-xs text-muted-foreground">How you're using the platform.</p>
          </CardHeader>
          <CardContent>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    fill="#8884d8"
                    paddingAngle={0}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subscription Details</CardTitle>
            <p className="text-xs text-muted-foreground">Your current plan and usage.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Current Plan</span>
              <div className="font-bold text-lg">FREE</div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">AI Credits</span>
              </div>
              <Progress value={(1250 / 5000) * 100} className="h-2" />
              <div className="text-right text-xs text-muted-foreground">
                1,250 / 5,000 used
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Subscription Expires</span>
              <div className="font-medium">February 6, 2027</div>
            </div>
            <Button className="w-full" variant="default">
              Manage Subscription
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

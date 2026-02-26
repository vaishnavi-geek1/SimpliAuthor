"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { BookOpen, BarChart3, FilePlus2, Wand2, Image as ImageIcon, Sparkles, ExternalLink } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as ChartTooltip } from 'recharts';
import { useEffect, useState } from 'react';
import { getDashboardSummary } from '@/lib/dashboard';
import { DashboardData } from '@/types/dashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useCookie } from '@/hooks/use-cookie';
import { useWorkspaceAiConfig } from '@/hooks/use-ai-config';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';

export default function TenantAdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const [workspaceId] = useCookie<string | null>('workspaceId', null);
  const { data: aiConfig } = useWorkspaceAiConfig(workspaceId);
  const isExternalModel = aiConfig && Object.keys(aiConfig).length > 0 && aiConfig[Object.keys(aiConfig)[0]]?.source === 'useCustomKey';

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await getDashboardSummary();
        if (response.success) {
          setData(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const chartData = data?.featureUsage.items.map(item => ({
    name: item.label,
    value: item.usedCount
  })) || [];

  const COLORS = ['#0F172A', '#F59E0B', '#10B981', '#EF4444'];


  if (isLoading) {
    return <DashboardSkeleton />;
  }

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
              <div className="text-2xl font-bold">{data?.overview.totalCourses}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Course Templates</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.overview.courseTemplates}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lesson Templates</CardTitle>
              <FilePlus2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{data?.overview.lessonTemplates}</div>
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
              <span className="font-bold">{data?.aiUsage.generatedCourses}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ImageIcon className="h-4 w-4" />
                <span>AI Generated Images</span>
              </div>
              <span className="font-bold">{data?.aiUsage.generatedImages}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4" />
                <span>AI Generated Text Enhancements</span>
              </div>
              <span className="font-bold">{data?.aiUsage.generatedTextEnhancements || 0}</span>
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
              {chartData.length > 0 && chartData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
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
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                  No usage data available
                </div>
              )}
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
              <div className="font-bold text-lg">{data?.subscription.planName}</div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground flex items-center gap-1">
                  AI Credits
                  {isExternalModel && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>You are using an external OpenAI model. Usage is billed by OpenAI.<br />Platform credits are not consumed.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </span>
                {isExternalModel && (
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-none">
                    {/* <ExternalLink className="mr-1.5 h-3.5 w-3.5" /> */}
                    External Model
                  </Badge>
                )}
              </div>
              <Progress
                value={(() => {
                  const used = data?.subscription.usedBalance || 0;
                  const total = data?.subscription.totalBalance || 1; // Avoid division by zero
                  return (used / total) * 100;
                })()}
                className="h-2"
                indicatorClassName={(() => {
                  const used = data?.subscription.usedBalance || 0;
                  const total = data?.subscription.totalBalance || 1;
                  const percentage = (used / total) * 100;

                  if (percentage < 50) return "bg-green-500";
                  if (percentage <= 89) return "bg-yellow-500";
                  return "bg-red-500";
                })()}
              />
              <div className="flex justify-end text-xs text-muted-foreground">
                {/* <span>
                  {(() => {
                    const used = data?.subscription.usedBalance || 0;
                    const total = data?.subscription.totalBalance || 1;
                    const percentage = (used / total) * 100;
                    return `${percentage.toFixed(1)}%`;
                  })()}
                </span> */}
                <span>
                  ${data?.subscription.usedBalance} / ${data?.subscription.totalBalance} used
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Subscription Expires</span>
              <div className="font-medium">
                {data?.subscription.expiryDate ? format(new Date(data.subscription.expiryDate), 'MMMM d, yyyy') : 'N/A'}
              </div>
            </div>
            <Button onClick={() => {
              router.push('/subscriptions')
            }} className="w-full" variant="default">
              Manage Subscription
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="container-fluid mx-auto p-4 md:p-8 space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-72" />
      </div>

      <div className="space-y-4">
        <Skeleton className="h-7 w-32" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-32 mb-2" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

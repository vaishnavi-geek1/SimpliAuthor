// 'use client';

// import { useEffect, useState } from 'react';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { BarChart, CartesianGrid, XAxis, YAxis, Bar, LineChart, Line, Tooltip, ResponsiveContainer, Legend } from 'recharts';
// import { Users, Building, BookOpen } from 'lucide-react';
// import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

// const userGrowthData = [
//   { month: 'Jan', users: 12 },
//   { month: 'Feb', users: 25 },
//   { month: 'Mar', users: 38 },
//   { month: 'Apr', users: 55 },
//   { month: 'May', users: 72 },
//   { month: 'Jun', users: 89 },
// ];

// const courseCreationData = [
//   { date: '2024-01-15', count: 5 },
//   { date: '2024-02-10', count: 8 },
//   { date: '2024-03-22', count: 12 },
//   { date: '2024-04-05', count: 15 },
//   { date: '2024-05-18', count: 22 },
//   { date: '2024-06-01', count: 30 },
// ];

// export default function SuperAdminDashboard() {
//   const [totalClients, setTotalClients] = useState(0);
//   const [totalUsers, setTotalUsers] = useState(0);
//   const [totalCourses, setTotalCourses] = useState(0);

//   useEffect(() => {
//     async function fetchData() {

//     }
//     fetchData();
//   }, []);

//   return (
//     <div className="container-fluid mx-auto p-4 md:p-8">
//       <div className="mb-8">
//         <h1 className="text-3xl font-bold">
//           Super Admin Dashboard
//         </h1>
//         <p className="text-muted-foreground">
//           An overview of your entire platform's activity.
//         </p>
//       </div>

//       <div className="grid gap-6 md:grid-cols-3 mb-8">
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
//             <Building className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{totalClients}</div>
//             <p className="text-xs text-muted-foreground">organizations onboarded</p>
//           </CardContent>
//         </Card>
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Users</CardTitle>
//             <Users className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{totalUsers}</div>
//             <p className="text-xs text-muted-foreground">across all clients</p>
//           </CardContent>
//         </Card>
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
//             <BookOpen className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{totalCourses}</div>
//             <p className="text-xs text-muted-foreground">created by authors</p>
//           </CardContent>
//         </Card>
//       </div>

//       <div className="grid gap-8 md:grid-cols-2">
//         <Card>
//           <CardHeader>
//             <CardTitle>New Users Over Time</CardTitle>
//             <CardDescription>A look at user growth over the last 6 months.</CardDescription>
//           </CardHeader>
//           <CardContent>
//             <ChartContainer config={{}} className="h-[300px] w-full">
//               <BarChart data={userGrowthData} margin={{ top: 20, right: 20, bottom: 20, left: -10 }}>
//                 <CartesianGrid vertical={false} />
//                 <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
//                 <YAxis tickLine={false} axisLine={false} />
//                 <Tooltip
//                   cursor={false}
//                   content={<ChartTooltipContent indicator="dot" />}
//                 />
//                 <Bar dataKey="users" fill="hsl(var(--primary))" radius={8} />
//               </BarChart>
//             </ChartContainer>
//           </CardContent>
//         </Card>
//         <Card>
//           <CardHeader>
//             <CardTitle>Course Creation Trends</CardTitle>
//             <CardDescription>New courses created on the platform.</CardDescription>
//           </CardHeader>
//           <CardContent>
//              <ChartContainer config={{}} className="h-[300px] w-full">
//                <LineChart data={courseCreationData} margin={{ top: 20, right: 20, bottom: 20, left: -10 }}>
//                 <CartesianGrid vertical={false} />
//                 <XAxis
//                   dataKey="date"
//                   tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short' })}
//                   tickLine={false}
//                   axisLine={false}
//                   tickMargin={8}
//                 />
//                 <YAxis tickLine={false} axisLine={false} />
//                 <Tooltip content={<ChartTooltipContent indicator="dot" />} />
//                 <Legend />
//                 <Line type="monotone" dataKey="count" name="New Courses" stroke="hsl(var(--primary))" strokeWidth={2} dot={true} />
//               </LineChart>
//             </ChartContainer>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }


"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { BookOpen, BarChart3, FilePlus2, Wand2, Image as ImageIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useEffect, useState } from 'react';
import { getDashboardSummary } from '@/lib/dashboard';
import { DashboardData } from '@/types/dashboard';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

export default function SuperAdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
                    <Tooltip />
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
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">AI Credits</span>
              </div>
              <Progress
                value={data?.subscription.totalBalance ? (data.subscription.usedBalance / data.subscription.totalBalance) * 100 : 0}
                className="h-2"
              />
              <div className="text-right text-xs text-muted-foreground">
                {data?.subscription.usedBalance} / {data?.subscription.totalBalance} used
              </div>
            </div>
            <div className="space-y-1">
              <span className="text-sm text-muted-foreground">Subscription Expires</span>
              <div className="font-medium">
                {data?.subscription.expiryDate ? format(new Date(data.subscription.expiryDate), 'MMMM d, yyyy') : 'N/A'}
              </div>
            </div>
            {/* <Button className="w-full" variant="default">
              Manage Subscription
            </Button> */}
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


'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import dynamic from 'next/dynamic';
import { Users, Building, BookOpen } from 'lucide-react';

const SuperAdminCharts = dynamic(
  () => import('@/features/admin/components/super-admin-charts'),
  { ssr: false, loading: () => <p>Loading charts...</p> }
);

const userGrowthData = [
  { month: 'Jan', users: 12 },
  { month: 'Feb', users: 25 },
  { month: 'Mar', users: 38 },
  { month: 'Apr', users: 55 },
  { month: 'May', users: 72 },
  { month: 'Jun', users: 89 },
];

const courseCreationData = [
  { date: '2024-01-15', count: 5 },
  { date: '2024-02-10', count: 8 },
  { date: '2024-03-22', count: 12 },
  { date: '2024-04-05', count: 15 },
  { date: '2024-05-18', count: 22 },
  { date: '2024-06-01', count: 30 },
];

export default function SuperAdminDashboard() {
  const [totalClients, setTotalClients] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);

  useEffect(() => {
    async function fetchData() {

    }
    fetchData();
  }, []);

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Super Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          An overview of your entire platform's activity.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClients}</div>
            <p className="text-xs text-muted-foreground">organizations onboarded</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">across all clients</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">created by authors</p>
          </CardContent>
        </Card>
      </div>

      <SuperAdminCharts userGrowthData={userGrowthData} courseCreationData={courseCreationData} />
    </div>
  );
}

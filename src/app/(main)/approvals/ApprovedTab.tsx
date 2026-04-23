"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckSquare } from "lucide-react";
import { formatDistanceToNow, parseISO, format } from "date-fns";
import { useApprovedSubscriptionRequests } from "@/features/subscriptions/api/use-subscriptions";

type Item = {
  id?: string;
  workspaceName?: string;
  currentWorkspaceType?: string;
  requestedWorkspaceType?: string;
  approvedAt?: string;
};

export default function ApprovedTab() {
  const { data, isLoading } = useApprovedSubscriptionRequests({ page: 0, size: 10, sortBy: "createdAt", sortDir: "desc" });

  const items: Item[] = useMemo(() => {
    const list = data?.items || [];
    return list.map((r: any) => ({
      id: r.id,
      workspaceName: r.workspaceName || r.tenantName || "",
      currentWorkspaceType: r.currentWorkspaceType || r.currentPlanName || "",
      requestedWorkspaceType: r.requestedWorkspaceType || r.plan || "",
      approvedAt: r.approvedAt || r.createdAt || r.updatedAt || undefined,
    }));
  }, [data]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const formatPlanName = (name: string | undefined) => {
    if (!name) return "";
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  };

  const renderTable = () => {
    if (!items.length) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <CheckSquare className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">No Approved Requests</h2>
          <p className="text-muted-foreground mt-2">There are no approved requests.</p>
        </div>
      );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead>Current Plan</TableHead>
            <TableHead>Approved Plan</TableHead>
            <TableHead>Approved Date</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={`${item.id}-${item.approvedAt}`}>
              <TableCell className="font-medium">{item.workspaceName}</TableCell>
              <TableCell><Badge variant="outline">{formatPlanName(item.currentWorkspaceType) || '—'}</Badge></TableCell>
              <TableCell><Badge variant="secondary">{formatPlanName(item.requestedWorkspaceType)}</Badge></TableCell>
              <TableCell>{item.approvedAt ? format(parseISO(item.approvedAt), "MMMM d, yyyy") : '—'}</TableCell>
              <TableCell><Badge variant="success">Approved</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Approved Requests</CardTitle>
        <CardDescription>History of all approved subscription changes.</CardDescription>
      </CardHeader>
      <CardContent>
        {renderTable()}
      </CardContent>
    </Card>
  );
}



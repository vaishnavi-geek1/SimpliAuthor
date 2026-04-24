"use client";

import { useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, X, CheckSquare, Loader2 } from "lucide-react";
import { formatDistanceToNow, parseISO, format } from "date-fns";
import { usePendingSubscriptionRequests, useApproveSubscriptionRequest, useRejectSubscriptionRequest } from "@/features/subscriptions/api/use-subscriptions";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useState } from "react";

type PendingItem = {
  id?: string;
  workspaceName?: string;
  currentWorkspaceType?: string;
  requestedWorkspaceType?: string;
  createdAt?: string;
};

export default function PendingTab() {
  const { data, isLoading } = usePendingSubscriptionRequests({ page: 0, size: 10, sortBy: "createdAt", sortDir: "desc" });
  const approve = useApproveSubscriptionRequest();
  const reject = useRejectSubscriptionRequest();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [action, setAction] = useState<"approve" | "reject" | null>(null);

  const items: PendingItem[] = useMemo(() => {
    const list = data?.items || [];
    return list.map((r: any) => ({
      id: r.id,
      workspaceName: r.workspaceName || r.tenantName || "",
      currentWorkspaceType: r.currentWorkspaceType || r.currentPlanName || "",
      requestedWorkspaceType: r.requestedWorkspaceType || r.plan || "",
      createdAt: r.createdAt || r.createdAt || r.updatedAt || undefined,
    }));
  }, [data]);

  const formatPlanName = (name: string | undefined) => {
    if (!name) return "";
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  const renderTable = () => {
    if (!items.length) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <CheckSquare className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">All Caught Up!</h2>
          <p className="text-muted-foreground mt-2">There are no pending requests.</p>
        </div>
      );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Client</TableHead>
            <TableHead>Current Plan</TableHead>
            <TableHead>Requested Plan</TableHead>
            <TableHead>Requested Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={`${item.id}-${item.createdAt}`}>
              <TableCell className="font-medium">{item.workspaceName}</TableCell>
              <TableCell><Badge variant="outline">{formatPlanName(item.currentWorkspaceType) || '—'}</Badge></TableCell>
              <TableCell><Badge>{formatPlanName(item.requestedWorkspaceType)}</Badge></TableCell>
              <TableCell>{item.createdAt ? format(parseISO(item.createdAt), "MMMM d, yyyy") : '—'}</TableCell>
              <TableCell className="text-right">
                {((approve.isPending || reject.isPending) && selectedId === item.id) ? (
                  <div className="flex justify-end pr-2">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-green-600 hover:text-green-700 hover:bg-green-100"
                          onClick={() => { setSelectedId(String(item.id || "")); setAction("approve"); }}
                          aria-label="Approve request"
                        >
                          <Check className="h-5 w-5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Approve request?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will switch the client's subscription. You can’t undo this action.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={async () => { if (selectedId) await approve.mutateAsync(selectedId); }}>
                            Confirm
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700 hover:bg-red-100"
                          onClick={() => { setSelectedId(String(item.id || "")); setAction("reject"); }}
                          aria-label="Reject request"
                        >
                          <X className="h-5 w-5" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Reject request?</AlertDialogTitle>
                          <AlertDialogDescription>
                            The client’s plan will remain unchanged.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={async () => { if (selectedId) await reject.mutateAsync(selectedId); }}>
                            Confirm
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pending Requests</CardTitle>
        <CardDescription>{items.length} client(s) waiting for subscription approval.</CardDescription>
      </CardHeader>
      <CardContent>
        {renderTable()}
      </CardContent>
    </Card>
  );
}



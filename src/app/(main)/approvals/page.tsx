"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Tenant } from "@/types/course";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Check, X, Hourglass, History, CheckSquare } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDistanceToNow, parseISO } from "date-fns";

type RequestWithTenant = {
  tenant: Tenant;
  request: any;
};

export default function ApprovalsPage() {
  const [allTenants, setAllTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const handleApproval = async () => {};

<<<<<<< HEAD
  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8">
        <Skeleton className="h-10 w-2/3 mb-2" />
        <Skeleton className="h-5 w-full mb-8" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-48 w-full" />
=======
    useEffect(() => {
        fetchTenantsWithHistory();
    }, [fetchTenantsWithHistory]);

    const { pendingRequests, approvedRequests, rejectedRequests } = useMemo(() => {
        const pending: RequestWithTenant[] = [];
        const approved: RequestWithTenant[] = [];
        const rejected: RequestWithTenant[] = [];

        allTenants.forEach(tenant => {
            if (tenant.approvalHistory) {
                tenant.approvalHistory.forEach(request => {
                    const requestWithTenant = { tenant, request };
                    if (request.status === 'pending') {
                        pending.push(requestWithTenant);
                    } else if (request.status === 'approved') {
                        approved.push(requestWithTenant);
                    } else if (request.status === 'rejected') {
                        rejected.push(requestWithTenant);
                    }
                });
            }
        });
        
        const sortByDate = (a: RequestWithTenant, b: RequestWithTenant) => 
            new Date(b.request.requestedAt).getTime() - new Date(a.request.requestedAt).getTime();

        return {
            pendingRequests: pending.sort(sortByDate),
            approvedRequests: approved.sort(sortByDate),
            rejectedRequests: rejected.sort(sortByDate),
        };
    }, [allTenants]);

    const handleApproval = async (tenant: Tenant, request: ApprovalHistoryItem, approve: boolean) => {
        const now = new Date().toISOString();
        let updatedTenant: Tenant;
        
        const newHistory = tenant.approvalHistory?.map(h => 
            h.requestedAt === request.requestedAt
            ? { ...h, status: approve ? 'approved' : 'rejected', resolvedAt: now }
            : h
        ) || [];

        if (approve) {
            updatedTenant = {
                ...tenant,
                billingPlan: request.requestedPlan,
                approvalHistory: newHistory,
            };
            toast({ title: "Request Approved", description: `${tenant.name}'s subscription has been upgraded to ${request.requestedPlan}.` });
        } else {
             updatedTenant = {
                ...tenant,
                approvalHistory: newHistory,
            };
            toast({ title: "Request Rejected", description: `${tenant.name}'s subscription request has been rejected.` });
        }

        await db.addOrUpdate('tenants', updatedTenant);
        fetchTenantsWithHistory();
    };

    if (loading) {
        return (
            <div className="container-fluid mx-auto p-4 md:p-8">
                <Skeleton className="h-10 w-2/3 mb-2" />
                <Skeleton className="h-5 w-full mb-8" />
                <div className="space-y-4">
                    <Skeleton className="h-10 w-1/3" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </div>
        );
    }
    
    const renderRequestsTable = (requests: RequestWithTenant[], showActions: boolean) => {
        if (requests.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                    <CheckSquare className="h-12 w-12 text-muted-foreground" />
                    <h2 className="text-xl font-semibold mt-4">All Caught Up!</h2>
                    <p className="text-muted-foreground mt-2">There are no requests in this category.</p>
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
                        <TableHead>Date</TableHead>
                        {showActions ? (
                            <TableHead className="text-right">Actions</TableHead>
                        ) : (
                             <TableHead>Status</TableHead>
                        )}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {requests.map(({ tenant, request }) => (
                        <TableRow key={`${tenant.id}-${request.requestedAt}`}>
                            <TableCell className="font-medium">{tenant.name}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{tenant.billingPlan}</Badge>
                            </TableCell>
                            <TableCell>
                                <Badge>{request.requestedPlan}</Badge>
                            </TableCell>
                            <TableCell>
                                {formatDistanceToNow(parseISO(request.requestedAt), { addSuffix: true })}
                            </TableCell>
                            {showActions ? (
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" className="text-green-600 hover:text-green-700 hover:bg-green-100" onClick={() => handleApproval(tenant, request, true)}>
                                        <Check className="h-5 w-5" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700 hover:bg-red-100" onClick={() => handleApproval(tenant, request, false)}>
                                        <X className="h-5 w-5" />
                                    </Button>
                                </TableCell>
                            ) : (
                                <TableCell>
                                     <Badge variant={request.status === 'approved' ? 'secondary' : 'destructive'}>
                                        {request.status}
                                    </Badge>
                                </TableCell>
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );
    };
    
    return (
        <div className="container-fluid mx-auto p-4 md:p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Subscription Approvals</h1>
                <p className="text-muted-foreground">Review and manage subscription upgrade requests from clients.</p>
            </div>
            
            <Tabs defaultValue="new">
                <TabsList className="grid w-full grid-cols-3 max-w-lg">
                    <TabsTrigger value="new">
                        <Hourglass className="mr-2 h-4 w-4" />
                        New Requests ({pendingRequests.length})
                    </TabsTrigger>
                    <TabsTrigger value="approved">
                         <Check className="mr-2 h-4 w-4" />
                        Approved
                    </TabsTrigger>
                    <TabsTrigger value="rejected">
                         <X className="mr-2 h-4 w-4" />
                        Rejected
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="new">
                    <Card>
                        <CardHeader>
                            <CardTitle>Pending Requests</CardTitle>
                            <CardDescription>
                                {pendingRequests.length} client(s) waiting for subscription approval.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                           {renderRequestsTable(pendingRequests, true)}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="approved">
                     <Card>
                        <CardHeader>
                            <CardTitle>Approved Requests</CardTitle>
                            <CardDescription>
                                History of all approved subscription changes.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {renderRequestsTable(approvedRequests, false)}
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="rejected">
                     <Card>
                        <CardHeader>
                            <CardTitle>Rejected Requests</CardTitle>
                            <CardDescription>
                                History of all rejected subscription changes.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                           {renderRequestsTable(rejectedRequests, false)}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
>>>>>>> 9e4e214717bb8593933b149211422c9189dd8466
        </div>
      </div>
    );
  }

  const renderRequestsTable = (
    requests: RequestWithTenant[],
    showActions: boolean
  ) => {
    if (requests.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <CheckSquare className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">All Caught Up!</h2>
          <p className="text-muted-foreground mt-2">
            There are no requests in this category.
          </p>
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
            <TableHead>Date</TableHead>
            {showActions ? (
              <TableHead className="text-right">Actions</TableHead>
            ) : (
              <TableHead>Status</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map(({ tenant, request }) => (
            <TableRow key={`${tenant.id}-${request.requestedAt}`}>
              <TableCell className="font-medium">{tenant.name}</TableCell>
              <TableCell>
                <Badge variant="outline">{tenant.billingPlan}</Badge>
              </TableCell>
              <TableCell>
                <Badge>{request.requestedPlan}</Badge>
              </TableCell>
              <TableCell>
                {formatDistanceToNow(parseISO(request.requestedAt), {
                  addSuffix: true,
                })}
              </TableCell>
              {showActions ? (
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-green-600 hover:text-green-700 hover:bg-green-100"
                    // onClick={() => handleApproval(tenant, request, true)}
                  >
                    <Check className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-600 hover:text-red-700 hover:bg-red-100"
                    // onClick={() => handleApproval(tenant, request, false)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </TableCell>
              ) : (
                <TableCell>
                  <Badge
                    variant={
                      request.status === "approved"
                        ? "secondary"
                        : "destructive"
                    }
                  >
                    {request.status}
                  </Badge>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Subscription Approvals</h1>
        <p className="text-muted-foreground">
          Review and manage subscription upgrade requests from clients.
        </p>
      </div>

      <Tabs defaultValue="new">
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
          <TabsTrigger value="new">
            <Hourglass className="mr-2 h-4 w-4" />
            New Requests
            {/* ({pendingRequests.length}) */}
          </TabsTrigger>
          <TabsTrigger value="approved">
            <Check className="mr-2 h-4 w-4" />
            Approved
          </TabsTrigger>
          <TabsTrigger value="rejected">
            <X className="mr-2 h-4 w-4" />
            Rejected
          </TabsTrigger>
        </TabsList>
        <TabsContent value="new">
          <Card>
            <CardHeader>
              <CardTitle>Pending Requests</CardTitle>
              <CardDescription>
                {/* {pendingRequests.length}  */}
                client(s) waiting for subscription approval.
              </CardDescription>
            </CardHeader>
            {/* <CardContent>
              {renderRequestsTable(pendingRequests, true)}
            </CardContent> */}
          </Card>
        </TabsContent>
        <TabsContent value="approved">
          <Card>
            <CardHeader>
              <CardTitle>Approved Requests</CardTitle>
              <CardDescription>
                History of all approved subscription changes.
              </CardDescription>
            </CardHeader>
            {/* <CardContent>
              {renderRequestsTable(approvedRequests, false)}
            </CardContent> */}
          </Card>
        </TabsContent>
        <TabsContent value="rejected">
          <Card>
            <CardHeader>
              <CardTitle>Rejected Requests</CardTitle>
              <CardDescription>
                History of all rejected subscription changes.
              </CardDescription>
            </CardHeader>
            {/* <CardContent>
              {renderRequestsTable(rejectedRequests, false)}
            </CardContent> */}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

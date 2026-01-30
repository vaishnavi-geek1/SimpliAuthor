'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAdminClientsInfinite } from '@/hooks/use-clients';
import { Tenant, User, Course } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { LayoutGrid, List, PlusCircle, Users, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import ClientFormSheet from './components/ClientFormSheet';

// validation moved inside ClientFormSheet; not needed here


type ViewType = 'grid' | 'table';
type ClientSheetMode = 'add';

type ClientWithDetails = Tenant & { users: User[], courses: Course[] };

type ClientSheetState = {
    open: boolean;
    mode: ClientSheetMode;
};

// user sheets handled in client detail route

const defaultClientFormData: Omit<Tenant, 'id'> = {
    name: '',
    status: 'Active' as any,
    billingPlan: 'Free' as any,
    subdomain: '',
    website: '',
    primaryContact: { name: '', email: '', phone: '' },
    secondaryContact: { name: '', email: '', phone: '' },
};

// user defaults not needed on list page

// password generator not needed on list page


export default function ClientManagementPage() {
    const router = useRouter();

    const goToClient = useCallback((client: ClientWithDetails) => {
        if (!client?.id) return;
        router.push(`/client-management/${client.id}`);
    }, [router]);
    // Derived from API response below
    const [view, setView] = useState<ViewType>('table');
    const [clientSheetState, setClientSheetState] = useState<ClientSheetState>({ open: false, mode: 'add' });

    const { toast } = useToast();
    const isMobile = useIsMobile();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPlan, setSelectedPlan] = useState('all');

    const [availablePlans, setAvailablePlans] = useState<string[]>([]);
    // validation error states not needed on list page

    // client form handled inside ClientFormSheet


    const didInitView = useRef(false);
    useEffect(() => {
        if (!didInitView.current) {
            setView(isMobile ? 'grid' : 'table');
            didInitView.current = true;
        }
    }, [isMobile]);

    // TanStack Query: fetch clients from admin API with infinite loading
    const clientsInfinite = useAdminClientsInfinite({
        q: searchQuery.trim() || undefined,
        plan: selectedPlan !== 'all' ? selectedPlan : undefined,
        size: 12,
    });

    const isLoading = clientsInfinite.isLoading || clientsInfinite.isFetching && !clientsInfinite.data;

    const clients: ClientWithDetails[] = useMemo(() => {
        const pages = clientsInfinite.data?.pages ?? [];
        const list = pages.flatMap(p => p.items || []) as any[];
        return list.map((c: any) => ({
            id: c.id || c.workspaceId || c.clientId,
            name: c.name || c.clientName || '-',
            status: (c.status || '-'),
            billingPlan: (c.billingPlan || c.subscription || '-'),
            subdomain: c.subdomain || c.domain || '',
            website: c.website || '',
            primaryContact: c.primaryContact || { name: '', email: '', phone: '' },
            secondaryContact: c.secondaryContact || { name: '', email: '', phone: '' },
            users: Array.from({ length: Number(c.users || c.usersCount || 0) }).map((_, i) => ({ id: String(i) } as any)),
            courses: Array.from({ length: Number(c.courses || c.coursesCount || 0) }).map((_, i) => ({ id: String(i) } as any)),
        }));
    }, [clientsInfinite.data]);


    useEffect(() => {
        if (clients.length > 0) {
            setAvailablePlans(prev => {
                const next = new Set(prev);
                clients.forEach(c => {
                    if (c.billingPlan && (c.billingPlan as string) !== '-') next.add(c.billingPlan);
                });
                return Array.from(next);
            });
        }
    }, [clients]);

    const { filteredClients } = useMemo(() => {
        const filtered = clients.filter(client => {
            const searchMatch =
                searchQuery.trim() === '' ||
                client.name.toLowerCase().includes(searchQuery.toLowerCase())

            const planMatch = selectedPlan === 'all' || client.billingPlan === selectedPlan;

            return searchMatch && planMatch;
        });

        return {
            filteredClients: filtered,
        }
    }, [clients, searchQuery, selectedPlan]);

    const openClientSheet = () => setClientSheetState({ open: true, mode: 'add' });

    // edit flow removed from list page

    // user management handled in detail route

    const closeClientSheet = () => setClientSheetState({ open: false, mode: 'add' });

    // removed form change handlers

    // Removed legacy submit handler in favor of react-hook-form submission above

    // removed nested user submit; handled in detail route


    // delete flow handled in detail route

    // Actions menu removed on main list; actions available in client detail page

    const renderGrid = () => (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredClients.map(client => (
                <Card key={client.id} className="flex flex-col hover:shadow-md transition-shadow">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div className="cursor-pointer flex-1" onClick={() => goToClient(client)}>
                                <CardTitle className="truncate flex items-center gap-2">
                                    <span className={cn("h-2.5 w-2.5 rounded-full", client.status === 'Active' as any ? 'bg-green-500' : 'bg-red-500')}></span>
                                    {client.name}
                                </CardTitle>
                                <CardDescription className="pt-2">
                                    <Badge variant="outline" className="capitalize">{client.billingPlan}</Badge>
                                </CardDescription>
                            </div>
                            {/* Actions button removed */}
                        </div>
                        <CardDescription className="pt-4">
                            <div
                                className="flex items-center gap-2">
                                <Users className="h-4 w-4" />
                                {client.users.length} user(s)
                            </div>
                            {/* Courses count removed */}
                        </CardDescription>
                    </CardHeader>
                </Card>
            ))}
        </div>
    );

    const renderTable = () => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Client Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Subscription Type</TableHead>
                    <TableHead>Users</TableHead>
                    {/* Courses column removed */}
                    {/* Actions column removed */}
                </TableRow>
            </TableHeader>
            <TableBody>
                {filteredClients.map(client => (
                    <TableRow key={client.id}>
                        <TableCell className="font-medium cursor-pointer hover:underline" onClick={() => goToClient(client)}>{client.name}</TableCell>
                        <TableCell>
                            <Badge variant={client.status === 'Active' as any ? 'secondary' : 'destructive'} className="capitalize">
                                {client.status}
                            </Badge>
                        </TableCell>
                        <TableCell>
                            <Badge variant="outline" className="capitalize">{client.billingPlan}</Badge>
                        </TableCell>
                        <TableCell>{client.users.length}</TableCell>
                        {/* Courses cell removed */}
                        {/* Actions cell removed */}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );

    const LoadingSkeleton = () => (
        view === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                            <Skeleton className="h-4 w-1/4 mt-2" />
                        </CardHeader>
                        <CardFooter />
                    </Card>
                ))}
            </div>
        ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Client Name</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Subscription Type</TableHead>
                        <TableHead>Users</TableHead>
                        {/* <TableHead>Courses</TableHead>
                        <TableHead><span className="sr-only">Actions</span></TableHead> */}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                            {/* <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell> */}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        )
    );

    return (
        <div className="container-fluid mx-auto p-4 md:p-8">
            <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Client Management</h1>
                    <p className="text-muted-foreground">Onboard new organizations and manage existing ones.</p>
                </div>
                <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md p-1">
                        <Button
                            variant={view === 'grid' ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => setView('grid')}
                            className="h-10 px-3"
                        >
                            <LayoutGrid />
                        </Button>
                        <Button
                            variant={view === 'table' ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => setView('table')}
                            className="h-10 px-3"
                        >
                            <List />
                        </Button>
                    </div>
                    <Button onClick={() => openClientSheet()}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Client
                    </Button>
                </div>
            </div>

            <div className="flex items-center gap-4 mb-8">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        id="search-clients"
                        name="search"
                        type="search"
                        placeholder="Search by name"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by plan" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Plans</SelectItem>
                        {availablePlans.map(plan => (
                            <SelectItem key={plan} value={plan} className="capitalize">{plan}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {isLoading ? (
                <LoadingSkeleton />
            ) : filteredClients.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                    <h2 className="text-xl font-semibold">{searchQuery || selectedPlan !== 'all' ? 'No Matching Clients' : 'No Clients Found'}</h2>
                    <p className="text-muted-foreground mt-2">
                        {searchQuery || selectedPlan !== 'all'
                            ? "Try adjusting your search or filters."
                            : "Get started by onboarding your first client."
                        }
                    </p>
                    <Button className="mt-4" onClick={() => openClientSheet()}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Client
                    </Button>
                </div>
            ) : (
                <>
                    {view === 'grid' ? renderGrid() : renderTable()}

                    {clientsInfinite.hasNextPage && (
                        <div className="flex justify-center mt-8">
                            <Button
                                variant="outline"
                                onClick={() => clientsInfinite.fetchNextPage()}
                                disabled={clientsInfinite.isFetchingNextPage}
                            >
                                {clientsInfinite.isFetchingNextPage ? 'Loading…' : 'Load More'}
                            </Button>
                        </div>
                    )}
                </>
            )}

            <ClientFormSheet
                open={clientSheetState.open}
                mode={'add'}
                onOpenChange={(o) => { closeClientSheet(); if (!o) clientsInfinite.refetch(); }}
            />
        </div>
    );
}
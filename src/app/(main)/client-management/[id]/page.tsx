"use client";

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Edit, MoreHorizontal, Trash2, Users, ArrowLeft, BookOpen, CreditCard, Calendar, Link2, Search, Building2 } from 'lucide-react';
import { deleteUser as apiDeleteUser } from '@/lib/users';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tenant, User, Course } from '@/types/course';
import { useUsersPaged } from '@/hooks/use-users';
import { useAdminClient, useDeleteAdminClient } from '@/hooks/use-clients';
import { useToast } from '@/hooks/use-toast';
import ClientFormSheet from '../components/ClientFormSheet';
import UsersManagementSheet from '../components/UsersManagementSheet';
import { useCookie } from '@/hooks/use-cookie';

type ClientWithDetails = Tenant & { users: User[]; courses: Course[]; createdAt: string };

export default function ClientDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = String(params?.id ?? '');
    const { toast } = useToast();
    const [currentUser] = useCookie<User | null>("userData", null);

    const [clientSheetOpen, setClientSheetOpen] = useState(false);
    const [usersSheetOpen, setUsersSheetOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [userSearch, setUserSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<'All' | 'AUTHOR' | 'TENANT'>('All');
    const [statusFilter, setStatusFilter] = useState<'All' | 'ACTIVE' | 'SUSPENDED'>('All');
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const [showUserDeleteDialog, setShowUserDeleteDialog] = useState(false);
    const [userToDelete, setUserToDelete] = useState<any | null>(null);
    const [userDeleteConfirmText, setUserDeleteConfirmText] = useState('');

    const { data, isLoading, isError, error, refetch } = useAdminClient(id, true);
    const { data: usersResp, isLoading: isUsersLoading, refetch: refetchUsers } = useUsersPaged({ page: 0, size: 50, workspaceId: id });
    const usersCount = useMemo(() => {
        const count = usersResp?.data?.users?.length;
        return count ?? 0;
    }, [usersResp]);
    const deleteClient = useDeleteAdminClient();

    const client: ClientWithDetails | undefined = useMemo(() => {
        const d = (data?.data as any) ?? undefined;
        if (!d) return undefined;
        return {
            id: String(d.id || d.workspaceId || d.clientId),
            name: d.name || d.clientName || 'Unknown',
            status: (d.status || 'Active'),
            billingPlan: (d.billingPlan || d.plan || 'Free'),
            subdomain: d.subdomain || d.domain || '',
            website: d.website || '',
            primaryContact: d.primaryContact || { name: '', email: '', phone: '' },
            secondaryContact: d.secondaryContact || { name: '', email: '', phone: '' },
            users: Array.from({ length: Number(d.users || d.usersCount || 0) }).map((_, i) => ({ id: String(i) } as any)),
            courses: Array.from({ length: Number(d.courses || d.coursesCount || 0) }).map((_, i) => ({ id: String(i) } as any)),
            createdAt: d.createdAt ? new Date(d.createdAt).toLocaleDateString() : 'N/A',
        };
    }, [data]);

    const handleDelete = useCallback(async () => {
        if (!client?.id) return;
        try {
            await deleteClient.mutateAsync({ clientId: client.id });
            toast({ title: 'Client deleted', description: `${client.name} has been removed.` });
            router.push('/client-management');
        } catch (err: any) {
            toast({ variant: 'destructive', title: 'Delete failed', description: err?.message || 'Unable to delete' });
        }
    }, [client, deleteClient, toast, router]);

    return (
        <div className="container-fluid mx-auto p-4 md:p-8">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => router.push('/client-management')}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Client List
                    </Button>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Client actions"><MoreHorizontal className="h-5 w-5" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10" onClick={() => setClientSheetOpen(true)}><Edit className="mr-2 h-4 w-4" />Edit Organization</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10" onClick={() => { setDeleteConfirmText(''); setShowDeleteDialog(true); }}><Trash2 className="mr-2 h-4 w-4" /> Delete Organization</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {isLoading ? (
                <div className="py-12 text-center">Loading client...</div>
            ) : isError ? (
                <div className="py-12">
                    <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-destructive">
                        {(error as any)?.message || 'Failed to load client.'}
                    </div>
                    <div className="mt-4 flex gap-2">
                        <Button variant="outline" onClick={() => refetch()}>Retry</Button>
                        <Button variant="ghost" onClick={() => router.push('/client-management')}>Back</Button>
                    </div>
                </div>
            ) : client ? (
                <>
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold flex items-center gap-3">{client.name}
                            <span className="sr-only">-</span>
                        </h1>
                        <div className="flex items-center gap-5 mt-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2"><CreditCard className="h-4 w-4" /><span className="capitalize">{client.billingPlan}</span></div>
                  
                            <div className="flex items-center gap-2"><span className="rounded-full border px-3 py-0.5 text-xs capitalize">{String(client.status)}</span></div>
        
                            <div className="flex items-center gap-2"><Calendar className="h-4 w-4" /><span>{client?.createdAt}</span></div>
                        </div>
                        {client.website && (
                            <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                                <Building2 className="h-4 w-4" />
                                <span className="font-mono">{client.website}</span>
                            </div>
                        )}
                    </div>

                    <Tabs defaultValue="users" className="w-full">
                        <TabsList className="grid grid-cols-3 w-full max-w-xl">
                            <TabsTrigger value="users" className="flex items-center gap-2">
                                <Users className="h-4 w-4" /> Users ({usersCount})
                            </TabsTrigger>
                            <TabsTrigger value="courses" className="flex items-center gap-2" disabled>
                                <BookOpen className="h-4 w-4" />
                                <span className="flex items-baseline gap-1 whitespace-nowrap">
                                    <span>Courses</span>
                                    <span className="text-xs italic text-muted-foreground leading-none">(Coming soon)</span>
                                </span>
                            </TabsTrigger>
                            <TabsTrigger value="billing" className="flex items-center gap-2" disabled>
                                <CreditCard className="h-4 w-4" />
                                <span className="flex items-baseline gap-1 whitespace-nowrap">
                                    <span>Billing</span>
                                    <span className="text-xs italic text-muted-foreground leading-none">(Coming soon)</span>
                                </span>
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="users" className="mt-6">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle>User Management</CardTitle>
                                        <CardDescription>Add, edit, or remove users for this client.</CardDescription>
                                    </div>
                                    <Button variant="default"  onClick={() => setUsersSheetOpen(true)}><Users className="mr-2 h-4 w-4" /> New User</Button>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex flex-wrap items-center gap-3 mb-6">
                                        <div className="relative w-full max-w-sm">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <input
                                                type="search"
                                                value={userSearch}
                                                onChange={(e) => setUserSearch(e.target.value)}
                                                placeholder="Search by name or email..."
                                                className="pl-10 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                            />
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="min-w-[180px]">
                                                <select
                                                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                    value={roleFilter}
                                                    onChange={(e) => setRoleFilter(e.target.value as any)}
                                                >
                                                    <option value="All">All Roles</option>
                                                    <option value="AUTHOR">Author</option>
                                                    <option value="TENANT">Admin</option>
                                                </select>
                                            </div>
                                            <div className="min-w-[160px]">
                                                <select
                                                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                                    value={statusFilter}
                                                    onChange={(e) => setStatusFilter(e.target.value as any)}
                                                >
                                                    <option value="All">All...</option>
                                                    <option value="ACTIVE">Active</option>
                                                    <option value="SUSPENDED">Suspended</option>
                                                    
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    {(() => {
                                        const users = (((usersResp as any)?.data?.users) ?? []) as any[];
                                        const filtered = users?.filter(u => {
                                            const q = userSearch.trim().toLowerCase();
                                            const matchesSearch = q === '' || `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) || (u.email ?? '').toLowerCase().includes(q);
                                            const matchesRole = roleFilter === 'All' || String(u.role).toUpperCase() === roleFilter;
                                            const matchesStatus = statusFilter === 'All' || String(u.status).toUpperCase() === statusFilter;
                                            return matchesSearch && matchesRole && matchesStatus;
                                        });
                                        return (
                                            <>
                                                <div className="grid grid-cols-5 gap-4 text-sm font-medium text-muted-foreground pb-3 border-b text-left">
                                                    <div>Name</div>
                                                    <div>Email</div>
                                                    <div>Role</div>
                                                    <div>Status</div>
                                                    <div>Actions</div>
                                                </div>
                                                {isUsersLoading ? (
                                                    <div className="py-8 text-center text-muted-foreground text-sm">Loading users...</div>
                                                ) : filtered.length === 0 ? (
                                                    <div className="py-8 text-center text-muted-foreground text-sm">No users match your criteria.</div>
                                                ) : (
                                                    <div className="divide-y">
                                                        {filtered.map(u => {
                                                            const isSelf = Boolean(
                                                                currentUser &&
                                                                    (currentUser.id === (u as any).id ||
                                                                        currentUser.email === u.email)
                                                            );
                                                            return (
                                                            <div key={u.id} className="grid grid-cols-5 gap-4 py-4 text-sm items-center text-left">
                                                                <div>{u.firstName} {u.lastName}</div>
                                                                <div>{u.email}</div>
                                                                <div>
                                                                    <Badge variant="outline" className="uppercase">{String(u.role).toUpperCase() === 'TENANT' ? 'Admin' : 'Author'}</Badge>
                                                                </div>
                                                                <div>
                                                                    <Badge variant={String(u.status).toUpperCase() === 'ACTIVE' ? 'secondary' : (String(u.status).toUpperCase() === 'SUSPENDED' ? 'destructive' : 'outline')} className="uppercase">{String(u.status).toUpperCase()}</Badge>
                                                                </div>
                                                                <div className="flex">
                                                                    <DropdownMenu>
                                                                        <DropdownMenuTrigger asChild>
                                                                            <Button variant="ghost" size="icon" aria-label="User actions"><MoreHorizontal className="h-4 w-4" /></Button>
                                                                        </DropdownMenuTrigger>
                                                                        <DropdownMenuContent align="end">
                                                                            <DropdownMenuItem className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10" onClick={() => { setSelectedUserId(String(u.id)); setUsersSheetOpen(true); }}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                                                                            <DropdownMenuItem className="text-destructive focus:text-destructive focus:bg-destructive/10" 
                                                                             disabled={isSelf}  title={isSelf ? "You cannot delete your own account." : undefined} 
                                                                             onClick={() => { if (!isSelf) { setUserToDelete(u); setShowUserDeleteDialog(true); }}}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                                                                        </DropdownMenuContent>
                                                                    </DropdownMenu>
                                                                </div>
                                                            </div>
                                                        )})}
                                                    </div>
                                                )}
                                            </>
                                        );
                                    })()}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="courses" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Courses</CardTitle>
                                    <CardDescription>Courses for this client will appear here.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-sm text-muted-foreground">No courses found.</div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="billing" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Billing</CardTitle>
                                    <CardDescription>Subscription and billing details.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-sm text-muted-foreground">Billing info is not available.</div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle className="flex items-center gap-2">Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the client "<b>{client.name}</b>" and all associated data.
                                    <br /><br />
                                    To confirm, please type <b>DELETE</b> in the box below.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <input
                                value={deleteConfirmText}
                                onChange={(e) => setDeleteConfirmText(e.target.value)}
                                placeholder="DELETE"
                                className="my-2 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                autoFocus
                            />
                            <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setShowDeleteDialog(false)}>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    className="bg-destructive hover:bg-destructive/90"
                                    onClick={async () => { await handleDelete(); setShowDeleteDialog(false); }}
                                    disabled={deleteConfirmText.trim() !== 'DELETE'}
                                >
                                    Delete Forever
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>

                    {/* Delete user dialog - separate from client delete */}
                    <AlertDialog open={showUserDeleteDialog} onOpenChange={(o) => { setShowUserDeleteDialog(o); if (!o) { setUserToDelete(null); setUserDeleteConfirmText(''); } }}>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle className="flex items-center gap-2">Delete user?</AlertDialogTitle>
                                <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the user "<b>{userToDelete?.firstName} {userToDelete?.lastName}</b>" from this client.
                                <br /><br />
                                    To confirm, please type <b>DELETE</b> in the box below.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <input
                                value={userDeleteConfirmText}
                                onChange={(e) => setUserDeleteConfirmText(e.target.value)}
                                placeholder="DELETE"
                                className="my-2 w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                autoFocus
                            />
                            <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => { setShowUserDeleteDialog(false); setUserToDelete(null); setUserDeleteConfirmText(''); }}>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                    className="bg-destructive hover:bg-destructive/90"
                                    onClick={async () => {
                                        if (!userToDelete?.id) return;
                                        try {
                                            await apiDeleteUser(String(userToDelete.id), id);
                                            toast({ title: 'User deleted', description: `${userToDelete.firstName} ${userToDelete.lastName} has been removed.` });
                                            setShowUserDeleteDialog(false);
                                            setUserToDelete(null);
                                            setUserDeleteConfirmText('');
                                            refetchUsers();
                                        } catch (err: any) {
                                            toast({ variant: 'destructive', title: 'Delete failed', description: err?.message || 'Unable to delete user' });
                                        }
                                    }}
                                    disabled={userDeleteConfirmText.trim() !== 'DELETE'}
                                >
                                    Delete User
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>

                    <ClientFormSheet
                        open={clientSheetOpen}
                        mode="edit"
                        client={client}
                        onOpenChange={setClientSheetOpen}
                    />

                    <UsersManagementSheet
                        open={usersSheetOpen}
                        client={client}
                        onOpenChange={(o) => { setUsersSheetOpen(o); if (!o) { setSelectedUserId(null); refetchUsers(); } }}
                        startWithForm
                        editUser={selectedUserId ? ({ id: selectedUserId } as any) : null}
                        onSaved={() => { refetchUsers(); }}
                    />
                </>
            ) : null}
        </div>
    );
}



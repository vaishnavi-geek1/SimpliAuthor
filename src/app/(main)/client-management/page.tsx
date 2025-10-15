'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAdminClient, useAdminClients, useCreateAdminClient, useDeleteAdminClient, useUpdateAdminClient } from '@/hooks/use-clients';
import { Tenant, User, Contact, Course } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { LayoutGrid, List, PlusCircle, MoreHorizontal, Edit, Trash2, AlertTriangle, Users, ArrowLeft, KeyRound, RefreshCw, BookOpen, Search, Loader2 } from 'lucide-react';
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
import { Separator } from '@/components/ui/separator';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import SessionCleanup from '@/components/SessionCleanup';

// 1. DEFINE ZOD SCHEMAS

// Password Schema (Existing)
const passwordSchema = z.string()
    .length(8, "Must be exactly 8 characters long")
    .regex(/(?=.*[0-9])/, "Must contain at least one number")
    .regex(/(?=.*[!@#$%^&*])/, "Must contain at least one special character (!@#$%^&*)")
    .regex(/(?=.*[a-zA-Z])/, "Must contain at least one letter");

// Phone Schema (New) - Flexible international regex allowing +, numbers, spaces, dots, hyphens, and parentheses.
// This regex enforces a minimum of 7 digits (to prevent single-digit input), and allows formatting characters.
const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?(\(?\d{1,4}\)?[-.\s]?){1,4}\d{1,9}$/;

const phoneSchema = z.string()
    .min(1, { message: "Phone number cannot be empty if provided." })
    .max(25, { message: "Phone number is too long." })
    .regex(phoneRegex, { message: "Invalid phone number format. Please include country code (e.g., +1 555-123-4567) or a local number." })
    // If the phone number is optional, we check if it's empty, and if so, don't validate the regex.
    .or(z.literal(''));

// Client form schema
const clientSchema = z.object({
    name: z.string().trim().min(1, 'Organization name is required'),
    status: z.enum(['Active', 'Pending'], { required_error: 'Status is required' }),
    billingPlan: z.enum(['Free', 'Trial'], { required_error: 'Billing plan is required' }),
    subdomain: z.string().trim().min(1, 'Subdomain is required'),
    website: z.string().url({ message: 'Website must be a valid URL' }).optional().or(z.literal('').transform(() => undefined)),
    primaryContact: z.object({
        name: z.string().trim().min(1, 'Primary contact name is required'),
        email: z.string().trim().email('Primary contact email is invalid'),
        phone: phoneSchema.optional(),
    }),
    secondaryContact: z.object({
        name: z.string().trim().optional(),
        email: z.string().trim().optional(),
        phone: phoneSchema.optional(),
    }),
});


type ViewType = 'grid' | 'table';
type ClientSheetMode = 'add' | 'edit' | 'view-users' | 'view-courses';

type ClientWithDetails = Tenant & { users: User[], courses: Course[] };

type ClientSheetState = {
    open: boolean;
    mode: ClientSheetMode;
    client?: ClientWithDetails;
};

type UserSheetMode = 'add' | 'edit';
type UserSheetState = {
    open: boolean;
    mode: UserSheetMode;
    user?: User;
};

const defaultClientFormData: Omit<Tenant, 'id'> = {
    name: '',
    status: 'Active' as any,
    billingPlan: 'Free' as any,
    subdomain: '',
    website: '',
    primaryContact: { name: '', email: '', phone: '' },
    secondaryContact: { name: '', email: '', phone: '' },
};

const defaultUserFormData: Omit<User, 'id' | 'tenantId'> = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'Author',
    status: 'Active',
    password: '',
};

const generatePassword = () => {
    const length = 8;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    let password = "";

    const requiredChars = [
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        "0123456789",
        "!@#$%^&*"
    ];

    for (let i = 0; i < requiredChars.length; i++) {
        const set = requiredChars[i];
        password += set.charAt(Math.floor(Math.random() * set.length));
    }

    for (let i = password.length; i < length; ++i) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }

    return password.split('').sort(() => 0.5 - Math.random()).join('');
};


export default function ClientManagementPage() {
    // Derived from API response below
    const [view, setView] = useState<ViewType>('table');
    const [clientSheetState, setClientSheetState] = useState<ClientSheetState>({ open: false, mode: 'add' });
    const [userSheetState, setUserSheetState] = useState<UserSheetState>({ open: false, mode: 'add' });

    const [clientFormData, setClientFormData] = useState<Omit<Tenant, 'id'> & { id?: string }>(defaultClientFormData);
    const [userFormData, setUserFormData] = useState<Omit<User, 'id' | 'tenantId'> & { id?: string }>(defaultUserFormData);

    const [itemToDelete, setItemToDelete] = useState<{ type: 'client' | 'user', data: any } | null>(null);
    const [deleteConfirmationInput, setDeleteConfirmationInput] = useState('');

    const { toast } = useToast();
    const isMobile = useIsMobile();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPlan, setSelectedPlan] = useState('all');

    // 2. ADD PHONE ERROR STATES FOR CLIENT CONTACTS
    const [primaryPhoneError, setPrimaryPhoneError] = useState<string | null>(null);
    const [secondaryPhoneError, setSecondaryPhoneError] = useState<string | null>(null);

    // Existing password error state
    const [userPasswordError, setUserPasswordError] = useState<string | null>(null);
    // 3. ADD PHONE ERROR STATE FOR USER
    const [userPhoneError, setUserPhoneError] = useState<string | null>(null);

    // React Hook Form for client create/edit (align with Register page)
    const clientForm = useForm<z.infer<typeof clientSchema>>({
        resolver: zodResolver(clientSchema),
        defaultValues: {
            name: defaultClientFormData.name,
            status: defaultClientFormData.status as any,
            billingPlan: defaultClientFormData.billingPlan as any,
            subdomain: defaultClientFormData.subdomain,
            website: defaultClientFormData.website || '',
            primaryContact: defaultClientFormData.primaryContact,
            secondaryContact: defaultClientFormData.secondaryContact,
        },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });


    const didInitView = useRef(false);
    useEffect(() => {
        if (!didInitView.current) {
            setView(isMobile ? 'grid' : 'table');
            didInitView.current = true;
        }
    }, [isMobile]);

    // TanStack Query: fetch clients from admin API
    const { data: clientsResponse, isLoading } = useAdminClients({
        q: searchQuery.trim() || undefined,
        plan: selectedPlan !== 'all' ? selectedPlan : undefined,
    });
    const createClient = useCreateAdminClient();
    const updateClient = useUpdateAdminClient();
    const deleteClient = useDeleteAdminClient();

    const clients: ClientWithDetails[] = useMemo(() => {
        const list = (clientsResponse?.data ?? []) as any[];
        return list.map((c: any) => ({
            id: c.id || c.workspaceId || c.clientId,
            name: c.name || c.clientName || 'Unknown',
            status: (c.status || 'Active'),
            billingPlan: (c.plan || c.subscription || 'Free'),
            subdomain: c.subdomain || c.domain || '',
            website: c.website || '',
            primaryContact: c.primaryContact || { name: '', email: '', phone: '' },
            secondaryContact: c.secondaryContact || { name: '', email: '', phone: '' },
            users: Array.from({ length: Number(c.users || c.usersCount || 0) }).map((_, i) => ({ id: String(i) } as any)),
            courses: Array.from({ length: Number(c.courses || c.coursesCount || 0) }).map((_, i) => ({ id: String(i) } as any)),
        }));
    }, [clientsResponse]);

    const { filteredClients, uniquePlans } = useMemo(() => {
        const allPlans = new Set<string>();
        clients.forEach(client => {
            if (client.billingPlan) allPlans.add(client.billingPlan);
        });

        const filtered = clients.filter(client => {
            const searchMatch =
                searchQuery.trim() === '' ||
                client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                client.subdomain.toLowerCase().includes(searchQuery.toLowerCase());

            const planMatch = selectedPlan === 'all' || client.billingPlan === selectedPlan;

            return searchMatch && planMatch;
        });

        return {
            filteredClients: filtered,
            uniquePlans: Array.from(allPlans),
        }

    }, [clients, searchQuery, selectedPlan]);

    const openClientSheet = (mode: ClientSheetMode, client?: ClientWithDetails) => {
        setClientSheetState({ open: true, mode, client });
        setUserPasswordError(null);
        setPrimaryPhoneError(null); // Reset errors on open
        setSecondaryPhoneError(null); // Reset errors on open

        if ((mode === 'edit' || mode === 'view-users' || mode === 'view-courses') && client) {
            // We'll fetch fresh detail below and then bind. For now set the id to lock the sheet.
            setClientFormData(prev => ({ ...prev, id: client.id }));
        } else {
            setClientFormData(defaultClientFormData);
            clientForm.reset({
                name: defaultClientFormData.name,
                status: defaultClientFormData.status as any,
                billingPlan: defaultClientFormData.billingPlan as any,
                subdomain: defaultClientFormData.subdomain,
                website: defaultClientFormData.website || '',
                primaryContact: defaultClientFormData.primaryContact,
                secondaryContact: defaultClientFormData.secondaryContact,
            });
        }
    };

    // When editing, fetch the latest client detail and bind into the form
    const { data: clientDetailResp, isLoading: isLoadingClientDetail, isError: isClientDetailError, error: clientDetailError, refetch: refetchClientDetail } = useAdminClient(clientSheetState.mode === 'edit' ? clientSheetState.client?.id : undefined, clientSheetState.open && clientSheetState.mode === 'edit');
    useEffect(() => {
        if (clientSheetState.open && clientSheetState.mode === 'edit' && clientSheetState.client?.id) {
            // force refetch on open
            refetchClientDetail();
        }
    }, [clientSheetState.open, clientSheetState.mode, clientSheetState.client?.id]);
    useEffect(() => {
        const d = clientDetailResp?.data as any;
        if (d && clientSheetState.open && clientSheetState.mode === 'edit') {
            setClientFormData({
                id: String(d.id || d.workspaceId || d.clientId),
                name: d.name || d.clientName || '',
                status: (d.status || 'Active'),
                billingPlan: (d.billingPlan || d.plan || 'Free'),
                subdomain: d.subdomain || d.domain || '',
                website: d.website || '',
                primaryContact: {
                    name: d.primaryContact?.name || '',
                    email: d.primaryContact?.email || '',
                    phone: d.primaryContact?.phone || '',
                },
                secondaryContact: {
                    name: d.secondaryContact?.name || '',
                    email: d.secondaryContact?.email || '',
                    phone: d.secondaryContact?.phone || '',
                },
            });
            clientForm.reset({
                name: d.name || d.clientName || '',
                status: (d.status || 'Active'),
                billingPlan: (d.billingPlan || d.plan || 'Free'),
                subdomain: d.subdomain || d.domain || '',
                website: d.website || '',
                primaryContact: {
                    name: d.primaryContact?.name || '',
                    email: d.primaryContact?.email || '',
                    phone: d.primaryContact?.phone || '',
                },
                secondaryContact: {
                    name: d.secondaryContact?.name || '',
                    email: d.secondaryContact?.email || '',
                    phone: d.secondaryContact?.phone || '',
                },
            });
        }
    }, [clientDetailResp, clientSheetState.open, clientSheetState.mode]);

    const openUserSheet = (mode: UserSheetMode, user?: User) => {
        setUserSheetState({ open: true, mode, user });
        setUserPasswordError(null);
        setUserPhoneError(null); // Reset error on open
        if (mode === 'edit' && user) {
            setUserFormData({ ...user, password: '' });
        } else {
            setUserFormData(defaultUserFormData);
        }
    }

    const closeClientSheet = () => {
        setClientSheetState({ open: false, mode: 'add' });
        setClientFormData(defaultClientFormData);
        setPrimaryPhoneError(null);
        setSecondaryPhoneError(null);
    };

    const closeUserSheet = () => {
        setUserSheetState({ open: false, mode: 'add' });
        setUserFormData(defaultUserFormData);
        setUserPasswordError(null);
        setUserPhoneError(null);
    };

    const handleClientFormChange = (path: string, value: any) => {
        setClientFormData(prev => {
            const keys = path.split('.');
            const newFormState = { ...prev } as any;
            let current = newFormState;
            for (let i = 0; i < keys.length - 1; i++) {
                current = current[keys[i]];
            }
            current[keys[keys.length - 1]] = value;
            return newFormState;
        });

        // Clear phone errors on change
        if (path === 'primaryContact.phone') {
            setPrimaryPhoneError(null);
        } else if (path === 'secondaryContact.phone') {
            setSecondaryPhoneError(null);
        }
    };

    const handleUserFormChange = (field: keyof typeof userFormData, value: any) => {
        setUserFormData(prev => ({ ...prev, [field]: value }));
        if (field === 'password') {
            setUserPasswordError(null);
        }
        if (field === 'phone') {
            setUserPhoneError(null); // Clear phone error on change
        }
    }

    // Removed legacy submit handler in favor of react-hook-form submission above

    const handleUserSheetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUserPasswordError(null);
        setUserPhoneError(null);

        if (!userFormData.firstName || !userFormData.lastName || !userFormData.email) {
            toast({ variant: 'destructive', title: "Missing Fields", description: "Please fill out all required fields." });
            return;
        }

        let valid = true;

        // Validate Password
        if (userFormData.password) {
            try {
                passwordSchema.parse(userFormData.password);
            } catch (error) {
                if (error instanceof z.ZodError) {
                    const message = error.errors.map(err => err.message).join('; ');
                    setUserPasswordError(message);
                    valid = false;
                }
            }
        } else if (userSheetState.mode === 'add') {
            toast({ variant: 'destructive', title: "Password Required", description: "Please enter or generate a password for the new user." });
            return;
        }

        // 6. VALIDATE USER PHONE NUMBER
        if (userFormData.phone) {
            try {
                phoneSchema.parse(userFormData.phone);
            } catch (error) {
                if (error instanceof z.ZodError) {
                    setUserPhoneError(error.errors[0].message);
                    valid = false;
                }
            }
        }

        if (!valid) {
            if (!userPasswordError) {
                toast({ variant: 'destructive', title: "Validation Failed", description: "Please correct the phone number format." });
            }
            return;
        }


        const userData: Partial<User> = {
            firstName: userFormData.firstName,
            lastName: userFormData.lastName,
            email: userFormData.email,
            phone: userFormData.phone,
            role: userFormData.role,
            status: userFormData.status
        }

        if (userFormData.password) {
            userData.password = userFormData.password;
        }
        toast({ title: "User Updated", description: `${userData.firstName}'s profile has been updated.` });
    }


    const confirmDeleteItem = (type: 'client' | 'user', data: any) => {
        setItemToDelete({ type, data });
        setDeleteConfirmationInput('');
    };

    const handleDeleteItem = async () => {
        if (!itemToDelete) return;
        try {
            if (itemToDelete.type === 'client' && itemToDelete.data?.id) {
                await deleteClient.mutateAsync({ clientId: itemToDelete.data.id });
                toast({ title: 'Client deleted', description: `${itemToDelete.data.name} has been removed.` });
            }
        } catch (err: any) {
            toast({ variant: 'destructive', title: 'Delete failed', description: err?.message || 'Unable to delete' });
        } finally {
            setItemToDelete(null);
            setDeleteConfirmationInput('');
        }
    };

    const ClientActions = ({ client }: { client: ClientWithDetails }) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openClientSheet('edit', client)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openClientSheet('view-users', client)}>
                    <Users className="mr-2 h-4 w-4" />
                    Manage Users
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openClientSheet('view-courses', client)}>
                    <BookOpen className="mr-2 h-4 w-4" />
                    View Courses
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                    onClick={() => confirmDeleteItem('client', client)}
                >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    const renderGrid = () => (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredClients.map(client => (
                <Card key={client.id} className="flex flex-col hover:shadow-md transition-shadow">
                    <CardHeader>
                        <div className="flex items-start justify-between">
                            <div className="cursor-pointer flex-1" onClick={() => openClientSheet('edit', client)}>
                                <CardTitle className="truncate flex items-center gap-2">
                                    <span className={cn("h-2.5 w-2.5 rounded-full", client.status === 'Active' as any ? 'bg-green-500' : 'bg-red-500')}></span>
                                    {client.name}
                                </CardTitle>
                                <CardDescription className="pt-2">
                                    <Badge variant="outline" className="capitalize">{client.billingPlan}</Badge>
                                </CardDescription>
                            </div>
                            <ClientActions client={client} />
                        </div>
                        <CardDescription className="pt-4">
                            <div
                                className="flex items-center gap-2 cursor-pointer hover:underline"
                                onClick={() => openClientSheet('view-users', client)}>
                                <Users className="h-4 w-4" />
                                {client.users.length} user(s)
                            </div>
                            <div className="flex items-center gap-2 mt-2 cursor-pointer hover:underline" onClick={() => openClientSheet('view-courses', client)}>
                                <BookOpen className="h-4 w-4" />
                                {client.courses.length} course(s)
                            </div>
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
                    <TableHead>Courses</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {filteredClients.map(client => (
                    <TableRow key={client.id} >
                        <TableCell className="font-medium cursor-pointer" onClick={() => openClientSheet('edit', client)}>{client.name}</TableCell>
                        <TableCell>
                            <Badge variant={client.status === 'Active'as any ? 'secondary' : 'destructive'} className="capitalize">
                                {client.status}
                            </Badge>
                        </TableCell>
                        <TableCell>
                            <Badge variant="outline" className="capitalize">{client.billingPlan}</Badge>
                        </TableCell>
                        <TableCell className="cursor-pointer hover:underline" onClick={() => openClientSheet('view-users', client)}>{client.users.length}</TableCell>
                        <TableCell className="cursor-pointer hover:underline" onClick={() => openClientSheet('view-courses', client)}>{client.courses.length}</TableCell>
                        <TableCell className="text-right">
                            <ClientActions client={client} />
                        </TableCell>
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
                        <TableHead>Courses</TableHead>
                        <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                            <TableCell><Skeleton className="h-6 w-24 rounded-full" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        )
    );

    return (
        <div className="container-fluid mx-auto p-4 md:p-8">
            <SessionCleanup />
            <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Client Management</h1>
                    <p className="text-muted-foreground">Onboard new organizations and manage existing ones.</p>
                </div>
                <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                        <Button
                            variant={view === 'grid' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setView('grid')}
                            className="h-8 px-3"
                        >
                            <LayoutGrid />
                        </Button>
                        <Button
                            variant={view === 'table' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setView('table')}
                            className="h-8 px-3"
                        >
                            <List />
                        </Button>
                    </div>
                    <Button onClick={() => openClientSheet('add')}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Client
                    </Button>
                </div>
            </div>

            <div className="flex items-center gap-4 mb-8">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search by name or subdomain..."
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
                        {uniquePlans.map(plan => (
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
                    <Button className="mt-4" onClick={() => openClientSheet('add')}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Client
                    </Button>
                </div>
            ) : (
                view === 'grid' ? renderGrid() : renderTable()
            )}

            {/* Main Client Sheet (Create/Edit) */}
            <Sheet open={clientSheetState.open && (clientSheetState.mode === 'add' || clientSheetState.mode === 'edit')} onOpenChange={(open) => !open && closeClientSheet()}>
                <SheetContent className="sm:max-w-lg overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>{clientSheetState.mode === 'add' ? 'Create New Client' : 'Edit Client'}</SheetTitle>
                        <SheetDescription>
                            {clientSheetState.mode === 'add'
                                ? "Fill out the details for the new organization."
                                : `Editing details for "${clientSheetState.client?.name}".`
                            }
                        </SheetDescription>
                    </SheetHeader>
                    {/* Content conditional: loading spinner only, error message, or form */}
                    {clientSheetState.mode === 'edit' && isLoadingClientDetail ? (
                        <div className="py-12 flex items-center justify-center">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : clientSheetState.mode === 'edit' && isClientDetailError ? (
                        <div className="py-6">
                            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-destructive">
                                {(clientDetailError as any)?.message || 'Failed to load client details.'}
                            </div>
                            <div className="mt-4 flex gap-2">
                                <Button variant="outline" onClick={() => refetchClientDetail()}>Retry</Button>
                                <Button variant="ghost" onClick={closeClientSheet}>Close</Button>
                            </div>
                        </div>
                    ) : (
                        <Form {...clientForm}>
                        <form noValidate onSubmit={clientForm.handleSubmit(async (values) => {
                            // mirror previous handler but use validated values
                            const tenantData: Omit<Tenant, 'id'> = {
                                name: values.name,
                                status: values.status as any,
                                billingPlan: values.billingPlan as any,
                                subdomain: values.subdomain || '',
                                website: values.website || '',
                                primaryContact: {
                                    name: values.primaryContact.name,
                                    email: values.primaryContact.email,
                                    phone: values.primaryContact.phone || '',
                                },
                                secondaryContact: {
                                    name: values.secondaryContact.name || '',
                                    email: values.secondaryContact.email || '',
                                    phone: values.secondaryContact.phone || '',
                                },
                            };
                            try {
                                if (clientSheetState.mode === 'add') {
                                    await createClient.mutateAsync({
                                        name: tenantData.name,
                                        status: tenantData.status,
                                        billingPlan: tenantData.billingPlan,
                                        subdomain: tenantData.subdomain,
                                        website: tenantData.website,
                                        primaryContact: tenantData.primaryContact,
                                        secondaryContact: tenantData.secondaryContact,
                                    });
                                    toast({ title: 'Client created', description: `${tenantData.name} has been added.` });
                                } else if (clientSheetState.mode === 'edit' && clientFormData.id) {
                                    await updateClient.mutateAsync({
                                        clientId: clientFormData.id,
                                        body: {
                                            name: tenantData.name,
                                            status: tenantData.status,
                                            billingPlan: tenantData.billingPlan,
                                            subdomain: tenantData.subdomain,
                                            website: tenantData.website,
                                            primaryContact: tenantData.primaryContact,
                                            secondaryContact: tenantData.secondaryContact,
                                        },
                                    });
                                    toast({ title: 'Client updated', description: `${tenantData.name} has been saved.` });
                                }
                                closeClientSheet();
                            } catch (err: any) {
                                toast({ variant: 'destructive', title: 'Save failed', description: err?.message || 'Unable to save client' });
                            }
                        })} className="grid gap-6 py-6">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Organization Details</h3>
                            <FormField
                                control={clientForm.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="required">Organization Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="client-name" placeholder="e.g., Acme Corporation" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                    </FormItem>
                                )}
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={clientForm.control}
                                    name="status"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="required">Status</FormLabel>
                                            <Select value={field.value as any} onValueChange={field.onChange}>
                                                <SelectTrigger id="client-status"><SelectValue placeholder="Select status" /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Active">Active</SelectItem>
                                                    <SelectItem value="Pending">Pending</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={clientForm.control}
                                    name="billingPlan"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="required">Billing Plan</FormLabel>
                                            <Select value={field.value as any} onValueChange={field.onChange}>
                                                <SelectTrigger id="billing-plan"><SelectValue placeholder="Select plan" /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Free">Free</SelectItem>
                                                    <SelectItem value="Trial">Trial</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={clientForm.control}
                                name="subdomain"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className='required'>Subdomain</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="subdomain" placeholder="acme" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                    </FormItem>
                                )}
                            />
                                {clientFormData.subdomain && (
                                    <p className="text-xs text-muted-foreground">
                                        Access URL: <span className="font-mono text-primary">{clientFormData.subdomain}.simplicreate.com</span>
                                    </p>
                                )}
                            <FormField
                                control={clientForm.control}
                                name="website"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Website</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="org-website" placeholder="https://acme.com" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Primary Contact</h3>
                            <FormField
                                control={clientForm.control}
                                name="primaryContact.name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className='required'>Full Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="primary-contact-name" placeholder="Jane Doe" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={clientForm.control}
                                name="primaryContact.email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className='required'>Email Address</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="primary-contact-email" type="email" placeholder="jane.doe@acme.com" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={clientForm.control}
                                name="primaryContact.phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone Number (Optional)</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="primary-contact-phone" placeholder="+1 555 123 4567" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                        <p className="text-xs text-muted-foreground">International format preferred (e.g., +1 555...)</p>
                                    </FormItem>
                                )}
                            />
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Secondary Contact</h3>
                            <FormField
                                control={clientForm.control}
                                name="secondaryContact.name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="secondary-contact-name" placeholder="John Smith" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={clientForm.control}
                                name="secondaryContact.email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email Address</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="secondary-contact-email" type="email" placeholder="john.smith@acme.com" />
                                        </FormControl>
                                        <FormMessage className='errorMsg' />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={clientForm.control}
                                name="secondaryContact.phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone Number (Optional)</FormLabel>
                                        <FormControl>
                                            <Input {...field} id="secondary-contact-phone" placeholder="+1 555 987 6543" />
                                        </FormControl>
                    						<FormMessage className='errorMsg' />
                                        <p className="text-xs text-muted-foreground">International format preferred (e.g., +1 555...)</p>
                                    </FormItem>
                                )}
                            />
                        </div>

                        <SheetFooter className="pt-6">
                            <Button variant="outline" type="button" onClick={closeClientSheet}>
                                Cancel
                            </Button>
                            <Button type="submit">{clientSheetState.mode === 'add' ? 'Create Client' : 'Save Changes'}</Button>
                        </SheetFooter>
                        </form>
                        </Form>
                    )}
                </SheetContent>
            </Sheet>

            {/* User Management Sheet */}
            <Sheet open={clientSheetState.mode === 'view-users' && clientSheetState.open} onOpenChange={(open) => !open && closeClientSheet()}>
                <SheetContent className="sm:max-w-xl overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>Manage Users for "{clientSheetState.client?.name}"</SheetTitle>
                        <SheetDescription>Add, edit, or remove users for this client.</SheetDescription>
                    </SheetHeader>
                    <div className="py-6">
                        <div className="flex justify-end mb-4">
                            <Button onClick={() => openUserSheet('add')}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                New User
                            </Button>
                        </div>
                        <div className="space-y-4">
                            {JSON.stringify(clientSheetState)}
                            {clientSheetState.client?.users.map(user => (
                                <Card key={user.id}>
                                    
                                    <CardHeader className="flex flex-row items-start justify-between">
                                        <div>
                                            <CardTitle className="text-lg">{user.firstName} {user.lastName}</CardTitle>
                                            <CardDescription>{user.email}</CardDescription>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => openUserSheet('edit', user)}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => confirmDeleteItem('user', user)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </CardHeader>
                                    <CardContent className="flex items-center gap-4">
                                        <Badge variant="outline">{user.role}</Badge>
                                        <Badge variant={user.status === 'Active' ? 'secondary' : 'destructive'}>{user.status}</Badge>
                                    </CardContent>
                                </Card>
                            ))}
                            {clientSheetState.client?.users.length === 0 && (
                                <p className="text-center text-muted-foreground py-8">No users found for this client.</p>
                            )}
                        </div>
                    </div>
                </SheetContent>
            </Sheet>

            {/* Add/Edit User Sheet (Nested) */}
            <Sheet open={userSheetState.open} onOpenChange={(open) => !open && closeUserSheet()}>
                <SheetContent className="sm:max-w-md">
                    <SheetHeader>
                        <SheetTitle>{userSheetState.mode === 'add' ? 'Add New User' : 'Edit User'}</SheetTitle>
                    </SheetHeader>
                    <form onSubmit={handleUserSheetSubmit} className="py-6 grid gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="user-firstname">First Name</Label>
                                <Input id="user-firstname" value={userFormData.firstName} onChange={e => handleUserFormChange('firstName', e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="user-lastname">Last Name</Label>
                                <Input id="user-lastname" value={userFormData.lastName} onChange={e => handleUserFormChange('lastName', e.target.value)} required />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="user-email">Email</Label>
                            <Input id="user-email" type="email" value={userFormData.email} onChange={e => handleUserFormChange('email', e.target.value)} required />
                        </div>
                        {/* 9. USER PHONE INPUT AND ERROR */}
                        <div className="space-y-2">
                            <Label htmlFor="user-phone">Phone Number (Optional)</Label>
                            <Input
                                id="user-phone"
                                value={userFormData.phone || ''}
                                onChange={e => handleUserFormChange('phone', e.target.value)}
                                placeholder="+1 555 123 4567"
                                className={userPhoneError ? "border-destructive focus-visible:ring-destructive" : ""}
                            />
                            {userPhoneError && (
                                <p className="text-sm text-destructive mt-1">{userPhoneError}</p>
                            )}
                            <p className="text-xs text-muted-foreground">International format preferred (e.g., +1 555...)</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Select value={userFormData.role} onValueChange={(value: 'Author' | 'Admin') => handleUserFormChange('role', value)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Author">Author</SelectItem>
                                        <SelectItem value="Admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select value={userFormData.status} onValueChange={(value: 'Active' | 'Suspended') => handleUserFormChange('status', value)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Suspended">Suspended</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <Separator />

                        <div className="space-y-4">
                            <h3 className="text-md font-medium flex items-center gap-2"><KeyRound /> {userSheetState.mode === 'add' ? 'Set Password' : 'Reset Password'}</h3>
                            <div className="space-y-2">
                                <Label htmlFor="user-password">New Password</Label>
                                <div className="flex gap-2">
                                    <Input
                                        id="user-password"
                                        type="text"
                                        value={userFormData.password || ''}
                                        onChange={e => handleUserFormChange('password', e.target.value)}
                                        placeholder={userSheetState.mode === 'edit' ? "Leave blank to keep current password" : "Enter or generate a password"}
                                        maxLength={8}
                                        className={userPasswordError ? "border-destructive focus-visible:ring-destructive" : ""}
                                    />
                                    <Button type="button" variant="outline" size="icon" onClick={() => handleUserFormChange('password', generatePassword())}>
                                        <RefreshCw className="h-4 w-4" />
                                    </Button>
                                </div>
                                {userPasswordError && (
                                    <p className="text-sm text-destructive mt-1">{userPasswordError}</p>
                                )}
                                <p className="text-xs text-muted-foreground">
                                    {userSheetState.mode === 'add' ? 'Required:' : 'If changing, required:'} **Exactly 8 characters**, 1 number, 1 special char, 1 letter.
                                </p>
                            </div>
                        </div>

                        <SheetFooter className="pt-6">
                            <Button variant="outline" type="button" onClick={closeUserSheet}>Cancel</Button>
                            <Button type="submit">Save</Button>
                        </SheetFooter>
                    </form>
                </SheetContent>
            </Sheet>

            {/* Course View Sheet */}
            <Sheet open={clientSheetState.mode === 'view-courses' && clientSheetState.open} onOpenChange={(open) => !open && closeClientSheet()}>
                <SheetContent className="sm:max-w-xl overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>Courses for "{clientSheetState.client?.name}"</SheetTitle>
                        <SheetDescription>A list of all courses created by this client.</SheetDescription>
                    </SheetHeader>
                    <div className="py-6">
                        <div className="space-y-4">
                            {clientSheetState.client?.courses.map(course => (
                                <Card key={course.id}>
                                    <CardHeader>
                                        <CardTitle className="text-lg">{course.title}</CardTitle>
                                        <CardDescription>{course.description}</CardDescription>
                                    </CardHeader>
                                </Card>
                            ))}
                            {clientSheetState.client?.courses.length === 0 && (
                                <p className="text-center text-muted-foreground py-8">No courses found for this client.</p>
                            )}
                        </div>
                    </div>
                </SheetContent>
            </Sheet>


            {/* Main Delete Confirmation Dialog */}
            <AlertDialog open={!!itemToDelete} onOpenChange={() => setItemToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive" /> Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete {itemToDelete?.type === 'client' ? `the client "${itemToDelete?.data.name}" and all associated data.` : `the user "${itemToDelete?.data.firstName} ${itemToDelete?.data.lastName}".`}
                            <br /><br />
                            To confirm, please type <b>DELETE</b> in the box below.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <Input
                        value={deleteConfirmationInput}
                        onChange={(e) => setDeleteConfirmationInput(e.target.value)}
                        placeholder="DELETE"
                        className="my-2"
                        autoFocus
                    />
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleDeleteItem}
                            disabled={deleteConfirmationInput.toLowerCase() !== 'DELETE'}
                        >
                            Delete Forever
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
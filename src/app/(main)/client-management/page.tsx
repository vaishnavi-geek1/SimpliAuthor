'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Tenant, User, Contact, Course } from '@/types/course';
import * as db from '@/lib/db';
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
import { LayoutGrid, List, PlusCircle, MoreHorizontal, Edit, Trash2, AlertTriangle, Users, ArrowLeft, KeyRound, RefreshCw, BookOpen, Search } from 'lucide-react';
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
    status: 'active',
    billingPlan: 'free',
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
    const [clients, setClients] = useState<ClientWithDetails[]>([]);
    const [view, setView] = useState<ViewType>('table');
    const [loading, setLoading] = useState(true);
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

    useEffect(() => {
        setView(isMobile ? 'grid' : 'table');
    }, [isMobile]);

    const fetchClients = useCallback(async () => {
        setLoading(true);
        const tenantsData = await db.getAll('tenants');
        const clientsWithDetails = await Promise.all(
            tenantsData.map(async (tenant) => {
                const users = await db.getUsersByTenant(tenant.id);
                const courses = await db.getCoursesByTenant(tenant.id);
                return { ...tenant, users, courses };
            })
        );
        setClients(clientsWithDetails);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchClients();
    }, [fetchClients]);

    const openClientSheet = (mode: ClientSheetMode, client?: ClientWithDetails) => {
        setClientSheetState({ open: true, mode, client });
        setUserPasswordError(null); 
        setPrimaryPhoneError(null); // Reset errors on open
        setSecondaryPhoneError(null); // Reset errors on open

        if ((mode === 'edit' || mode === 'view-users' || mode === 'view-courses') && client) {
            setClientFormData({
                id: client.id,
                name: client.name,
                status: client.status,
                billingPlan: client.billingPlan || 'free',
                subdomain: client.subdomain || '',
                website: client.website || '',
                primaryContact: {
                    name: client.primaryContact?.name || '',
                    email: client.primaryContact?.email || '',
                    phone: client.primaryContact?.phone || '',
                },
                secondaryContact: {
                    name: client.secondaryContact?.name || '',
                    email: client.secondaryContact?.email || '',
                    phone: client.secondaryContact?.phone || '',
                }
            });
        } else {
            setClientFormData(defaultClientFormData);
        }
    };
    
    const openUserSheet = (mode: UserSheetMode, user?: User) => {
        setUserSheetState({ open: true, mode, user });
        setUserPasswordError(null);
        setUserPhoneError(null); // Reset error on open
        if(mode === 'edit' && user) {
            setUserFormData({...user, password: ''}); 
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
        setUserFormData(prev => ({...prev, [field]: value}));
        if (field === 'password') {
            setUserPasswordError(null);
        }
        if (field === 'phone') {
            setUserPhoneError(null); // Clear phone error on change
        }
    }

    const handleClientSheetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Reset errors
        setPrimaryPhoneError(null);
        setSecondaryPhoneError(null);

        if (clientFormData.name.trim() === '') return;
        
        // 4. VALIDATE CLIENT PHONE NUMBERS
        let valid = true;
        
        if (clientFormData.primaryContact.phone) {
            try {
                phoneSchema.parse(clientFormData.primaryContact.phone);
            } catch (error) {
                if (error instanceof z.ZodError) {
                    setPrimaryPhoneError(error.errors[0].message);
                    valid = false;
                }
            }
        }

        if (clientFormData.secondaryContact.phone) {
            try {
                phoneSchema.parse(clientFormData.secondaryContact.phone);
            } catch (error) {
                if (error instanceof z.ZodError) {
                    setSecondaryPhoneError(error.errors[0].message);
                    valid = false;
                }
            }
        }

        if (!valid) {
            toast({ variant: 'destructive', title: "Validation Failed", description: "Please correct the phone number formats." });
            return;
        }

        const tenantData: Omit<Tenant, 'id'> = {
            name: clientFormData.name,
            status: clientFormData.status,
            billingPlan: clientFormData.billingPlan,
            subdomain: clientFormData.subdomain,
            website: clientFormData.website,
            primaryContact: clientFormData.primaryContact,
            secondaryContact: clientFormData.secondaryContact,
        };


        if (clientSheetState.mode === 'add') {
            await db.addOrUpdate('tenants', { 
                id: crypto.randomUUID(), 
                ...tenantData
            });
            toast({ title: "Client Created", description: `"${clientFormData.name}" has been added.` });
        } else if (clientSheetState.mode === 'edit' && clientFormData.id) {
            await db.addOrUpdate('tenants', { 
                id: clientFormData.id, 
                ...tenantData
            });
            toast({ title: "Client Updated", description: `"${clientFormData.name}" has been updated.` });
        }

        fetchClients();
        closeClientSheet();
    };
    
    const handleUserSheetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setUserPasswordError(null);
        setUserPhoneError(null);

        if(!userFormData.firstName || !userFormData.lastName || !userFormData.email) {
            toast({variant: 'destructive', title: "Missing Fields", description: "Please fill out all required fields."});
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
            toast({variant: 'destructive', title: "Password Required", description: "Please enter or generate a password for the new user."});
            return;
        }
        
        // 5. VALIDATE USER PHONE NUMBER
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


        if(userSheetState.mode === 'add' && clientSheetState.client?.id) {
            await db.addOrUpdate('users', {
                id: crypto.randomUUID(),
                tenantId: clientSheetState.client.id,
                ...userData
            } as User);
            toast({title: "User Added", description: `${userData.firstName} has been added to ${clientSheetState.client.name}`});
        } else if (userSheetState.mode === 'edit' && userFormData.id && clientSheetState.client?.id) {
            const dataToUpdate = userFormData.password ? {...userData} : {...userData, password: undefined};
            
            await db.addOrUpdate('users', {
                id: userFormData.id,
                tenantId: clientSheetState.client.id,
                ...dataToUpdate
            } as User);
            toast({title: "User Updated", description: `${userData.firstName}'s profile has been updated.`});
        }
        closeUserSheet();
        fetchClients(); 
        
        if (clientSheetState.client?.id) {
            const updatedTenant = await db.getById('tenants', clientSheetState.client.id);
            if(updatedTenant) {
                const users = await db.getUsersByTenant(clientSheetState.client.id);
                const courses = await db.getCoursesByTenant(clientSheetState.client.id);
                openClientSheet('view-users', { ...updatedTenant, users, courses });
            }
        }
    }

    const confirmDeleteItem = (type: 'client' | 'user', data: any) => {
        setItemToDelete({type, data});
        setDeleteConfirmationInput('');
    };

    const handleDeleteItem = async () => {
        if (!itemToDelete) return;
        
        if(itemToDelete.type === 'client') {
            await db.deleteTenantPermanently(itemToDelete.data.id);
            toast({
                title: 'Client Deleted',
                description: `"${itemToDelete.data.name}" and all associated data have been permanently deleted.`,
            });
            fetchClients();
        } else if (itemToDelete.type === 'user') {
            await db.deleteById('users', itemToDelete.data.id);
            toast({
                title: 'User Deleted',
                description: `"${itemToDelete.data.firstName} ${itemToDelete.data.lastName}" has been permanently deleted.`,
            });
            fetchClients();
            if (clientSheetState.client?.id) {
                const updatedTenant = await db.getById('tenants', clientSheetState.client.id);
                if(updatedTenant) {
                    const users = await db.getUsersByTenant(clientSheetState.client.id);
                    const courses = await db.getCoursesByTenant(clientSheetState.client.id);
                    openClientSheet('view-users', { ...updatedTenant, users, courses });
                }
            }
        }
        
        setItemToDelete(null);
        setDeleteConfirmationInput('');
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
                                <span className={cn("h-2.5 w-2.5 rounded-full", client.status === 'active' ? 'bg-green-500' : 'bg-red-500')}></span>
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
                                <Users className="h-4 w-4"/> 
                                {client.users.length} user(s)
                            </div>
                            <div className="flex items-center gap-2 mt-2 cursor-pointer hover:underline" onClick={() => openClientSheet('view-courses', client)}>
                                <BookOpen className="h-4 w-4"/> 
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
                            <Badge variant={client.status === 'active' ? 'secondary' : 'destructive'} className="capitalize">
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
                        <CardFooter/>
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
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Client Management</h1>
                    <p className="text-muted-foreground">Onboard new organizations and manage existing ones.</p>
                </div>
                <div className="flex items-center gap-2">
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

            {loading ? (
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
                    <form onSubmit={handleClientSheetSubmit} className="grid gap-6 py-6">
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Organization Details</h3>
                            <div className="grid items-center gap-2">
                                <Label htmlFor="client-name">Organization Name</Label>
                                <Input id="client-name" value={clientFormData.name} onChange={(e) => handleClientFormChange('name', e.target.value)} placeholder="e.g., Acme Corporation" required />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid items-center gap-2">
                                    <Label htmlFor="client-status">Status</Label>
                                    <Select value={clientFormData.status} onValueChange={(value: 'active' | 'suspended') => handleClientFormChange('status', value)}>
                                        <SelectTrigger id="client-status"><SelectValue placeholder="Select status" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="suspended">Suspended</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid items-center gap-2">
                                    <Label htmlFor="billing-plan">Billing Plan</Label>
                                    <Select value={clientFormData.billingPlan} onValueChange={(value) => handleClientFormChange('billingPlan', value)}>
                                        <SelectTrigger id="billing-plan"><SelectValue placeholder="Select plan" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="free">Free</SelectItem>
                                            <SelectItem value="basic">Basic</SelectItem>
                                            <SelectItem value="premium">Premium</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="grid items-center gap-2">
                                <Label htmlFor="subdomain">Subdomain</Label>
                                <Input id="subdomain" value={clientFormData.subdomain} onChange={(e) => handleClientFormChange('subdomain', e.target.value)} placeholder="acme" />
                                {clientFormData.subdomain && (
                                    <p className="text-xs text-muted-foreground">
                                        Access URL: <span className="font-mono text-primary">{clientFormData.subdomain}.simplicreate.com</span>
                                    </p>
                                )}
                            </div>
                            <div className="grid items-center gap-2">
                                <Label htmlFor="org-website">Website</Label>
                                <Input id="org-website" value={clientFormData.website || ''} onChange={(e) => handleClientFormChange('website', e.target.value)} placeholder="https://acme.com" />
                            </div>
                        </div>

                        <Separator />
                        
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Primary Contact</h3>
                            <div className="grid items-center gap-2">
                                <Label htmlFor="primary-contact-name">Full Name</Label>
                                <Input id="primary-contact-name" value={clientFormData.primaryContact.name} onChange={(e) => handleClientFormChange('primaryContact.name', e.target.value)} placeholder="Jane Doe" />
                            </div>
                            <div className="grid items-center gap-2">
                                <Label htmlFor="primary-contact-email">Email Address</Label>
                                <Input id="primary-contact-email" type="email" value={clientFormData.primaryContact.email} onChange={(e) => handleClientFormChange('primaryContact.email', e.target.value)} placeholder="jane.doe@acme.com" />
                            </div>
                            {/* 7. PRIMARY PHONE INPUT AND ERROR */}
                            <div className="grid items-center gap-2">
                                <Label htmlFor="primary-contact-phone">Phone Number (Optional)</Label>
                                <Input 
                                    id="primary-contact-phone" 
                                    value={clientFormData.primaryContact.phone || ''} 
                                    onChange={(e) => handleClientFormChange('primaryContact.phone', e.target.value)} 
                                    placeholder="+1 555 123 4567"
                                    className={primaryPhoneError ? "border-destructive focus-visible:ring-destructive" : ""}
                                />
                                {primaryPhoneError && (
                                    <p className="text-sm text-destructive mt-1">{primaryPhoneError}</p>
                                )}
                                <p className="text-xs text-muted-foreground">International format preferred (e.g., +1 555...)</p>
                            </div>
                        </div>

                        <Separator />
                        
                        <div className="space-y-4">
                            <h3 className="text-lg font-medium">Secondary Contact</h3>
                            <div className="grid items-center gap-2">
                                <Label htmlFor="secondary-contact-name">Full Name</Label>
                                <Input id="secondary-contact-name" value={clientFormData.secondaryContact.name} onChange={(e) => handleClientFormChange('secondaryContact.name', e.target.value)} placeholder="John Smith" />
                            </div>
                            <div className="grid items-center gap-2">
                                <Label htmlFor="secondary-contact-email">Email Address</Label>
                                <Input id="secondary-contact-email" type="email" value={clientFormData.secondaryContact.email} onChange={(e) => handleClientFormChange('secondaryContact.email', e.target.value)} placeholder="john.smith@acme.com" />
                            </div>
                             {/* 8. SECONDARY PHONE INPUT AND ERROR */}
                            <div className="grid items-center gap-2">
                                <Label htmlFor="secondary-contact-phone">Phone Number (Optional)</Label>
                                <Input 
                                    id="secondary-contact-phone" 
                                    value={clientFormData.secondaryContact.phone || ''} 
                                    onChange={(e) => handleClientFormChange('secondaryContact.phone', e.target.value)} 
                                    placeholder="+1 555 987 6543" 
                                    className={secondaryPhoneError ? "border-destructive focus-visible:ring-destructive" : ""}
                                />
                                {secondaryPhoneError && (
                                    <p className="text-sm text-destructive mt-1">{secondaryPhoneError}</p>
                                )}
                                <p className="text-xs text-muted-foreground">International format preferred (e.g., +1 555...)</p>
                            </div>
                        </div>

                        <SheetFooter className="pt-6">
                            <Button variant="outline" type="button" onClick={closeClientSheet}>
                                Cancel
                            </Button>
                            <Button type="submit">{clientSheetState.mode === 'add' ? 'Create Client' : 'Save Changes'}</Button>
                        </SheetFooter>
                    </form>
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
                            <Input id="user-email" type="email" value={userFormData.email} onChange={e => handleUserFormChange('email', e.target.value)} required/>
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
                            <br/><br/>
                            To confirm, please type **delete** in the box below.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <Input
                        value={deleteConfirmationInput}
                        onChange={(e) => setDeleteConfirmationInput(e.target.value)}
                        placeholder="delete"
                        className="my-2"
                        autoFocus
                    />
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleDeleteItem}
                            disabled={deleteConfirmationInput.toLowerCase() !== 'delete'}
                        >
                            Delete Forever
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
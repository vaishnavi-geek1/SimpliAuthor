"use client";

import { useEffect, useState } from 'react';
import { Tenant, User, Course } from '@/types/course';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Edit, MoreHorizontal, Trash2, KeyRound, Eye, EyeOff, Info, Mail, Lock, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import { registerUser, updateUser, getUserById } from '@/lib/users';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type ClientWithDetails = Tenant & { users: User[]; courses: Course[] };

// 2. DEFINE ZOD PASSWORD SCHEMA: 8-20 chars, include upper, lower, number, special
const passwordSchema = z.string()
    .min(8, "Must be at least 8 characters long")
    .max(20, "Must be at most 20 characters long")
    .regex(/(?=.*[0-9])/, "Must contain at least one number")
    .regex(/(?=.*[!@#$%^&*])/, "Must contain at least one special character (!@#$%^&*)")
    .regex(/(?=.*[a-z])/, "Must contain at least one lowercase letter")
    .regex(/(?=.*[A-Z])/, "Must contain at least one uppercase letter");

const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?(\(?\d{1,4}\)?[-.\s]?){1,4}\d{1,9}$/;
const phoneSchema = z
    .string()
    .min(1, { message: 'Phone number cannot be empty if provided.' })
    .max(25, { message: 'Phone number is too long.' })
    .regex(phoneRegex, {
        message:
            'Invalid phone number format. Please include country code (e.g. +1 555-123-4567) or a local number.',
    })
    .or(z.literal(''));

const defaultUserFormData: Omit<User, 'id' | 'tenantId'> = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'Author',
    status: 'Active',
    password: '',
};

const userFormSchema = z.object({
    firstName: z.string().min(1, 'First name is required').max(100, 'First name must be at most 100 characters.'),
    lastName: z.string().min(1, 'Last name is required').max(100, 'Last name must be at most 100 characters.'),
    email: z.string().min(1, 'Email is required').max(255, 'Email must be at most 255 characters.').email('Enter a valid email address.'),
    phone: z.string().min(1, "Phone Number is required"),
    role: z.enum(['Author', 'Admin']),
    status: z.enum(['Active', 'Suspended']),
    isEdit: z.boolean(),
    password: z.string().optional().or(z.literal('')),
}).superRefine((data, ctx) => {
    // Password is mandatory while adding (isEdit === false)
    if (!data.isEdit && (!data.password || data.password.trim() === '')) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['password'], message: 'Password is required' });
        return;
    }
    // If password provided (add or edit), enforce complexity rules
    if (data.password && data.password.trim() !== '') {
        try {
            passwordSchema.parse(data.password);
        } catch (e) {
            if (e instanceof z.ZodError) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['password'], message: e.errors.map(er => er.message).join('; ') });
            }
        }
    }
})

// removed password generator in favor of eye toggle

type Props = {
    open: boolean;
    client?: ClientWithDetails;
    onOpenChange: (open: boolean) => void;
    startWithForm?: boolean; // if true, open nested user form immediately in add mode
    editUser?: Partial<User> | null;
    selectedUserId?: string;
    onSaved?: () => void;
};

export default function UsersManagementSheet({ open, client, onOpenChange, startWithForm, editUser, selectedUserId, onSaved }: Props) {
    const { toast } = useToast();
    const [nestedOpen, setNestedOpen] = useState(false);
    const [inlineForm, setInlineForm] = useState<boolean>(true);
    const [mode, setMode] = useState<'add' | 'edit'>('add');
    const form = useForm<z.infer<typeof userFormSchema>>({
        resolver: zodResolver(userFormSchema),
        defaultValues: { ...defaultUserFormData, isEdit: false },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });
    const [itemToDelete, setItemToDelete] = useState<User | null>(null);
    const [isLoadingUser, setIsLoadingUser] = useState<boolean>(false);
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const [isSubmittingUser, setIsSubmittingUser] = useState(false);

    useEffect(() => {
        async function loadForEdit(userId: string) {
            try {
                setIsLoadingUser(true);
                const resp = await getUserById(userId);
                const u: any = resp?.data || resp;
                setMode('edit');
                setInlineForm(true);
                setNestedOpen(false);
                setEditingUserId(String(u.id));
                form.reset({
                    firstName: u.firstName || '',
                    lastName: u.lastName || '',
                    email: u.email || '',
                    phone: u.phone || u.phoneNumber || '',
                    role: (u.role === 'TENANT' ? 'Admin' : 'Author') as any,
                    status: (u.status === 'SUSPENDED' ? 'Suspended' : 'Active') as any,
                    password: '',
                    isEdit: true,
                });
            } catch (err: any) {
                toast({ variant: 'destructive', title: 'Failed to load user', description: err?.message || 'Unable to fetch user' });
                setInlineForm(false);
            } finally {
                setIsLoadingUser(false);
            }
        }

        if (open && startWithForm) {
            if (selectedUserId) {
                loadForEdit(selectedUserId);
            } else if (editUser && editUser.id) {
                // fallback if editUser is provided directly
                loadForEdit(String(editUser.id));
            } else {
                setMode('add');
                setInlineForm(true);
                setNestedOpen(false);
                setEditingUserId(null);
                form.reset({ ...defaultUserFormData, isEdit: false });
            }
        } else if (!open) {
            setInlineForm(true);
            setNestedOpen(false);
        }
    }, [open, startWithForm, editUser, selectedUserId, toast]);

    function openUserSheet(m: 'add' | 'edit', user?: User) {
        setMode(m);
        setNestedOpen(true);
        if (m === 'edit' && user) {
            setEditingUserId(String(user.id));
            form.reset({
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: (user as any).phone || (user as any).phoneNumber || '',
                role: user.role as any,
                status: user.status as any,
                password: '',
                isEdit: true,
            });
        } else {
            setEditingUserId(null);
            form.reset({ ...defaultUserFormData, isEdit: false });
        }
    }

    function handleUserFormChange(field: keyof Omit<User, 'id' | 'tenantId'> | 'isEdit', value: any) {
        form.setValue(field as any, value, { shouldValidate: true });
    }

    async function handleUserSheetSubmit(e: React.FormEvent) {
        e.preventDefault();
        const valid = await form.trigger();
        if (!valid) return;
        const values = form.getValues();
        setIsSubmittingUser(true);
        try {
            if (mode === 'add') {
                await registerUser({
                    firstName: values.firstName,
                    lastName: values.lastName,
                    email: values.email,
                    phoneNumber: values.phone || '',
                    role: values.role === 'Admin' ? 'TENANT' : 'AUTHOR',
                    status: (values.status || 'Active').toUpperCase(),
                    password: values.password || '',
                    workspaceId: String(client?.id || ''),
                } as any);
                toast({ title: 'User Added', description: `${values.firstName} has been added.` });
            } else {
                await updateUser({
                    userId: String(editingUserId || ''),
                    firstName: values.firstName,
                    lastName: values.lastName,
                    email: values.email,
                    phoneNumber: values.phone || '',
                    role: values.role === 'Admin' ? 'TENANT' : 'AUTHOR',
                    status: (values.status || 'Active').toUpperCase(),
                    password: values.password || '',
                    workspaceId: String(client?.id || ''),
                });
                toast({ title: 'User Updated', description: `${values.firstName}'s profile has been updated.` });
            }
            setNestedOpen(false);
            onOpenChange(false);
            if (onSaved) onSaved();
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'Request failed', description: error?.data?.error || 'Unable to save user' });
        } finally {
            setIsSubmittingUser(false);
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{mode === 'add' ? 'Add New User' : 'Edit User'}</SheetTitle>
                    <SheetDescription>{mode === 'add' ? 'Create a new user in this client.' : 'Update user details.'}</SheetDescription>
                </SheetHeader>

                {isLoadingUser ? (
                    <div className="py-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-24" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-16" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-16" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleUserSheetSubmit} className="py-6 grid gap-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="user-firstname" className="required">First Name</Label>
                                <Input id="user-firstname" placeholder="First Name" {...form.register('firstName')} />
                                {form.formState.errors.firstName && <p className="text-sm errorMsg mt-1">{form.formState.errors.firstName.message as any}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="user-lastname" className="required">Last Name</Label>
                                <Input id="user-lastname" placeholder="Last Name" {...form.register('lastName')} />
                                {form.formState.errors.lastName && <p className="text-sm errorMsg mt-1">{form.formState.errors.lastName.message as any}</p>}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="user-email" className="required">Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input id="user-email" type="email" disabled={mode === 'edit'} placeholder="Email" {...form.register('email')} className="pl-9" />
                            </div>
                            {form.formState.errors.email && <p className="text-sm errorMsg mt-1">{form.formState.errors.email.message as any}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="user-phone" className="required">Phone Number</Label>
                            <Input id="user-phone" placeholder="Phone Number" {...form.register('phone')} />
                            {form.formState.errors.phone && <p className="text-sm errorMsg mt-1">{form.formState.errors.phone.message as any}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="user-role">Role</Label>
                                <Input
                                    id="user-role"
                                    name="user-role"
                                    className='hidden'
                                />
                                <Select value={form.watch('role')} onValueChange={(value: 'Author' | 'Admin') => handleUserFormChange('role', value)}>
                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Author">Author</SelectItem>
                                        <SelectItem value="Admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="user-status">Status</Label>
                                <Input
                                    id="user-status"
                                    name="user-status"
                                    className='hidden'
                                />
                                <Select value={form.watch('status')} onValueChange={(value: 'Active' | 'Suspended') => handleUserFormChange('status', value)}>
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
                            <h3 className="text-md font-medium flex items-center gap-2">
                                <KeyRound className='required' /> {mode === 'add' ? 'Set Password' : 'Reset Password'}
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <span className="inline-flex items-center justify-center ml-1 text-muted-foreground cursor-default">
                                                <Info className="h-4 w-4" />
                                            </span>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>8-20 chars, upper, lower, number, special (e.g. Abc!1234).</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </h3>
                            <div className="space-y-2">
                                <Label htmlFor="user-password" className={mode === 'add' ? 'required' : undefined}>New Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input id="user-password" type={showPassword ? 'text' : 'password'} maxLength={20} placeholder={mode === 'edit' ? 'Leave blank to keep current password' : 'Enter password'} {...form.register('password')} className="pl-9 pr-10" />
                                    <button type="button" className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(p => !p)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                {form.formState.errors.password && (<p className="text-sm errorMsg mt-1">{form.formState.errors.password.message as any}</p>)}
                                {mode === "add" && (
                                    <div className="mt-2 space-y-1">
                                        {[
                                            { label: '8-20 characters', test: (v: string) => v.length >= 8 && v.length <= 20 },
                                            { label: 'At least one uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
                                            { label: 'At least one lowercase letter', test: (v: string) => /[a-z]/.test(v) },
                                            { label: 'At least one number', test: (v: string) => /\d/.test(v) },
                                            { label: 'At least one special character', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
                                        ].map((rule) => {
                                            const val = form.watch('password') || '';
                                            const passed = rule.test(val);
                                            return (
                                                <div key={rule.label} className={cn('flex items-center gap-2 text-xs', passed ? 'text-green-600' : 'text-red-600')}>
                                                    <span className={cn('inline-block w-3 h-3 rounded-full border', passed ? 'bg-green-500 border-green-600' : 'bg-red-500 border-red-600')}></span>
                                                    <span>{rule.label}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="pt-6 flex gap-2 justify-end">
                            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button type="submit" disabled={isSubmittingUser}>
                                {isSubmittingUser ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Saving ...
                                    </>
                                ) : "Save"}
                            </Button>
                        </div>
                    </form>
                )}

                <AlertDialog open={!!itemToDelete} onOpenChange={() => setItemToDelete(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>This action cannot be undone. This will permanently delete the user "{itemToDelete?.firstName} {itemToDelete?.lastName}".</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setItemToDelete(null)}>Cancel</AlertDialogCancel>
                            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={() => setItemToDelete(null)}>Delete Forever</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </SheetContent>
        </Sheet>
    );
}



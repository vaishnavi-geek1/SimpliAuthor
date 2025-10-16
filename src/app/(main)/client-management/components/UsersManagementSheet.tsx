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
import { Edit, MoreHorizontal, RefreshCw, Trash2, KeyRound } from 'lucide-react';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';
import { registerUser, updateUser, getUserById } from '@/lib/users';

type ClientWithDetails = Tenant & { users: User[]; courses: Course[] };

const passwordSchema = z
    .string()
    .length(8, 'Must be exactly 8 characters long')
    .regex(/(?=.*[0-9])/, 'Must contain at least one number')
    .regex(/(?=.*[!@#$%^&*])/, 'Must contain at least one special character (!@#$%^&*)')
    .regex(/(?=.*[a-zA-Z])/, 'Must contain at least one letter');

const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?(\(?\d{1,4}\)?[-.\s]?){1,4}\d{1,9}$/;
const phoneSchema = z
    .string()
    .min(1, { message: 'Phone number cannot be empty if provided.' })
    .max(25, { message: 'Phone number is too long.' })
    .regex(phoneRegex, {
        message:
            'Invalid phone number format. Please include country code (e.g., +1 555-123-4567) or a local number.',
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

function generatePassword() {
    const length = 8;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=';
    let password = '';
    const requiredChars = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0123456789', '!@#$%^&*'];
    for (let i = 0; i < requiredChars.length; i++) {
        const set = requiredChars[i];
        password += set.charAt(Math.floor(Math.random() * set.length));
    }
    for (let i = password.length; i < length; ++i) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password.split('').sort(() => 0.5 - Math.random()).join('');
}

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
    const [inlineForm, setInlineForm] = useState<boolean>(false);
    const [mode, setMode] = useState<'add' | 'edit'>('add');
    const [userFormData, setUserFormData] = useState<Omit<User, 'id' | 'tenantId'> & { id?: string }>(defaultUserFormData);
    const [userPasswordError, setUserPasswordError] = useState<string | null>(null);
    const [userPhoneError, setUserPhoneError] = useState<string | null>(null);
    const [itemToDelete, setItemToDelete] = useState<User | null>(null);

    useEffect(() => {
        async function loadForEdit(userId: string) {
            try {
                const resp = await getUserById(userId);
                const u: any = resp?.data || resp;
                setMode('edit');
                setInlineForm(true);
                setNestedOpen(false);
                setUserFormData({
                    id: String(u.id),
                    firstName: u.firstName || '',
                    lastName: u.lastName || '',
                    email: u.email || '',
                    phone: u.phone || u.phoneNumber || '',
                    role: (u.role === 'TENANT' ? 'Admin' : 'Author') as any,
                    status: (u.status === 'SUSPENDED' ? 'Suspended' : 'Active') as any,
                    password: '',
                });
            } catch (err: any) {
                toast({ variant: 'destructive', title: 'Failed to load user', description: err?.message || 'Unable to fetch user' });
                setInlineForm(false);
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
                setUserFormData(defaultUserFormData);
            }
        } else if (!open) {
            setInlineForm(false);
            setNestedOpen(false);
        }
    }, [open, startWithForm, editUser, selectedUserId, toast]);

    function openUserSheet(m: 'add' | 'edit', user?: User) {
        setMode(m);
        setNestedOpen(true);
        setUserPasswordError(null);
        setUserPhoneError(null);
        if (m === 'edit' && user) {
            setUserFormData({ ...user, password: '' });
        } else {
            setUserFormData(defaultUserFormData);
        }
    }

    function handleUserFormChange(field: keyof typeof userFormData, value: any) {
        setUserFormData(prev => ({ ...prev, [field]: value }));
        if (field === 'password') setUserPasswordError(null);
        if (field === 'phone') setUserPhoneError(null);
    }

    async function handleUserSheetSubmit(e: React.FormEvent) {
        e.preventDefault();
        setUserPasswordError(null);
        setUserPhoneError(null);

        if (!userFormData.firstName || !userFormData.lastName || !userFormData.email) {
            toast({ variant: 'destructive', title: 'Missing Fields', description: 'Please fill out all required fields.' });
            return;
        }

        let valid = true;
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
        } else if (mode === 'add') {
            toast({ variant: 'destructive', title: 'Password Required', description: 'Please enter or generate a password for the new user.' });
            return;
        }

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
                toast({ variant: 'destructive', title: 'Validation Failed', description: 'Please correct the phone number format.' });
            }
            return;
        }

        try {
            if (mode === 'add') {
                // Register new user in this workspace
                await registerUser({
                    firstName: userFormData.firstName,
                    lastName: userFormData.lastName,
                    email: userFormData.email,
                    password: userFormData.password || '',
                    // backend expects TENANT/AUTHOR, status uppercased
                    role: userFormData.role === 'Admin' ? 'TENANT' : 'AUTHOR',
                    // extra workspace hint (if supported by API)
                    workspaceType: undefined,
                } as any);
                toast({ title: 'User Added', description: `${userFormData.firstName} has been added.` });
            } else if (mode === 'edit' && userFormData.id) {
                await updateUser(String(userFormData.id), {
                    firstName: userFormData.firstName,
                    lastName: userFormData.lastName,
                    email: userFormData.email,
                    phoneNumber: userFormData.phone || '',
                    role: userFormData.role === 'Admin' ? 'TENANT' : 'AUTHOR',
                    status: (userFormData.status || 'Active').toUpperCase(),
                    password: userFormData.password || '',
                    workspaceId: String(client?.id || ''),
                });
                toast({ title: 'User Updated', description: `${userFormData.firstName}'s profile has been updated.` });
            }
            setNestedOpen(false);
            if (onSaved) onSaved();
        } catch (err: any) {
            toast({ variant: 'destructive', title: 'Request failed', description: err?.message || 'Unable to save user' });
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{inlineForm ? (mode === 'add' ? 'Add New User' : 'Edit User') : `Manage Users for "${client?.name ?? ''}"`}</SheetTitle>
                    {!inlineForm && <SheetDescription>Add, edit, or remove users for this client.</SheetDescription>}
                </SheetHeader>

                {inlineForm ? (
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
                                <Input id="user-email" type="email" value={userFormData.email} onChange={e => handleUserFormChange('email', e.target.value)} required disabled={mode === 'edit'} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="user-phone">Phone Number (Optional)</Label>
                                <Input
                                    id="user-phone"
                                    value={userFormData.phone || ''}
                                    onChange={e => handleUserFormChange('phone', e.target.value)}
                                    placeholder="+1 555 123 4567"
                                    className={userPhoneError ? 'border-destructive focus-visible:ring-destructive' : ''}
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
                                <h3 className="text-md font-medium flex items-center gap-2"><KeyRound /> {mode === 'add' ? 'Set Password' : 'Reset Password'}</h3>
                                <div className="space-y-2">
                                    <Label htmlFor="user-password">New Password</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="user-password"
                                            type="text"
                                            value={userFormData.password || ''}
                                            onChange={e => handleUserFormChange('password', e.target.value)}
                                            placeholder={mode === 'edit' ? 'Leave blank to keep current password' : 'Enter or generate a password'}
                                            maxLength={8}
                                            className={userPasswordError ? 'border-destructive focus-visible:ring-destructive' : ''}
                                        />
                                        <Button type="button" variant="outline" size="icon" onClick={() => handleUserFormChange('password', generatePassword())}>
                                            <RefreshCw className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    {userPasswordError && (
                                        <p className="text-sm text-destructive mt-1">{userPasswordError}</p>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        {mode === 'add' ? 'Required:' : 'If changing, required:'} **Exactly 8 characters**, 1 number, 1 special char, 1 letter.
                                    </p>
                                </div>
                            </div>

                        <div className="pt-6 flex gap-2 justify-end">
                            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>Cancel</Button>
                            <Button type="submit">Save</Button>
                        </div>
                    </form>
                ) : (
                    <div className="py-6">
                        <div className="flex justify-end mb-4">
                            <Button onClick={() => openUserSheet('add')}>
                                <RefreshCw className="hidden" />
                                New User
                            </Button>
                        </div>
                        <div className="space-y-4">
                            {client?.users.map(user => (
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
                                                <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => setItemToDelete(user)}><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </CardHeader>
                                    <CardContent className="flex items-center gap-4">
                                        <Badge variant="outline">{user.role}</Badge>
                                        <Badge variant={user.status === 'Active' ? 'secondary' : 'destructive'}>{user.status}</Badge>
                                    </CardContent>
                                </Card>
                            ))}
                            {client?.users.length === 0 && (
                                <p className="text-center text-muted-foreground py-8">No users found for this client.</p>
                            )}
                        </div>
                    </div>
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



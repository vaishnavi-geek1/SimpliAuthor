"use client";

import { useState, useEffect, useCallback } from "react";
import { User } from "@/types/course";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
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
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    PlusCircle,
    MoreHorizontal,
    Edit,
    Trash2,
    AlertTriangle,
    KeyRound,
    Users,
    LayoutGrid,
    List,
    Info,
    Eye,
    EyeOff,
    Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { useCookie } from "@/hooks/use-cookie";
import {
    registerUser,
    getUsers,
    deleteUser,
    updateUser,
    type UserListResponse,
} from "@/lib/users";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
// 1. IMPORT ZOD
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

// 2. DEFINE ZOD PASSWORD SCHEMA: 8-20 chars, include upper, lower, number, special
const passwordSchema = z
    .string()
    .min(8, "Must be at least 8 characters long")
    .max(20, "Must be at most 20 characters long")
    .regex(/(?=.*[0-9])/, "Must contain at least one number")
    .regex(
        /(?=.*[!@#$%^&*])/,
        "Must contain at least one special character (!@#$%^&*)"
    )
    .regex(/(?=.*[a-z])/, "Must contain at least one lowercase letter")
    .regex(/(?=.*[A-Z])/, "Must contain at least one uppercase letter");

// Base schema for user form (registration/edit)
const userBaseSchema = z.object({
    firstName: z
        .string()
        .min(1, "First name is required")
        .max(100, "First name must be at most 100 characters."),
    lastName: z
        .string()
        .min(1, "Last name is required")
        .max(100, "Last name must be at most 100 characters."),
    email: z
        .string()
        .min(1, "Email is required")
        .max(255, "Email must be at most 255 characters.")
        .email("Enter a valid email address."),
    phone: z
        .string()
        .min(1, "Phone number is required")
        .regex(/^\d{10,15}$/, "Enter a valid phone number (10–15 digits)."),
    role: z.enum(["Author", "Admin"]),
    status: z.enum(["Active", "Suspended"]),
});

const userRegisterSchema = userBaseSchema.extend({
    password: passwordSchema,
});

type UserSheetMode = "add" | "edit";
type UserSheetState = {
    open: boolean;
    mode: UserSheetMode;
    user?: User;
};

const defaultUserFormData: Omit<User, "id"> = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    role: "Admin",
    status: "Active",
    password: "",
    tenantId: undefined,
};

const generatePassword = () => {
    // Note: The generatePassword function is still set to 12 length for security,
    // but the Zod validation enforces 8 characters if the user types one or uses the generate button.
    const length = 12;
    const charset =
        "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    let password = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
        password += charset.charAt(Math.floor(Math.random() * n));
    }
    return password;
};

type ViewType = "grid" | "table";

interface UserManagementProps {
    tenantId?: string;
    title: string;
    description: string;
    showTenantColumn?: boolean;
}

export function UserManagement({
    tenantId,
    title,
    description,
    showTenantColumn = false,
}: UserManagementProps) {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [userSheetState, setUserSheetState] = useState<UserSheetState>({
        open: false,
        mode: "add",
    });
    const [userFormData, setUserFormData] = useState<
        Omit<User, "id"> & { id?: string }
    >(defaultUserFormData);
    const [itemToDelete, setItemToDelete] = useState<User | null>(null);
    const [deleteConfirmationInput, setDeleteConfirmationInput] = useState("");
    const [view, setView] = useState<ViewType>("table");
    const [allTenants, setAllTenants] = useState<Map<string, string>>(new Map());
    // 3. ADD PASSWORD ERROR STATE
    const [passwordError, setPasswordError] = useState<string | null>(null);
    const [phoneError, setPhoneError] = useState<string | null>(null);
    const [firstNameError, setFirstNameError] = useState<string | null>(null);
    const [lastNameError, setLastNameError] = useState<string | null>(null);
    const [emailError, setEmailError] = useState<string | null>(null);
    const [roleError, setRoleError] = useState<string | null>(null);
    const [statusError, setStatusError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRole, setSelectedRole] = useState<'all' | 'Admin' | 'Author'>('all');
    const [selectedStatus, setSelectedStatus] = useState<'all' | 'Active' | 'Suspended'>('all');

    const { toast } = useToast();
    const [currentUser] = useCookie<User | null>("userData", null);
    // React Hook Form for Add User
    const addForm = useForm<z.infer<typeof userRegisterSchema>>({
        resolver: zodResolver(userRegisterSchema),
        defaultValues: {
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            role: "Admin",
            status: "Active",
            password: "",
        },
        mode: "onSubmit",
        reValidateMode: "onChange",
    });

    // const fetchUsers = useCallback(async () => {
    //     setLoading(true);
    //     try {
    //         const response = await getUsers(searchTerm: searchQuery, role: selectedRole, status: selectedStatus);
    //         if (response.success && response.data) {
    //             // Map backend user format to local User type
    //             const mappedUsers = response.data.map((apiUser: any) => {
    //                 const roleUi: "Author" | "Admin" =
    //                     apiUser.role === "AUTHOR" ? "Author" : "Admin";
    //                 const statusUi: "Active" | "Suspended" =
    //                     apiUser.status === "ACTIVE" ? "Active" : "Suspended";
    //                 return {
    //                     id: apiUser.id,
    //                     tenantId: apiUser.workspaceId,
    //                     firstName: apiUser.firstName,
    //                     lastName: apiUser.lastName,
    //                     email: apiUser.email,
    //                     phone: apiUser.phoneNumber,
    //                     role: roleUi,
    //                     status: statusUi,
    //                     subscriptionPlan: "FREEMIUM",
    //                 } as User;
    //             });
    //             // Preserve phone from existing state if API does not return it
    //             setUsers((prev) => {
    //                 const prevMap = new Map(prev.map((u) => [u.id, u]));
    //                 return mappedUsers.map((u) => ({
    //                     ...u,
    //                     phone: u.phone || prevMap.get(u.id)?.phone || "",
    //                 }));
    //             });
    //         } else {
    //             setUsers([]);
    //         }
    //     } catch (error) {
    //         console.error("Failed to fetch users:", error);
    //         setUsers([]);
    //     }
    //     setLoading(false);
    // }, []);


    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            // const roleParam = selectedRole !== 'all' ? selectedRole.toLocaleLowerCase()  : '';
            // const statusParam = selectedStatus !== 'all' ? selectedStatus.toLocaleLowerCase() : '';
            // const searchParam = searchQuery.trim() || '';

            const response = await getUsers(
                0,
                50,
                'createdAt',
                'desc',
                tenantId,
                // searchParam,
                // roleParam,
                // statusParam
            );

            if (response.success && response.data) {
                const mappedUsers = response.data.map((apiUser: any) => {
                    const roleUi: 'Author' | 'Admin' = apiUser.role === 'AUTHOR' ? 'Author' : 'Admin';
                    const statusUi: 'Active' | 'Suspended' = apiUser.status === 'ACTIVE' ? 'Active' : 'Suspended';
                    return {
                        id: apiUser.id,
                        tenantId: apiUser.workspaceId,
                        firstName: apiUser.firstName,
                        lastName: apiUser.lastName,
                        email: apiUser.email,
                        phone: apiUser.phoneNumber,
                        role: roleUi,
                        status: statusUi,
                        subscriptionPlan: 'FREEMIUM'
                    } as User;
                });

                setUsers(mappedUsers);
            } else {
                setUsers([]);
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
            setUsers([]);
        }
        setLoading(false);
    }, [tenantId, searchQuery, selectedRole, selectedStatus]);



    useEffect(() => {
        fetchUsers();
    }, [fetchUsers, searchQuery, selectedRole, selectedStatus]);

    const openUserSheet = (mode: UserSheetMode, user?: User) => {
        setUserSheetState({ open: true, mode, user });
        // Reset errors on open
        setPasswordError(null);
        setPhoneError(null);
        setFirstNameError(null);
        setLastNameError(null);
        setEmailError(null);
        setRoleError(null);
        setStatusError(null);
        if (mode === "edit" && user) {
            setUserFormData({ ...user, password: "" });
        } else {
            // Clear both local state and RHF form to prevent stale values from previous edit
            setUserFormData({ ...defaultUserFormData, tenantId });
            addForm.reset({
                firstName: "",
                lastName: "",
                email: "",
                phone: "",
                role: "Admin",
                status: "Active",
                password: "",
            });
        }
    };

    const closeUserSheet = () => {
        setUserSheetState({ open: false, mode: "add" });
        setUserFormData(defaultUserFormData);
        // Reset errors on close
        setPasswordError(null);
        setPhoneError(null);
        setFirstNameError(null);
        setLastNameError(null);
        setEmailError(null);
        setRoleError(null);
        setStatusError(null);
        // Ensure add form is cleared for next open
        addForm.reset({
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            role: "Admin",
            status: "Active",
            password: "",
        });
    };

    const handleUserFormChange = (
        field: keyof typeof userFormData,
        value: any
    ) => {
        setUserFormData((prev) => ({ ...prev, [field]: value }));
        if (field === "password") {
            setPasswordError(null); // Clear error on change
        }
        if (field === "phone") {
            setPhoneError(null);
        }
        if (field === "firstName") {
            setFirstNameError(null);
        }
        if (field === "lastName") {
            setLastNameError(null);
        }
        if (field === "email") {
            setEmailError(null);
        }
        if (field === "role") {
            setRoleError(null);
        }
        if (field === "status") {
            setStatusError(null);
        }
    };

    // Enforce digits-only input for phone number as user types
    const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const digitsOnly = e.target.value.replace(/\D/g, "");
        handleUserFormChange("phone", digitsOnly);
    };
    const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.ctrlKey || e.metaKey) return; // allow copy/paste/select all
        const allowed = [
            "Backspace",
            "Delete",
            "ArrowLeft",
            "ArrowRight",
            "Tab",
            "Home",
            "End",
        ];
        if (/^[0-9]$/.test(e.key)) return;
        if (!allowed.includes(e.key)) {
            e.preventDefault();
        }
    };

    const handleUserSheetSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError(null);
        setPhoneError(null);

        // Zod validation
        try {
            const digitsOnly = String(userFormData.phone || "").replace(/\D/g, "");
            const common = {
                firstName: userFormData.firstName,
                lastName: userFormData.lastName,
                email: userFormData.email,
                phone: digitsOnly,
                role: userFormData.role,
                status: userFormData.status,
            } as const;

            if (userSheetState.mode === "add") {
                userRegisterSchema.parse({
                    ...common,
                    password: userFormData.password || "",
                });
            } else {
                userBaseSchema.parse(common);
            }
        } catch (err) {
            if (err instanceof z.ZodError) {
                // Reset previous errors
                setFirstNameError(null);
                setLastNameError(null);
                setEmailError(null);
                setPhoneError(null);
                setPasswordError(null);
                // Map all errors to fields
                err.errors.forEach((e) => {
                    const field = e.path?.[0] as string | undefined;
                    if (field === "firstName") setFirstNameError(e.message);
                    if (field === "lastName") setLastNameError(e.message);
                    if (field === "email") setEmailError(e.message);
                    if (field === "phone") setPhoneError(e.message);
                    if (field === "password") setPasswordError(e.message);
                    if (field === "role") setRoleError(e.message);
                    if (field === "status") setStatusError(e.message);
                });
                const first = err.errors[0];
                toast({
                    variant: "destructive",
                    title: "Fix validation errors",
                    description:
                        (first?.message ? `${first.message}. ` : "") +
                        "Please review the highlighted fields.",
                });
                return;
            }
        }

        // Additional guard: require password for add (already validated by zod)
        if (userSheetState.mode === "add" && !userFormData.password) {
            toast({
                variant: "destructive",
                title: "Fix validation errors",
                description:
                    "Password is required. Please enter or generate a password.",
            });
            return;
        }

        const userData: Partial<User> = {
            firstName: userFormData.firstName,
            lastName: userFormData.lastName,
            email: userFormData.email,
            phone: userFormData.phone,
            role: userFormData.role,
            status: userFormData.status,
            tenantId: userFormData.tenantId,
        };

        if (userFormData.password) {
            userData.password = userFormData.password;
        }

        if (userSheetState.mode === "add") {
            // Try backend registration first; fall back to local DB on failure
            try {
                const orgName =
                    (userFormData.tenantId && allTenants.get(userFormData.tenantId)) ||
                    "Organization";
                await registerUser({
                    email: userFormData.email,
                    password: userFormData.password || "",
                    firstName: userFormData.firstName,
                    lastName: userFormData.lastName,
                    phoneNumber: userFormData.phone,
                    role: userFormData.role === "Admin" ? "TENANT" : "AUTHOR",
                });
            } catch (e: any) {
                const status = e?.status;
                const message = e?.message || "Failed to create user via API";
                // Log full error for debugging (includes network/CORS failures)
                console.error("Register user failed:", e);
                if (
                    status === 400 &&
                    (e?.data?.message || message)
                        ?.toString()
                        .toLowerCase()
                        .includes("maximum limit")
                ) {
                    toast({
                        variant: "destructive",
                        title: "Author seat limit reached",
                        description:
                            "This workspace has reached the maximum number of AUTHOR users. Change role or free up a seat.",
                    });
                } else if (status === 400 && e?.data && Array.isArray(e.data.errors)) {
                    const details = e.data.errors
                        .map((er: any) => `${er.field}: ${er.error}`)
                        .join("; ");
                    toast({
                        variant: "destructive",
                        title: "Validation failed",
                        description: details || message,
                    });
                } else if (status === 401) {
                    toast({
                        variant: "destructive",
                        title: "Unauthorized",
                        description:
                            "Your session is not authorized. Please log in and try again.",
                    });
                } else if (status && status >= 500) {
                    toast({
                        variant: "destructive",
                        title: "Server Error",
                        description: `${message} (HTTP ${status}).`,
                    });
                } else if (typeof status === "undefined") {
                    toast({
                        variant: "destructive",
                        title: "Network/CORS Error",
                        description:
                            "Request did not reach the server. Check your token, network, or CORS settings.",
                    });
                } else {
                    toast({
                        variant: "destructive",
                        title: "Request Failed",
                        description: message,
                    });
                }
                closeUserSheet();
                fetchUsers();
                return;
            }
            toast({
                title: "User Added",
                description: `${userData.firstName} has been added.`,
            });
        } else if (userSheetState.mode === "edit" && userFormData.id) {
            try {
                // Validate password complexity only if user provided a new one
                if (userFormData.password) {
                    passwordSchema.parse(userFormData.password);
                }
                const body: any = {
                    firstName: userFormData.firstName,
                    lastName: userFormData.lastName,
                    email: userFormData.email,
                    // backend expects phoneNumber
                    phoneNumber: userFormData.phone || null,
                    role: userFormData.role === "Admin" ? "TENANT" : "AUTHOR",
                    status: userFormData.status.toUpperCase(),
                    // Always send password; empty string when not provided
                    // @ts-ignore backend accepts password
                    password: userFormData.password || "",
                };
                await updateUser(userFormData.id, body as any);
                setUsers((prev) =>
                    prev.map((u) =>
                        u.id === userFormData.id
                            ? {
                                ...u,
                                firstName: userFormData.firstName,
                                lastName: userFormData.lastName,
                                email: userFormData.email,
                                phone: userFormData.phone || "",
                                role: userFormData.role,
                                status: userFormData.status,
                            }
                            : u
                    )
                );
                toast({
                    title: "User Updated",
                    description: `${userFormData.firstName}'s profile has been updated.`,
                });
            } catch (e: any) {
                const status = e?.status;
                const message = e?.message || "Failed to update user";
                console.error("Update user failed:", e);
                if (
                    status === 400 &&
                    (e?.data?.message || message)
                        ?.toString()
                        .toLowerCase()
                        .includes("maximum limit")
                ) {
                    toast({
                        variant: "destructive",
                        title: "Author seat limit reached",
                        description:
                            "This workspace has reached the maximum number of AUTHOR users. Change role or free up a seat.",
                    });
                } else {
                    toast({
                        variant: "destructive",
                        title: "Update Failed",
                        description: status ? `${message} (HTTP ${status}).` : message,
                    });
                }
            }
        }

        closeUserSheet();
        fetchUsers();
    };

    const confirmDeleteItem = (user: User) => {
        setItemToDelete(user);
        setDeleteConfirmationInput("");
    };

    const handleDeleteItem = async () => {
        if (!itemToDelete) return;
        try {
            await deleteUser(itemToDelete.id);
            setUsers((prev) => prev.filter((u) => u.id !== itemToDelete.id));
            toast({
                title: "User Deleted",
                description: `"${itemToDelete.firstName} ${itemToDelete.lastName}" has been permanently removed.`,
            });
        } catch (e: any) {
            const status = e?.status;
            const message = e?.message || "Failed to delete user";
            console.error("Delete user failed:", e);
            toast({
                variant: "destructive",
                title: "Delete Failed",
                description: status ? `${message} (HTTP ${status}).` : message,
            });
        } finally {
            setItemToDelete(null);
            setDeleteConfirmationInput("");
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => setSearchQuery(searchQuery), 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);


    const UserActions = ({ user }: { user: User }) => {
        const isSelf = Boolean(
            currentUser &&
            (currentUser.id === (user as any).id ||
                currentUser.email === user.email)
        );
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                    <DropdownMenuItem
                        onClick={(e) => {
                            e.stopPropagation();
                            openUserSheet("edit", user);
                        }}
                        className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
                    >
                        <Edit className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        className="text-destructive focus:text-destructive focus:bg-destructive/10"
                        onClick={(e) => {
                            e.stopPropagation();
                            if (!isSelf) confirmDeleteItem(user);
                        }}
                        disabled={isSelf}
                        title={isSelf ? "You cannot delete your own account." : undefined}
                    >
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    };

    const renderGrid = () => (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {users.map((user) => (
                <Card
                    key={user.id}
                    className="flex flex-col hover:shadow-md transition-shadow flex flex-col hover:shadow-md transition-shadow transform transition-transform duration-300 hover:scale-105 hover:shadow-xl"
                >
                    <CardHeader
                        className="flex-grow cursor-pointer"
                        onClick={() => openUserSheet("edit", user)}
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle>
                                    {user.firstName} {user.lastName}
                                </CardTitle>
                                <CardDescription>{user.email}</CardDescription>
                            </div>
                            <UserActions user={user} />
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <div className="flex items-center gap-4">
                            <Badge variant="outline">{user.role}</Badge>
                            <Badge
                                variant={user.status === "Active" ? "secondary" : "destructive"}
                            >
                                {user.status}
                            </Badge>
                        </div>
                        {showTenantColumn &&
                            user.tenantId &&
                            allTenants.get(user.tenantId) && (
                                <p className="text-sm text-muted-foreground mt-2">
                                    Client: {allTenants.get(user.tenantId)}
                                </p>
                            )}
                    </CardContent>
                </Card>
            ))}
        </div>
    );

    const renderTable = () => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    {showTenantColumn && <TableHead>Client</TableHead>}
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                        <span className="sr-only">Actions</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {users.map((user) => (
                    <TableRow key={user.id}>
                        <TableCell
                            className="font-medium cursor-pointer"
                            onClick={() => openUserSheet("edit", user)}
                        >
                            {user.firstName} {user.lastName}
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        {showTenantColumn && (
                            <TableCell>
                                {user.tenantId ? allTenants.get(user.tenantId) || "N/A" : "N/A"}
                            </TableCell>
                        )}
                        <TableCell>{user.role}</TableCell>
                        <TableCell>
                            <Badge
                                variant={user.status === "Active" ? "secondary" : "destructive"}
                                className="capitalize"
                            >
                                {user.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                            <UserActions user={user} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
    const LoadingSkeleton = () =>
        view === "grid" ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-4 w-1/2 mt-1" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-5 w-20" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Array.from({ length: 4 }).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell>
                                <Skeleton className="h-5 w-24" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-5 w-32" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-5 w-16" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-6 w-20 rounded-full" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-8 w-8 ml-auto" />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        );

    return (
        <div className="container-fluid mx-auto p-4 md:p-8">
            <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center justify-between mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold">{title}</h1>
                    <p className="text-muted-foreground">{description}</p>
                </div>
                <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                        <Button
                            variant={view === "grid" ? "secondary" : "ghost"}
                            size="sm"
                            onClick={() => setView("grid")}
                            className="h-8 px-3"
                        >
                            <LayoutGrid />
                        </Button>
                        <Button
                            variant={view === "table" ? "secondary" : "ghost"}
                            size="sm"
                            onClick={() => setView("table")}
                            className="h-8 px-3"
                        >
                            <List />
                        </Button>
                    </div>
                    <Button onClick={() => openUserSheet("add")} variant={"secondary"} disabled>
                        <PlusCircle className="mr-2 h-4 w-4" /> New User
                    </Button>
                </div>
            </div>

            {/* <div className="flex items-center gap-4 mb-8">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search by name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select
                    value={selectedRole} onValueChange={(v) => setSelectedRole(v as any)}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        <SelectItem value="Admin">Admin</SelectItem>
                        <SelectItem value="Author">Author</SelectItem>
                    </SelectContent>
                </Select>
                <Select
                    value={selectedStatus} onValueChange={(v) => setSelectedStatus(v as any)}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Suspended">Suspended</SelectItem>
                    </SelectContent>
                </Select>
            </div> */}

            {loading ? (
                <LoadingSkeleton />
            ) : users.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                    <Users className="h-12 w-12 text-muted-foreground" />
                    <h2 className="text-xl font-semibold mt-4">No Users Found</h2>
                    <p className="text-muted-foreground mt-2">
                        Get started by creating the first user.
                    </p>
                    <Button
                        className="mt-4"
                        onClick={() => openUserSheet("add")}
                        variant={"secondary"}
                        disabled
                    >
                        <PlusCircle className="mr-2 h-4 w-4" /> Create User
                    </Button>
                </div>
            ) : view === "grid" ? (
                renderGrid()
            ) : (
                renderTable()
            )}

            <Sheet
                open={userSheetState.open}
                onOpenChange={(open) => !open && closeUserSheet()}
            >
                <SheetContent className="sm:max-w-md overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>
                            {userSheetState.mode === "add" ? "Add New User" : "Edit User"}
                        </SheetTitle>
                    </SheetHeader>
                    <Form {...addForm}>
                        <form
                            onSubmit={
                                userSheetState.mode === "add"
                                    ? addForm.handleSubmit(async (values) => {
                                        try {
                                            await registerUser({
                                                email: values.email,
                                                password: values.password,
                                                firstName: values.firstName,
                                                lastName: values.lastName,
                                                phoneNumber: values.phone,
                                                role: values.role === "Admin" ? "TENANT" : "AUTHOR",
                                            });
                                            toast({
                                                title: "User Added",
                                                description: `${values.firstName} has been added.`,
                                            });
                                            closeUserSheet();
                                            fetchUsers();
                                        } catch (e: any) {
                                            const status = e?.status;
                                            const message =
                                                e?.message || "Failed to create user via API";
                                            console.error("Register user failed:", e);
                                            toast({
                                                variant: "destructive",
                                                title: "Request Failed",
                                                description: status
                                                    ? `${message} (HTTP ${status}).`
                                                    : message,
                                            });
                                        }
                                    })
                                    : handleUserSheetSubmit
                            }
                            noValidate
                            className="py-6 grid gap-4"
                        >
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <FormLabel className="required">First Name </FormLabel>
                                    </div>
                                    {userSheetState.mode === "add" ? (
                                        <FormField
                                            control={addForm.control}
                                            name="firstName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            {...field}
                                                            id="user-firstname"
                                                            maxLength={100}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="errorMsg" />
                                                </FormItem>
                                            )}
                                        />
                                    ) : (
                                        <>
                                            <Input
                                                id="user-firstname"
                                                value={userFormData.firstName}
                                                onChange={(e) =>
                                                    handleUserFormChange("firstName", e.target.value)
                                                }
                                                maxLength={100}
                                                className={
                                                    firstNameError
                                                        ? "border-destructive focus-visible:ring-destructive"
                                                        : ""
                                                }
                                            />
                                            {firstNameError && (
                                                <p className="text-sm text-red-700 mt-1">
                                                    {firstNameError}
                                                </p>
                                            )}
                                        </>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <FormLabel className="required">Last Name </FormLabel>
                                    </div>
                                    {userSheetState.mode === "add" ? (
                                        <FormField
                                            control={addForm.control}
                                            name="lastName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            {...field}
                                                            id="user-lastname"
                                                            maxLength={100}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="errorMsg" />
                                                </FormItem>
                                            )}
                                        />
                                    ) : (
                                        <>
                                            <Input
                                                id="user-lastname"
                                                value={userFormData.lastName}
                                                onChange={(e) =>
                                                    handleUserFormChange("lastName", e.target.value)
                                                }
                                                maxLength={100}
                                                className={
                                                    lastNameError
                                                        ? "border-destructive focus-visible:ring-destructive"
                                                        : ""
                                                }
                                            />
                                            {lastNameError && (
                                                <p className="text-sm text-red-700 mt-1">
                                                    {lastNameError}
                                                </p>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <FormLabel className="required">Email </FormLabel>
                                </div>
                                {userSheetState.mode === "add" ? (
                                    <FormField
                                        control={addForm.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Input
                                                        {...field}
                                                        id="user-email"
                                                        type="email"
                                                        maxLength={255}
                                                    />
                                                </FormControl>
                                                <FormMessage className="errorMsg" />
                                            </FormItem>
                                        )}
                                    />
                                ) : (
                                    <>
                                        <Input
                                            id="user-email"
                                            type="email"
                                            value={userFormData.email}
                                            onChange={(e) =>
                                                handleUserFormChange("email", e.target.value)
                                            }
                                            maxLength={255}
                                            disabled={userSheetState.mode === "edit"}
                                            title={
                                                userSheetState.mode === "edit"
                                                    ? "Email cannot be changed"
                                                    : undefined
                                            }
                                            className={
                                                emailError
                                                    ? "border-destructive focus-visible:ring-destructive"
                                                    : ""
                                            }
                                        />
                                        {emailError && (
                                            <p className="text-sm text-red-700 mt-1">{emailError}</p>
                                        )}
                                    </>
                                )}
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <FormLabel className="required">Phone Number </FormLabel>
                                </div>
                                {userSheetState.mode === "add" ? (
                                    <FormField
                                        control={addForm.control}
                                        name="phone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Input
                                                        {...field}
                                                        id="user-phone"
                                                        type="tel"
                                                        inputMode="numeric"
                                                        maxLength={15}
                                                        onChange={(e) =>
                                                            field.onChange(e.target.value.replace(/\D/g, ""))
                                                        }
                                                    />
                                                </FormControl>
                                                <FormMessage className="errorMsg" />
                                            </FormItem>
                                        )}
                                    />
                                ) : (
                                    <>
                                        <Input
                                            id="user-phone"
                                            type="tel"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            maxLength={15}
                                            value={userFormData.phone || ""}
                                            onChange={handlePhoneInputChange}
                                            onKeyDown={handlePhoneKeyDown}
                                            className={
                                                phoneError
                                                    ? "border-destructive focus-visible:ring-destructive"
                                                    : ""
                                            }
                                        />
                                        {phoneError && (
                                            <p className="text-sm text-red-700 mt-1">{phoneError}</p>
                                        )}
                                    </>
                                )}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <FormLabel className="required">Role </FormLabel>
                                    {userSheetState.mode === "add" ? (
                                        <Controller
                                            control={addForm.control}
                                            name="role"
                                            render={({ field }) => (
                                                <Select
                                                    value={field.value}
                                                    onValueChange={field.onChange}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Author">Author</SelectItem>
                                                        <SelectItem value="Admin">Admin</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    ) : (
                                        <Select
                                            value={userFormData.role}
                                            onValueChange={(value: "Author" | "Admin") =>
                                                handleUserFormChange("role", value)
                                            }
                                        >
                                            <SelectTrigger
                                                className={
                                                    roleError
                                                        ? "border-destructive focus-visible:ring-destructive"
                                                        : ""
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Author">Author</SelectItem>
                                                <SelectItem value="Admin">Admin</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <FormLabel className="required">Status</FormLabel>
                                    {userSheetState.mode === "add" ? (
                                        <Controller
                                            control={addForm.control}
                                            name="status"
                                            render={({ field }) => (
                                                <Select
                                                    value={field.value}
                                                    onValueChange={field.onChange}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Active">Active</SelectItem>
                                                        <SelectItem value="Suspended">Suspended</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                    ) : (
                                        <Select
                                            value={userFormData.status}
                                            onValueChange={(value: "Active" | "Suspended") =>
                                                handleUserFormChange("status", value)
                                            }
                                        >
                                            <SelectTrigger
                                                className={
                                                    statusError
                                                        ? "border-destructive focus-visible:ring-destructive"
                                                        : ""
                                                }
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Active">Active</SelectItem>
                                                <SelectItem value="Suspended">Suspended</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h3 className="text-md font-medium flex items-center gap-2">
                                    <KeyRound className="required" />{" "}
                                    {userSheetState.mode === "add"
                                        ? "Set Password"
                                        : "Reset Password"}
                                    {userSheetState.mode === "add" && (
                                        <span className="required"></span>
                                    )}
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <span className="inline-flex items-center justify-center ml-1 text-muted-foreground cursor-default">
                                                    <Info className="h-4 w-4" />
                                                </span>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>
                                                    8-20 chars, upper, lower, number, special (e.g.,
                                                    Abc!1234).
                                                </p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </h3>
                                <div className="space-y-2">
                                    <Label htmlFor="user-password">New Password</Label>
                                    {userSheetState.mode === "add" ? (
                                        <FormField
                                            control={addForm.control}
                                            name="password"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex gap-2">
                                                        <FormControl>
                                                            <Input
                                                                {...field}
                                                                id="user-password"
                                                                type={showPassword ? "text" : "password"}
                                                                maxLength={20}
                                                                placeholder="Enter a password"
                                                            />
                                                        </FormControl>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon"
                                                            aria-label={
                                                                showPassword ? "Hide password" : "Show password"
                                                            }
                                                            onClick={() => setShowPassword((v) => !v)}
                                                        >
                                                            {showPassword ? (
                                                                <EyeOff className="h-4 w-4" />
                                                            ) : (
                                                                <Eye className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </div>
                                                    <FormMessage className="errorMsg" />
                                                    {/* Password rules UI, aligned with register page */}
                                                    <div className="mt-2 space-y-1">
                                                        {[
                                                            {
                                                                label: "8-20 characters",
                                                                test: (v: string) =>
                                                                    v.length >= 8 && v.length <= 20,
                                                            },
                                                            {
                                                                label: "At least one uppercase letter",
                                                                test: (v: string) => /[A-Z]/.test(v),
                                                            },
                                                            {
                                                                label: "At least one lowercase letter",
                                                                test: (v: string) => /[a-z]/.test(v),
                                                            },
                                                            {
                                                                label: "At least one number",
                                                                test: (v: string) => /\d/.test(v),
                                                            },
                                                            {
                                                                label: "At least one special character",
                                                                test: (v: string) => /[^A-Za-z0-9]/.test(v),
                                                            },
                                                        ].map((rule) => {
                                                            const val = addForm.watch("password") || "";
                                                            const passed = rule.test(val);
                                                            return (
                                                                <div
                                                                    key={rule.label}
                                                                    className={cn(
                                                                        "flex items-center gap-2 text-xs",
                                                                        passed ? "text-green-600" : "text-red-600"
                                                                    )}
                                                                >
                                                                    <span
                                                                        className={cn(
                                                                            "inline-block w-3 h-3 rounded-full border",
                                                                            passed
                                                                                ? "bg-green-500 border-green-600"
                                                                                : "bg-red-500 border-red-600"
                                                                        )}
                                                                    ></span>
                                                                    <span>{rule.label}</span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </FormItem>
                                            )}
                                        />
                                    ) : (
                                        <div className="flex gap-2">
                                            <Input
                                                id="user-password"
                                                type={showPassword ? "text" : "password"}
                                                value={userFormData.password || ""}
                                                maxLength={20}
                                                onChange={(e) =>
                                                    handleUserFormChange("password", e.target.value)
                                                }
                                                placeholder={
                                                    userSheetState.mode === "edit"
                                                        ? "Leave blank to keep current password"
                                                        : "Enter a password"
                                                }
                                                className={
                                                    passwordError
                                                        ? "border-destructive focus-visible:ring-destructive"
                                                        : ""
                                                }
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                aria-label={
                                                    showPassword ? "Hide password" : "Show password"
                                                }
                                                onClick={() => setShowPassword((v) => !v)}
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <SheetFooter className="pt-6">
                                <Button
                                    variant="outline"
                                    type="button"
                                    onClick={closeUserSheet}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Save</Button>
                            </SheetFooter>
                        </form>
                    </Form>
                </SheetContent>
            </Sheet>

            <AlertDialog
                open={!!itemToDelete}
                onOpenChange={() => setItemToDelete(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive" /> Are you absolutely
                            sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            user "{itemToDelete?.firstName} {itemToDelete?.lastName}".
                            <br />
                            <br />
                            To confirm, please type <strong>DELETE</strong> in the box below.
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
                        <AlertDialogCancel onClick={() => setItemToDelete(null)}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleDeleteItem}
                            disabled={deleteConfirmationInput !== "DELETE"}
                        >
                            Delete Forever
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

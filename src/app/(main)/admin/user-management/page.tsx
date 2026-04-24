"use client";

import { useState, useEffect, useCallback } from "react";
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
  SheetFooter,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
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
  Mail,
  Lock,
  Loader2,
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
import { useCookie } from "@/hooks/use-cookie";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
import {
  getSuperAdminUsers,
  SuperAdminUser,
  SuperAdminRole
} from "@/features/admin/api/super-admin.api";
import {
  useCreateSuperAdminUser,
  useUpdateSuperAdminUser,
  useDeleteSuperAdminUser
} from "@/features/admin/api/use-super-admin";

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

const userFormSchema = z.object({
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
    .min(1, "Phone number is required"),
  role: z.enum(["SUPER_ADMIN", "BILLING_ADMIN", "CO_ADMIN"]),
  status: z.enum(["ACTIVE", "SUSPENDED"]),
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
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['password'], message: e.issues.map(er => er.message).join('; ') });
      }
    }
  }
});

type UserSheetMode = "add" | "edit";
type UserSheetState = {
  open: boolean;
  mode: UserSheetMode;
  user?: SuperAdminUser;
};

const defaultUserFormData = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  role: "SUPER_ADMIN" as SuperAdminRole,
  status: "ACTIVE" as "ACTIVE" | "SUSPENDED",
  password: "",
  isEdit: false,
};

type ViewType = "grid" | "table";

export default function UserManagementPage() {
  const [users, setUsers] = useState<SuperAdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const [userSheetState, setUserSheetState] = useState<UserSheetState>({
    open: false,
    mode: "add",
  });
  // const [userFormData, setUserFormData] = useState... removed in favor of direct form usage because we are using react-hook-form properly now
  const [itemToDelete, setItemToDelete] = useState<SuperAdminUser | null>(null);
  const [view, setView] = useState<ViewType>("table");
  const [showPassword, setShowPassword] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const { toast } = useToast();
  // Using 'any' for currentUser temporarily as User type might differ slightly, but mainly needed for ID check
  const [currentUser] = useCookie<any | null>("userData", null);

  const createMutation = useCreateSuperAdminUser();
  const updateMutation = useUpdateSuperAdminUser();
  const deleteMutation = useDeleteSuperAdminUser();

  const addForm = useForm<z.infer<typeof userFormSchema>>({
    resolver: zodResolver(userFormSchema),
    defaultValues: defaultUserFormData,
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const fetchUsers = useCallback(async (page: number = 0, isNextPage: boolean = false) => {
    if (page === 0) {
      setLoading(true);
    } else {
      setIsFetchingNextPage(true);
    }

    try {
      const roleParam = selectedRole !== "all" ? selectedRole : "";
      const statusParam = selectedStatus !== "all" ? selectedStatus : "";
      const searchParam = searchQuery.trim() || "";

      const response = await getSuperAdminUsers({
        page,
        size: 10,
        sortBy: "createdAt",
        sortDir: "desc",
        search: searchParam,
        role: roleParam,
        status: statusParam
      });

      if (response.success && response.data?.users) {
        setUsers(prev => isNextPage ? [...prev, ...response.data.users] : response.data.users);
        setHasNextPage(response.data.hasNext);
        setCurrentPage(response.data.currentPage);
      } else {
        if (!isNextPage) {
          setUsers([]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
      if (!isNextPage) {
        setUsers([]);
      }
      toast({
        variant: "destructive",
        title: "Error fetching users",
        description: "Could not load user list."
      });
    }

    setLoading(false);
    setIsFetchingNextPage(false);
  }, [selectedRole, selectedStatus, searchQuery, toast]);

  useEffect(() => {
    setCurrentPage(0);
    setHasNextPage(true);
    fetchUsers(0, false);
  }, [fetchUsers]);

  const openUserSheet = (mode: UserSheetMode, user?: SuperAdminUser) => {
    setUserSheetState({ open: true, mode, user });
    if (mode === "edit" && user) {
      addForm.reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phoneNumber || "",
        role: user.role,
        status: user.status,
        password: "",
        isEdit: true,
      });
    } else {
      addForm.reset(defaultUserFormData);
    }
  };

  const closeUserSheet = () => {
    setUserSheetState({ open: false, mode: "add" });
    addForm.reset(defaultUserFormData);
  };

  const handleUserSheetSubmit = async (values: z.infer<typeof userFormSchema>) => {
    // Determine ID from userSheetState if in edit mode
    const editingId = userSheetState.user?.id;

    if (userSheetState.mode === "add") {
      try {
        await createMutation.mutateAsync({
          email: values.email,
          password: values.password || "",
          firstName: values.firstName,
          lastName: values.lastName,
          phoneNumber: values.phone,
          role: values.role,
        });
        toast({
          title: "User Added",
          description: `Admin user created successfully`,
        });
        closeUserSheet();
        fetchUsers(0, false);
      } catch (e: any) {
        toast({
          variant: "destructive",
          title: "Request Failed",
          description: (e.data?.error || "Failed to create user").replace(
            /\s*\(HTTP\s*\d+\)\.?$/i,
            ""
          ),
        });
      }
    } else if (userSheetState.mode === "edit" && editingId) {
      try {
        await updateMutation.mutateAsync({
          userId: editingId,
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phoneNumber: values.phone,
          role: values.role,
          status: values.status,
          password: values.password || undefined,
        });
        toast({
          title: "User Updated",
          description: "User details updated successfully.",
        });
        closeUserSheet();
        fetchUsers(0, false);
      } catch (e: any) {
        toast({
          variant: "destructive",
          title: "Request Failed",
          description: (e.data?.error || "Failed to update user").replace(
            /\s*\(HTTP\s*\d+\)\.?$/i,
            ""
          ),
        });
      }
    }
  };

  const confirmDeleteItem = (user: SuperAdminUser) => {
    setItemToDelete(user);
  };

  const handleDeleteItem = async () => {
    if (!itemToDelete) return;
    try {
      await deleteMutation.mutateAsync(itemToDelete.id);
      toast({
        title: "User Deleted",
        description: "User has been removed.",
      });
      setItemToDelete(null);
      fetchUsers(0, false);
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: e.message || "Failed to delete user",
      });
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery !== undefined) {
        fetchUsers(0, false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, fetchUsers]);

  const UserActions = ({ user }: { user: SuperAdminUser }) => {
    const isSelf = Boolean(
      currentUser &&
      (currentUser.id === user.id ||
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
            aria-label={`Open actions menu for ${user.firstName || "this user"}`}
            title="Open user actions menu"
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
          >
            <Edit className="mr-2 h-4 w-4" /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive focus:bg-destructive/10"
            onClick={(e) => {
              e.stopPropagation();
              if (!isSelf) confirmDeleteItem(user);
            }}
            disabled={isSelf}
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
          className="flex flex-col hover:shadow-xl transition-all transform duration-300 hover:scale-105"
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
                <CardDescription className="break-all">{user.email}</CardDescription>
              </div>

            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="flex flex-wrap items-center gap-2 justify-between">
              <Badge variant="outline">{user.role
                .replace(/_/g, " ")
                .toLowerCase()
                .replace(/\b\w/g, (c) => c.toUpperCase())}</Badge>
              <Badge
                variant={user.status === "ACTIVE" ? "secondary" : "destructive"}
              >
                {user.status}
              </Badge>
              <UserActions user={user} />
            </div>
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
          <TableHead>Phone</TableHead>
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
            <TableCell>{user.phoneNumber || "-"}</TableCell>
            <TableCell>{user.role
              .replace(/_/g, " ")
              .toLowerCase()
              .replace(/\b\w/g, (c) => c.toUpperCase())}</TableCell>
            <TableCell>
              <Badge
                variant={user.status === "ACTIVE" ? "secondary" : "destructive"}
                className="capitalize"
              >
                {user.status.toLowerCase()}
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

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Admin User Management</h1>
          <p className="text-muted-foreground">Manage all admin and user accounts across the platform.</p>
        </div>
        <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-md p-1">
            <Button
              variant={view === "grid" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("grid")}
              className="h-10 px-3"
              aria-label="Show users in card grid view"
              aria-pressed={view === "grid"}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "table" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("table")}
              className="h-10 px-3"
              aria-label="Show users in table view"
              aria-pressed={view === "table"}
              title="Table view"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          <Button onClick={() => openUserSheet("add")} variant={"secondary"}>
            <PlusCircle className="mr-2 h-4 w-4" /> New Admin User
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
        <div className="relative w-full md:w-auto md:max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="search-users"
            name="search"
            type="search"
            placeholder="Search by name or email"
            aria-label="Search users by name or email"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={selectedRole}
          onValueChange={setSelectedRole}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
            <SelectItem value="BILLING_ADMIN">Billing Admin</SelectItem>
            <SelectItem value="CO_ADMIN">Co-Admin</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={selectedStatus}
          onValueChange={setSelectedStatus}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="ACTIVE">Active</SelectItem>
            <SelectItem value="SUSPENDED">Suspended</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : users.length === 0 && !isFetchingNextPage ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <Users className="h-12 w-12 text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">No Users Found</h2>
          <p className="text-muted-foreground mt-2">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {view === "grid" ? renderGrid() : renderTable()}

          {hasNextPage && users.length > 0 && (
            <div className="flex justify-center py-4">
              <Button
                variant="outline"
                onClick={() => fetchUsers(currentPage + 1, true)}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? "Loading more ..." : "Load more"}
              </Button>
            </div>
          )}
        </div>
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
              onSubmit={addForm.handleSubmit(handleUserSheetSubmit)}
              noValidate
              className="py-6 grid gap-4"
            >
              <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                  <FormLabel className="required" htmlFor="user-firstname">First Name</FormLabel>
                  <Input
                    id="user-firstname"
                    {...addForm.register("firstName")}
                    maxLength={100}
                  />
                  {addForm.formState.errors.firstName && <p className="text-sm errorMsg mt-1">{addForm.formState.errors.firstName.message}</p>}
                </div>
                <div className="space-y-2">
                  <FormLabel className="required" htmlFor="user-lastname">Last Name</FormLabel>
                  <Input
                    id="user-lastname"
                    {...addForm.register("lastName")}
                    maxLength={100}
                  />
                  {addForm.formState.errors.lastName && <p className="text-sm errorMsg mt-1">{addForm.formState.errors.lastName.message}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <FormLabel className="required" htmlFor="user-email">Email</FormLabel>
                <div className="relative">
                  <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="user-email"
                    type="email"
                    {...addForm.register("email")}
                    maxLength={255}
                    disabled={userSheetState.mode === "edit"}
                    className="pl-9"
                  />
                </div>
                {addForm.formState.errors.email && <p className="text-sm errorMsg mt-1">{addForm.formState.errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <FormLabel className="required" htmlFor="user-phone">Phone Number</FormLabel>
                <Input
                  id="user-phone"
                  type="tel"
                  {...addForm.register("phone", {
                    onChange: (e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      addForm.setValue("phone", val);
                    }
                  })}
                  maxLength={15}
                />
                {addForm.formState.errors.phone && <p className="text-sm errorMsg mt-1">{addForm.formState.errors.phone.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <FormLabel className="required" htmlFor="user-role">Role</FormLabel>
                  <Controller
                    name="role"
                    control={addForm.control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <SelectTrigger id="user-role">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                          <SelectItem value="BILLING_ADMIN">Billing Admin</SelectItem>
                          <SelectItem value="CO_ADMIN">Co-Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {addForm.formState.errors.role && <p className="text-sm errorMsg mt-1">{addForm.formState.errors.role.message}</p>}
                </div>
                <div className="space-y-2">
                  <FormLabel className="required" htmlFor="user-status">Status</FormLabel>
                  <Controller
                    name="status"
                    control={addForm.control}
                    render={({ field }) => (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <SelectTrigger id="user-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ACTIVE">Active</SelectItem>
                          <SelectItem value="SUSPENDED">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {addForm.formState.errors.status && <p className="text-sm errorMsg mt-1">{addForm.formState.errors.status.message}</p>}
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-md font-medium flex items-center gap-2">
                  <KeyRound className={userSheetState.mode === 'add' ? 'required' : undefined} />{" "}
                  {userSheetState.mode === "add"
                    ? "Set Password"
                    : "Reset Password"}
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="inline-flex items-center justify-center ml-1 text-muted-foreground cursor-default">
                          <Info className="h-4 w-4" />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          8-20 chars, upper, lower, number, special.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </h3>
                <div className="space-y-2">
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPassword ? "text" : "password"}
                      {...addForm.register("password")}
                      placeholder={userSheetState.mode === "edit" ? "Leave blank to keep current password" : "Enter password"}
                      className="pl-9 pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      title={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {addForm.formState.errors.password && <p className="text-sm errorMsg mt-1">{addForm.formState.errors.password.message}</p>}
                  {userSheetState.mode === "add" && (
                    <div className="mt-2 space-y-1">
                      {[
                        { label: '8-20 characters', test: (v: string) => v.length >= 8 && v.length <= 20 },
                        { label: 'At least one uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
                        { label: 'At least one lowercase letter', test: (v: string) => /[a-z]/.test(v) },
                        { label: 'At least one number', test: (v: string) => /\d/.test(v) },
                        { label: 'At least one special character', test: (v: string) => /[^A-Za-z0-9]/.test(v) },
                      ].map((rule) => {
                        const val = addForm.watch('password') || '';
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

              <SheetFooter className="mt-4 gap-2">
                <Button variant="outline" type="button" onClick={closeUserSheet}>Cancel</Button>
                <Button type="submit" disabled={addForm.formState.isSubmitting}>
                  {addForm.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      <span>Saving ...</span>
                    </>
                  ) : (
                    <span>Save</span>
                  )}
                </Button>
              </SheetFooter>
            </form>
          </Form>
        </SheetContent>
      </Sheet >

      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={() => setItemToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Confirm Delete
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{itemToDelete?.firstName} {itemToDelete?.lastName}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteItem}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting ..." : "Delete Forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div >
  );
}

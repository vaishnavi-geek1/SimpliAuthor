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
  Mail,
  Lock,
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
} from "@/store/feature/api/super-admin";
import {
  useCreateSuperAdminUser,
  useUpdateSuperAdminUser,
  useDeleteSuperAdminUser
} from "@/hooks/use-super-admin";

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
  role: z.enum(["SUPER_ADMIN", "BILLING_ADMIN", "CO_ADMIN", "TENANT", "AUTHOR", "ADMIN"]),
  status: z.enum(["ACTIVE", "SUSPENDED"]),
});

const userRegisterSchema = userBaseSchema.extend({
  password: passwordSchema,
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
  const [userFormData, setUserFormData] = useState<typeof defaultUserFormData & { id?: string }>(defaultUserFormData);
  const [itemToDelete, setItemToDelete] = useState<SuperAdminUser | null>(null);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState("");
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

  const addForm = useForm<z.infer<typeof userRegisterSchema>>({
    resolver: zodResolver(userRegisterSchema),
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
      setUserFormData({
        id: user.id,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phoneNumber || "",
        role: user.role,
        status: user.status,
        password: ""
      });
    } else {
      setUserFormData(defaultUserFormData);
      addForm.reset(defaultUserFormData);
    }
  };

  const closeUserSheet = () => {
    setUserSheetState({ open: false, mode: "add" });
    setUserFormData(defaultUserFormData);
    addForm.reset(defaultUserFormData);
  };

  const handleUserFormChange = (
    field: keyof typeof userFormData,
    value: any
  ) => {
    setUserFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Enforce digits-only input for phone number as user types
  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "");
    handleUserFormChange("phone", digitsOnly);
  };

  const handleUserSheetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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
      };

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
        const first = err.errors[0];
        toast({
          variant: "destructive",
          title: "Fix validation errors",
          description:
            (first?.message ? `${first.message}. ` : "") +
            "Please review the form.",
        });
        return;
      }
    }

    if (userSheetState.mode === "add" && !userFormData.password) {
      toast({
        variant: "destructive",
        title: "Fix validation errors",
        description:
          "Password is required.",
      });
      return;
    }

    if (userSheetState.mode === "add") {
      try {
        await createMutation.mutateAsync({
          email: userFormData.email,
          password: userFormData.password,
          firstName: userFormData.firstName,
          lastName: userFormData.lastName,
          phoneNumber: userFormData.phone,
          role: userFormData.role,
        });
        toast({
          title: "User Added",
          description: `${userFormData.firstName} has been added.`,
        });
        closeUserSheet();
        fetchUsers(0, false);
      } catch (e: any) {
        toast({
          variant: "destructive",
          title: "Request Failed",
          description: e.message || "Failed to create user",
        });
      }
    } else if (userSheetState.mode === "edit" && userFormData.id) {
      try {
        // Validate password complexity only if user provided a new one
        if (userFormData.password) {
          passwordSchema.parse(userFormData.password);
        }
        await updateMutation.mutateAsync({
          userId: userFormData.id,
          firstName: userFormData.firstName,
          lastName: userFormData.lastName,
          email: userFormData.email,
          phoneNumber: userFormData.phone,
          role: userFormData.role,
          status: userFormData.status,
          password: userFormData.password || undefined,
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
          description: e.message || "Failed to update user",
        });
      }
    }
  };

  const confirmDeleteItem = (user: SuperAdminUser) => {
    setItemToDelete(user);
    setDeleteConfirmationInput("");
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
          <DropdownMenuSeparator />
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
              <UserActions user={user} />
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{user.role.replace('_', ' ')}</Badge>
              <Badge
                variant={user.status === "ACTIVE" ? "secondary" : "destructive"}
              >
                {user.status}
              </Badge>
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
            <TableCell>{user.role.replace('_', ' ')}</TableCell>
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
          <div className="flex items-center gap-1 rounded-md bg-muted p-1">
            <Button
              variant={view === "grid" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("grid")}
              className="h-8 px-3"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={view === "table" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("table")}
              className="h-8 px-3"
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
            type="search"
            placeholder="Search by name or email..."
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
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="TENANT">Tenant</SelectItem>
            <SelectItem value="AUTHOR">Author</SelectItem>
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
                {isFetchingNextPage ? "Loading more..." : "Load more"}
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
              onSubmit={
                userSheetState.mode === "add"
                  ? addForm.handleSubmit(() => {
                    // Logic handled in handleUserSheetSubmit, triggered by form submit event bubbling?
                    // actually form onSubmit calls handleUserSheetSubmit directly in correct design,
                    // but here we are using hook form, so let's just trigger submit manually or let button do it.
                    // To avoid confusion, I'll pass handleUserSheetSubmit to onSubmit on the <form> tag below
                    // and use addForm only for validation rules in the "add" case.
                  })
                  : undefined
              }
              onSubmitCapture={handleUserSheetSubmit}
              noValidate
              className="py-6 grid gap-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <FormLabel className="required">First Name</FormLabel>
                  <Input
                    id="user-firstname"
                    value={userFormData.firstName}
                    onChange={(e) =>
                      handleUserFormChange("firstName", e.target.value)
                    }
                    maxLength={100}
                  />
                </div>
                <div className="space-y-2">
                  <FormLabel className="required">Last Name</FormLabel>
                  <Input
                    id="user-lastname"
                    value={userFormData.lastName}
                    onChange={(e) =>
                      handleUserFormChange("lastName", e.target.value)
                    }
                    maxLength={100}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <FormLabel className="required">Email</FormLabel>
                <Input
                  id="user-email"
                  type="email"
                  value={userFormData.email}
                  onChange={(e) =>
                    handleUserFormChange("email", e.target.value)
                  }
                  maxLength={255}
                  disabled={userSheetState.mode === "edit"}
                />
              </div>
              <div className="space-y-2">
                <FormLabel className="required">Phone Number</FormLabel>
                <Input
                  id="user-phone"
                  type="tel"
                  value={userFormData.phone}
                  onChange={handlePhoneInputChange}
                  maxLength={15}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <FormLabel className="required">Role</FormLabel>
                  <Select
                    value={userFormData.role}
                    onValueChange={(value: any) =>
                      handleUserFormChange("role", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SUPER_ADMIN">Super Admin</SelectItem>
                      <SelectItem value="BILLING_ADMIN">Billing Admin</SelectItem>
                      <SelectItem value="CO_ADMIN">Co-Admin</SelectItem>
                      <SelectItem value="TENANT">Tenant</SelectItem>
                      <SelectItem value="AUTHOR">Author</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <FormLabel className="required">Status</FormLabel>
                  <Select
                    value={userFormData.status}
                    onValueChange={(value: any) =>
                      handleUserFormChange("status", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ACTIVE">Active</SelectItem>
                      <SelectItem value="SUSPENDED">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-md font-medium flex items-center gap-2">
                  <KeyRound />{" "}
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
                    <Input
                      type={showPassword ? "text" : "password"}
                      value={userFormData.password || ""}
                      onChange={(e) => handleUserFormChange("password", e.target.value)}
                      placeholder={userSheetState.mode === "edit" ? "Leave blank to keep" : "Enter password"}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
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
                <Button
                  variant={"secondary"}
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) ? "Saving..." : "Save"}
                </Button>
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
              <AlertTriangle className="text-destructive" /> Confirm Delete
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{itemToDelete?.firstName} {itemToDelete?.lastName}".
              <br />
              <br />
              Type <strong>DELETE</strong> to confirm.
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
              disabled={deleteConfirmationInput !== "DELETE" || deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

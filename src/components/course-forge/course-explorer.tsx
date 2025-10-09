"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  FileText,
  Folder,
  Book,
  Trash2,
  Archive,
  ArchiveRestore,
  AlertTriangle,
  Download,
  Pencil,
  LayoutDashboard,
  Users,
  Building,
  Settings,
  Palette,
  Library,
  FilePlus,
  FileArchive,
  Tags,
  CheckSquare,
  CreditCard,
} from "lucide-react";
import { Course, User } from "@/types/course";
// import * as db from "@/lib/db";
import { usePathname } from "next/navigation";
// import { cn } from '@/lib/utils';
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
import { useLocalStorage } from "@/hooks/use-local-storage";
import { UserRole } from "@/types/course";
import { Separator } from "../ui/separator";
import { useMenu } from "@/hooks/use-menu";
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function CourseExplorer() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [itemToDelete, setItemToDelete] = useState<{
    id: string;
    type: "course";
    title: string;
  } | null>(null);
  const [userRole] = useLocalStorage<UserRole | null>("userRole", null);
  const [user] = useLocalStorage<User | null>("user", null);
  const pathname = usePathname();
  const {
    data: menuData,
    isLoading: isMenuLoading,
    error: menuError,
  } = useMenu();

  const menuMap = React.useMemo(() => {
    // Map of id -> visible flag (boolean | undefined)
    const map = new Map<string, boolean | undefined>();
    (menuData || []).forEach((m: any) => {
      map.set(m?.id, typeof m?.visible === "boolean" ? m.visible : undefined);
    });
    return map;
  }, [menuData]);

  const isPresent = React.useCallback(
    (id: string) => !menuData || menuMap.has(id),
    [menuData, menuMap]
  );

  const isVisible = React.useCallback(
    (id: string) => menuMap.get(id) !== false,
    [menuMap]
  );

  const showMenu = true;

  console.log(user)

  // Small logger
  useEffect(() => {
    console.log("[Sidebar] accessCheck", {
      role: userRole,
      subscriptionPlan: user?.subscriptionPlan,
      showMenu,
    });
  }, [userRole, user, showMenu]);

  useEffect(() => {
    console.log("menuData", menuData);
    if (menuData) {
      console.log("Menu /menu/all response:", menuData);
    }
    if (menuError) {
      console.error("Failed to load menu:", menuError);
    }
  }, [menuData, menuError]);

  // const fetchData = useCallback(async () => {
  //   const coursesData = await db.getAll("courses");
  //   setCourses(coursesData);
  // }, []);

  // useEffect(() => {
  //   fetchData();
  //   const interval = setInterval(fetchData, 2000); // Poll for changes
  //   return () => clearInterval(interval);
  // }, [fetchData]);

  // const handleCourseStatusChange = async (
  //   course: Course,
  //   status: "active" | "archived"
  // ) => {
  //   await db.addOrUpdate("courses", { ...course, status });
  //   fetchData();
  // };

  // const handleDeleteCourse = async (courseId: string) => {
  //   if (!courseId) return;
  //   await db.deleteCoursePermanently(courseId);
  //   fetchData();
  //   setItemToDelete(null);
  // };

  const archivedCourses = courses.filter((c) => c.status === "archived");

  const getVariant = (path: string) =>
    (pathname.startsWith(path) && path !== "/") || pathname === path
      ? "secondary"
      : "ghost";

  const isFreeUser = user?.subscriptionPlan === "FREE for LIFE";

  const renderAuthorNav = () => (
    <>
      {!isFreeUser && (
        <h3 className="px-2 pt-4 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
          Author
        </h3>
      )}
         {isPresent("scorm-generator") && (
        isVisible("scorm-generator") ? (
          <Link href="/scorm-creator">
            <Button
              variant={getVariant("/scorm-creator")}
              size="sm"
              className="w-full justify-start"
            >
              <FileArchive className="mr-2 h-4 w-4" />
              SCORM Creator
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/scorm-creator")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <FileArchive className="mr-2 h-4 w-4" />
            <span className="flex flex-col items-start">
              <span>SCORM Creator</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("courses") && (
        isVisible("courses") ? (
          <Link href="/courses">
            <Button
              variant={getVariant("/courses")}
              size="sm"
              className="w-full justify-start"
            >
              <Book className="mr-2 h-4 w-4" />
              Courses
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/courses")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <Book className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Courses</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("course-templates") && (
        isVisible("course-templates") ? (
          <Link href="/templates">
            <Button
              variant={getVariant("/templates")}
              size="sm"
              className="w-full justify-start"
            >
              <Library className="mr-2 h-4 w-4" />
              Course Templates
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/templates")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <Library className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Course Templates</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("lesson-templates") && (
        isVisible("lesson-templates") ? (
          <Link href="/lesson-templates">
            <Button
              variant={getVariant("/lesson-templates")}
              size="sm"
              className="w-full justify-start"
            >
              <FilePlus className="mr-2 h-4 w-4" />
              Lesson Templates
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/lesson-templates")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <FilePlus className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Lesson Templates</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("assets-library") && (
        isVisible("assets-library") ? (
          <Link href="/file-library">
            <Button
              variant={getVariant("/file-library")}
              size="sm"
              className="w-full justify-start"
            >
              <Folder className="mr-2 h-4 w-4" />
              Asset Library
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/file-library")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <Folder className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Asset Library</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
   
    </>
  );

  const renderTenantAdminNav = (): React.ReactNode => (
    <>
      {!isFreeUser && (
        <h3 className="px-2 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
          Admin
        </h3>
      )}
      {isPresent("dashboard") && (
        isVisible("dashboard") ? (
          <Link href={getDashboardPath()}>
            <Button
              variant={pathname === getDashboardPath() ? "secondary" : "ghost"}
              size="sm"
              className="w-full justify-start"
            >
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </Link>
        ) : (
          <Button
            variant={pathname === getDashboardPath() ? "secondary" : "ghost"}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <LayoutDashboard className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Dashboard</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("user-management") && (
        isVisible("user-management") ? (
          <Link href="/user-management">
            <Button
              variant={getVariant("/user-management")}
              size="sm"
              className="w-full justify-start"
            >
              <Users className="mr-2 h-4 w-4" />
              User Management
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/user-management")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <Users className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>User Management</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("organization-details") && (
        isVisible("organization-details") ? (
          <Link href="/organization-details">
            <Button
              variant={getVariant("/organization-details")}
              size="sm"
              className="w-full justify-start"
            >
              <Building className="mr-2 h-4 w-4" />
              Organization Details
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/organization-details")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <Building className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Organization Details</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("billing") && (
        isVisible("billing") ? (
          <Link href="/subscriptions">
            <Button
              variant={getVariant("/subscriptions")}
              size="sm"
              className="w-full justify-start"
            >
              <CreditCard className="mr-2 h-4 w-4" />
              Billing
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/subscriptions")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <CreditCard className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Billing</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
      {isPresent("branding") && (
        isVisible("branding") ? (
          <Link href="/branding">
            <Button
              variant={getVariant("/branding")}
              size="sm"
              className="w-full justify-start"
            >
              <Palette className="mr-2 h-4 w-4" />
              Branding
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/branding")}
            size="sm"
            className="w-full justify-start"
            disabled
          >
            <Palette className="mr-2 h-4 w-4 self-start mt-0.5" />
            <span className="flex flex-col items-start">
              <span>Branding</span>
              <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
            </span>
          </Button>
        )
      )}
    </>
  );

  const getDashboardPath = () => {
    // For free workspaces, always point Dashboard to SCORM Creator
    if (isFreeUser) {
      return "/scorm-creator";
    }
    switch (userRole) {
      case "AUTHOR":
        return "/author";
      case "TENANT":
        return "/tenant-admin";
      case "SUPER_ADMIN":
        return "/super-admin";
      default:
        return "/";
    }
  };

  const renderNavForRole = () => {
    switch (userRole) {
      case "SUPER_ADMIN":
        return (
          <>
            {isPresent("dashboard") && (
              isVisible("dashboard") ? (
                <Link href="/super-admin">
                  <Button
                    variant={getVariant("/super-admin")}
                    size="sm"
                    className="w-full justify-start"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/super-admin")}
                  size="sm"
                  className="w-full justify-start"
                  disabled
                >
                  <LayoutDashboard className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>Dashboard</span>
                    <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
                  </span>
                </Button>
              )
            )}
            {isPresent("client-management") && (
              isVisible("client-management") ? (
                <Link href="/client-management">
                  <Button
                    variant={getVariant("/client-management")}
                    size="sm"
                    className="w-full justify-start"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Client Management
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/client-management")}
                  size="sm"
                  className="w-full justify-start"
                  disabled
                >
                  <Users className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>Client Management</span>
                    <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
                  </span>
                </Button>
              )
            )}
            {isPresent("approvals") && (
              isVisible("approvals") ? (
                <Link href="/approvals">
                  <Button
                    variant={getVariant("/approvals")}
                    size="sm"
                    className="w-full justify-start"
                  >
                    <CheckSquare className="mr-2 h-4 w-4" />
                    Approvals
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/approvals")}
                  size="sm"
                  className="w-full justify-start"
                  disabled
                >
                  <CheckSquare className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>Approvals</span>
                    <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
                  </span>
                </Button>
              )
            )}
            {isPresent("user-management") && (
              isVisible("user-management") ? (
                <Link href="/user-management">
                  <Button
                    variant={getVariant("/user-management")}
                    size="sm"
                    className="w-full justify-start"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    User Management
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/user-management")}
                  size="sm"
                  className="w-full justify-start"
                  disabled
                >
                  <Users className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>User Management</span>
                    <span className="text-[10px] italic text-muted-foreground">Coming soon</span>
                  </span>
                </Button>
              )
            )}
          </>
        );
      case "TENANT":
        return (
          <>
            {renderTenantAdminNav()}
            {!isFreeUser && <Separator className="my-2" />}
            {renderAuthorNav()}
          </>
        );
      case "AUTHOR":
        return (
          <>
            {isPresent("dashboard") && (
              <Link href={getDashboardPath()}>
                <Button
                  variant={
                    pathname === getDashboardPath() ? "secondary" : "ghost"
                  }
                  size="sm"
                  className="w-full justify-start"
                >
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                  {!isVisible("dashboard") && (
                    <span className="ml-0 text-xs text-muted-foreground">(Coming soon)</span>
                  )}
                </Button>
              </Link>
            )}
            {renderAuthorNav()}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full flex-col p-2">
      <div className="flex items-center justify-between p-2">
        <h2 className="text-lg font-semibold">Workspace</h2>
      </div>
      {isMenuLoading && (
        <div className="p-2 space-y-2">
          <Skeleton className="h-4 w-24" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
          <Skeleton className="h-4 w-24 mt-4" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        </div>
      )}
      {!isMenuLoading && (
        <>
          <div className="p-2 space-y-1">
            {showMenu ? renderNavForRole() : null}
          </div>

          {showMenu && !isFreeUser && archivedCourses.length > 0 && (
            <div className="mt-4 pt-4 border-t flex-1 overflow-auto">
              <h2 className="px-2 text-lg font-semibold text-muted-foreground">
                Archived
              </h2>
              <Accordion type="multiple" className="w-full">
                {archivedCourses.map((course) => (
                  <div
                    key={course.id}
                    className="flex items-center justify-between group text-sm rounded-md px-2 pr-1 hover:bg-sidebar-accent"
                  >
                    <div className="flex items-center gap-2">
                      <Archive className="h-4 w-4 text-muted-foreground" />
                      <span>{course.title}</span>
                    </div>
                    <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        // onClick={() =>
                        //   handleCourseStatusChange(course, "active")
                        // }
                      >
                        <ArchiveRestore className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                        onClick={() =>
                          setItemToDelete({
                            id: course.id,
                            type: "course",
                            title: course.title,
                          })
                        }
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </Accordion>
            </div>
          )}
        </>
      )}

      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={() => setItemToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the {itemToDelete?.type} "
              {itemToDelete?.title}". This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              // onClick={() =>
              //   itemToDelete &&
              //   itemToDelete.type === "course" &&
              //   handleDeleteCourse(itemToDelete.id)
              // }
            >
              Delete Forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

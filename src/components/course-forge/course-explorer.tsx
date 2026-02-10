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
  Wand2,
  Coins,
} from "lucide-react";
import { Course, User, UserRole } from "@/types/course";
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
import { useCookie } from "@/hooks/use-cookie";
import { Separator } from "../ui/separator";
import { useMenu } from "@/hooks/use-menu";
import { Loader2 } from "lucide-react";
import { useSidebar } from "../ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

export function CourseExplorer() {
  const { open, isMobile } = useSidebar();
  const [courses, setCourses] = useState<Course[]>([]);
  const [itemToDelete, setItemToDelete] = useState<{
    id: string;
    type: "course";
    title: string;
  } | null>(null);
  const [userRole] = useCookie<UserRole | null>("role", null);
  const [user] = useCookie<User | null>("userData", null);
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

  const archivedCourses = courses.filter((c) => c.status === "archived");

  const getVariant = (path: string) =>
    (pathname.startsWith(path) && path !== "/") || pathname === path
      ? "secondary"
      : "ghost";

  const isFreeUser = user?.subscriptionPlan === "FREEMIUM";

  const isCollapsedDesktop = !open && !isMobile;

  const renderAuthorNav = () => (
    <>
      {!isFreeUser && !isCollapsedDesktop && (
        <h3 className="px-3 py-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
          Course Studio
        </h3>
      )}
      {isPresent("dashboard") &&
        (isVisible("dashboard") ? (
          <Link href={getDashboardPath()} title="Dashboard">
            <Button
              variant={pathname === getDashboardPath() ? "secondary" : "ghost"}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Dashboard"
            >
              <LayoutDashboard className="h-5 w-5" />
              {!isCollapsedDesktop && <span className="ml-2">Dashboard</span>}
            </Button>
          </Link>
        ) : (
          <Button
            variant={pathname === getDashboardPath() ? "secondary" : "ghost"}
            size="sm"
            // className="w-full justify-center"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="Dashboard (Coming soon)"
          >
            <LayoutDashboard className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>Dashboard</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {isPresent("courses") &&
        (isVisible("courses") ? (
          <Link href="/courses" title="Courses">
            <Button
              variant={getVariant("/courses")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Courses"
            >
              <Book className="h-5 w-5" />
              {!isCollapsedDesktop && <span className="ml-2">Courses</span>}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/courses")}
            size="sm"
            // className="w-full justify-center"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="Courses (Coming soon)"
          >
            <Book className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>Courses</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {
        isPresent("course-templates") && (
          // (isVisible("course-templates") ? (
          <Link href="/templates" title="Course Templates">
            <Button
              variant={getVariant("/templates")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Course Templates"
            >
              <Library className="h-5 w-5" />
              {!isCollapsedDesktop && (
                <span className="ml-2">Course Templates</span>
              )}
            </Button>
          </Link>
        )
        // ) : (
        //   <Button
        //     variant={getVariant("/templates")}
        //     size="sm"
        //     // className="w-full justify-center"
        //     className={`w-full ${
        //       isCollapsedDesktop ? "justify-center" : "justify-start"
        //     }`}
        //     disabled
        //     title="Course Templates (Coming soon)"
        //   >
        //     <Library className="h-5 w-5" />
        //     {!isCollapsedDesktop && (
        //       <span className="ml-2 flex flex-col items-start">
        //         <span>Course Templates</span>
        //         <span className="text-[10px] italic text-muted-foreground">
        //           Coming soon
        //         </span>
        //       </span>
        //     )}
        //   </Button>
      }
      {isPresent("lesson-templates") && (
        <Link href="/lesson-templates" title="Lesson Templates">
          <Button
            variant={getVariant("/lesson-templates")}
            size="sm"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            title="Lesson Templates"
          >
            <FilePlus className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2">Lesson Templates</span>
            )}
          </Button>
        </Link>
      )}
      {isPresent("ai-course-generator") &&
        (isVisible("ai-course-generator") ? (
          <Link href="/generate-course-ai" title="AI Course Generator">
            <Button
              variant={getVariant("/generate-course-ai")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="AI Course Generator"
            >
              <Wand2 className="h-5 w-5" />
              {!isCollapsedDesktop && <span className="ml-2">AI Course Generator</span>}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/generate-course-ai")}
            size="sm"
            // className="w-full justify-center"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="AI Course Generator (Coming soon)"
          >
            <Wand2 className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>AI Course Generator</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {isPresent("ai-credits") &&
        (isVisible("ai-credits") ? (
          <Link href="/ai-credit-transactions" title="AI Credit Transactions">
            <Button
              variant={getVariant("/ai-credit-transactions")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="AI Credit Transactions"
            >
              <Coins className="h-5 w-5" />
              {!isCollapsedDesktop && <span className="ml-2">AI Credit Transactions</span>}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/ai-credit-transactions")}
            size="sm"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="AI Credit Transactions (Coming soon)"
          >
            <Coins className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>AI Credit Transactions</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {isPresent("scorm-generator") &&
        (isVisible("scorm-generator") ? (
          <Link href="/scorm-creator" title="SCORM Converter">
            <Button
              variant={getVariant("/scorm-creator")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="SCORM Converter"
            >
              <FileArchive className="h-5 w-5" />
              {!isCollapsedDesktop && (
                <span className="ml-2">SCORM Converter</span>
              )}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/scorm-creator")}
            size="sm"
            // className="w-full justify-center"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="SCORM Converter (Coming soon)"
          >
            <FileArchive className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>SCORM Converter</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {isPresent("assets-library") &&
        (isVisible("assets-library") ? (
          <Link href="/asset-library" title="Asset Library">
            <Button
              variant={getVariant("/asset-library")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Asset Library"
            >
              <Folder className="h-5 w-5" />
              {!isCollapsedDesktop && (
                <span className="ml-2">Asset Library</span>
              )}
            </Button>
          </Link>
        ) : (
          <Link href="/asset-library" title="Asset Library">
            <Button
              variant={getVariant("/asset-library")}
              size="sm"
              className={`w-full ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Asset Library"
            >
              <Folder className="h-5 w-5" />
              {!isCollapsedDesktop && (
                <span className="ml-2 flex flex-col items-start">
                  <span>Asset Library</span>
                </span>
              )}
            </Button>
          </Link>
        ))}
    </>
  );

  const renderTenantAdminNav = (): React.ReactNode => (
    <>
      {!isFreeUser && !isCollapsedDesktop && (
        <h3 className="px-3 py-3 text-xs font-semibold uppercase text-muted-foreground tracking-wider">
          Settings
        </h3>
      )}
      {/* {isPresent("dashboard") &&
        (isVisible("dashboard") ? (
          <Link href={getDashboardPath()} title="Dashboard">
            <Button
              variant={pathname === getDashboardPath() ? "secondary" : "ghost"}
              size="sm"
              className={`w-full ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Dashboard"
            >
              <LayoutDashboard className="h-5 w-5" />
              {!isCollapsedDesktop && <span className="ml-2">Dashboard</span>}
            </Button>
          </Link>
        ) : (
          <Button
            variant={pathname === getDashboardPath() ? "secondary" : "ghost"}
            size="sm"
            // className="w-full justify-center"
            className={`w-full ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="Dashboard (Coming soon)"
          >
            <LayoutDashboard className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>Dashboard</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))} */}
      {isPresent("user-management") &&
        (isVisible("user-management") ? (
          <Link href="/user-management" title="User Management">
            <Button
              variant={getVariant("/user-management")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="User Management"
            >
              <Users className="h-5 w-5" />
              {!isCollapsedDesktop && (
                <span className="ml-2">User Management</span>
              )}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/user-management")}
            size="sm"
            // className="w-full justify-center"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="User Management (Coming soon)"
          >
            <Users className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>User Management</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {isPresent("organization-details") &&
        (isVisible("organization-details") ? (
          <Link href="/organization-details" title="Organization Details">
            <Button
              variant={getVariant("/organization-details")}
              size="sm"
              className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Organization Details"
            >
              <Building className="h-5 w-5" />
              {!isCollapsedDesktop && (
                <span className="ml-2">Organization Details</span>
              )}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/organization-details")}
            size="sm"
            // className="w-full justify-center"
            className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="Organization Details (Coming soon)"
          >
            <Building className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>Organization Details</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {/* {isPresent("billing") &&
        (isVisible("billing") ? (
          <Link href="/subscriptions" title="Billing">
            <Button
              variant={getVariant("/billings")}
              size="sm"
              className={`w-full ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Billing"
            >
              <CreditCard className="h-5 w-5" />
              {!isCollapsedDesktop && <span className="ml-2">Billing</span>}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/billings")}
            size="sm"
            // className="w-full justify-center"
            className={`w-full ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="Billing (Coming soon)"
          >
            <CreditCard className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>Billing</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))}
      {isPresent("branding") &&
        (isVisible("branding") ? (
          <Link href="/branding" title="Branding">
            <Button
              variant={getVariant("/branding")}
              size="sm"
              className={`w-full ${isCollapsedDesktop ? "justify-center" : "justify-start"
                }`}
              title="Branding"
            >
              <Palette className="h-5 w-5" />
              {!isCollapsedDesktop && <span className="ml-2">Branding</span>}
            </Button>
          </Link>
        ) : (
          <Button
            variant={getVariant("/branding")}
            size="sm"
            // className="w-full justify-center"
            className={`w-full ${isCollapsedDesktop ? "justify-center" : "justify-start"
              }`}
            disabled
            title="Branding (Coming soon)"
          >
            <Palette className="h-5 w-5" />
            {!isCollapsedDesktop && (
              <span className="ml-2 flex flex-col items-start">
                <span>Branding</span>
                <span className="text-[10px] italic text-muted-foreground">
                  Coming soon
                </span>
              </span>
            )}
          </Button>
        ))} */}
    </>
  );

  const getDashboardPath = () => {
    // For free workspaces, always point Dashboard to SCORM Converter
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
      case "BILLING_ADMIN":
        return "/tenant-admin";
      case "CO_ADMIN":
        return "/tenant-admin";
      default:
        return "/";
    }
  };

  const renderNavForRole = () => {
    switch (userRole) {
      case "SUPER_ADMIN":
        return (
          <>
            {isPresent("dashboard") &&
              (isVisible("dashboard") ? (
                <Link href="/super-admin">
                  <Button
                    variant={getVariant("/super-admin")}
                    size="sm"
                    className="w-full justify-start rounded-none"
                  >
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/super-admin")}
                  size="sm"
                  className="w-full justify-start rounded-none"
                  disabled
                >
                  <LayoutDashboard className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>Dashboard</span>
                    <span className="text-[10px] italic text-muted-foreground">
                      Coming soon
                    </span>
                  </span>
                </Button>
              ))}
            {isPresent("client-management") &&
              (isVisible("client-management") ? (
                <Link href="/client-management">
                  <Button
                    variant={getVariant("/client-management")}
                    size="sm"
                    className="w-full justify-start rounded-none"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Client Management
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/client-management")}
                  size="sm"
                  className="w-full justify-start rounded-none"
                  disabled
                >
                  <Users className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>Client Management</span>
                    <span className="text-[10px] italic text-muted-foreground">
                      Coming soon
                    </span>
                  </span>
                </Button>
              ))}
            {isPresent("approvals") &&
              (isVisible("approvals") ? (
                <Link href="/approvals">
                  <Button
                    variant={getVariant("/approvals")}
                    size="sm"
                    className="w-full justify-start rounded-none"
                  >
                    <CheckSquare className="mr-2 h-4 w-4" />
                    Approvals
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/approvals")}
                  size="sm"
                  className="w-full justify-start rounded-none"
                  disabled
                >
                  <CheckSquare className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>Approvals</span>
                    <span className="text-[10px] italic text-muted-foreground">
                      Coming soon
                    </span>
                  </span>
                </Button>
              ))}
            {isPresent("user-management") &&
              (isVisible("user-management") ? (
                <Link href="/admin/user-management">
                  <Button
                    variant={getVariant("/admin/user-management")}
                    size="sm"
                    className="w-full justify-start rounded-none"
                  >
                    <Users className="mr-2 h-4 w-4" />
                    User Management
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/admin/user-management")}
                  size="sm"
                  className="w-full justify-start rounded-none"
                  disabled
                >
                  <Users className="mr-2 h-4 w-4 self-start mt-0.5" />
                  <span className="flex flex-col items-start">
                    <span>User Management</span>
                    <span className="text-[10px] italic text-muted-foreground">
                      Coming soon
                    </span>
                  </span>
                </Button>
              ))}

            {isPresent("ai-credits") &&
              (isVisible("ai-credits") ? (
                <Link href="/ai-credit-transactions" title="AI Credit Transactions">
                  <Button
                    variant={getVariant("/ai-credit-transactions")}
                    size="sm"
                    className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                      }`}
                    title="AI Credit Transactions"
                  >
                    <Coins className="h-5 w-5" />
                    {!isCollapsedDesktop && <span className="ml-2">AI Credit Transactions</span>}
                  </Button>
                </Link>
              ) : (
                <Button
                  variant={getVariant("/ai-credit-transactions")}
                  size="sm"
                  className={`w-full rounded-none ${isCollapsedDesktop ? "justify-center" : "justify-start"
                    }`}
                  disabled
                  title="AI Credit Transactions (Coming soon)"
                >
                  <Coins className="h-5 w-5" />
                  {!isCollapsedDesktop && (
                    <span className="ml-2 flex flex-col items-start">
                      <span>AI Credit Transactions</span>
                      <span className="text-[10px] italic text-muted-foreground">
                        Coming soon
                      </span>
                    </span>
                  )}
                </Button>
              ))}
          </>
        );
      case "TENANT":
      case "BILLING_ADMIN":
      case "CO_ADMIN":
        return (
          <>
            {renderAuthorNav()}
            {!isFreeUser && <Separator className="my-2" />}
            {renderTenantAdminNav()}
          </>
        );
      case "AUTHOR":
        return (
          <>
            {/* {isPresent("dashboard") && (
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
                    <span className="ml-0 text-xs text-muted-foreground">
                      (Coming soon)
                    </span>
                  )}
                </Button>
              </Link>
            )} */}
            {renderAuthorNav()}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-full flex-col py-2">
      {isMenuLoading && (
        <div className="p-2 space-y-2">
          <Skeleton className="h-8 w-3/4 mb-2" />
          <Skeleton className="h-8 w-full mb-2" />
          <Skeleton className="h-8 w-5/6 mb-2" />
          <Skeleton className="h-8 w-2/3 mb-2" />
          <Skeleton className="h-8 w-1/2 mb-2" />
        </div>
      )}
      {!isMenuLoading && (
        <>
          <div className="space-y-1 [&_button]:my-0.5">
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
//             </div>
//           )}
//         </>
//       )}

//       <AlertDialog
//         open={!!itemToDelete}
//         onOpenChange={() => setItemToDelete(null)}
//       >
//         <AlertDialogContent>
//           <AlertDialogHeader>
//             <AlertDialogTitle className="flex items-center gap-2">
//               <AlertTriangle className="text-destructive" /> Are you sure?
//             </AlertDialogTitle>
//             <AlertDialogDescription>
//               This will permanently delete the {itemToDelete?.type} "
//               {itemToDelete?.title}". This action cannot be undone.
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter>
//             <AlertDialogCancel>Cancel</AlertDialogCancel>
//             <AlertDialogAction
//               className="bg-destructive hover:bg-destructive/90"
//               // onClick={() =>
//               //   itemToDelete &&
//               //   itemToDelete.type === "course" &&
//               //   handleDeleteCourse(itemToDelete.id)
//               // }
//             >
//               Delete Forever
//             </AlertDialogAction>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// }

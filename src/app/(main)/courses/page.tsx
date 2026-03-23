"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import Image from "next/image";
import { Course, Template, User } from "@/types/course";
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
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  LayoutGrid,
  List,
  PlusCircle,
  MoreHorizontal,
  BookOpen,
  Trash2,
  AlertTriangle,
  Download,
  Copy,
  Wand2,
  User as UserIcon,
  Edit,
  Globe,
  Search,
  Save,
} from "lucide-react";
import { useRouter } from "next/navigation";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useCoursesInfinite,
  useDeleteCourse,
  useCloneCourse,
  useCreateCourseTemplate,
} from "@/hooks/use-courses";
import { formatDistanceToNow } from "date-fns";
import { useModulesCountByCourse } from "@/hooks/use-modules";
import {
  TooltipProvider,
} from "@/components/ui/tooltip";
import { setLastTrigger } from "@/lib/focus-tracker";
import CreateCourses from "./_components/CreateCourses";
import ImageLibrary from "./_components/ImageLibrary";
import { useInView } from "react-intersection-observer";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";

// --- SUB-COMPONENTS MOVED OUTSIDE TO PREVENT REMOUNTS ---

const ModuleCount = ({ courseId }: { courseId: string }) => {
  const { data } = useModulesCountByCourse(courseId);
  const count = typeof data?.moduleCount === "number" ? data?.moduleCount : 0;
  return (
    <Badge variant="secondary">
      {count} {count === 1 ? "Module" : "Modules"}
    </Badge>
  );
};

const CourseActions = ({
  course,
  handleEditCourse,
  handleCloneCourse,
  handleSaveCourseAsTemplate,
  confirmDeleteCourse,
  router,
}: {
  course: any;
  handleEditCourse: (id: string) => void;
  handleCloneCourse: (id: string) => void;
  handleSaveCourseAsTemplate: (course: any) => void;
  confirmDeleteCourse: (course: any) => void;
  router: any;
}) => {
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <TooltipProvider>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            ref={triggerRef}
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => e.stopPropagation()}
            aria-label="Course actions"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              handleEditCourse(course.id);
            }}
          >
            <BookOpen className="mr-2 h-4 w-4" />
            Open Course
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              router.push(`/courses/export/${course.id}`);
            }}
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              handleCloneCourse(course.id);
            }}
          >
            <Copy className="mr-2 h-4 w-4" />
            Clone
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              handleSaveCourseAsTemplate(course);
            }}
          >
            <Save className="mr-2 h-4 w-4" />
            Save as Template
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-destructive focus:text-destructive focus:bg-destructive/10"
            onClick={() => {
              if (triggerRef.current) setLastTrigger(triggerRef.current);
              confirmDeleteCourse(course);
            }}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </TooltipProvider>
  );
};

const LoadingSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {Array.from({ length: 8 }).map((_, i) => (
      <Card key={i}>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full mt-2" />
          <Skeleton className="h-4 w-5/6 mt-1" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-6 w-20" />
        </CardContent>
        <CardFooter />
      </Card>
    ))}
  </div>
);

const CoursesGrid = ({
  filteredCourses,
  navigateToCourse,
  handleEditCourse,
  handleCloneCourse,
  handleSaveCourseAsTemplate,
  confirmDeleteCourse,
  router,
  API_BASE_URL,
}: {
  filteredCourses: any[];
  navigateToCourse: (id: string) => void;
  handleEditCourse: (id: string) => void;
  handleCloneCourse: (id: string) => void;
  handleSaveCourseAsTemplate: (course: any) => void;
  confirmDeleteCourse: (course: any) => void;
  router: any;
  API_BASE_URL: string;
}) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {filteredCourses.map((course: any) => (
      <Card
        key={course.id}
        className="flex flex-col hover:shadow-md transition-shadow transform transition-transform duration-300 hover:scale-105 hover:shadow-xl"
      >
        <div
          className="flex-grow cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-t-lg"
          tabIndex={0}
          role="button"
          aria-label={`View details for ${course.title}`}
          onClick={(e) => {
            if (e.defaultPrevented) return;
            navigateToCourse(course.id);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              navigateToCourse(course.id);
            }
          }}
        >
          <CardHeader className="p-0 border-r-10 border-l-10 border-t-10 border-b-0 border-transparent rounded-t-lg overflow-hidden">
            <div className="relative aspect-[16/9] w-full bg-muted">
              {course.generatedByAI && (
                <div className="absolute top-2 left-2 z-10">
                  <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-none">
                    <Wand2 className="mr-1.5 h-3.5 w-3.5" />
                    AI Generated
                  </Badge>
                </div>
              )}
              {course.profileImage ? (
                <Image
                  src={`${API_BASE_URL}${course.profileImage}`}
                  alt={course.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Image
                    src="/courseImage.jpg"
                    alt="Placeholder image"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>
            <div className="p-6">
              <CardTitle className="truncate pb-1">{course.title}</CardTitle>
              <CardDescription className="line-clamp-2 mt-1 h-10">
                {course.description}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="text-xs text-muted-foreground space-y-2">
              {course.createdByName && course.createdAt && (
                <div className="flex items-center gap-2">
                  <UserIcon />
                  <span>
                    Created by {course.createdByName}{" "}
                    {formatDistanceToNow(
                      new Date(
                        new Date(course.createdAt).getTime() + 19800 * 1000
                      ),
                      { addSuffix: true }
                    )}
                  </span>
                </div>
              )}
              {course.updatedByName && course.updatedAt && (
                <div className="flex items-center gap-2">
                  <Edit />
                  <span>
                    Modified by {course.updatedByName || "Not Provided"}{" "}
                    {formatDistanceToNow(
                      new Date(
                        new Date(course.updatedAt).getTime() + 19800 * 1000
                      ),
                      { addSuffix: true }
                    )}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </div>
        <CardFooter className="flex justify-between items-center pt-0 px-6 pb-4">
          <div className="flex items-center gap-2">
            <ModuleCount courseId={course.id} />
            {course.language && (
              <Badge variant="outline" className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                {course.language}
              </Badge>
            )}
          </div>
          <CourseActions
            course={course}
            handleEditCourse={handleEditCourse}
            handleCloneCourse={handleCloneCourse}
            handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
            confirmDeleteCourse={confirmDeleteCourse}
            router={router}
          />
        </CardFooter>
      </Card>
    ))}
  </div>
);

const CoursesTable = ({
  filteredCourses,
  navigateToCourse,
  handleEditCourse,
  handleCloneCourse,
  handleSaveCourseAsTemplate,
  confirmDeleteCourse,
  router,
}: {
  filteredCourses: any[];
  navigateToCourse: (id: string) => void;
  handleEditCourse: (id: string) => void;
  handleCloneCourse: (id: string) => void;
  handleSaveCourseAsTemplate: (course: any) => void;
  confirmDeleteCourse: (course: any) => void;
  router: any;
}) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Title</TableHead>
        <TableHead className="hidden lg:table-cell">Description</TableHead>
        <TableHead className="hidden md:table-cell">Modified Date</TableHead>
        <TableHead className="hidden md:table-cell">Modified By</TableHead>
        <TableHead className="hidden md:table-cell">Language</TableHead>
        <TableHead>Modules</TableHead>
        <TableHead>Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {filteredCourses.map((course: any) => (
        <TableRow key={course.id}>
          <TableCell
            className="font-medium cursor-pointer"
            onClick={() => navigateToCourse(course.id)}
          >
            <div className="text-sm leading-5">
              <span className="whitespace-normal break-words">
                {course.title}
              </span>

              {course.generatedByAI && (
                <span className="inline-flex items-center ml-2 align-baseline rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-2 text-[10px] text-white">
                  <Wand2 className="mr-1 h-3 w-3" />
                  AI Generated
                </span>
              )}
            </div>
          </TableCell>
          <TableCell
            className="hidden lg:table-cell max-w-sm truncate cursor-pointer"
            onClick={() => navigateToCourse(course.id)}
          >
            {course.description}
          </TableCell>
          <TableCell className="hidden md:table-cell text-muted-foreground">
            {new Date(course.updatedAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </TableCell>
          <TableCell className="hidden md:table-cell text-muted-foreground">
            {course.updatedByName}
          </TableCell>
          <TableCell className="hidden md:table-cell">
            {course.language && (
              <Badge
                variant="outline"
                className="flex items-center gap-1 w-fit"
              >
                <Globe className="h-3 w-3" />
                {course.language}
              </Badge>
            )}
          </TableCell>
          <TableCell
            className="cursor-pointer"
            onClick={() => navigateToCourse(course.id)}
          >
            <ModuleCount courseId={course.id} />
          </TableCell>
          <TableCell className="text-right">
            <CourseActions
              course={course}
              handleEditCourse={handleEditCourse}
              handleCloneCourse={handleCloneCourse}
              handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
              confirmDeleteCourse={confirmDeleteCourse}
              router={router}
            />
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

// --- MAIN PAGE COMPONENT ---

export default function CoursesPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [view, setView] = useState<"grid" | "table">("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortKey, setSortKey] = useState("createdAt:desc");
  const [selectedLanguage, setSelectedLanguage] = useState("all");
  const [selectedCreator, setSelectedCreator] = useState("all");

  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [openImageLibrayModal, setOpenImageLibrayModal] = useState(false);
  const [NewCourseProfileImage, setNewCourseProfileImage] = useState("");
  const [NewCourseProfileImageId, setNewCourseProfileImageId] = useState("");

  const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);

  const { ref, inView } = useInView();

  const sortBy = useMemo(() => sortKey.split(":")[0] || "createdAt", [sortKey]);
  const sortDir = useMemo(
    () => (sortKey.split(":")[1] as "asc" | "desc") || "desc",
    [sortKey]
  );

  const infinite = useCoursesInfinite({ size: 12, sortBy, sortDir });
  const deleteCourseMutation = useDeleteCourse();
  const cloneCourseMutation = useCloneCourse();
  const createCourseTemplateMutation = useCreateCourseTemplate();

  const courses = useMemo(
    () => infinite.data?.pages.flatMap((page) => page.items || []) || [],
    [infinite.data]
  );

  const coursesCount = (infinite as any)?.data?.pages?.[0]?.total || 0;
  const loading = infinite.isLoading || infinite.isFetching;

  useEffect(() => {
    if (inView && infinite.hasNextPage && !infinite.isFetchingNextPage) {
      infinite.fetchNextPage();
    }
  }, [inView, infinite]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const searchMatch =
        searchQuery.trim() === "" ||
        course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (course.description &&
          course.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const languageMatch =
        selectedLanguage === "all" || course.language === selectedLanguage;
      const creatorMatch =
        selectedCreator === "all" || course.createdBy === selectedCreator;

      return searchMatch && languageMatch && creatorMatch;
    });
  }, [courses, searchQuery, selectedLanguage, selectedCreator]);

  const uniqueLanguages = useMemo(() => {
    const languages = new Set<string>();
    courses.forEach((course) => {
      if (course.language) languages.add(course.language);
    });
    return Array.from(languages).sort();
  }, [courses]);

  const uniqueCreators = useMemo(() => {
    const creatorsMap = new Map<string, string>();
    courses.forEach((course) => {
      if (course.createdBy && course.createdByName) {
        creatorsMap.set(course.createdBy, course.createdByName);
      }
    });
    return Array.from(creatorsMap.entries())
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [courses]);

  const handleEditCourse = (id: string) => {
    router.push(`/courses/${id}`);
  };

  const handleCloneCourse = async (id: string) => {
    try {
      toast({
        title: "Cloning Course ...",
        description: "This may take a moment.",
      });
      await cloneCourseMutation.mutateAsync(id);
      toast({
        title: "Course Cloned!",
        description: "A copy of the course has been created.",
      });
      infinite.refetch();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Clone Failed",
        description: error?.message || "Could not clone searching course.",
      });
    }
  };

  const handleSaveCourseAsTemplate = async (course: Course) => {
    try {
      await createCourseTemplateMutation.mutateAsync({
        courseId: course.id,
        name: course.title,
        description: course.description || "",
      });
      toast({
        title: "Template Saved!",
        description: "The course has been saved as a template.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: error?.message || "There was an error saving as template.",
      });
    }
  };

  const confirmDeleteCourse = (course: Course) => {
    setCourseToDelete(course);
  };

  const handleDeleteCourse = async () => {
    if (!courseToDelete) return;
    try {
      await deleteCourseMutation.mutateAsync(courseToDelete.id);
      toast({
        title: "Course Deleted",
        description: `"${courseToDelete.title}" has been deleted.`,
      });
      setCourseToDelete(null);
      infinite.refetch();
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: e?.message || "Unable to delete the course.",
      });
    }
  };

  const navigateToCourse = (id: string) => {
    router.push(`/courses/${id}`);
  };

  const openNewCourseSheet = (e?: React.MouseEvent | React.KeyboardEvent) => {
    if (e) setLastTrigger(e.currentTarget as HTMLElement);
    setIsSheetOpen(true);
  };

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold">
          Your Courses {coursesCount ? `(${coursesCount})` : ""}
        </h1>
        <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-md p-1">
            <Button
              variant={view === "grid" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("grid")}
              className="h-10 px-3"
              aria-label="Grid view"
            >
              <LayoutGrid />
            </Button>
            <Button
              variant={view === "table" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("table")}
              className="h-10 px-3"
              aria-label="List view"
            >
              <List />
            </Button>
          </div>
          <Select value={sortKey} onValueChange={setSortKey}>
            <SelectTrigger
              className="w-[220px] bg-white h-10"
              aria-label="Sort courses by"
            >
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="title:asc">A → Z</SelectItem>
              <SelectItem value="title:desc">Z → A</SelectItem>
              <SelectItem value="createdAt:desc">Newest to Oldest</SelectItem>
              <SelectItem value="createdAt:asc">Oldest to Newest</SelectItem>
            </SelectContent>
          </Select>
          <Button variant={"secondary"} onClick={(e) => openNewCourseSheet(e)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Course
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-8 w-full flex-wrap">
        <div className="relative bg-white w-[55%]">
          <Label htmlFor="search" className="sr-only">
            Search courses
          </Label>
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground bg-white" />
          <Input
            type="search"
            id="search"
            placeholder="Search by title or description"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white"
          />
        </div>
        <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
          <SelectTrigger
            className="w-[18%] bg-white h-10"
            aria-label="Filter courses by language"
          >
            <SelectValue placeholder="Filter by language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Languages</SelectItem>
            {uniqueLanguages.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {lang}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedCreator} onValueChange={setSelectedCreator}>
          <SelectTrigger
            className="w-[20%] bg-white h-10"
            aria-label="Filter courses by creator"
          >
            <SelectValue placeholder="Filter by creator" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Creators</SelectItem>
            {uniqueCreators.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading && courses.length === 0 ? (
        <LoadingSkeleton />
      ) : filteredCourses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <h2 className="text-xl font-semibold">
            {searchQuery ||
            selectedLanguage !== "all" ||
            selectedCreator !== "all"
              ? "No courses match your filters."
              : "No courses yet."}
          </h2>
          <p className="text-muted-foreground mt-2">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : view === "grid" ? (
        <CoursesGrid
          filteredCourses={filteredCourses}
          navigateToCourse={navigateToCourse}
          handleEditCourse={handleEditCourse}
          handleCloneCourse={handleCloneCourse}
          handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
          confirmDeleteCourse={confirmDeleteCourse}
          router={router}
          API_BASE_URL={API_BASE_URL}
        />
      ) : (
        <CoursesTable
          filteredCourses={filteredCourses}
          navigateToCourse={navigateToCourse}
          handleEditCourse={handleEditCourse}
          handleCloneCourse={handleCloneCourse}
          handleSaveCourseAsTemplate={handleSaveCourseAsTemplate}
          confirmDeleteCourse={confirmDeleteCourse}
          router={router}
        />
      )}

      {infinite.hasNextPage && (
        <div className="flex justify-center mt-6" ref={ref}>
          <Button
            variant="outline"
            onClick={() => infinite.fetchNextPage()}
            disabled={infinite.isFetchingNextPage}
          >
            {infinite.isFetchingNextPage ? "Loading more ..." : "Load more"}
          </Button>
        </div>
      )}

      <CreateCourses
        open={isSheetOpen}
        onOpenChange={() => setIsSheetOpen(false)}
        onCourseCreated={() => infinite.refetch()}
        setIsAssetLibraryOpen={() => setOpenImageLibrayModal(true)}
        newCourseAssetURL={NewCourseProfileImage}
        newCourseAssetId={NewCourseProfileImageId}
      />

      <AlertDialog
        open={!!courseToDelete}
        onOpenChange={() => setCourseToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you absolutely
              sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              course
              <strong className="px-1">"{courseToDelete?.title}"</strong> and
              all of its associated modules and lessons.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCourseToDelete(null)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteCourse}
            >
              Delete Forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {openImageLibrayModal && (
        <ImageLibrary
          isAssetLibraryOpen={openImageLibrayModal}
          setIsAssetLibraryOpen={setOpenImageLibrayModal}
          setNewCourseAssetURL={setNewCourseProfileImage}
          setNewCourseAssetId={setNewCourseProfileImageId}
          type="image"
        />
      )}
    </div>
  );
}

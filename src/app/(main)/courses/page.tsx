'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Image from 'next/image';
import { Course, Template, User } from '@/types/course';
import * as db from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LayoutGrid, List, PlusCircle, MoreHorizontal, BookOpen, Trash2, AlertTriangle, Download, Copy, UploadCloud, Sparkles, ImageIcon, Save, Calendar, User as UserIcon, Edit, Globe, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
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
import { exportToScorm12 } from '@/lib/scorm';
import { exportToXapi } from '@/lib/xapi';
import { generateImage } from '@/ai/flows/generate-image';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useCoursesInfinite, useDeleteCourse, useCloneCourse, useCreateCourseMultipart } from '@/hooks/use-courses';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { useModulesCountByCourse } from '@/hooks/use-modules';
import { getModulesByCourseId } from '@/store/feature/api/modules';
import { 
    Tooltip, 
    TooltipContent, 
    TooltipProvider, 
    TooltipTrigger 
} from '@/components/ui/tooltip'; // <-- Add this line if not present
// ... (rest of your existing imports)

type ViewType = 'grid' | 'table';

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [templates, setTemplates] = useState<Template[]>([]);
    const [view, setView] = useState<ViewType>('grid');
    const [loading, setLoading] = useState(true);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [newCourseTitle, setNewCourseTitle] = useState('');
    const [newCourseDescription, setNewCourseDescription] = useState('');
    const [newCourseProfileImage, setNewCourseProfileImage] = useState<string | undefined>(undefined);
    const [newCourseLanguage, setNewCourseLanguage] = useState('English');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('none');
    const [courseToDelete, setCourseToDelete] = useState<Course | null>(null);
    const [deleteConfirmationInput, setDeleteConfirmationInput] = useState('');
    const router = useRouter();
    const { toast } = useToast();
    const imageInputRef = useRef<HTMLInputElement>(null);
    const profileImageFileRef = useRef<File | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiImagePrompt, setAiImagePrompt] = useState('');
    const [user] = useLocalStorage<User | null>('user', null);

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLanguage, setSelectedLanguage] = useState('all');
    const [selectedCreator, setSelectedCreator] = useState('all');
    

    // Infinite API loading
    const infinite = useCoursesInfinite({ size: 12, sortBy: 'createdAt', sortDir: 'desc' });
    const deleteCourseMutation = useDeleteCourse();
    const cloneCourseMutation = useCloneCourse();
    const createCourseMultipartMutation = useCreateCourseMultipart();
    // Per-course count will be fetched in the UI via ModuleCount component


    // --- NEW: File validation utility ---
    const isImageFile = (file: File): boolean => {
        // Check mime type starts with 'image/'
        if (file.type.startsWith('image/')) {
            return true;
        }
        // Fallback check for common image extensions if type is missing/generic
        const extension = file.name.split('.').pop()?.toLowerCase();
        return ['png', 'jpg', 'jpeg', 'svg'].includes(extension || '');
    };
    // ------------------------------------

    const mapDtoToCourse = (dto: any): Course => {
        return {
            id: dto.id,
            title: dto.title,
            description: dto.description ?? '',
            modules: dto.modules ?? [],
            status: (dto.status || 'active').toString().toLowerCase() === 'active' ? 'active' : 'archived',
            tenantId: dto.workspaceId,
            language: dto.language === 'en' ? 'English' : dto.language || 'English',
            createdAt: dto.createdAt,
            updatedAt: dto.updatedAt,
            createdBy: dto.createdBy,
            createdByName: dto.createdByName,
            updatedBy: dto.updatedBy ?? dto.createdBy,
            updatedByName: dto.updatedByName,
            profileImage: undefined,
        } as unknown as Course;
    };

    useEffect(() => {
        if (!infinite.data) return;
        const items = infinite.data.pages.flatMap(p => p.items || []);
        const mapped = items.map(mapDtoToCourse);
        setCourses(mapped);
        setLoading(infinite.isLoading);
    }, [infinite.data, infinite.isLoading]);
    useEffect(() => {
        // Load templates locally (unchanged)
        (async () => {
            const templatesData = await db.getAll('templates');
            setTemplates(templatesData.filter(t => t.type === 'course'));
        })();
    }, []);

    const { filteredCourses, uniqueLanguages, uniqueCreators } = useMemo(() => {
        const allLanguages = new Set<string>();
        const allCreators = new Set<string>();
        courses.forEach(course => {
            if (course.language) allLanguages.add(course.language);
            if (course.createdBy) allCreators.add(course.createdBy);
        });

        const filtered = courses.filter(course => {
            const searchMatch =
                searchQuery.trim() === '' ||
                course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (course.description && course.description.toLowerCase().includes(searchQuery.toLowerCase()));

            const languageMatch = selectedLanguage === 'all' || course.language === selectedLanguage;
            const creatorMatch = selectedCreator === 'all' || course.createdBy === selectedCreator;

            return searchMatch && languageMatch && creatorMatch;
        });
        
        return {
            filteredCourses: filtered,
            uniqueLanguages: Array.from(allLanguages),
            uniqueCreators: Array.from(allCreators),
        }

    }, [courses, searchQuery, selectedLanguage, selectedCreator]);

    const navigateToCourse = (courseId: string) => {
        router.push(`/courses/${courseId}`);
    };

    const handleEditCourse = (courseId: string) => {
        const course = courses.find(c => c.id === courseId);
        if (course) {
            navigateToCourse(course.id);
        }
    };

    const openNewCourseSheet = () => {
        setNewCourseTitle('');
        setNewCourseDescription('');
        setNewCourseProfileImage(undefined);
        setNewCourseLanguage('English');
        setAiImagePrompt('');
        setSelectedTemplateId('none');
        setIsSheetOpen(true);
        profileImageFileRef.current = null; // Clear file ref when opening sheet
    }

    const handleAddCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newCourseTitle.trim() === '' || !user) {
            toast({ variant: 'destructive', title: "Title is required" });
            return;
        }
        
        // Final validation check for file type before submission (redundant, but safe)
        if (profileImageFileRef.current && !isImageFile(profileImageFileRef.current)) {
             toast({ variant: 'destructive', title: "Invalid File", description: "The selected file is not a supported image format." });
             return;
        }

        try {
            await createCourseMultipartMutation.mutateAsync({
                title: newCourseTitle,
                description: newCourseDescription,
                language: newCourseLanguage === 'English' ? 'en' : newCourseLanguage,
                status: 'ACTIVE',
                profileImageFile: profileImageFileRef.current,
            });
            toast({ title: 'Course Created', description: `"${newCourseTitle}" has been created.`});
        } catch (err) {
            // Fallback to local creation for demo
            const now = new Date().toISOString();
            const createdBy = `${user.firstName} ${user.lastName}`;
            const newCourse: Course = { 
                id: crypto.randomUUID(), 
                title: newCourseTitle,
                description: newCourseDescription,
                modules: [],
                status: 'active',
                tenantId: user.tenantId,
                language: newCourseLanguage,
                createdAt: now,
                updatedAt: now,
                createdBy,
                updatedBy: createdBy,
                profileImage: newCourseProfileImage,
            };
            await db.addOrUpdate('courses', newCourse);
            toast({ title: 'Course Created (local)', description: `"${newCourse.title}" has been created locally.`});
        } finally {
            infinite.refetch();
            setIsSheetOpen(false);
            profileImageFileRef.current = null;
        }
    };

    const confirmDeleteCourse = (course: Course) => {
        setCourseToDelete(course);
        setDeleteConfirmationInput('');
    };

    const handleDeleteCourse = async () => {
        if (!courseToDelete) return;
        try {
            // Prevent deletion if modules exist
            const modules = await getModulesByCourseId(courseToDelete.id);
            const moduleCount = Array.isArray(modules) ? modules.length : 0;
            if (moduleCount >= 1) {
                toast({ variant: 'destructive', title: 'Delete', description: 'First delete module to delete course' });
                return;
            }
        } catch (e) {
            // If the count check fails, proceed with deletion attempts below
        }

        try {
            await deleteCourseMutation.mutateAsync(courseToDelete.id);
        } catch (e) {
            // Fallback to local deletion if API not available
            try { await db.deleteCoursePermanently(courseToDelete.id); } catch {}
        }
        toast({
            title: 'Course Deleted',
            description: `"${courseToDelete.title}" has been permanently deleted.`,
        });
        setCourseToDelete(null);
        setDeleteConfirmationInput('');
        infinite.refetch();
    };
    
    const handleExport = async (courseId: string, format: 'scorm' | 'pdf' | 'xapi') => {
        switch (format) {
            case 'scorm':
                try {
                    toast({ title: "Generating SCORM Package...", description: "This may take a moment." });
                    await exportToScorm12(courseId);
                } catch (error) {
                    console.error("SCORM export failed:", error);
                    toast({ variant: "destructive", title: "Export Failed", description: "Could not generate SCORM package."});
                }
                break;
            case 'pdf':
                toast({ variant: "destructive", title: "Not Implemented", description: "PDF export for an entire course is not available. Please export individual lessons." });
                break;
            case 'xapi':
                try {
                    toast({ title: "Generating xAPI Package...", description: "This may take a moment." });
                    await exportToXapi(courseId);
                } catch (error) {
                    console.error("xAPI export failed:", error);
                    toast({ variant: "destructive", title: "Export Failed", description: "Could not generate xAPI package."});
                }
                break;
        }
    };

    const handleCloneCourse = async (courseId: string) => {
        try {
            toast({ title: "Cloning Course...", description: "This may take a moment." });
            try {
                await cloneCourseMutation.mutateAsync(courseId);
            } catch (e) {
                // Fallback to local clone for legacy/demo
                await db.cloneCourse(courseId);
            }
            toast({ title: "Course Cloned!", description: "A copy of the course has been created." });
            infinite.refetch();
        } catch (error) {
            console.error("Course cloning failed:", error);
            toast({ variant: "destructive", title: "Clone Failed", description: "Could not clone the course."});
        }
    }

    const handleSaveAsTemplate = async (courseId: string) => {
        try {
            toast({ title: "Saving as Template...", description: "This may take a moment." });
            await db.saveCourseAsTemplate(courseId);
            toast({ title: "Template Saved!", description: "The course has been saved as a new template." });
            infinite.refetch();
        } catch (error) {
            console.error("Failed to save as template:", error);
            toast({ variant: "destructive", title: "Save Failed", description: "Could not save the course as a template." });
        }
    }

    // --- UPDATED: Image Upload Handler with Validation ---
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        
        // Clear previous references/previews if no file is selected or if file is invalid
        profileImageFileRef.current = null;
        setNewCourseProfileImage(undefined);
        
        if (file) {
            // 1. Validation Check
            if (!isImageFile(file)) {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Type',
                    description: 'Please upload a supported image file (PNG, JPG, JPEG, SVG).',
                });
                // Reset file input value to allow the user to select the same file again later
                e.target.value = '';
                return;
            }

            // 2. Process valid file
            profileImageFileRef.current = file;
            const reader = new FileReader();
            reader.onloadend = () => {
                setNewCourseProfileImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    // ---------------------------------------------------

    const handleGenerateImage = async () => {
        if (!aiImagePrompt) {
            toast({ variant: "destructive", title: "Prompt Required", description: "Please enter a prompt to generate an image." });
            return;
        }
        setIsGenerating(true);
        try {
            const result = await generateImage({ prompt: `${aiImagePrompt}, vector logo, simple background, 500x500` });
            setNewCourseProfileImage(result.imageUrl);
            // Since AI generates the image, we assume it's good, but we don't store it as a file object here, 
            // relying on the subsequent submission logic to handle the URL/file.
            profileImageFileRef.current = null;
            toast({ title: "Image Generated!", description: "The AI has generated a new image for you." });
        } catch (error) {
            console.error("AI image generation failed:", error);
            toast({ variant: "destructive", title: "AI Error", description: "Failed to generate the image. Please try again." });
        } finally {
            setIsGenerating(false);
        }
    };


    const CourseActions = ({ course }: { course: Course }) => (
        
        <TooltipProvider> 
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    
                    {/* 1. Open Course - Disabled DropdownMenuItem with Tooltip */}
                    <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                            {/* Wrapper span to capture hover event over the disabled item */}
                            <span className="cursor-not-allowed w-full block"> 
                                <DropdownMenuItem disabled className="opacity-70">
                                    <BookOpen className="mr-2 h-4 w-4" />
                                    Open Course
                                </DropdownMenuItem>
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>coming soon</p>
                        </TooltipContent>
                    </Tooltip>
                    
                    <DropdownMenuItem onClick={() => handleCloneCourse(course.id)}>
                        <Copy className="mr-2 h-4 w-4" />
                        Clone
                    </DropdownMenuItem>
                    
                    {/* 2. Save as Template - Disabled DropdownMenuItem with Tooltip */}
                    <Tooltip delayDuration={300}>
                        <TooltipTrigger asChild>
                            <span className="cursor-not-allowed w-full block">
                                <DropdownMenuItem disabled className="opacity-70">
                                    <Save className="mr-2 h-4 w-4" />
                                    Save as Template
                                </DropdownMenuItem>
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>coming soon</p>
                        </TooltipContent>
                    </Tooltip>
                    
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                            <Download className="mr-2 h-4 w-4" />
                            Export
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                            <DropdownMenuSubContent>
                                
                                <DropdownMenuItem onClick={() => handleExport(course.id, 'scorm')}>SCORM (.zip)</DropdownMenuItem>
                                
                                {/* 3. PDF Export - Disabled DropdownMenuItem with Tooltip */}
                                <Tooltip delayDuration={300}>
                                    <TooltipTrigger asChild>
                                        <span className="cursor-not-allowed w-full block">
                                            <DropdownMenuItem disabled className="opacity-70">PDF</DropdownMenuItem>
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>coming soon</p>
                                    </TooltipContent>
                                </Tooltip>
                                
                                {/* 4. xAPI Export - Disabled DropdownMenuItem with Tooltip */}
                                <Tooltip delayDuration={300}>
                                    <TooltipTrigger asChild>
                                        <span className="cursor-not-allowed w-full block">
                                            {/* Note: the onClick is still here but disabled=true takes precedence, opacity added for clarity */}
                                            <DropdownMenuItem disabled className="opacity-70" onClick={() => handleExport(course.id, 'xapi')}>xAPI (.zip)</DropdownMenuItem>
                                        </span>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>coming soon</p>
                                    </TooltipContent>
                                </Tooltip>
                                
                            </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                    </DropdownMenuSub>
                    
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem 
                        className="text-destructive focus:text-destructive focus:bg-destructive/10"
                        onClick={() => confirmDeleteCourse(course)}
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                    </DropdownMenuItem>
                    
                </DropdownMenuContent>
            </DropdownMenu>
        </TooltipProvider>
    );
    const CoursesGrid = () => (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredCourses.map((course:any) => (
                <Card key={course.id} className="flex flex-col hover:shadow-md transition-shadow">
                    <div className="flex-grow cursor-pointer" onClick={() => navigateToCourse(course.id)}>
                        <CardHeader className="p-0">
                            <div className="relative aspect-[16/9] w-full bg-muted">
                                {course.profileImage ? (
                                    <Image src={course.profileImage} alt={course.title} fill className="object-cover" />
                                ) : (
                                    <div className="flex items-center justify-center h-full">
                                        <ImageIcon className="w-10 h-10 text-muted-foreground" />
                                    </div>
                                )}
                            </div>
                            <div className="p-6">
                                <CardTitle className="truncate">{course.title}</CardTitle>
                                <CardDescription className="line-clamp-2 mt-1 h-10">{course.description}</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="text-xs text-muted-foreground space-y-1">
                                {course.createdByName && course.createdAt && (
                                    <div className="flex items-center gap-2">
                                        <UserIcon className="h-9 w-9" />
                                        <span>Created by {course.createdByName} {formatDistanceToNow(parseISO(course.createdAt), { addSuffix: true })}</span>
                                    </div>
                                )}
                                {course.updatedByName && course.createdAt && (
                                    <div className="flex items-center gap-2">
                                        <Edit className="h-9 w-9" />
                                        <span>Modified by {course.updatedByName || "Not Provided"} {formatDistanceToNow(parseISO(course.createdAt), { addSuffix: true })}</span>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </div>
                    <CardFooter className="flex justify-between items-center pt-0 px-6 pb-4">
                        <div className="flex items-center gap-2">
                            <ModuleCount courseId={course.id} />
                            {course.language && <Badge variant="outline" className="flex items-center gap-1"><Globe className="h-3 w-3"/>{course.language}</Badge>}
                        </div>
                        <CourseActions course={course} />
                    </CardFooter>
                </Card>
            ))}
        </div>
    );

    const CoursesTable = () => (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead className="hidden lg:table-cell">Description</TableHead>
                    <TableHead className="hidden md:table-cell">Last Modified</TableHead>
                    <TableHead className="hidden md:table-cell">Language</TableHead>
                    <TableHead>Modules</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {filteredCourses.map((course:any) => (
                    <TableRow key={course.id} >
                        <TableCell className="font-medium cursor-pointer" onClick={() => navigateToCourse(course.id)}>{course.title}</TableCell>
                        <TableCell className="hidden lg:table-cell max-w-sm truncate cursor-pointer" onClick={() => navigateToCourse(course.id)}>{course.description}</TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground">
                            {course.updatedByName ? `${formatDistanceToNow(parseISO(course.updatedAt), { addSuffix: true })} by ${course.updatedByName || 'N/A'}` : 'N/A'}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                            {course.language && <Badge variant="outline" className="flex items-center gap-1 w-fit"><Globe className="h-3 w-3"/>{course.language}</Badge>}
                        </TableCell>
                        <TableCell className="cursor-pointer" onClick={() => navigateToCourse(course.id)}>
                            {(() => { const { data } = useModulesCountByCourse(course.id); return typeof data?.moduleCount === 'number' ? data?.moduleCount : 0; })()}
                        </TableCell>
                        <TableCell className="text-right">
                            <CourseActions course={course} />
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );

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
                    <CardFooter/>
                </Card>
            ))}
        </div>
        )

    const ModuleCount = ({ courseId }: { courseId: string }) => {
        const { data } = useModulesCountByCourse(courseId);
        const count = typeof data?.moduleCount === 'number' ? data?.moduleCount : 0;
        return <Badge variant="secondary">{count} {count === 1 ? 'Module' : 'Modules'}</Badge>;
    };


    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-bold">Your Courses ({courses.length})</h1>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                        <Button
                            variant={view === 'grid' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setView('grid')}
                            className={`h-8 px-3 ${view === 'grid' ? 'bg-blue-100' : ''}`}
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button
                            variant={view === 'table' ? 'secondary' : 'ghost'}
                            size="sm"
                            onClick={() => setView('table')}
                            className={`h-8 px-3 ${view === 'table' ? 'bg-blue-100' : ''}`}
                        >
                            <List className="h-4 w-4" />
                        </Button>
                    </div>
                    <Button onClick={openNewCourseSheet}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Course
                    </Button>
                </div>
            </div>
            
            <div className="flex items-center gap-4 mb-8">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search by title or description..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by language" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Languages</SelectItem>
                        {uniqueLanguages.map(lang => (
                            <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Select value={selectedCreator} onValueChange={setSelectedCreator}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by creator" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Creators</SelectItem>
                        {uniqueCreators.map(creator => (
                            <SelectItem key={creator} value={creator}>{creator}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>


            {loading ? (
                <LoadingSkeleton />
            ) : filteredCourses.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
                    <h2 className="text-xl font-semibold">{searchQuery || selectedLanguage !== 'all' || selectedCreator !== 'all' ? "No Matching Courses" : "No Courses Yet"}</h2>
                    <p className="text-muted-foreground mt-2">
                        {searchQuery || selectedLanguage !== 'all' || selectedCreator !== 'all'
                            ? "Try adjusting your search or filters."
                            : "Get started by creating your first course."
                        }
                    </p>
                    <Button className="mt-4" onClick={openNewCourseSheet}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Course
                    </Button>
                </div>
            ) : (
                <>
                    {view === 'grid' ? <CoursesGrid /> : <CoursesTable />}
                    {/* MODIFIED: Show load more button ONLY if there are more pages */}
                    {infinite.hasNextPage && (
                        <div className="flex justify-center mt-6">
                            <Button
                                variant="outline"
                                onClick={() => infinite.fetchNextPage()}
                                disabled={infinite.isFetchingNextPage}
                            >
                                {infinite.isFetchingNextPage ? 'Loading more...' : 'Load more'}
                            </Button>
                        </div>
                    )}
                </>
            )}

            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent className="sm:max-w-lg overflow-y-auto">
                    <SheetHeader>
                        <SheetTitle>Create a New Course</SheetTitle>
                        <SheetDescription>Fill out the details below to start a new course.</SheetDescription>
                    </SheetHeader>
                    <form onSubmit={handleAddCourse} className="grid gap-6 py-6">
                        <div className="grid items-center gap-2">
                            <Label htmlFor="course-title">Title</Label>
                            <Input
                                id="course-title"
                                value={newCourseTitle}
                                onChange={(e) => setNewCourseTitle(e.target.value)}
                                placeholder="e.g., Introduction to Marketing"
                                required
                            />
                        </div>
                        <div className="grid items-start gap-2">
                            <Label htmlFor="course-description">Description</Label>
                            <Textarea
                                id="course-description"
                                value={newCourseDescription}
                                onChange={(e) => setNewCourseDescription(e.target.value)}
                                placeholder="A brief summary of what this course is about."
                                rows={3}
                            />
                        </div>
                        <div className="grid items-center gap-2">
                            <Label htmlFor="course-language">Language</Label>
                            <Select value={newCourseLanguage} onValueChange={setNewCourseLanguage}>
                                <SelectTrigger id="course-language">
                                    <SelectValue placeholder="Select course language" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="English">English</SelectItem>
                                    <SelectItem value="Spanish" disabled>Spanish</SelectItem>
                                    <SelectItem value="French" disabled>French</SelectItem>
                                    <SelectItem value="German" disabled>German</SelectItem>
                                    <SelectItem value="Mandarin" disabled>Mandarin</SelectItem>
                                    <SelectItem value="Arabic" disabled>Arabic</SelectItem>
                                    <SelectItem value="Hindi" disabled>Hindi</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Course Image</Label>
                            <div className="flex items-center gap-4">
                                <div className="w-24 h-24 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                                    {newCourseProfileImage ? (
                                        <Image src={newCourseProfileImage} alt="Course profile image" width={96} height={96} className="object-cover" />
                                    ) : (
                                        <ImageIcon className="w-8 h-8 text-muted-foreground" />
                                    )}
                                </div>
                                <Tabs defaultValue="upload" className="w-[calc(100%-7rem)]">
                                    <TabsList className="grid w-full grid-cols-2">
                                <TooltipProvider>

                                        <TabsTrigger value="upload">Upload</TabsTrigger>
                                        <Tooltip>
                                          <TooltipTrigger asChild>
                                            <span className="cursor-not-allowed w-full block"> 
                                        <TabsTrigger disabled  value="generate">Generate</TabsTrigger>
                                        </span>
                                        </TooltipTrigger>
                                        
                                        <TooltipContent>
                                                    <p>coming soon</p>
                                                </TooltipContent>
                                        </Tooltip>
                                        </TooltipProvider>
                                    </TabsList>
                                    <TabsContent value="upload" className="pt-2">
                                        <Button type="button" variant="outline" className="w-full" onClick={() => imageInputRef.current?.click()}>
                                            <UploadCloud className="mr-2 h-4 w-4" />
                                            Upload Image
                                        </Button>
                                        <Input 
                                            ref={imageInputRef}
                                            type="file" 
                                            className="hidden" 
                                            accept="image/png, image/jpeg, image/jpg, image/svg+xml"
                                            onChange={handleImageUpload} 
                                        />
                                    </TabsContent>
                                    
                                    <TabsContent  value="generate" className="pt-2 space-y-2">
                                        
                                            
                                                  <Input 
                                            value={aiImagePrompt}
                                            onChange={(e) => setAiImagePrompt(e.target.value)}
                                            placeholder="e.g., a simple logo for a marketing course"
                                            disabled
                                        />
                                                    
                                                        <Button type="button" onClick={handleGenerateImage} disabled className="w-full">
                                            <Sparkles className="mr-2 h-4 w-4" />
                                            {isGenerating ? 'Generating...' : 'Generate with AI'}
                                        </Button>
                                                    
                                                
                                                
                                        
                                        
                                    </TabsContent>
                                    
                                </Tabs>
                                
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4">
                            <Button variant="outline" type="button" onClick={() => setIsSheetOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Create Course</Button>
                        </div>
                    </form>
                </SheetContent>
            </Sheet>

            <AlertDialog open={!!courseToDelete} onOpenChange={() => setCourseToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive" /> Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the course
                            <strong className="px-1">"{courseToDelete?.title}"</strong>
                            and all of its associated modules and lessons.
                            <br/><br/>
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
                        <AlertDialogCancel onClick={() => setCourseToDelete(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleDeleteCourse}
                            disabled={deleteConfirmationInput !== 'DELETE'}
                        >
                            Delete Forever
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

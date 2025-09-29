
'use client';

import { useState, useRef, useCallback } from 'react';
import { Course, GeneratedLesson, Lesson, User } from '@/types/course';
import * as db from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UploadCloud, Loader2, FileArchive, CheckCircle, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateLessonFromDocument } from '@/ai/flows/generate-lesson-from-document';
import { exportToScorm12 } from '@/lib/scorm';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useRouter } from 'next/navigation';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export default function ScormCreatorPage() {
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
    const [courseTitle, setCourseTitle] = useState('');
    const [courseLanguage, setCourseLanguage] = useState('English');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedCourseId, setGeneratedCourseId] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const [user] = useLocalStorage<User | null>('user', null);
    const router = useRouter();


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setUploadedFiles(files);
        setGeneratedCourseId(null);
        if (files.length > 0 && !courseTitle) {
            // Use the first file name as a default course title, removing the extension
            setCourseTitle(files[0].name.replace(/\.[^/.]+$/, ""));
        }
    };
    
    const readFileAsDataURL = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(file);
        });
    };

    const handleGenerateCourse = async () => {
        if (!user || uploadedFiles.length === 0 || !courseTitle.trim()) {
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please provide a course title and at least one file to generate the course.',
            });
            return;
        }

        setIsGenerating(true);
        setGeneratedCourseId(null);
        
        try {
            toast({ title: 'Processing Documents...', description: 'Reading and preparing your files for the AI.' });
            const fileDataUris = await Promise.all(uploadedFiles.map(readFileAsDataURL));
            
            toast({ title: 'Generating Lesson Content...', description: 'The AI is creating your course. This may take a few moments.' });
            const generatedLesson: GeneratedLesson = await generateLessonFromDocument({ fileDataUris });
            
            toast({ title: 'Assembling Your Course...', description: 'Finalizing the course structure.' });

            const now = new Date().toISOString();
            const createdBy = `${user.firstName} ${user.lastName}`;

            // Create a new course
            const newCourseId = crypto.randomUUID();
            const newCourse: Course = {
                id: newCourseId,
                title: courseTitle,
                description: `A course generated from the uploaded documents about ${generatedLesson.title}.`,
                modules: [],
                status: 'active',
                tenantId: user.tenantId,
                language: courseLanguage,
                createdAt: now,
                updatedAt: now,
                createdBy,
                updatedBy: createdBy,
            };
            await db.addOrUpdate('courses', newCourse);

            // Create a new module for the course
            const newModuleId = crypto.randomUUID();
            const newModule = {
                id: newModuleId,
                courseId: newCourseId,
                title: generatedLesson.title || 'Generated Module',
                lessons: [],
            };
            await db.addOrUpdate('modules', newModule);

            // Create the lesson from the generated content
            const newLesson: Lesson = {
                id: crypto.randomUUID(),
                moduleId: newModuleId,
                title: generatedLesson.title,
                blocks: generatedLesson.blocks.map(b => ({ ...b, id: crypto.randomUUID() })),
            };
            await db.addOrUpdate('lessons', newLesson);
            
            setGeneratedCourseId(newCourseId);
            toast({ 
                title: "Course Generated Successfully!", 
                description: `"${courseTitle}" is ready. You can now download it or edit it further.`
            });

        } catch (error) {
            console.error('Course generation failed:', error);
            toast({ variant: 'destructive', title: 'Generation Failed', description: 'The AI failed to generate the course. Please try again.' });
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleDownloadScorm = async () => {
        if (!generatedCourseId) return;
        await exportToScorm12(generatedCourseId);
    };

    const handleEditCourse = () => {
        if (!generatedCourseId) return;
        router.push(`/courses/${generatedCourseId}`);
    };

    const isFreeUser = user?.subscriptionPlan === 'FREE for LIFE';

    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                    SCORM Creator
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    Instantly convert your documents (PDF, DOCX, PPTX) into a SCORM 1.2-compliant course.
                </p>
            </div>

            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>1. Upload Your Content</CardTitle>
                    <CardDescription>Select one or more files to be combined into a single lesson.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div 
                        className="flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <UploadCloud className="h-10 w-10 text-muted-foreground"/>
                        <p className="mt-4 text-sm font-medium text-foreground">Click to upload or drag and drop</p>
                        <p className="text-xs text-muted-foreground">PDF, DOCX, or PPTX files</p>
                        <Input
                            ref={fileInputRef}
                            id="file-upload"
                            type="file"
                            accept=".pdf,.doc,.docx,.ppt,.pptx"
                            multiple
                            className="hidden"
                            onChange={handleFileChange}
                        />
                    </div>
                    {uploadedFiles.length > 0 && (
                        <div>
                            <h4 className="font-medium text-sm">Selected files:</h4>
                            <ul className="list-disc list-inside text-sm text-muted-foreground bg-muted/50 rounded-md p-3 mt-2">
                                {uploadedFiles.map((file, i) => <li key={i}>{file.name}</li>)}
                            </ul>
                        </div>
                    )}
                </CardContent>
            </Card>
            
            {!isFreeUser && (
                <Card className="max-w-2xl mx-auto mt-8">
                    <CardHeader>
                        <CardTitle>2. Configure Your Course</CardTitle>
                        <CardDescription>Provide a title and language for the course package.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="course-title">Course Title</Label>
                            <Input 
                                id="course-title"
                                value={courseTitle}
                                onChange={(e) => setCourseTitle(e.target.value)}
                                placeholder="e.g., Introduction to Project Management"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="course-language">Course Language</Label>
                            <Select value={courseLanguage} onValueChange={setCourseLanguage}>
                                <SelectTrigger id="course-language">
                                    <SelectValue placeholder="Select course language" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="English">English</SelectItem>
                                    <SelectItem value="Spanish">Spanish</SelectItem>
                                    <SelectItem value="French">French</SelectItem>
                                    <SelectItem value="German">German</SelectItem>
                                    <SelectItem value="Mandarin">Mandarin</SelectItem>
                                    <SelectItem value="Arabic">Arabic</SelectItem>
                                    <SelectItem value="Hindi">Hindi</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
            )}


            <div className="max-w-2xl mx-auto mt-8 flex justify-center">
                 <Button 
                    size="lg" 
                    onClick={handleGenerateCourse} 
                    disabled={isGenerating || uploadedFiles.length === 0 || !courseTitle.trim()}
                >
                    {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <FileArchive className="mr-2 h-5 w-5" />}
                    {isGenerating ? 'Generating Course...' : 'Generate SCORM Course'}
                </Button>
            </div>

            {generatedCourseId && (
                 <Card className="max-w-2xl mx-auto mt-8 border-primary">
                    <CardHeader className="text-center">
                        <div className="mx-auto bg-green-100 rounded-full p-2 w-fit mb-2">
                          <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                        <CardTitle>Course Generation Complete!</CardTitle>
                        <CardDescription>Your SCORM package is ready for download.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center gap-4">
                        <Button onClick={handleDownloadScorm}>Download SCORM (.zip)</Button>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="inline-block">
                                        <Button variant="outline" onClick={handleEditCourse} disabled={isFreeUser}>
                                            View/Edit Course
                                        </Button>
                                    </div>
                                </TooltipTrigger>
                                {isFreeUser && (
                                <TooltipContent>
                                    <p className="flex items-center gap-2"><Info className="h-4 w-4" /> Upgrade to a paid plan to edit courses.</p>
                                </TooltipContent>
                                )}
                            </Tooltip>
                        </TooltipProvider>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

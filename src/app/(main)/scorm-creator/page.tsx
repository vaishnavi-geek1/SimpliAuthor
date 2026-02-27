'use client';

import { useState, useRef, useCallback } from 'react';
import { Course, GeneratedLesson, Lesson, User } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { UploadCloud, Loader2, FileArchive, CheckCircle, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCookie } from '@/hooks/use-cookie';
import { useRouter } from 'next/navigation';
import { useScormConvert } from '@/hooks/use-scorm';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
export default function ScormCreatorPage() {
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
    const [courseTitle, setCourseTitle] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedCourseId, setGeneratedCourseId] = useState<string | null>(null);
    const [selectedVersion, setSelectedVersion] = useState<'SCORM_1.2' | 'SCORM_2004_3rd' | 'SCORM_2004_4th'>('SCORM_1.2');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const [user] = useCookie<User | null>('userData', null);
    const router = useRouter();
    const scormConvert = useScormConvert();


    const MAX_FILE_SIZE_BYTES = 90 * 1024 * 1024; // 90MB
    // Only allow PDF, PPTX, DOCX, and MP4
    const ALLOWED_EXTENSIONS = ['pdf', 'pptx', 'mp4', 'docx'];

    const isAllowedFile = (file: File) => {
        // FIX: Corrected syntax error here from previous version
        const ext = file.name.split('.').pop()?.toLowerCase() || '';
        return ALLOWED_EXTENSIONS.includes(ext) && file.size <= MAX_FILE_SIZE_BYTES;
    };

    const processSelectedFiles = (files: File[]) => {
        const validFiles = files.filter(isAllowedFile);
        const allowedFormats = 'PDF, PPTX, DOCX, MP4';

        if (validFiles.length !== files.length) {
            const rejected = files.filter(f => !isAllowedFile(f));
            const reason = rejected.some(f => f.size > MAX_FILE_SIZE_BYTES)
                ? 'One or more files exceed 90MB.'
                : `Unsupported format. Allowed: ${allowedFormats}.`;
            toast({ variant: 'destructive', title: 'Some files were rejected', description: reason });
        }

        if (validFiles.length === 0) return;

        setUploadedFiles(validFiles);
        setGeneratedCourseId(null);
        if (validFiles.length > 0 && !courseTitle) {
            setCourseTitle(validFiles[0].name.replace(/\.[^/.]+$/, ""));
        }
    };


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        processSelectedFiles(files);
        if (e.target) {
            try { e.target.value = ''; } catch { }
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer?.files || []);
        if (files.length === 0) return;
        processSelectedFiles(files);
    };


    const getUploadedBaseName = () => (uploadedFiles[0]?.name || '').replace(/\.[^/.]+$/, '');

    const handleGenerateCourse = async () => {
        if (uploadedFiles.length === 0) {
            toast({
                variant: 'destructive',
                title: 'No file selected',
                description: 'Please add at least one file to convert.',
            });
            return;
        }

        try {
            setIsGenerating(true);
            let version: any = selectedVersion;
            let edition: string | undefined = undefined;

            if (selectedVersion.startsWith('SCORM_2004')) {
                version = 'SCORM_2004';
                if (selectedVersion === 'SCORM_2004_3rd') edition = '3rd';
                if (selectedVersion === 'SCORM_2004_4th') edition = '4th';
            }

            const blob = await scormConvert.mutateAsync({ file: uploadedFiles[0], version, edition });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const baseName = getUploadedBaseName() || 'course';
            a.download = `${baseName}.zip`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            toast({ title: 'SCORM package ready', description: 'Your download should start automatically.' });
            // Clear selected files after successful generation
            setUploadedFiles([]);
            if (fileInputRef.current) {
                try { fileInputRef.current.value = ''; } catch { }
            }
        } catch (error: any) {
            let errorMsg = error?.message || 'Please try again.';
            try {
                const parsed = JSON.parse(errorMsg);
                if (parsed) {
                    if (parsed.success === false && parsed.error) {
                        errorMsg = parsed.error;
                    } else if (parsed.message) {
                        errorMsg = parsed.message;
                    }
                }
            } catch { }
            toast({ variant: 'destructive', title: 'Conversion failed', description: errorMsg });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDownloadScorm = async () => {
        // New behavior: if a file is selected, call real API; fallback to legacy local export
        if (uploadedFiles.length > 0) {
            try {
                setIsGenerating(true);
                setIsGenerating(true);
                let version: any = selectedVersion;
                let edition: string | undefined = undefined;

                if (selectedVersion.startsWith('SCORM_2004')) {
                    version = 'SCORM_2004';
                    if (selectedVersion === 'SCORM_2004_3rd') edition = '3rd';
                    if (selectedVersion === 'SCORM_2004_4th') edition = '4th';
                }

                const blob = await scormConvert.mutateAsync({ file: uploadedFiles[0], version, edition });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                const baseName = getUploadedBaseName() || 'course';
                a.download = `${baseName}.zip`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                URL.revokeObjectURL(url);
            } catch (e: any) {
                let errorMsg = e?.message || 'Please try again.';
                try {
                    const parsed = JSON.parse(errorMsg);
                    if (parsed) {
                        if (parsed.success === false && parsed.error) {
                            errorMsg = parsed.error;
                        } else if (parsed.message) {
                            errorMsg = parsed.message;
                        }
                    }
                } catch { }
                toast({ variant: 'destructive', title: 'Conversion failed', description: errorMsg });
            } finally {
                setIsGenerating(false);
            }
            return;
        }
        if (!generatedCourseId) return;
    };

    const handleEditCourse = () => {
        if (!generatedCourseId) return;
        router.push(`/courses/${generatedCourseId}`);
    };

    const isFreeUser = user?.subscriptionPlan === 'FREEMIUM';

    return (
        <div className="container-fluid mx-auto p-4 md:p-8 relative">
            {isGenerating && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-3 p-6 rounded-lg border bg-card shadow-xl">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Generating SCORM package ...</p>
                    </div>
                </div>
            )}
            <div className="text-center mb-12">
                <h1 className="text-3xl font-bold">
                    SCORM Converter
                </h1>
                {/* 3. UPDATED: Heading description reflects new allowed list */}
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    Instantly convert your documents (PDF, PPTX, DOCX, MP4) into a SCORM compliant course.
                </p>
            </div>

            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>1. Upload Your Content</CardTitle>
                    {/* <CardDescription>Select one or more files to be combined into a single lesson.</CardDescription> */}
                </CardHeader>
                <CardContent className="space-y-6">
                    <div
                        className="group flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all duration-300 hover:scale-[1.02]"
                        onClick={() => fileInputRef.current?.click()}
                        onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
                        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); }}
                        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'copy'; }}
                        onDrop={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const files = Array.from(e.dataTransfer?.files || []);
                            if (files.length === 0) return;
                            processSelectedFiles(files);
                        }}
                    >
                        <UploadCloud className="h-10 w-10 text-muted-foreground transition-transform duration-300 group-hover:scale-110 group-hover:text-primary" />
                        <p className="mt-4 text-sm font-medium text-foreground">Click to upload or drag and drop</p>
                        {/* 2. UPDATED: Visible text reflects new allowed list */}
                        <p className="text-xs text-muted-foreground text-center mt-2">
                            🔒 100% Secure. Files are automatically deleted after processing. Supports .PDF, .PPTX, .DOCX, and .MP4 up to 90 MB.</p>
                        <Input
                            ref={fileInputRef}
                            id="file-upload"
                            type="file"
                            // 2. UPDATED: HTML accept attribute reflects new allowed list
                            // This is the best you can do to influence the native dialog's "Customised Files" option.
                            accept=".pdf,.pptx,.docx,.mp4"
                            multiple
                            className="hidden"
                            aria-label="Upload content file"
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

            <Card className="max-w-2xl mx-auto mt-8">
                <CardHeader>
                    <CardTitle>2. Select SCORM Version</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Select
                            value={selectedVersion}
                            onValueChange={(v) => setSelectedVersion(v as 'SCORM_1.2' | 'SCORM_2004_3rd' | 'SCORM_2004_4th')}
                        >
                            <SelectTrigger className="w-full" aria-label="Select SCORM Version">
                                <SelectValue placeholder="Select SCORM Version" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="SCORM_1.2">SCORM 1.2</SelectItem>
                                <SelectItem value="SCORM_2004_3rd">SCORM 2004 3rd Edition</SelectItem>
                                <SelectItem value="SCORM_2004_4th">SCORM 2004 4th Edition</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* The rest of the component remains the same */}

            <div className="max-w-2xl mx-auto mt-8 flex justify-center">
                <Button
                    size="lg"
                    onClick={handleGenerateCourse}
                    disabled={isGenerating || uploadedFiles.length === 0}
                >
                    {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <FileArchive className="mr-2 h-5 w-5" />}
                    {isGenerating ? 'Converting to SCORM ...' : 'Convert to SCORM'}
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
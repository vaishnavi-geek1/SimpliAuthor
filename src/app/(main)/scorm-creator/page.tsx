'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Course, GeneratedLesson, Lesson, User } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { UploadCloud, Loader2, FileArchive, CheckCircle, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useCookie } from '@/hooks/use-cookie';
import { useRouter } from 'next/navigation';
import { useUploadScormPolling, useScormPollingStatus, useDownloadScormPolling } from '@/features/scorm/api/use-scorm';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
export default function ScormCreatorPage() {
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
    const [courseTitle, setCourseTitle] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [jobId, setJobId] = useState<string | null>(null);
    const [generatedCourseId, setGeneratedCourseId] = useState<string | null>(null);
    const [selectedVersion, setSelectedVersion] = useState<'SCORM_1.2' | 'SCORM_2004_3rd' | 'SCORM_2004_4th'>('SCORM_1.2');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const [user] = useCookie<User | null>('userData', null);
    const router = useRouter();

    const uploadPolling = useUploadScormPolling();
    const downloadPolling = useDownloadScormPolling();
    const pollingQuery = useScormPollingStatus(jobId);

    const pollStatus = pollingQuery.data?.data?.status;
    const progressPercent = pollingQuery.data?.data?.progressPercent || 0;
    const pollError = pollingQuery.data?.data?.errorMessage;

    const processedJobIdRef = useRef<string | null>(null);

    const handleDownloadScorm = async (directJobId?: string, directResultFileName?: string | null) => {
        const currentJobId = directJobId || jobId;
        if (!currentJobId) return;

        try {
            const blob = await downloadPolling.mutateAsync(currentJobId);
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const resultFileName = directResultFileName || pollingQuery.data?.data?.resultFileName;
            const defaultBaseName = (uploadedFiles[0]?.name || '').replace(/\.[^/.]+$/, '') || 'course';
            a.download = resultFileName || `${defaultBaseName}.zip`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            toast({ title: 'Download complete', description: 'Your file has been downloaded successfully.' });

            // Reset UI after download
            setUploadedFiles([]);
            setJobId(null);
            setIsGenerating(false);
            if (fileInputRef.current) {
                try { fileInputRef.current.value = ''; } catch { }
            }
        } catch (error: any) {
            const errorMsg = error?.message || 'Please try again.';
            toast({ variant: 'destructive', title: 'Download failed', description: errorMsg });
            setIsGenerating(false);
        }
    };

    useEffect(() => {
        // Only run when we have a new jobId that has hit a terminal state
        console.log(jobId, processedJobIdRef.current, pollStatus)
        if (jobId && processedJobIdRef.current !== jobId) {
            if (pollStatus === 'COMPLETED') {
                processedJobIdRef.current = jobId;
                // Do not set isGenerating(false) here, wait for the actual download to complete in memory
                handleDownloadScorm();
            } else if (pollStatus === 'FAILED') {
                processedJobIdRef.current = jobId;
                setIsGenerating(false);
                toast({ variant: 'destructive', title: 'Conversion failed', description: pollError || 'An error occurred during conversion.' });
                setJobId(null);
            }
        }
    }, [pollStatus, pollError, toast, jobId, uploadedFiles, downloadPolling, pollingQuery.data?.data?.resultFileName]);

    const MAX_FILE_SIZE_BYTES = 95 * 1024 * 1024; // 95MB Max
    // Only allow PDF, PPT, PPTX, DOC, DOCX, and MP4
    const ALLOWED_EXTENSIONS = ['pdf', 'ppt', 'pptx', 'doc', 'docx', 'mp4'];

    const isAllowedFile = (file: File) => {
        // FIX: Corrected syntax error here from previous version
        const ext = file.name.split('.').pop()?.toLowerCase() || '';
        return ALLOWED_EXTENSIONS.includes(ext) && file.size <= MAX_FILE_SIZE_BYTES;
    };

    const processSelectedFiles = (files: File[]) => {
        const validFiles = files.filter(isAllowedFile);
        const allowedFormats = 'PDF, PPT, PPTX, DOC, DOCX, MP4';

        if (validFiles.length !== files.length) {
            const rejected = files.filter(f => !isAllowedFile(f));
            const reason = rejected.some(f => f.size > MAX_FILE_SIZE_BYTES)
                ? 'One or more files exceed 95MB.'
                : `Unsupported format. Allowed: ${allowedFormats}.`;
            toast({ variant: 'destructive', title: 'Some files were rejected', description: reason });
        }

        if (validFiles.length === 0) return;

        setUploadedFiles(validFiles);
        setGeneratedCourseId(null);
        setJobId(null);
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
            setJobId(null);

            let version: any = selectedVersion;
            let edition: string | undefined = undefined;

            if (selectedVersion.startsWith('SCORM_2004')) {
                version = 'SCORM_2004';
                if (selectedVersion === 'SCORM_2004_3rd') edition = '3rd';
                if (selectedVersion === 'SCORM_2004_4th') edition = '4th';
            }

            const response = await uploadPolling.mutateAsync({ file: uploadedFiles[0], version, edition });

            if (response.data?.jobId) {
                if (response.data.status === 'COMPLETED') {
                    // Skip polling entirely and download right away
                    await handleDownloadScorm(response.data.jobId, response.data.resultFileName);
                } else {
                    setJobId(response.data.jobId);
                }
            }
        } catch (error: any) {
            setIsGenerating(false);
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
        }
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
                    <div className="flex flex-col items-center gap-3 p-6 rounded-lg border bg-card shadow-xl w-[320px]">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="text-sm font-medium text-foreground">
                            {downloadPolling.isPending || pollStatus === 'COMPLETED'
                                ? 'Downloading package...'
                                : pollStatus === 'PROCESSING' || pollStatus === 'QUEUED'
                                    ? `Converting... ${progressPercent}%`
                                    : 'Uploading file...'}
                        </p>
                        {(pollStatus === 'PROCESSING' || pollStatus === 'QUEUED') && !downloadPolling.isPending && (
                            <div className="w-full bg-secondary h-2.5 rounded-full overflow-hidden mt-2 border">
                                <div
                                    className="bg-primary h-full transition-all duration-300 ease-out"
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                            </div>
                        )}
                        <p className="text-xs text-muted-foreground text-center mt-2">
                            Please wait while we convert your document into a SCORM package.
                        </p>
                    </div>
                </div>
            )}
            <div className="text-center mb-12">
                <h1 className="text-3xl font-bold">
                    SCORM Converter
                </h1>
                {/* 3. UPDATED: Heading description reflects new allowed list */}
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    Instantly convert your documents (PDF, PPT, PPTX, DOC, DOCX, MP4) into a SCORM compliant course.
                </p>
            </div>

            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>1. Upload Your Content</CardTitle>
                    {/* <CardDescription>Select one or more files to be combined into a single lesson.</CardDescription> */}
                </CardHeader>
                <CardContent className="space-y-6">
                    <div
                        className="group flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all duration-300 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        role="button"
                        tabIndex={0}
                        aria-label="Upload content file. Click to upload or drag and drop"
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                fileInputRef.current?.click();
                            }
                        }}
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
                            🔒 100% Secure. Files are automatically deleted after processing. Supports .PDF, .PPT, .PPTX, .DOC, .DOCX, and .MP4 up to 95 MB.</p>
                        <Input
                            ref={fileInputRef}
                            id="file-upload"
                            type="file"
                            // 2. UPDATED: HTML accept attribute reflects new allowed list
                            // This is the best you can do to influence the native dialog's "Customised Files" option.
                            accept=".pdf,.ppt,.pptx,.doc,.docx,.mp4"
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
                    disabled={isGenerating || uploadedFiles.length === 0 || pollStatus === 'COMPLETED'}
                >
                    {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <FileArchive className="mr-2 h-5 w-5" />}
                    {isGenerating ? 'Converting to SCORM ...' : 'Convert to SCORM'}
                </Button>
            </div>

            {pollStatus === 'COMPLETED' && (
                <Card className="max-w-2xl mx-auto mt-8 border-primary" style={{ display: "none" }}>
                    <CardHeader className="text-center">
                        <div className="mx-auto bg-green-100/50 rounded-full p-3 w-fit mb-4">
                            <CheckCircle className="h-10 w-10 text-green-500" />
                        </div>
                        <CardTitle className="text-2xl">Conversion Complete!</CardTitle>
                        <CardDescription className="text-base text-muted-foreground mt-2">
                            Your content has been successfully converted and is ready for download.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center gap-4 py-6">
                        <Button
                            size="lg"
                            className="w-full sm:w-auto px-8 gap-2"
                            onClick={() => handleDownloadScorm()}
                            disabled={downloadPolling.isPending}
                        >
                            {downloadPolling.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileArchive className="h-5 w-5" />}
                            {downloadPolling.isPending ? 'Downloading...' : 'Download SCORM (.zip)'}
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
// 'use client';

// import { useState, useRef, useCallback } from 'react';
// import { Card, CardContent } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { UploadCloud, X, Download, FileArchive, Loader2, FileText, ImageIcon, Music } from 'lucide-react';
// import { useToast } from '@/hooks/use-toast';
// import { Input } from '@/components/ui/input';
// import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
// import { TabsList, TabsTrigger } from '@/components/ui/tabs';

// export default function ScormEditorPage() {
//     const [uploadedFile, setUploadedFile] = useState<File | null>(null);
//     const [courseName, setCourseName] = useState('');
//     const [status, setStatus] = useState<'upload' | 'analyzing' | 'editor'>('upload');
//     const fileInputRef = useRef<HTMLInputElement>(null);
//     const { toast } = useToast();

//     // Editor form states
//     const [heading, setHeading] = useState('What is SCORM?');
//     const [paragraph, setParagraph] = useState('SCORM (Sharable Content Object Reference Model) is a set of technical standards for e-learning software products.');

//     const MAX_FILE_SIZE_BYTES = 90 * 1024 * 1024; // 90MB

//     const isAllowedFile = (file: File) => {
//         const ext = file.name.split('.').pop()?.toLowerCase() || '';
//         return file.size <= MAX_FILE_SIZE_BYTES && ext === 'zip';
//     };

//     const processSelectedFile = (files: File[]) => {
//         const file = files[0];
//         if (!file) return;

//         if (!isAllowedFile(file)) {
//             toast({
//                 variant: 'destructive',
//                 title: 'File rejected',
//                 description: 'Please upload a valid .zip file under 90MB.',
//             });
//             return;
//         }

//         setUploadedFile(file);
//         setCourseName(file.name.replace(/\.[^/.]+$/, ""));
//     };

//     const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//         const files = Array.from(e.target.files || []);
//         processSelectedFile(files);
//         if (e.target) {
//             try { e.target.value = ''; } catch { }
//         }
//     };

//     const handleRemoveFile = () => {
//         setUploadedFile(null);
//         setCourseName('');
//     };

//     const handleUploadAndAnalyze = () => {
//         if (!uploadedFile || !courseName) {
//             toast({
//                 variant: 'destructive',
//                 title: 'Missing information',
//                 description: 'Please upload a file and provide a course name.',
//             });
//             return;
//         }

//         setStatus('analyzing');

//         // Simulate analysis process
//         setTimeout(() => {
//             setStatus('editor');
//         }, 3000);
//     };

//     const handleStartOver = () => {
//         setStatus('upload');
//         setUploadedFile(null);
//         setCourseName('');
//     }

//     return (
//         <div className=" p-4 md:p-8">
//             <div className="text-center mb-8">
//                 <h1 className="text-3xl font-bold">SCORM Editor</h1>
//                 <p className="mt-2 text-muted-foreground">
//                     Upload and edit content in your SCORM packages.
//                 </p>
//             </div>
//             {status !== 'editor' && (
//                 <Card className="mx-auto w-full md:w-[600px] shadow-sm">
//                     <CardContent className="p-6">
//                         {status === 'upload' && (
//                             <div className="space-y-6">
//                                 <div
//                                     className="group flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all duration-300"
//                                     onClick={() => fileInputRef.current?.click()}
//                                     onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
//                                     onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); }}
//                                     onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'copy'; }}
//                                     onDrop={(e) => {
//                                         e.preventDefault();
//                                         e.stopPropagation();
//                                         const files = Array.from(e.dataTransfer?.files || []);
//                                         processSelectedFile(files);
//                                     }}
//                                 >
//                                     <UploadCloud className="h-10 w-10 text-muted-foreground mb-4" />
//                                     <p className="text-sm font-medium text-foreground">
//                                         Drag and drop a ZIP file here, or click to browse
//                                     </p>
//                                     <p className="text-xs text-muted-foreground mt-2">
//                                         Supported formats: Rise, Storyline, SCORM 1.2 / 2004
//                                     </p>
//                                     <Input
//                                         ref={fileInputRef}
//                                         type="file"
//                                         accept=".zip"
//                                         className="hidden"
//                                         onChange={handleFileChange}
//                                     />
//                                 </div>

//                                 <div className="space-y-4">
//                                     {uploadedFile && (
//                                         <>
//                                             <div className="flex items-center justify-between p-3 border rounded-md bg-muted/30">
//                                                 <div className="flex items-center gap-3">
//                                                     <FileArchive className="h-5 w-5 text-primary" />
//                                                     <div>
//                                                         <p className="text-sm font-medium">{uploadedFile.name}</p>
//                                                         <p className="text-xs text-muted-foreground">
//                                                             {(uploadedFile.size / 1024).toFixed(2)} KB
//                                                         </p>
//                                                     </div>
//                                                 </div>
//                                                 <Button variant="ghost" size="icon" onClick={handleRemoveFile}>
//                                                     <X className="h-4 w-4" />
//                                                 </Button>
//                                             </div>

//                                             <div className="space-y-2">
//                                                 <label className="text-sm font-medium">Course Name</label>
//                                                 <Input
//                                                     value={courseName}
//                                                     onChange={(e) => setCourseName(e.target.value)}
//                                                     placeholder="Enter course name"
//                                                 />
//                                             </div>
//                                         </>

//                                     )}
//                                     <Button className="w-full" onClick={handleUploadAndAnalyze} disabled={!uploadedFile}>
//                                         Upload and analyze
//                                     </Button>
//                                 </div>
//                             </div>
//                         )}

//                         {status === 'analyzing' && (
//                             <div className="flex flex-col items-center justify-center py-12 space-y-6">
//                                 <Loader2 className="h-12 w-12 animate-spin text-primary" />
//                                 <div className="text-center space-y-2">
//                                     <h3 className="font-semibold text-lg">Analyzing your SCORM package...</h3>
//                                     <p className="text-sm text-muted-foreground">Extracting content, images, and audio.</p>
//                                 </div>
//                                 <div className="w-full max-w-sm h-2 bg-secondary rounded-full overflow-hidden">
//                                     <div className="h-full bg-primary w-1/3 animate-pulse rounded-full" />
//                                 </div>
//                             </div>
//                         )}
//                     </CardContent>
//                 </Card>
//             )}

//             {status === 'editor' && (
//                 <Card className="w-full mt-8 md:mt-0 shadow-sm">
//                     <CardContent className="p-6">
//                         <div className="flex justify-between items-start mb-6">
//                             <div>
//                                 <h2 className="text-xl font-bold">{courseName}</h2>
//                                 <p className="text-sm text-muted-foreground">SCORM 1.2 package (detected from Articulate Rise)</p>
//                             </div>
//                             <div className="flex gap-2">
//                                 <Button variant="outline" size="sm" onClick={handleStartOver}>
//                                     Start Over
//                                 </Button>
//                                 <Button size="sm">
//                                     <Download className="mr-2 h-4 w-4" />
//                                     Export Course
//                                 </Button>
//                             </div>
//                         </div>

//                         <div className="flex gap-2 mb-6 border-b pb-4">
//                             <TabsList>
//                                 <TabsList className="grid w-full grid-cols-3">
//                                     <TabsTrigger value="content"><FileText className="mr-2 h-4 w-4" /> Content</TabsTrigger>
//                                     <TabsTrigger value="images"><ImageIcon className="mr-2 h-4 w-4" /> Images </TabsTrigger>
//                                     <TabsTrigger value="audio"><Music className="mr-2 h-4 w-4" /> Audio </TabsTrigger>
//                                 </TabsList>
//                             </TabsList>
//                         </div>

//                         {/* <Accordion type="single" collapsible defaultValue="intro" className="w-full">
//                             <AccordionItem value="intro" className="border rounded-md px-4 mb-4">
//                                 <AccordionTrigger className="hover:no-underline font-semibold">
//                                     Introduction to SCORM
//                                 </AccordionTrigger>
//                                 <AccordionContent className="space-y-4 pt-4 pb-6">
//                                     <div className="space-y-2">
//                                         <label className="text-sm text-muted-foreground">Heading</label>
//                                         <Input
//                                             value={heading}
//                                             onChange={(e) => setHeading(e.target.value)}
//                                         />
//                                     </div>
//                                     <div className="space-y-2">
//                                         <label className="text-sm text-muted-foreground">Paragraph</label>
//                                         <textarea
//                                             className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
//                                             value={paragraph}
//                                             onChange={(e) => setParagraph(e.target.value)}
//                                         />
//                                     </div>
//                                 </AccordionContent>
//                             </AccordionItem>

//                             <AccordionItem value="concepts" className="border rounded-md px-4">
//                                 <AccordionTrigger className="hover:no-underline font-semibold">
//                                     Key Concepts
//                                 </AccordionTrigger>
//                                 <AccordionContent>
//                                     Content for key concepts...
//                                 </AccordionContent>
//                             </AccordionItem>
//                         </Accordion> */}
//                     </CardContent>
//                 </Card>
//             )}
//         </div>
//     );
// }


'use client';

import { useState, useRef, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UploadCloud, Loader2, CheckCircle, Pencil, FileArchive, X, FileText, ImageIcon, Music, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn, formatBytes } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import { useUploadScormEditor, useScormEditorSlide } from '@/hooks/use-scorm';
import { ScormEditorUploadResponse } from '@/store/feature/api/scorm';

type EditorStep = 'upload' | 'analyzing' | 'editor';

// Real data structures from API
interface SlideMap {
    slideId: number;
    title: string;
    htmlFileName: string;
}

export default function ScormEditorPage() {
    const [step, setStep] = useState<EditorStep>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [courseName, setCourseName] = useState('');

    // API state
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [slides, setSlides] = useState<SlideMap[]>([]);

    // Selection state - mapped by slideId (number)
    const [selectedSlideId, setSelectedSlideId] = useState<number | null>(null);

    const uploadEditor = useUploadScormEditor();

    // Fetch slide content when a slide is selected
    const { data: slideData, isFetching: isFetchingSlide } = useScormEditorSlide(sessionId, selectedSlideId);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();

    // Still map these to avoid breaking the UI for the moment
    const [editableImages, setEditableImages] = useState<any[]>([]);
    const [editableAudio, setEditableAudio] = useState<any[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (!selectedFile.name.toLowerCase().endsWith('.zip')) {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Type',
                    description: 'Please upload a .zip file.',
                });
                return;
            }
            setFile(selectedFile);
            setCourseName(selectedFile.name.replace(/\.zip$/i, ''));
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const droppedFile = e.dataTransfer.files?.[0];
        if (droppedFile) {
            if (!droppedFile.name.toLowerCase().endsWith('.zip')) {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Type',
                    description: 'Please upload a .zip file.',
                });
                return;
            }
            setFile(droppedFile);
            setCourseName(droppedFile.name.replace(/\.zip$/i, ''));
        }
    };

    const handleAnalyze = async () => {
        if (!file || !courseName.trim()) {
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please select a file and provide a course name.',
            });
            return;
        }

        setStep('analyzing');

        try {
            const response = await uploadEditor.mutateAsync(file);
            setSessionId(response.data.sessionId);

            if (response.data.courseStructure?.slides?.length > 0) {
                setSlides(response.data.courseStructure.slides);
                setSelectedSlideId(response.data.courseStructure.slides[0].slideId);

                toast({
                    title: 'Analysis Complete',
                    description: `Ready to edit "${courseName}".`,
                });
                setStep('editor');
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Failed to extract content',
                    description: 'No slides were found in the uploaded SCORM package.',
                });
                setStep('upload');
            }
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Upload Failed',
                description: error.message || 'An error occurred during analysis.',
            });
            setStep('upload');
        }
    };

    const removeFile = () => {
        setFile(null);
        setCourseName('');
        setSessionId(null);
        setSlides([]);
        setSelectedSlideId(null);
        setStep('upload');
    }

    const handleContentChange = (slideId: number, blockId: number, newContent: string) => {
        // Here we could debounce and call an update API.
        // For now, this just updates locally or requires a new state construct.
        // We'll leave it as a no-op visually for now since the block state is derived directly from slideData query
    }

    const handleExport = () => {
        toast({ title: "Exporting...", description: "Repackaging your SCORM file." });
        setTimeout(() => {
            toast({ title: "Export Complete!", description: `${courseName}.zip has been downloaded.` });
        }, 2000);
    };


    const renderUploadStep = () => (
        <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8">
                <div
                    role="button"
                    tabIndex={0}
                    aria-label="Upload SCORM package ZIP file. Drag and drop or press Enter or Space to browse."
                    className="group flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-300"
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
                    onDrop={handleDrop}
                >
                    <UploadCloud className="h-10 w-10 text-muted-foreground mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:text-primary" aria-hidden="true" />
                    <Label htmlFor="scorm-upload-input" className="text-sm font-medium text-foreground cursor-pointer">
                        Drag and drop a ZIP file here, or click to browse
                    </Label>
                    <p className="text-xs text-muted-foreground mt-2">
                        Supported formats: Rise, Storyline, SCORM 1.2 / 2004
                    </p>
                    <Input
                        id="scorm-upload-input"
                        ref={fileInputRef}
                        type="file"
                        accept=".zip"
                        className="hidden"
                        onChange={handleFileChange}
                        aria-label="Upload SCORM ZIP package"
                    />
                </div>

                {file && (
                    <div className="mt-6">
                        <div className="flex items-center justify-between p-3 border rounded-md bg-muted/50">
                            <div className="flex items-center gap-3 truncate">
                                <FileArchive className="h-6 w-6 flex-shrink-0 text-primary" />
                                <div className="truncate">
                                    <p className="font-medium text-sm truncate">{file.name}</p>
                                    <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={removeFile} aria-label="Remove uploaded file">
                                <X className="h-4 w-4" aria-hidden="true" />
                            </Button>
                        </div>
                        <div className="mt-4 space-y-2">
                            <Label htmlFor="courseName">Course Name</Label>
                            <Input
                                id="courseName"
                                value={courseName}
                                onChange={(e) => setCourseName(e.target.value)}
                                placeholder="Enter course name"
                            />
                        </div>
                    </div>
                )}
                <Button onClick={handleAnalyze} disabled={!file || !courseName.trim()} className="w-full mt-6">
                    Upload and analyze
                </Button>
            </CardContent>
        </Card>
    );

    const renderAnalyzingStep = () => (
        <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8 text-center" role="status" aria-live="polite">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" aria-hidden="true" />
                <p className="font-semibold text-lg">Analyzing your SCORM package...</p>
                <p className="text-muted-foreground mb-4">Extracting content, images, and audio.</p>
            </CardContent>
        </Card>
    );

    const renderEditorStep = () => (
        <Card className="">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle className="text-2xl">{courseName}</CardTitle>
                        <CardDescription className="font-bold text-lg">SCORM 1.2 package (detected from Articulate Rise)</CardDescription>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={removeFile}>Start Over</Button>
                        <Button onClick={handleExport}><Download className="mr-2 h-4 w-4" /> Export Course</Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="content">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="content"><FileText className="mr-2 h-4 w-4" /> Content</TabsTrigger>
                        <TabsTrigger value="images"><ImageIcon className="mr-2 h-4 w-4" /> Images ({editableImages.length})</TabsTrigger>
                        <TabsTrigger value="audio"><Music className="mr-2 h-4 w-4" /> Audio ({editableAudio.length})</TabsTrigger>
                    </TabsList>
                    <TabsContent value="content" className="pt-6">
                        <div className="flex gap-6 relative">
                            {/* Lessons Sidebar */}
                            <div className="w-1/4 min-w-[200px] border-r pr-4">
                                <h3 className="font-semibold text-lg text-muted-foreground mb-4 px-2">Files</h3>
                                <div className="space-y-1">
                                    {slides.map(slide => (
                                        <button
                                            key={slide.slideId}
                                            onClick={() => setSelectedSlideId(slide.slideId)}
                                            aria-pressed={selectedSlideId === slide.slideId}
                                            className={cn(
                                                "w-full text-left px-4 py-3 rounded-md text-sm transition-colors font-medium border border-transparent focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1",
                                                selectedSlideId === slide.slideId
                                                    ? "bg-slate-100 text-slate-900 border-slate-200"
                                                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                            )}
                                        >
                                            {slide.title || slide.htmlFileName || `Slide ${slide.slideId}`}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Main Content Area */}
                            <div className="flex-1 pl-2">
                                {isFetchingSlide ? (
                                    <div className="flex flex-col items-center justify-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                        <p className="text-muted-foreground text-sm mt-4">Loading slide blocks...</p>
                                    </div>
                                ) : (
                                    slideData?.data?.blocks?.map(block => (
                                        <div key={block.blockId} className="space-y-2 mb-6 last:mb-0">
                                            <Label htmlFor={`block-${block.blockId}`} className="text-muted-foreground text-sm font-medium">
                                                {block.type.toUpperCase()}
                                            </Label>
                                            {/* Note: In a fully interactive version, this would be a controlled component saving to a local mapped state before hitting an update API */}
                                            <Textarea
                                                id={`block-${block.blockId}`}
                                                defaultValue={block.content}
                                                ref={(el) => {
                                                    if (el) {
                                                        el.style.height = 'auto';
                                                        el.style.height = `${el.scrollHeight}px`;
                                                    }
                                                }}
                                                onChange={(e) => {
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                                    handleContentChange(selectedSlideId!, block.blockId, e.target.value);
                                                }}
                                                className={cn(
                                                    "min-h-[40px] resize-none overflow-hidden",
                                                    block.type.includes('heading') ? 'font-bold text-lg' : 'text-base'
                                                )}
                                            />
                                        </div>
                                    ))
                                )}
                                {!isFetchingSlide && (!slideData?.data?.blocks || slideData.data.blocks.length === 0) && (
                                    <div className="text-center py-12 text-muted-foreground">
                                        No editable blocks found in this slide.
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="images" className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[100px]">Preview</TableHead>
                                    <TableHead>Filename</TableHead>
                                    <TableHead>Size</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {editableImages.map(image => (
                                    <TableRow key={image.id}>
                                        <TableCell>
                                            <Image src={image.thumbnail} alt={image.name} width={60} height={60} className="rounded-md object-cover" />
                                        </TableCell>
                                        <TableCell className="font-medium">{image.name}</TableCell>
                                        <TableCell>{formatBytes(image.size)}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="outline">Replace</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TabsContent>
                    <TabsContent value="audio" className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Filename</TableHead>
                                    <TableHead>Duration</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {editableAudio.map(audio => (
                                    <TableRow key={audio.id}>
                                        <TableCell className="font-medium">{audio.name}</TableCell>
                                        <TableCell>{audio.duration}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="outline">Replace</Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );

    return (
        <div className="p-4 md:p-8" role="main" aria-label="SCORM Editor Interface">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl" id="editor-title">
                    SCORM Editor
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground" aria-labelledby="editor-title">
                    Upload and edit content in your SCORM packages.
                </p>
            </div>

            {step === 'upload' && renderUploadStep()}
            {step === 'analyzing' && renderAnalyzingStep()}
            {step === 'editor' && renderEditorStep()}
        </div>
    );
}


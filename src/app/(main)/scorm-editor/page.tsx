'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UploadCloud, Loader2, FileArchive, X, FileText, ImageIcon, Music, Video, Download, RefreshCw, RotateCcw, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn, formatBytes } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useQueryClient } from '@tanstack/react-query';

import { useUploadScormEditor, useScormEditorSlide, useScormEditorImages, useScormEditorAudios, useScormEditorVideos, useSaveScormEditorSlideBlocks, useExportScormEditor, useDownloadScormEditor, usePreviewScormEditor } from '@/features/scorm/api/use-scorm';
import AuthAudio from '@/features/scorm/components/AuthAudio';
import AuthImage from '@/features/scorm/components/AuthImage';
import AuthVideo from '@/features/scorm/components/AuthVideo';
import ReplaceImageSheet from '@/features/scorm/components/ReplaceImageSheet';
import ReplaceAudioSheet from '@/features/scorm/components/ReplaceAudioSheet';
import ReplaceVideoSheet from '@/features/scorm/components/ReplaceVideoSheet';
import ScormTabEditor from '@/features/scorm/components/ScormTabEditor';
import ScormAccordionEditor from '@/features/scorm/components/ScormAccordionEditor';
import ScormFlashCardsGridEditor from '@/features/scorm/components/ScormFlashCardsGridEditor';
import ScormTimelineEditor from '@/features/scorm/components/ScormTimelineEditor';
import ScormProcessEditor from '@/features/scorm/components/ScormProcessEditor';
import ScormSortingEditor from '@/features/scorm/components/ScormSortingEditor';
import ScormMultipleChoiceEditor from '@/features/scorm/components/ScormMultipleChoiceEditor';
import ScormSubheadingEditor from '@/features/scorm/components/ScormSubheadingEditor';
import ScormVideoEditor from '@/features/scorm/components/ScormVideoEditor';
import ScormMultiColumnEditor from '@/features/scorm/components/ScormMultiColumnEditor';
import ScormContinueEditor from '@/features/scorm/components/ScormContinueEditor';
import ScormStatementVariantEditor from '@/features/scorm/components/ScormStatementVariantEditor';
import ScormHeadingParagraphEditor from '@/features/scorm/components/ScormHeadingParagraphEditor';
import ScormButtonEditor from '@/features/scorm/components/ScormButtonEditor';
import ScormButtonStackEditor from '@/features/scorm/components/ScormButtonStackEditor';
import ScormTableEditor from '@/features/scorm/components/ScormTableEditor';
import ScormCodeEditor from '@/features/scorm/components/ScormCodeEditor';
import ScormGalleryEditor from '@/features/scorm/components/ScormGalleryEditor';
import ScormAttachmentEditor from '@/features/scorm/components/ScormAttachmentEditor';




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

    // Fetch images via dedicated images endpoint
    const { data: imagesData, isFetching: isFetchingImages } = useScormEditorImages(sessionId);

    // Fetch audios via dedicated audios endpoint
    const { data: audiosData, isFetching: isFetchingAudios } = useScormEditorAudios(sessionId);

    const { data: videosData, isFetching: isFetchingVideos } = useScormEditorVideos(sessionId);

    const videoPaths =
        videosData?.success && Array.isArray(videosData.data) ? videosData.data : [];

    // Local editor state for blocks, mapped by slideId
    const [localBlocks, setLocalBlocks] = useState<Record<number, any[]>>({});
    const [initialBlocks, setInitialBlocks] = useState<Record<number, any[]>>({});

    useEffect(() => {
        if (selectedSlideId !== null && slideData?.data?.blocks) {
            // Store initial blocks if we haven't already
            setInitialBlocks(prev => {
                if (!prev[selectedSlideId]) {
                    return { ...prev, [selectedSlideId]: JSON.parse(JSON.stringify(slideData.data.blocks)) };
                }
                return prev;
            });

            setLocalBlocks(prev => {
                // Initialize local editable state if we don't already have it
                if (!prev[selectedSlideId]) {
                    return { ...prev, [selectedSlideId]: slideData.data.blocks };
                }
                return prev;
            });
        }
    }, [slideData, selectedSlideId]);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const isFileDialogActive = useRef(false);
    const { toast } = useToast();
    const queryClient = useQueryClient();

    useEffect(() => {
        const handleFocus = () => {
            if (isFileDialogActive.current) {
                setTimeout(() => {
                    isFileDialogActive.current = false;
                }, 500);
            }
        };
        window.addEventListener('focus', handleFocus);
        return () => window.removeEventListener('focus', handleFocus);
    }, []);

    // Data mapped for the UI
    const [editableImages, setEditableImages] = useState<any[]>([]);
    const [editableAudio, setEditableAudio] = useState<any[]>([]);
    const [editableVideos, setEditableVideos] = useState<{ id: string; name: string; mediaId: string; previewSrc: string }[]>([]);

    // UI state for image replacement
    const [replaceTarget, setReplaceTarget] = useState<{ id: string; name: string; mediaId: string; thumbnailSrc: string } | null>(null);
    const [replaceAudioTarget, setReplaceAudioTarget] = useState<{ id: string; name: string; mediaId: string } | null>(null);
    const [replaceVideoTarget, setReplaceVideoTarget] = useState<{ id: string; name: string; mediaId: string } | null>(null);
    const [imageSizes, setImageSizes] = useState<Record<string, number>>({});
    const [audioSizes, setAudioSizes] = useState<Record<string, number>>({});
    const [audioDurations, setAudioDurations] = useState<Record<string, string>>({});
    const [videoSizes, setVideoSizes] = useState<Record<string, number>>({});

    useEffect(() => {
        if (audiosData?.success && Array.isArray(audiosData.data) && sessionId) {
            setEditableAudio(audiosData.data.map((audioUrl, index) => ({
                id: `aud-${index}`,
                name: audioUrl.split('/').pop() || `audio-${index}`,
                mediaId: audioUrl,
                duration: 'Unknown',
            })));
        }
    }, [audiosData, sessionId]);

    useEffect(() => {
        if (imagesData?.success && Array.isArray(imagesData.data) && sessionId) {
            const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || '';
            setEditableImages(imagesData.data.map((imgUrl, index) => ({
                id: `img-${index}`,
                name: imgUrl.split('/').pop() || `image-${index}`,
                mediaId: imgUrl,
                thumbnail: `${baseUrl}/api/scorm/editor/sessions/${sessionId}/media/serve?mediaId=${encodeURIComponent(imgUrl)}`,
            })));
        }
    }, [imagesData, sessionId]);

    useEffect(() => {
        if (videosData?.success && Array.isArray(videosData.data) && sessionId) {
            const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || '';
            setEditableVideos(
                videosData.data.map((mediaPath: string, index: number) => ({
                    id: `vid-${index}`,
                    name: mediaPath.split('/').pop() || `video-${index}`,
                    mediaId: mediaPath,
                    previewSrc: `${baseUrl}/api/scorm/editor/sessions/${sessionId}/media/serve?mediaId=${encodeURIComponent(mediaPath)}`,
                }))
            );
        }
    }, [videosData, sessionId]);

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
        setLocalBlocks({});
        setInitialBlocks({});
        setImageSizes({});
        setStep('upload');
    }

    const handleContentChange = (slideId: number, blockId: number, newContent: any) => {
        setLocalBlocks(prev => {
            const currentBlocks = prev[slideId] || [];
            return {
                ...prev,
                [slideId]: currentBlocks.map(b => b.blockId === blockId ? { ...b, content: newContent } : b)
            };
        });
    }

    const handleBlockUpdate = (slideId: number, blockId: number, updatedBlock: any) => {
        setLocalBlocks(prev => {
            const currentBlocks = prev[slideId] || [];
            return {
                ...prev,
                [slideId]: currentBlocks.map(b => b.blockId === blockId ? updatedBlock : b)
            };
        });
    }

    const getBlockLabel = (type: string) => {
        const t = type.toLowerCase();
        if (t.includes('heading') && t !== 'subheading') return 'Heading Text';
        if (t === 'subheading') return 'Subheading';
        if (t.includes('text')) return 'Body Text';
        if (t.includes('listitem')) return 'List Text';
        if (t.includes('image')) return 'Image';
        if (t === 'timeline') return 'Timeline';
        if (t === 'STEP_FLOW') return 'Process / Step Flow';
        if (t === 'sorting') return 'Sorting / Drag & Drop';
        if (t === 'multiplechoice') return 'Multiple Choice Quiz';
        if (t === 'video') return 'Video';
        if (t === 'two column') return 'Two Column';
        if (t === 'three column') return 'Three Column';
        if (t === 'continue') return 'Continue / Divider';
        if (['a', 'b', 'c', 'd'].includes(t)) return `Statement (${t.toUpperCase()})`;
        if (t === 'heading paragraph') return 'Heading + Paragraph';
        if (t === 'button') return 'Button';
        if (t === 'buttonstack') return 'Button Stack';
        if (t === 'table') return 'Table';
        if (t === 'code') return 'Code';
        if (t === 'gallery') return 'Gallery';
        if (t === 'attachment') return 'Attachment';
        return type.toUpperCase();
    };

    const isWideScormBlockLayout = (type: string | undefined) => {
        const raw = type ?? '';
        const t = raw.toLowerCase();
        return (
            raw === 'tabs' ||
            raw === 'accordion' ||
            raw === 'flash_cards_grid' ||
            raw === 'flashcards' ||
            ['timeline', 'process', 'sorting', 'multiplechoice'].includes(t) ||
            t === 'video' ||
            t === 'two column' ||
            t === 'three column' ||
            t === 'table' ||
            t === 'gallery' ||
            t === 'buttonstack'
        );
    };

    const hidesGenericOriginalFooter = (typeRaw: string | undefined) => {
        const t = typeRaw?.toLowerCase() ?? '';
        // These blocks use structured `content` (objects/arrays) or dedicated editors that
        // already show originals — `{originalBlock.content}` in the card footer must stay string-only.
        return [
            'accordion',
            'continue',
            'flash_cards_grid',
            'flash_cards_stack',
            'flashcards',
            'heading paragraph',
            'image',
            'multiplechoice',
            'process',
            'sorting',
            'subheading',
            'tabs',
            'three column',
            'timeline',
            'two column',
            'video',
            'button',
            'buttonstack',
            'table',
            'code',
            'gallery',
            'attachment',
        ].includes(t);
    };

    const handleRevertBlock = (slideId: number, blockId: number) => {
        if (selectedSlideId === null) return;
        const originalBlock = initialBlocks[selectedSlideId]?.find(b => b.blockId === blockId);
        if (originalBlock) {
            setLocalBlocks(prev => ({
                ...prev,
                [selectedSlideId]: prev[selectedSlideId].map(b => b.blockId === blockId ? { ...b, content: originalBlock.content } : b)
            }));
        }
    };

    const { mutateAsync: saveBlocks, isPending: isSavingBlocks } = useSaveScormEditorSlideBlocks();
    const { mutateAsync: exportSession, isPending: isExporting } = useExportScormEditor();
    const { mutateAsync: downloadSession, isPending: isDownloading } = useDownloadScormEditor();
    const { mutateAsync: previewSession, isPending: isPreviewing } = usePreviewScormEditor();


    const handleSaveSlide = async () => {
        if (!sessionId || selectedSlideId === null) return;
        const blocks = localBlocks[selectedSlideId] || slideData?.data?.blocks || [];
        if (blocks.length === 0) return;

        try {
            const response = await saveBlocks({ sessionId, slideId: selectedSlideId, blocks });
            toast({ title: "Slide saved", description: response.message || "Your changes have been persisted." });
            // Optionally invalidate the slide query to ensure synced state
            queryClient.invalidateQueries({ queryKey: ["scorm", "editor", "slide", sessionId, selectedSlideId] });
        } catch (err: any) {
            toast({ variant: 'destructive', title: "Save failed", description: err.message || "Could not save slide." });
        }
    };

    const handleResetSlide = () => {
        if (selectedSlideId === null || !initialBlocks[selectedSlideId]) return;

        setLocalBlocks(prev => ({
            ...prev,
            [selectedSlideId]: JSON.parse(JSON.stringify(initialBlocks[selectedSlideId]))
        }));

        toast({
            title: "Changes Reset",
            description: "Slide content has been reverted to its original state."
        });
    };

    const handleExport = async () => {
        if (!sessionId) return;
        toast({ title: "Exporting...", description: "Repackaging your SCORM file." });
        try {
            await exportSession(sessionId);
            const blob = await downloadSession(sessionId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${courseName || 'scorm-package'}.zip`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            toast({ title: "Export Complete!", description: `${courseName}.zip has been downloaded.` });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: "Export Failed",
                description: error.message || "An error occurred during export."
            });
        }
    };

    const handlePreview = async () => {
        if (!sessionId) return;
        try {
            const response = await previewSession(sessionId);
            if (response.data.previewUrl) {
                window.open(response.data.previewUrl, "_blank")
            }
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: "Preview Failed",
                description: error.message || "An error occurred while generating preview."
            });
        }
    };




    const renderUploadStep = () => (
        <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8">
                <div
                    role="button"
                    tabIndex={0}
                    aria-label="Upload SCORM package ZIP file. Drag and drop or press Enter or Space to browse."
                    className="group flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-300"
                    onClick={() => {
                        if (isFileDialogActive.current) return;
                        isFileDialogActive.current = true;
                        fileInputRef.current?.click();
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            if (isFileDialogActive.current) return;
                            isFileDialogActive.current = true;
                            fileInputRef.current?.click();
                        }
                    }}
                    onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); e.dataTransfer.dropEffect = 'copy'; }}
                    onDrop={handleDrop}
                >
                    <UploadCloud className="h-10 w-10 text-muted-foreground mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:text-primary" aria-hidden="true" />
                    <Label className="text-sm font-medium text-foreground cursor-pointer pointer-events-none">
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
                        onClick={(e) => {
                            (e.target as HTMLInputElement).value = '';
                            e.stopPropagation();
                        }}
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
                <p className="font-semibold text-lg">Analyzing your SCORM package.</p>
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
                        <Button onClick={handleExport} disabled={isExporting || isDownloading}>
                            {isExporting || isDownloading ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Download className="mr-2 h-4 w-4" />
                            )}
                            Export Course
                        </Button>
                        <Button variant="outline" onClick={handlePreview} disabled={isPreviewing || !sessionId}>
                            {isPreviewing ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Eye className="mr-2 h-4 w-4" />
                            )}
                            Preview
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="content">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="content"><FileText className="mr-2 h-4 w-4" /> Content</TabsTrigger>
                        <TabsTrigger value="images"><ImageIcon className="mr-2 h-4 w-4" /> Images ({isFetchingImages ? '…' : editableImages.length})</TabsTrigger>
                        <TabsTrigger value="audio"><Music className="mr-2 h-4 w-4" /> Audio ({isFetchingAudios ? '…' : editableAudio.length})</TabsTrigger>
                        <TabsTrigger value="videos"><Video className="mr-2 h-4 w-4" /> Videos ({isFetchingVideos ? '…' : editableVideos.length})</TabsTrigger>
                    </TabsList>
                    <TabsContent value="content" className="pt-6">
                        <div className="flex gap-6 relative">
                            {/* Lessons Sidebar */}
                            <div className="w-1/4 min-w-[200px] border-r pr-4">
                                <h3 className="font-semibold text-lg text-muted-foreground mb-4 px-2">Topics</h3>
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
                                <div className="flex justify-end items-center mb-6 gap-2">
                                    {selectedSlideId !== null && (
                                        <>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={handleResetSlide}
                                                disabled={isSavingBlocks || isFetchingSlide || !initialBlocks[selectedSlideId]}
                                            >
                                                Reset All
                                            </Button>
                                            <Button
                                                size="sm"
                                                onClick={handleSaveSlide}
                                                disabled={isSavingBlocks || isFetchingSlide}
                                            >
                                                {isSavingBlocks ? "Saving..." : "Save"}

                                            </Button>
                                        </>
                                    )}
                                </div>
                                {isFetchingSlide ? (
                                    <div className="flex flex-col items-center justify-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                                        <p className="text-muted-foreground text-sm mt-4">Loading slide blocks...</p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                            {(localBlocks[selectedSlideId!] || slideData?.data?.blocks || [])?.map((block: any) => {
                                                const originalBlock = initialBlocks[selectedSlideId!]?.find(b => b.blockId === block.blockId);
                                                const isChanged = JSON.stringify(originalBlock?.content) !== JSON.stringify(block.content);

                                                const renderBlockEditor = () => {
                                                    const type = block.type?.toLowerCase();
                                                    if (type === 'tabs') {
                                                        return (
                                                            <ScormTabEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'accordion') {
                                                        return (
                                                            <ScormAccordionEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'flash_cards_grid' || type === 'flash_cards_stack' || type === 'flashcards') {
                                                        return (
                                                            <ScormFlashCardsGridEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'timeline') {
                                                        return (
                                                            <ScormTimelineEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'STEP_FLOW') {
                                                        return (
                                                            <ScormProcessEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'sorting') {
                                                        return (
                                                            <ScormSortingEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'multiplechoice') {
                                                        return (
                                                            <ScormMultipleChoiceEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'subheading') {
                                                        return (
                                                            <ScormSubheadingEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) => handleBlockUpdate(selectedSlideId!, block.blockId, updated)}
                                                            />
                                                        );
                                                    }
                                                    if (type === 'video') {
                                                        return (
                                                            <ScormVideoEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                sessionId={sessionId}
                                                                videoPaths={videoPaths}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'two column') {
                                                        return (
                                                            <ScormMultiColumnEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                columnCount={2}
                                                                sectionLabel="Column"
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'three column') {
                                                        return (
                                                            <ScormMultiColumnEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                columnCount={3}
                                                                sectionLabel="Column"
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'continue') {
                                                        return (
                                                            <ScormContinueEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (['a', 'b', 'c', 'd'].includes(type)) {
                                                        return (
                                                            <ScormStatementVariantEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'heading paragraph') {
                                                        return (
                                                            <ScormHeadingParagraphEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'button') {
                                                        return (
                                                            <ScormButtonEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'buttonstack') {
                                                        return (
                                                            <ScormButtonStackEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'table') {
                                                        return (
                                                            <ScormTableEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'code') {
                                                        return (
                                                            <ScormCodeEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'gallery') {
                                                        return (
                                                            <ScormGalleryEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'attachment') {
                                                        return (
                                                            <ScormAttachmentEditor
                                                                block={block}
                                                                originalBlock={originalBlock}
                                                                onUpdate={(updated) =>
                                                                    handleBlockUpdate(selectedSlideId!, block.blockId, updated)
                                                                }
                                                            />
                                                        );
                                                    }
                                                    if (type === 'image') {
                                                        const imageUrl = block.content?.url
                                                            ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/media/serve?mediaId=${encodeURIComponent(block.content.url)}`
                                                            : '';
                                                        return (
                                                            <div className="space-y-4">
                                                                {imageUrl ? (
                                                                    <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-slate-50">
                                                                        <AuthImage
                                                                            src={imageUrl}
                                                                            alt={block.content?.alt || "Image block"}
                                                                            width={800}
                                                                            height={450}
                                                                            className="h-full w-full object-contain"
                                                                        />
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex h-32 items-center justify-center rounded-md border-2 border-dashed text-muted-foreground">
                                                                        No image URL found
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    }
                                                    return (
                                                        <Textarea
                                                            id={`block-${block.blockId}`}
                                                            value={block.content}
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
                                                                "min-h-[40px] resize-none overflow-hidden border-slate-200 focus:border-primary focus:ring-primary/10",
                                                                "text-base"
                                                            )}
                                                        />
                                                    );
                                                }

                                                return (
                                                    <Card
                                                        key={block.blockId}
                                                        className={cn(
                                                            "shadow-none border-2 transition-all duration-300 h-full flex flex-col",
                                                            isChanged ? "border-green-500/20 bg-green-50/5" : "border-slate-100",
                                                            (block.type === 'tabs' || block.type === 'accordion' || block.type === 'flash_cards_grid' || block.type === 'flashcards' || ['timeline', 'STEP_FLOW', 'sorting', 'multiplechoice', 'two column', 'three column', 'buttonstack', 'gallery', 'table'].includes(block.type?.toLowerCase())) ? "xl:col-span-2" : ""
                                                        )}
                                                    >
                                                        <CardContent className="p-4 flex flex-col h-full">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <Label htmlFor={`block-${block.blockId}`} className="text-slate-600 text-sm font-semibold pt-1">
                                                                    {getBlockLabel(block.type)}
                                                                </Label>
                                                                {isChanged && (
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        className="h-8 w-8 text-rose-400 hover:text-rose-500 hover:bg-rose-50 -mt-1 -mr-1"
                                                                        onClick={() => handleRevertBlock(selectedSlideId!, block.blockId)}
                                                                    >
                                                                        <RotateCcw className="h-4 w-4" />
                                                                    </Button>
                                                                )}
                                                            </div>
                                                            {renderBlockEditor()}
                                                            {isChanged && originalBlock && !hidesGenericOriginalFooter(block.type) && (
                                                                <div className="mt-4 p-4 bg-slate-50/50 rounded-md border border-slate-100">
                                                                    <p className="text-xs font-semibold text-slate-400 mb-2">Original State:</p>
                                                                    <p className="text-sm text-slate-500 whitespace-pre-wrap leading-relaxed">
                                                                        {originalBlock.content}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </CardContent>
                                                    </Card>
                                                );
                                            })}
                                        </div>

                                        {selectedSlideId !== null && (localBlocks[selectedSlideId!] || slideData?.data?.blocks || [])?.length > 0 && (
                                            <div className="mt-8 pt-6 border-t flex justify-end gap-2">
                                                <Button
                                                    variant="outline"
                                                    onClick={handleResetSlide}
                                                    disabled={isSavingBlocks || isFetchingSlide || !initialBlocks[selectedSlideId!]}
                                                >
                                                    Reset All
                                                </Button>
                                                <Button
                                                    onClick={handleSaveSlide}
                                                    disabled={isSavingBlocks || isFetchingSlide}
                                                >
                                                    {isSavingBlocks ? "Saving..." : "Save"}
                                                </Button>
                                            </div>
                                        )}
                                    </>
                                )}
                                {!isFetchingSlide && (!slideData?.data?.blocks || slideData.data.blocks.length === 0) && (
                                    <div className="text-center py-12 text-muted-foreground">
                                        No editable blocks found in this slide.
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabsContent>                    <TabsContent value="images" className="pt-6">
                        {isFetchingImages ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                <p className="text-muted-foreground text-sm mt-3">Loading images...</p>
                            </div>
                        ) : editableImages.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground text-sm">No images found in this SCORM package.</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px]">Preview</TableHead>
                                        <TableHead>Filename</TableHead>
                                        <TableHead>Size</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {editableImages.map(image => (
                                        <TableRow key={image.id}>
                                            <TableCell>
                                                <AuthImage
                                                    src={image.thumbnail}
                                                    alt={image.name}
                                                    width={60}
                                                    height={60}
                                                    className="rounded-md object-cover"
                                                    onSizeLoaded={(size) => setImageSizes(prev => ({ ...prev, [image.id]: size }))}
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium text-sm">{image.name}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {imageSizes[image.id] != null ? formatBytes(imageSizes[image.id]) : <span className="text-xs text-muted-foreground/50">—</span>}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setReplaceTarget({
                                                        id: image.id,
                                                        name: image.name,
                                                        mediaId: image.mediaId,
                                                        thumbnailSrc: image.thumbnail
                                                    })}
                                                >
                                                    Replace
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </TabsContent>
                    <TabsContent value="audio" className="pt-6">
                        {isFetchingAudios ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                <p className="text-muted-foreground text-sm mt-3">Loading audio...</p>
                            </div>
                        ) : editableAudio.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground text-sm">No audio found in this SCORM package.</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Filename</TableHead>
                                        <TableHead>Duration</TableHead>
                                        <TableHead>Size</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {editableAudio.map(audio => (
                                        <TableRow key={audio.id}>
                                            <TableCell className="font-medium text-sm">
                                                <div className="flex items-center gap-2">
                                                    <AuthAudio
                                                        src={`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/scorm/editor/sessions/${sessionId}/media/serve?mediaId=${encodeURIComponent(audio.mediaId)}`}
                                                        onSizeLoaded={(size) => setAudioSizes(prev => ({ ...prev, [audio.id]: size }))}
                                                        onDurationLoaded={(dur) => setAudioDurations(prev => ({ ...prev, [audio.id]: dur }))}
                                                    />
                                                    <span>{audio.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                {audioDurations[audio.id] || <span className="text-xs text-muted-foreground/50">—</span>}
                                            </TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {audioSizes[audio.id] != null ? formatBytes(audioSizes[audio.id]) : <span className="text-xs text-muted-foreground/50">—</span>}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setReplaceAudioTarget({
                                                        id: audio.id,
                                                        name: audio.name,
                                                        mediaId: audio.mediaId
                                                    })}
                                                >
                                                    Replace
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </TabsContent>
                    <TabsContent value="videos" className="pt-6">
                        {isFetchingVideos ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                <p className="text-muted-foreground text-sm mt-3">Loading videos...</p>
                            </div>
                        ) : editableVideos.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground text-sm">
                                No videos found in this SCORM package.
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[140px]">Preview</TableHead>
                                        <TableHead>Filename</TableHead>
                                        <TableHead>Size</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {editableVideos.map((video) => (
                                        <TableRow key={video.id}>
                                            <TableCell>
                                                <AuthVideo
                                                    src={video.previewSrc}
                                                    onSizeLoaded={(size) =>
                                                        setVideoSizes((prev) => ({ ...prev, [video.id]: size }))
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell className="font-medium text-sm">{video.name}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {videoSizes[video.id] != null ? (
                                                    formatBytes(videoSizes[video.id])
                                                ) : (
                                                    <span className="text-xs text-muted-foreground/50">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setReplaceVideoTarget({
                                                            id: video.id,
                                                            name: video.name,
                                                            mediaId: video.mediaId,
                                                        })
                                                    }
                                                >
                                                    Replace
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );

    return (
        <div className="p-4 md:p-8" role="main" aria-label="SCORM Editor Interface">
            <div className="text-center mb-12">
                <h1 className="text-3xl font-bold">
                    SCORM Editor
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground" aria-labelledby="editor-title">
                    Upload and edit content in your SCORM packages.
                </p>
            </div>

            {step === 'upload' && renderUploadStep()}
            {step === 'analyzing' && renderAnalyzingStep()}
            {step === 'editor' && renderEditorStep()}

            <ReplaceImageSheet
                sessionId={sessionId || ''}
                target={replaceTarget}
                onClose={() => setReplaceTarget(null)}
                onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ["scorm", "editor", "images", sessionId] });
                }}
            />

            <ReplaceAudioSheet
                sessionId={sessionId || ''}
                target={replaceAudioTarget}
                onClose={() => setReplaceAudioTarget(null)}
                onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ["scorm", "editor", "audios", sessionId] });
                }}
            />

            <ReplaceVideoSheet
                sessionId={sessionId || ''}
                target={replaceVideoTarget}
                onClose={() => setReplaceVideoTarget(null)}
                onSuccess={() => {
                    queryClient.invalidateQueries({ queryKey: ["scorm", "editor", "videos", sessionId] });
                }}
            />

        </div>
    );
}



'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import type { IAllProps } from '@tinymce/tinymce-react';
import { useState, useRef } from 'react';
import { User } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UploadCloud, Loader2, Wand2, CheckCircle, Edit, Link as LinkIcon, X, FileText, Sparkles, PlusCircle, ArrowLeft, ArrowRight, BookOpen, ListOrdered, Trash2, Pencil, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useRouter } from 'next/navigation';
import { createAiCourseCreationApi, generateCourseOutlineApi, generateFullCourseApi } from '@/features/ai/api/ai-course.api';
import { generateAiText } from '@/features/ai/api/ai-text.api';
import { getLowCreditStatus } from '@/features/billing/api/usage.api';
import { LowCreditModal } from '@/components/common/LowCreditModal';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatBytes, cn } from '@/lib/utils';
import Image from 'next/image';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const TinyMCEEditor = dynamic(
    () => import('@tinymce/tinymce-react').then(mod => ({
        default: mod.Editor as unknown as React.ComponentType<IAllProps>,
    })),
    { ssr: false }
) as React.ComponentType<IAllProps>;


type ContentSource =
    | { type: 'file', data: File, name: string }
    | { type: 'url', data: string, name: string }
    | { type: 'text', data: string, name: string };


const ContentSourceList = ({
    sources,
    onRemove,
    onSelect,
    totalUserTextChars,
    maxUserTextChars
}: {
    sources: ContentSource[],
    onRemove: (index: number) => void,
    onSelect: (source: ContentSource) => void,
    totalUserTextChars: number
    maxUserTextChars: number
}) => {
    const isTextOverLimit = totalUserTextChars > maxUserTextChars;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Content Sources</CardTitle>
                <CardDescription>
                    {sources.length} source(s) added.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {sources.length > 0 ? (
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        {sources.map((source, i) => (
                            <li key={`source-${i}`} className="flex items-center justify-between bg-muted/50 p-2 rounded-md group">
                                <button onClick={() => onSelect(source)} className="flex items-center gap-2 truncate text-left flex-1 hover:text-primary">
                                    {source.type === 'file' && <UploadCloud className="h-4 w-4 flex-shrink-0" />}
                                    {source.type === 'url' && <LinkIcon className="h-4 w-4 flex-shrink-0" />}
                                    {source.type === 'text' && <FileText className="h-4 w-4 flex-shrink-0" />}
                                    <span className="truncate" title={source.name}>{source.name}</span>
                                </button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 flex-shrink-0 opacity-50 group-hover:opacity-100"
                                    onClick={() => onRemove(i)}
                                    aria-label={`Remove content source ${source.name}`}
                                    title={`Remove content source ${source.name}`}
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No content sources added yet.</p>
                )}

                {/* Text Limit Banner */}
                {totalUserTextChars > 0 && (
                    <div className={cn("mt-2 p-3 rounded-md text-sm", isTextOverLimit ? "bg-destructive/10 text-destructive border border-destructive/20" : "bg-muted/50 text-muted-foreground border border-border")}>
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-medium">Total Text Content</span>
                            <span>{totalUserTextChars.toLocaleString()} / {maxUserTextChars.toLocaleString()} characters</span>
                        </div>
                        {isTextOverLimit && (
                            <p className="font-medium">Text content exceeds the maximum allowed limit of {maxUserTextChars.toLocaleString()} characters.</p>
                        )}
                        <div className="w-full bg-secondary h-1.5 rounded-full mt-2 overflow-hidden">
                            <div
                                className={cn("h-full rounded-full transition-all", isTextOverLimit ? "bg-destructive" : "bg-primary")}
                                style={{ width: `${Math.min((totalUserTextChars / maxUserTextChars) * 100, 100)}%` }}
                            />
                        </div>
                    </div>
                )}

            </CardContent>
        </Card>
    );
};

const ContentSourceDetail = ({ source }: { source: ContentSource | null }) => {

    if (!source) return null;

    const isImageFile = source.type === 'file' && source.data.type.startsWith('image/');
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    if (isImageFile && !imageUrl) {
        const reader = new FileReader();
        reader.onloadend = () => {
            setImageUrl(reader.result as string);
        };
        reader.readAsDataURL(source.data);
    }

    return (
        <div className="space-y-4">
            {source.type === 'file' && (
                <div className="space-y-4">
                    <p><strong>Type:</strong> File</p>
                    <p><strong>File Type:</strong> {source.data.type}</p>
                    <p><strong>Size:</strong> {formatBytes(source.data.size)}</p>
                    {isImageFile && imageUrl && (
                        <div className="relative aspect-video rounded-lg overflow-hidden border">
                            <Image src={imageUrl} alt={source.name} fill className="object-contain" />
                        </div>
                    )}
                </div>
            )}
            {source.type === 'url' && (
                <div>
                    <p><strong>Type:</strong> URL</p>
                    <a href={source.data} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">{source.data}</a>
                </div>
            )}
            {source.type === 'text' && (
                <div className="space-y-2">
                    <p><strong>Type:</strong> Text</p>
                    <Textarea value={source.data} readOnly rows={15} className="bg-muted text-muted-foreground" />
                </div>
            )}
        </div>
    );
};

function SortableLessonItem({ lesson, index, onEdit, onDelete }: { lesson: { title: string, description: string }, index: number, onEdit: () => void, onDelete: () => void }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: index });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} className="flex items-center gap-2 p-2 rounded-md hover:bg-muted/50 touch-none">
            <Button
                variant="ghost"
                size="icon"
                {...attributes}
                {...listeners}
                className="cursor-grab"
                aria-label={`Reorder lesson ${lesson.title}`}
                title={`Reorder lesson ${lesson.title}`}
            >
                <ListOrdered className="h-4 w-4 text-muted-foreground" />
            </Button>
            <div className="flex-1">
                <p className="font-medium">{lesson.title}</p>
                <p className="text-sm text-muted-foreground">{lesson.description}</p>
            </div>
            <Button
                variant="ghost"
                size="icon"
                onClick={onEdit}
                aria-label={`Edit lesson ${lesson.title}`}
                title={`Edit lesson ${lesson.title}`}
            >
                <Pencil className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive"
                onClick={onDelete}
                aria-label={`Delete lesson ${lesson.title}`}
                title={`Delete lesson ${lesson.title}`}
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
    );
}

export default function GenerateCourseAiPage() {
    const MAX_FILES = 5;
    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
    const MAX_TOTAL_UPLOAD_SIZE = 200 * 1024 * 1024; // 200 MB

    const MAX_USER_TEXT_CHARS = 50000; // 50k
    const MAX_URLS = 5;
    const [step, setStep] = useState(1);
    const [contentData, setContentData] = useState<any | null>(null);
    const [contentSources, setContentSources] = useState<ContentSource[]>([]);
    const [selectedSource, setSelectedSource] = useState<ContentSource | null>(null);
    const [isInfoOpen, setIsInfoOpen] = useState(false);
    const [currentUrl, setCurrentUrl] = useState('');
    const [currentText, setCurrentText] = useState('');
    const [aiPrompt, setAiPrompt] = useState('');
    const [generatedText, setGeneratedText] = useState('');
    const [isGeneratingText, setIsGeneratingText] = useState(false);

    const [courseTitle, setCourseTitle] = useState('');
    const [courseDescription, setCourseDescription] = useState('');
    const [courseLanguage, setCourseLanguage] = useState('English');
    const [courseAudience, setCourseAudience] = useState('');
    const [courseGoal, setCourseGoal] = useState('');

    const [courseTone, setCourseTone] = useState('');
    const [courseType, setCourseType] = useState('');
    const [customCourseType, setCustomCourseType] = useState('');
    const [numberOfLessons, setNumberOfLessons] = useState<number | undefined>(undefined);
    const [numberOfQuestions, setNumberOfQuestions] = useState<number | undefined>(undefined);

    const [isGenerating, setIsGenerating] = useState(false);
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [isLoadingMetadata, setIsLoadingMetadata] = useState(false);
    const [generatedOutline, setGeneratedOutline] = useState<any | null>(null);
    const [generatedCourseId, setGeneratedCourseId] = useState<string | null>(null);
    const [sessionId, setSessionId] = useState<string | null>(null);

    const [editingLesson, setEditingLesson] = useState<{ index: number, title: string, description: string } | null>(null);
    const [editLessonError, setEditLessonError] = useState<string | null>(null);
    const [isDraggingFile, setIsDraggingFile] = useState(false);

    const [lowCreditState, setLowCreditState] = useState<{
        isOpen: boolean;
        type: 'warn' | 'block';
        balance: number;
    }>({ isOpen: false, type: 'warn', balance: 0 });

    const [pendingAction, setPendingAction] = useState<'GENERATE_COURSE_METADATA' | 'GENERATE_AI_TEXT' | 'GENERATE_OUTLINE' | 'GENERATE_COURSE' | null>(null);

    // Dynamic Calculations
    const totalUserTextChars = contentSources
        .filter(s => s.type === 'text')
        .reduce((sum, s) => sum + (s.type === 'text' ? s.data.length : 0), 0);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );


    const fileInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const [user] = useLocalStorage<User | null>('user', null);
    const router = useRouter();


    const addFiles = (files: File[]) => {
        if (files.length === 0) return;

        // Validate file types
        const invalidFiles = files.filter(f => {
            const name = f.name.toLowerCase();
            return !(name.endsWith('.pdf') || name.endsWith('.docx') || name.endsWith('.pptx'));
        });

        if (invalidFiles.length > 0) {
            toast({ variant: 'destructive', title: 'Invalid File Type', description: 'Only .pdf, .docx, and .pptx file extensions are supported.' });
            return;
        }

        // Validate counts
        if (contentSources.filter(s => s.type === 'file').length + files.length > MAX_FILES) {
            toast({ variant: 'destructive', title: 'Too Many Files', description: `You may only upload up to ${MAX_FILES} files.` });
            return;
        }

        // Validate per-file size and total size
        const existingFileSize = contentSources.filter(s => s.type === 'file').reduce((sum, s) => sum + (s.type === 'file' ? s.data.size : 0), 0);
        const newFilesTotalSize = files.reduce((sum, f) => sum + f.size, 0);
        if (files.some(f => f.size > MAX_FILE_SIZE)) {
            toast({ variant: 'destructive', title: 'File Too Large', description: `Each file must be smaller than ${formatBytes(MAX_FILE_SIZE)}.` });
            return;
        }
        if (existingFileSize + newFilesTotalSize > MAX_TOTAL_UPLOAD_SIZE) {
            toast({ variant: 'destructive', title: 'Total Upload Too Large', description: `Total upload size cannot exceed ${formatBytes(MAX_TOTAL_UPLOAD_SIZE)}.` });
            return;
        }

        const newSources: ContentSource[] = files.map(file => ({ type: 'file', data: file, name: file.name }));
        setContentSources(prev => [...prev, ...newSources]);
        setGeneratedCourseId(null);
        setGeneratedOutline(null);

        if (files.length > 0 && !courseTitle) {
            setCourseTitle(files[0].name.replace(/\.[^/.]+$/, ""));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        addFiles(files);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingFile(true);
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingFile(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingFile(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingFile(false);
        const files = Array.from(e.dataTransfer.files);
        addFiles(files);
    };

    const handleRemoveSource = (index: number) => {
        setContentSources(prev => prev.filter((_, i) => i !== index));
        setGeneratedOutline(null);
    };

    const handleAddUrl = () => {
        if (!currentUrl) return;
        if (contentSources.filter(s => s.type === 'url').length >= MAX_URLS) {
            toast({ variant: 'destructive', title: 'Too Many URLs', description: `You may only add up to ${MAX_URLS} URLs for metadata extraction.` });
            return;
        }
        if (contentSources.some(s => s.type === 'url' && s.data === currentUrl)) return;

        try {
            new URL(currentUrl);
            const newSource: ContentSource = { type: 'url', data: currentUrl, name: currentUrl };
            setContentSources(prev => [...prev, newSource]);
            setCurrentUrl('');
            setGeneratedOutline(null);
        } catch (_) {
            toast({
                variant: 'destructive',
                title: 'Invalid URL',
                description: 'Please enter a valid URL.',
            });
        }
    };

    const handleAddText = () => {
        const text = currentText.trim();
        if (!text) return;

        const newSource: ContentSource = { type: 'text', data: text, name: `Text block (${text.substring(0, 20)}...)` };
        setContentSources(prev => [...prev, newSource]);
        setCurrentText('');
        setGeneratedOutline(null);
    };

    const handleGenerateText = async () => {
        if (!aiPrompt.trim() && !currentText.trim()) return;

        // Check Low Credit Status
        try {
            const status = await getLowCreditStatus('TEXT_ENHANCEMENT');
            if (status && status.status === 'BLOCK') {
                setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
                return;
            }
            if (status && status.status === 'WARN') {
                setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
                setPendingAction('GENERATE_AI_TEXT');
                return;
            }
        } catch (error) {
            console.error("Failed to check credit status", error);
        }

        executeGenerateText();
    };

    const executeGenerateText = async () => {
        setIsGeneratingText(true);
        setGeneratedText('');
        try {
            const result = await generateAiText({ prompt: aiPrompt, userText: currentText });
            const parser = new DOMParser();
            const doc = parser.parseFromString(result.text, 'text/html');
            const cleanText = doc.body.textContent || "";
            setGeneratedText(cleanText);
        } catch (error) {
            console.error("AI text generation failed:", error);
            toast({ variant: "destructive", title: "AI Error", description: "Failed to generate text from the prompt." });
        } finally {
            setIsGeneratingText(false);
        }
    };

    const handleAddGeneratedTextAsSource = () => {
        if (!generatedText) return;
        const newSource: ContentSource = { type: 'text', data: generatedText, name: `AI-Generated: ${aiPrompt.substring(0, 20)} ...` };
        setContentSources(prev => [...prev, newSource]);
        setGeneratedText('');
        setAiPrompt('');
        setGeneratedOutline(null);
        toast({ title: "Text Source Added", description: "The AI-generated text has been added as a content source." });
    };

    const handleNextFromAddContent = async () => {
        if (contentSources.length === 0) {
            toast({
                variant: 'destructive',
                title: 'Missing Content',
                description: 'Please add at least one file, URL, or text content to continue.',
            });
            return;
        }

        if (totalUserTextChars > MAX_USER_TEXT_CHARS) {
            toast({
                variant: 'destructive',
                title: 'Text Limit Exceeded',
                description: 'Text content exceeds the allowed limit. Please reduce text content to proceed.',
            });
            return;
        }

        // Check Low Credit Status
        try {
            const status = await getLowCreditStatus('COURSE_GENERATION');
            if (status && status.status === 'BLOCK') {
                setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
                return;
            }
            if (status && status.status === 'WARN') {
                setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
                setPendingAction('GENERATE_COURSE_METADATA');
                return;
            }
        } catch (error) {
            console.error("Failed to check credit status", error);
            // Decide: block or proceed on error? Usually proceed if check fails to avoid blocking users due to API glitch, 
            // unless strict key requirement. User said "status ok means we dont have to do anything". 
            // I'll proceed if check fails.
        }

        await proceedWithMetadataGeneration();
    };

    const proceedWithMetadataGeneration = async () => {
        setIsLoadingMetadata(true);
        try {
            // Extract files, text, and URLs from contentSources
            const files: File[] = contentSources
                .filter((s): s is { type: 'file', data: File, name: string } => s.type === 'file')
                .map(s => s.data);

            const textSources = contentSources.filter((s): s is { type: 'text', data: string, name: string } => s.type === 'text');
            const combinedText = textSources.map(s => s.data).join('\n\n');

            const urlSources = contentSources.filter((s): s is { type: 'url', data: string, name: string } => s.type === 'url');
            const combinedUrls = urlSources.map(s => s.data).join('\n');

            // Call the API
            const result: any = await createAiCourseCreationApi({
                files: files.length > 0 ? files : undefined,
                text: combinedText || undefined,
                urls: combinedUrls || undefined,
            });

            setContentData(result?.data);

            setCourseTitle(result?.data?.title || '');
            setCourseDescription(result?.data?.description || '');
            setCourseAudience(result?.data?.audience || '');
            setCourseGoal(result?.data?.goal || '');
            if (result?.data?.sessionId) {
                setSessionId(result.data.sessionId);
            }

            // Proceed to next step
            nextStep();
        } catch (error: any) {
            console.error('Metadata generation failed:', error.message);

            let description =
                'An error occurred while generating course metadata. Please try again.';
            if (error instanceof Error) {
                try {
                    // If err.message is a JSON string, parse it
                    const parsed = JSON.parse(error?.message) || error?.message;
                    if (parsed?.error || parsed?.message) {
                        description = parsed?.error || parsed.message;
                    } else if (typeof parsed === "string") {
                        description = parsed;
                    }
                } catch {
                    // If not JSON, use as is
                    description = error.message;
                }
            }


            toast({
                variant: 'destructive',
                title: 'Failed to Generate Metadata',
                description,
            });
        } finally {
            setIsLoadingMetadata(false);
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

    const getDataUris = async () => {
        const dataUris: string[] = [];
        for (const source of contentSources) {
            if (source.type === 'file') {
                dataUris.push(await readFileAsDataURL(source.data));
            } else if (source.type === 'url') {
                dataUris.push(source.data);
            } else if (source.type === 'text') {
                const textAsDataUri = `data:text/plain;base64,${btoa(unescape(encodeURIComponent(source.data)))}`;
                dataUris.push(textAsDataUri);
            }
        }
        return dataUris;
    }

    const handleGenerateOutline = async (skipCheck?: boolean) => {
        const newErrors: { [key: string]: string } = {};
        if (!courseTitle.trim()) newErrors.title = 'Course title is required';
        if (!courseDescription.trim()) newErrors.description = 'Course description is required';
        if (!courseAudience.trim()) newErrors.audience = 'Course audience is required';
        if (!courseGoal.trim() || courseGoal === '<p><br></p>') newErrors.goal = 'Course goal is required';
        if (!numberOfLessons || numberOfLessons <= 0) newErrors.numberOfLessons = 'Desired number of lessons is required';
        if (!numberOfQuestions || numberOfQuestions <= 0) newErrors.numberOfQuestions = 'Questions per lesson is required';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please fill in all required fields.',
            });
            return;
        }

        if (!skipCheck) {
            try {
                const status = await getLowCreditStatus('COURSE_GENERATION');
                if (status && status.status === 'BLOCK') {
                    setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
                    return;
                }
                if (status && status.status === 'WARN') {
                    setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
                    setPendingAction('GENERATE_OUTLINE');
                    return;
                }
            } catch (error) {
                console.error("Failed to check credit status", error);
            }
        }

        setIsGenerating(true);
        setGeneratedOutline(null);
        try {
            // Extract text and URLs from contentSources
            const textSources = contentSources.filter((s): s is { type: 'text', data: string, name: string } => s.type === 'text');
            const combinedText = textSources.map(s => s.data).join('\n\n');

            const urlSources = contentSources.filter((s): s is { type: 'url', data: string, name: string } => s.type === 'url');
            const urlsArray = urlSources.map(s => s.data);

            // Build the request body
            const requestBody = {
                metadata: {
                    title: courseTitle,
                    description: courseDescription || undefined,
                    audience: courseAudience || undefined,
                    goal: courseGoal || undefined,
                    fileIds: contentData?.fileIds || undefined,
                    text: combinedText || undefined,
                    summarizedExtractedText: contentData?.summarizedExtractedText || undefined,
                    urls: urlsArray.length > 0 ? urlsArray : undefined,
                    sessionId: sessionId || undefined,
                },
                optional: {
                    ...(numberOfLessons ? { desiredLessons: numberOfLessons } : {}),
                    ...(courseTone ? { tone: courseTone } : {}),
                    ...(courseLanguage ? { language: courseLanguage } : {}),
                    ...(courseType ? { courseType: courseType === 'Other' ? customCourseType : courseType } : {}),
                },
            };

            // Call the API
            const response = await generateCourseOutlineApi(requestBody);

            // Handle response - check if it's wrapped in data property
            const outlineData = (response as any)?.data || response;

            setGeneratedOutline({ ...outlineData, title: courseTitle, description: courseDescription });
            if (outlineData?.sessionId) {
                setSessionId(outlineData.sessionId);
            }
            nextStep();
        } catch (error) {
            let description =
                'The AI failed to generate an outline. Please try again.';

            if (error instanceof Error) {
                try {
                    // If err.message is a JSON string, parse it
                    const parsed = JSON.parse(error?.message) || error?.message;
                    if (parsed?.error || parsed?.message) {
                        description = parsed?.error || parsed.message;
                    } else if (typeof parsed === "string") {
                        description = parsed;
                    }
                } catch {
                    // If not JSON, use as is
                    description = error.message;
                }
            }
            toast({
                variant: 'destructive',
                title: 'Outline Failed',
                description: description
            });
        } finally {
            setIsGenerating(false);
        }
    }


    const handleGenerateCourse = async (skipCheck?: boolean) => {
        if (!generatedOutline) {
            toast({ variant: 'destructive', title: 'Error', description: 'Outline is missing. Please generate an outline first.' });
            return;
        }

        const newErrors: { [key: string]: string } = {};
        if (!generatedOutline.title?.trim()) newErrors.outlineTitle = 'Course title is required';
        if (!generatedOutline.description?.trim()) newErrors.outlineDescription = 'Course overview is required';
        if (!courseGoal?.trim() || courseGoal === '<p><br></p>') newErrors.outlineGoal = 'Course goal is required';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please fill in all required fields in the outline.',
            });
            return;
        }
        // if (!user) {
        //     toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to generate a course.' });
        //     return;
        //     return;
        // }

        if (!skipCheck) {
            try {
                const status = await getLowCreditStatus('COURSE_GENERATION');
                if (status && status.status === 'BLOCK') {
                    setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
                    return;
                }
                if (status && status.status === 'WARN') {
                    setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
                    setPendingAction('GENERATE_COURSE');
                    return;
                }
            } catch (error) {
                console.error("Failed to check credit status", error);
            }
        }

        setIsGenerating(true);
        setGeneratedCourseId(null);

        try {
            toast({ title: 'Generating Full Course ...', description: 'The AI is creating your course based on the outline. This may take a few moments.' });

            // Extract text and URLs from contentSources
            const textSources = contentSources.filter((s): s is { type: 'text', data: string, name: string } => s.type === 'text');
            const combinedText = textSources.map(s => s.data).join('\n\n');

            const urlSources = contentSources.filter((s): s is { type: 'url', data: string, name: string } => s.type === 'url');
            const urlsArray = urlSources.map(s => s.data);

            // Build the request body
            const requestBody = {
                metadata: {
                    title: courseTitle,
                    description: courseDescription || undefined,
                    audience: courseAudience || undefined,
                    goal: courseGoal || undefined,
                    fileIds: contentData?.fileIds || undefined,
                    text: combinedText || undefined,
                    summarizedExtractedText: contentData?.summarizedExtractedText || undefined,
                    urls: urlsArray.length > 0 ? urlsArray : undefined,
                    sessionId: sessionId || undefined,
                },
                outline: {
                    lessons: generatedOutline.lessons || [],
                },
                questionsPerLesson: numberOfQuestions || undefined,
                generateImages: true, // Default to true as per API spec
            };

            // Call the API
            const response: any = await generateFullCourseApi(requestBody);

            // Handle response - check if it's wrapped in data property
            const courseData = response?.data || response;
            const courseId = courseData?.id || courseData?.courseId;

            if (courseId) {
                setGeneratedCourseId(courseId);
            }

            toast({ title: 'Assembling Your Course ...', description: `${response?.data?.message || 'Finalizing the course structure.'}` });
            nextStep();

        } catch (error) {
            let description =
                'The AI failed to generate the course. Please try again.';

            if (error instanceof Error) {
                try {
                    // If err.message is a JSON string, parse it
                    const parsed = JSON.parse(error?.message) || error?.message;
                    if (parsed?.error || parsed?.message) {
                        description = parsed?.error || parsed.message;
                    } else if (typeof parsed === "string") {
                        description = parsed;
                    }
                } catch {
                    // If not JSON, use as is
                    description = error.message;
                }
            }
            toast({
                variant: 'destructive',
                title: 'Generation Failed',
                description: description
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAddLesson = () => {
        if (!generatedOutline) return;
        const newLesson = { title: 'New Lesson', description: 'A new lesson description.' };
        setGeneratedOutline({
            ...generatedOutline,
            lessons: [...generatedOutline.lessons, newLesson]
        });
    };

    const handleDeleteLesson = (index: number) => {
        if (!generatedOutline) return;
        const newLessons = generatedOutline.lessons.filter((_: any, i: any) => i !== index);
        setGeneratedOutline({
            ...generatedOutline,
            lessons: newLessons
        });
    };

    const handleSaveLessonEdit = () => {
        if (!generatedOutline || !editingLesson) return;
        setEditLessonError(null);
        if (!editingLesson.title.trim()) {
            setEditLessonError("Lesson title is required");
            return;
        }
        const newLessons = [...generatedOutline.lessons];
        newLessons[editingLesson.index] = { title: editingLesson.title, description: editingLesson.description };
        setGeneratedOutline({
            ...generatedOutline,
            lessons: newLessons
        });
        setEditingLesson(null);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (active.id !== over?.id && generatedOutline) {
            const oldIndex = active.id as number;
            const newIndex = over!.id as number;

            setGeneratedOutline((outline: any) => {
                if (!outline) return null;
                const newLessons = arrayMove(outline.lessons, oldIndex, newIndex);
                return { ...outline, lessons: newLessons };
            });
        }
    }


    const handleEditCourse = () => {
        if (!generatedCourseId) return;
        router.push(`/courses/${generatedCourseId}`);
    };

    const nextStep = () => {
        setErrors({});
        setStep(s => Math.min(s + 1, 4));
    };
    const prevStep = () => {
        setErrors({});
        setStep(s => Math.max(s - 1, 1));
    };

    const Stepper = () => {
        const steps = ["Add Content", "Course Info", "Outline", "Generate"];
        return (
            <div className="mb-12 w-full max-w-3xl mx-auto">
                <div className="flex items-center">
                    {steps.map((stepName, index) => (
                        <React.Fragment key={index}>
                            <div className="flex flex-col items-center">
                                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold", step >= index + 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{index + 1}</div>
                                <p className={cn("mt-2 text-sm text-center", step >= index + 1 && "font-semibold text-primary")}>{stepName}</p>
                            </div>
                            {index < steps.length - 1 && <div className={cn("flex-1 h-1 mx-4", step > index + 1 ? "bg-primary" : "bg-muted")}></div>}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="p-4 md:p-8">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                    Generate Course with AI
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    Instantly convert your documents, articles, and raw text into a fully-structured course.
                </p>
            </div>

            <Stepper />

            <LowCreditModal
                isOpen={lowCreditState.isOpen}
                onClose={() => {
                    setLowCreditState(prev => ({ ...prev, isOpen: false }));
                    setPendingAction(null);
                }}
                type={lowCreditState.type}
                balance={lowCreditState.balance}
                onConfirm={() => {
                    setLowCreditState(prev => ({ ...prev, isOpen: false }));
                    if (pendingAction === 'GENERATE_COURSE_METADATA') {
                        proceedWithMetadataGeneration();
                    } else if (pendingAction === 'GENERATE_AI_TEXT') {
                        executeGenerateText();
                    } else if (pendingAction === 'GENERATE_OUTLINE') {
                        handleGenerateOutline(true);
                    } else if (pendingAction === 'GENERATE_COURSE') {
                        handleGenerateCourse(true);
                    }
                    setPendingAction(null);
                }}
            />

            {step === 1 && (
                <>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 space-y-8">
                        <Card>
                            <CardHeader>
                                <CardTitle>Add Your Content Sources</CardTitle>
                                <CardDescription>Select files, add URLs, or paste text to be combined into a single course.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Label htmlFor="file-upload" className="text-base font-medium">Upload documents</Label>
                                            <Popover open={isInfoOpen} onOpenChange={setIsInfoOpen}>
                                                <PopoverTrigger asChild>
                                                    <button
                                                        className="text-muted-foreground hover:text-foreground transition-colors"
                                                        type="button"
                                                        onMouseEnter={() => setIsInfoOpen(true)}
                                                        onMouseLeave={() => setIsInfoOpen(false)}
                                                        aria-label="Show information about uploading documents"
                                                        title="Show information about uploading documents"
                                                    >
                                                        <Info className="h-4 w-4" />
                                                    </button>
                                                </PopoverTrigger>
                                                <PopoverContent
                                                    className="w-80 p-0"
                                                    align="start"
                                                    onMouseEnter={() => setIsInfoOpen(true)}
                                                    onMouseLeave={() => setIsInfoOpen(false)}
                                                >
                                                    <div className="flex items-center justify-between p-4 pb-2">
                                                        <h4 className="font-semibold leading-none">Upload documents</h4>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-6 w-6"
                                                            onClick={() => setIsInfoOpen(false)}
                                                            aria-label="Close upload documents information"
                                                            title="Close upload documents information"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    <div className="p-4 pt-2 space-y-3 text-sm">
                                                        <p className="text-muted-foreground">
                                                            AI Course Builder creates your course using content from your documents, supported links, or text input.
                                                        </p>

                                                        <div className="space-y-2">
                                                            <p className="font-medium text-foreground">Doc requirements:</p>
                                                            <ul className="list-disc pl-4 space-y-1.5 text-muted-foreground">
                                                                <li>Supported formats: PDF, DOCX, PPTX</li>
                                                                <li>Maximum file size: {formatBytes(MAX_FILE_SIZE)}</li>
                                                                <li>Maximum total file size: 200 MB</li>
                                                                <li>Maximum uploads: {MAX_FILES} documents</li>
                                                                <li>Maximum Characters: 200000 characters</li>
                                                            </ul>
                                                        </div>
                                                    </div>
                                                </PopoverContent>
                                            </Popover>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-md bg-muted font-medium ${contentSources.filter(s => s.type === 'file').length >= MAX_FILES ? 'text-destructive' : 'text-muted-foreground'}`}>
                                            Files: {contentSources.filter(s => s.type === 'file').length}/{MAX_FILES}
                                        </span>
                                    </div>

                                    <div
                                        className={cn(
                                            "group flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-300 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                                            isDraggingFile ? "border-primary bg-primary/5 hover:bg-primary/10" : "border-muted-foreground/25 hover:border-primary hover:bg-primary/5"
                                        )}
                                        onClick={() => fileInputRef.current?.click()}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                fileInputRef.current?.click();
                                            }
                                        }}
                                        onDragOver={handleDragOver}
                                        onDragEnter={handleDragEnter}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        role="button"
                                        tabIndex={0}
                                        aria-label="Upload documents. Press Enter or Space to choose files, or drag and drop files."
                                    >
                                        <UploadCloud className={cn("h-10 w-10 transition-transform duration-300 group-hover:scale-110 group-hover:text-primary", isDraggingFile ? "text-primary" : "text-muted-foreground")} />
                                        <p className="mt-4 text-sm font-medium text-foreground">Click to upload or drag and drop</p>
                                        <p className="text-xs text-muted-foreground">You can upload up to 5 files. Max 50 MB per file, 200 MB total. Supported formats: PDF, DOCX, PPTX.</p>
                                        <input
                                            ref={fileInputRef}
                                            id="file-upload"
                                            type="file"
                                            accept=".pdf,.docx,.pptx,.doc,.ppt"
                                            multiple
                                            className="hidden"
                                            onChange={handleFileChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="url-input">Add from URL</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="url-input"
                                            value={currentUrl}
                                            onChange={(e) => setCurrentUrl(e.target.value)}
                                            placeholder="https://example.com/article"
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
                                        />
                                        <Button type="button" variant="secondary" onClick={handleAddUrl}><span>Add URL</span></Button>
                                    </div>
                                    <p className="text-xs text-muted-foreground">You can add up to 5 URLs for content extraction.</p>
                                </div>

                                <Tabs defaultValue="paste" className="w-full min-h-[250px]">
                                    <TabsList className="grid w-full grid-cols-2">
                                        <TabsTrigger value="paste">Paste Text</TabsTrigger>
                                        <TabsTrigger value="generate">Generate with AI</TabsTrigger>
                                    </TabsList>
                                    <TabsContent value="paste">
                                        <div className="space-y-2 relative">
                                            <Label htmlFor="text-input" className="sr-only">Paste Text</Label>
                                            <div className="relative">
                                                <Textarea
                                                    id="text-input"
                                                    value={currentText}
                                                    onChange={(e) => setCurrentText(e.target.value)}
                                                    placeholder="Paste your text content here..."
                                                    rows={5}
                                                    className="pb-6"
                                                />
                                                <div className="absolute bottom-2 right-2 text-xs text-muted-foreground bg-background/80 px-1 rounded pointer-events-none">
                                                    {currentText.length} characters
                                                </div>
                                            </div>
                                            <div className="flex justify-end">
                                                <Button type="button" variant="secondary" onClick={handleAddText}>Add Text</Button>
                                            </div>
                                        </div>
                                    </TabsContent>
                                    <TabsContent value="generate">
                                        <div className="space-y-2">
                                            <Label htmlFor="ai-prompt-input" className='text-label'>AI Prompt</Label>
                                            <Textarea
                                                id="ai-prompt-input"
                                                value={aiPrompt}
                                                onChange={(e) => setAiPrompt(e.target.value)}
                                                placeholder="e.g. 'Write a short introduction to quantum physics'"
                                                rows={5}
                                            />
                                            <div className="flex justify-end">
                                                <Button variant={"secondary"} type="button" onClick={handleGenerateText} disabled={isGeneratingText || (!aiPrompt.trim() && !currentText.trim())}>
                                                    {isGeneratingText ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                                    {isGeneratingText ? 'Generating...' : 'Generate Text'}
                                                </Button>
                                            </div>
                                            {generatedText && (
                                                <div className="space-y-2 pt-4">
                                                    <Label htmlFor="generated-text">Generated Text</Label>
                                                    <div className="border rounded-md">
                                                        <TinyMCEEditor
                                                            id='generated-text'
                                                            tinymceScriptSrc="/tinymce/tinymce.min.js"
                                                            value={generatedText}
                                                            disabled={true}
                                                            init={{
                                                                license_key: "gpl",
                                                                height: 400,
                                                                max_height: 600,
                                                                menubar: false,
                                                                statusbar: false,
                                                                branding: false,
                                                                plugins: ["lists", "link", "code"],
                                                                toolbar: false,
                                                                placeholder: "AI generated text will appear here...",
                                                                content_style: `
                                                                    body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }
                                                                `,
                                                                setup: (editor) => {
                                                                    editor.on('Init', () => {
                                                                        const doc = editor.getDoc();
                                                                        const head = doc.head;

                                                                        // Config script
                                                                        const configScript = doc.createElement('script');
                                                                        configScript.type = 'text/javascript';
                                                                        configScript.text = `
                                                                            window.MathJax = {
                                                                                tex: {
                                                                                    inlineMath: [['\\\\(', '\\\\)']],
                                                                                    displayMath: [['\\\\[', '\\\\]']]
                                                                                },
                                                                                options: {
                                                                                    ignoreHtmlClass: 'novtypeset',
                                                                                    processHtmlClass: 'math-tex'
                                                                                }
                                                                            };
                                                                        `;
                                                                        head.appendChild(configScript);

                                                                        // Loader script
                                                                        const loaderScript = doc.createElement('script');
                                                                        loaderScript.id = 'mathjax-script';
                                                                        loaderScript.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
                                                                        loaderScript.async = true;
                                                                        head.appendChild(loaderScript);
                                                                    });

                                                                    editor.on('SetContent', () => {
                                                                        const win: any = editor.getWin();
                                                                        if (win && win.MathJax && win.MathJax.typesetPromise) {
                                                                            win.MathJax.typesetPromise().catch((err: any) => console.log('MathJax typeset error:', err));
                                                                        }
                                                                    });
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                    <div className="flex justify-end">
                                                        <Button variant={"secondary"} type="button" size="sm" onClick={handleAddGeneratedTextAsSource}>
                                                            <PlusCircle className="mr-2 h-4 w-4" />
                                                            Add as Source
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="lg:col-span-1 sticky top-24">
                        <ContentSourceList
                            sources={contentSources}
                            onRemove={handleRemoveSource}
                            onSelect={setSelectedSource}
                            totalUserTextChars={totalUserTextChars}
                            maxUserTextChars={MAX_USER_TEXT_CHARS}
                        />
                    </div>
                </div>
                <div className="flex justify-end mt-8">
                    <Button variant={"secondary"} onClick={handleNextFromAddContent} disabled={contentSources.length === 0 || isLoadingMetadata}>
                        {isLoadingMetadata ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Generating Metadata...
                            </>
                        ) : (
                            <>
                                Next: Course Information <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                        )}
                    </Button>
                </div>
                </>
            )}

            {step === 2 && (
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Course Information</CardTitle>
                            <CardDescription>Provide the basic details for your course.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="course-title" className='text-label'>Course Title <span className="text-destructive">*</span></Label>
                                <Input
                                    id="course-title"
                                    value={courseTitle}
                                    onChange={(e) => {
                                        setCourseTitle(e.target.value);
                                        if (e.target.value.trim()) setErrors(prev => ({ ...prev, title: "" }));
                                    }}
                                    placeholder="e.g. Introduction to Project Management"
                                    className={errors.title ? "border-destructive" : ""}
                                />
                                {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="course-description" className='text-label'>Describe your course <span className="text-destructive">*</span></Label>
                                <Textarea
                                    id="course-description"
                                    value={courseDescription}
                                    onChange={(e) => {
                                        setCourseDescription(e.target.value);
                                        if (e.target.value.trim()) setErrors(prev => ({ ...prev, description: "" }));
                                    }}
                                    placeholder="e.g. A comprehensive guide for beginners to learn the fundamentals of project management."
                                    rows={3}
                                    className={errors.description ? "border-destructive" : ""}
                                />
                                {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="course-audience" className='text-label'>Course Audience <span className="text-destructive">*</span></Label>
                                <Textarea
                                    id="course-audience"
                                    value={courseAudience}
                                    onChange={(e) => {
                                        setCourseAudience(e.target.value);
                                        if (e.target.value.trim()) setErrors(prev => ({ ...prev, audience: "" }));
                                    }}
                                    placeholder="e.g. Beginners with no prior experience, senior marketing managers"
                                    rows={2}
                                    className={errors.audience ? "border-destructive" : ""}
                                />
                                {errors.audience && <p className="text-xs text-destructive">{errors.audience}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="course-goal" className='text-label'>Course Goal <span className="text-destructive">*</span></Label>
                                <div className={errors.goal ? "border rounded-md border-destructive" : ""}>
                                    <TinyMCEEditor
                                        id="course-goal"
                                        tinymceScriptSrc="/tinymce/tinymce.min.js"
                                        value={courseGoal}
                                        onEditorChange={(content) => {
                                            setCourseGoal(content);
                                            if (content.trim()) setErrors(prev => ({ ...prev, goal: "" }));
                                        }}
                                        init={{
                                            license_key: "gpl",
                                            height: 300,
                                            max_height: 300,
                                            menubar: false,
                                            statusbar: false,
                                            branding: false,
                                            plugins: ["lists"],
                                            toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                                            placeholder: "New text block. Edit this content.",
                                            content_style:
                                                'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                                        }}
                                    />
                                </div>
                                {errors.goal && <p className="text-xs text-destructive">{errors.goal}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="course-language" className='text-label'>Course Language</Label>
                                <Input
                                    id="course-language"
                                    name="course-language"
                                    className='hidden'
                                />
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
                            <div className="space-y-2">
                                <Label htmlFor="course-type" className='text-label'>Course Type</Label>
                                <Input
                                    id="course-type"
                                    name="course-type"
                                    className='hidden'
                                />
                                <Select value={courseType} onValueChange={setCourseType}>
                                    <SelectTrigger id="course-type">
                                        <SelectValue placeholder="Select a type (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Product Training">Product Training</SelectItem>
                                        <SelectItem value="Compliance">Compliance</SelectItem>
                                        <SelectItem value="Onboarding">Onboarding</SelectItem>
                                        <SelectItem value="Sales Enablement">Sales Enablement</SelectItem>
                                        <SelectItem value="Customer Education">Customer Education</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {courseType === 'Other' && (
                                <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                                    <Label htmlFor="custom-course-type" className='text-label'>Specify Course Type</Label>
                                    <Input
                                        id="custom-course-type"
                                        value={customCourseType}
                                        onChange={(e) => setCustomCourseType(e.target.value)}
                                        placeholder="e.g. Software Engineering Fundamentals"
                                    />
                                </div>
                            )}
                            <div className="space-y-2">
                                <Label htmlFor="course-tone" className='text-label'>Tone &amp; Style Preference</Label>
                                <Input
                                    id="course-tone"
                                    name="course-tone"
                                    className='hidden'
                                />
                                <Select value={courseTone} onValueChange={setCourseTone}>
                                    <SelectTrigger id="course-tone">
                                        <SelectValue placeholder="Select a tone (optional)" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="formal">Formal</SelectItem>
                                        <SelectItem value="conversational">Conversational</SelectItem>
                                        <SelectItem value="customer-facing">Customer-Facing</SelectItem>
                                        <SelectItem value="internal">Internal Training</SelectItem>
                                        <SelectItem value="technical">Technical</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="number-of-lessons" className='text-label'>Desired Number of Lessons <span className="text-destructive">*</span></Label>
                                    <Input
                                        id="number-of-lessons"
                                        type="number"
                                        min={1}
                                        max={12}
                                        step={1}
                                        value={numberOfLessons || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (!value) {
                                                setNumberOfLessons(undefined);
                                                setErrors(prev => ({ ...prev, numberOfLessons: "" }));
                                                return;
                                            }
                                            const numValue = parseInt(value, 10);
                                            if (isNaN(numValue) || numValue <= 0) {
                                                setErrors(prev => ({ ...prev, numberOfLessons: "Please enter a positive number" }));
                                                return;
                                            }
                                            if (numValue > 12) {
                                                toast({
                                                    variant: 'destructive',
                                                    title: 'Invalid Number of Lessons',
                                                    description: 'Maximum number of lessons is 12.',
                                                });
                                                setNumberOfLessons(12);
                                                setErrors(prev => ({ ...prev, numberOfLessons: "" }));
                                                return;
                                            }
                                            setNumberOfLessons(numValue);
                                            setErrors(prev => ({ ...prev, numberOfLessons: "" }));
                                        }}
                                        onKeyDown={(e) => {
                                            // Prevent negative sign, decimal point, and 'e' (scientific notation)
                                            if (e.key === '-' || e.key === '.' || e.key === 'e' || e.key === 'E') {
                                                e.preventDefault();
                                            }
                                        }}
                                        placeholder="e.g. 5"
                                        className={errors.numberOfLessons ? "border-destructive" : ""}
                                    />
                                    {errors.numberOfLessons && <p className="text-xs text-destructive">{errors.numberOfLessons}</p>}
                                    <p className="text-xs text-muted-foreground">Maximum 12 lessons</p>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="number-of-questions" className='text-label'>Questions per Lesson <span className="text-destructive">*</span></Label>
                                    <Input
                                        id="number-of-questions"
                                        type="number"
                                        min={1}
                                        step={1}
                                        value={numberOfQuestions || ''}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            if (!value) {
                                                setNumberOfQuestions(undefined);
                                                setErrors(prev => ({ ...prev, numberOfQuestions: "" }));
                                                return;
                                            }
                                            const numValue = parseInt(value, 10);
                                            if (isNaN(numValue) || numValue <= 0) {
                                                setErrors(prev => ({ ...prev, numberOfQuestions: "Please enter a positive number" }));
                                                return;
                                            }
                                            setNumberOfQuestions(numValue);
                                            setErrors(prev => ({ ...prev, numberOfQuestions: "" }));
                                        }}
                                        onKeyDown={(e) => {
                                            // Prevent negative sign, decimal point, and 'e' (scientific notation)
                                            if (e.key === '-' || e.key === '.' || e.key === 'e' || e.key === 'E') {
                                                e.preventDefault();
                                            }
                                        }}
                                        placeholder="e.g. 3"
                                        className={errors.numberOfQuestions ? "border-destructive" : ""}
                                    />
                                    {errors.numberOfQuestions && <p className="text-xs text-destructive">{errors.numberOfQuestions}</p>}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                    <div className="flex justify-between mt-8">
                        <Button variant="outline" onClick={prevStep}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                        </Button>
                        <Button variant={"secondary"} onClick={() => handleGenerateOutline(false)} disabled={isGenerating}>
                            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ListOrdered className="mr-2 h-4 w-4" />}
                            {isGenerating ? 'Generating Outline ...' : 'Next: Generate Outline'}
                        </Button>
                    </div>
                </div>
            )}

            {step === 3 && (
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle>Generated Course Outline</CardTitle>
                            <CardDescription>Review and edit the generated outline. You can go back to make changes or proceed to generate the full course.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {generatedOutline ? (
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="outline-title" className='text-label'>Course Title <span className="text-destructive">*</span></Label>
                                        <Input
                                            id="outline-title"
                                            value={generatedOutline.title}
                                            onChange={(e) => {
                                                setGeneratedOutline({ ...generatedOutline, title: e.target.value });
                                                if (e.target.value.trim()) setErrors(prev => ({ ...prev, outlineTitle: "" }));
                                            }}
                                            className={cn("text-lg font-bold h-auto py-2", errors.outlineTitle ? "border-destructive" : "")}
                                        />
                                        {errors.outlineTitle && <p className="text-xs text-destructive">{errors.outlineTitle}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="outline-description" className='text-label'>Course Overview <span className="text-destructive">*</span></Label>
                                        <Textarea
                                            id="outline-description"
                                            value={generatedOutline.description}
                                            onChange={(e) => {
                                                setGeneratedOutline({ ...generatedOutline, description: e.target.value });
                                                if (e.target.value.trim()) setErrors(prev => ({ ...prev, outlineDescription: "" }));
                                            }}
                                            rows={3}
                                            className={errors.outlineDescription ? "border-destructive" : ""}
                                        />
                                        {errors.outlineDescription && <p className="text-xs text-destructive">{errors.outlineDescription}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="outline-goal" className='text-label'>Goals <span className="text-destructive">*</span></Label>
                                        <div className={errors.outlineGoal ? "border rounded-md border-destructive" : ""}>
                                            <TinyMCEEditor
                                                id="outline-goal"
                                                tinymceScriptSrc="/tinymce/tinymce.min.js"
                                                value={courseGoal}
                                                onEditorChange={(content) => {
                                                    setCourseGoal(content);
                                                    if (content.trim()) setErrors(prev => ({ ...prev, outlineGoal: "" }));
                                                }}
                                                init={{
                                                    license_key: "gpl",
                                                    height: 300,
                                                    max_height: 300,
                                                    menubar: false,
                                                    statusbar: false,
                                                    branding: false,
                                                    plugins: ["lists"],
                                                    toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                                                    placeholder: "New text block. Edit this content.",
                                                    content_style:
                                                        'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                                                }}
                                            />
                                        </div>
                                        {errors.outlineGoal && <p className="text-xs text-destructive">{errors.outlineGoal}</p>}
                                    </div>

                                    <h4 className="font-semibold pt-4">Lessons</h4>
                                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                        <SortableContext items={generatedOutline.lessons.map((_: any, i: any) => i)} strategy={verticalListSortingStrategy}>
                                            <div className="space-y-2">
                                                {generatedOutline.lessons.map((lesson: any, index: any) => (
                                                    <SortableLessonItem
                                                        key={index}
                                                        index={index}
                                                        lesson={lesson}
                                                        onEdit={() => setEditingLesson({ index, ...lesson })}
                                                        onDelete={() => handleDeleteLesson(index)}
                                                    />
                                                ))}
                                            </div>
                                        </SortableContext>
                                    </DndContext>

                                    <Button variant="secondary" size="sm" onClick={handleAddLesson}>
                                        <PlusCircle className="mr-2 h-4 w-4" /> Add Lesson
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-center p-8 text-muted-foreground">
                                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                                    <p>Generating outline ...</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    <div className="flex justify-between mt-8">
                        <Button variant="outline" onClick={prevStep} disabled={isGenerating}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                        </Button>
                        <Button
                            variant={"secondary"}
                            size="lg"
                            onClick={() => handleGenerateCourse()}
                            disabled={isGenerating || !generatedOutline}
                        >
                            {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5" />}
                            {isGenerating ? 'Generating Course ...' : 'Generate Full Course'}
                        </Button>
                    </div>
                </div>
            )}

            {step === 4 && (
                <Card className="mt-8 border-primary">
                    <CardHeader className="text-center">
                        <div className="mx-auto bg-green-100 rounded-full p-2 w-fit mb-2">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                        <CardTitle>Course Generation Started!</CardTitle>
                        <CardDescription>Your will receive an email notification when it&apos;s ready.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex justify-center gap-4">
                        {/* <Button onClick={handleEditCourse} variant="secondary">
                            <Edit className="mr-2 h-4 w-4" />
                            View/Edit Course
                        </Button> */}
                        <Button variant={"secondary"} onClick={() => router.push('/courses')}>
                            Go to Courses
                        </Button>
                    </CardContent>
                </Card>
            )}


            <Sheet open={!!selectedSource} onOpenChange={(open) => !open && setSelectedSource(null)}>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle className="truncate" title={selectedSource?.name}>{selectedSource?.name}</SheetTitle>
                        <SheetDescription>Details for the selected content source.</SheetDescription>
                    </SheetHeader>
                    <div className="py-4">
                        <ContentSourceDetail source={selectedSource} />
                    </div>
                </SheetContent>
            </Sheet>

            <Sheet open={!!editingLesson} onOpenChange={(open) => {
                if (!open) {
                    setEditingLesson(null);
                    setEditLessonError(null);
                }
            }}>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>Edit Lesson Outline</SheetTitle>
                    </SheetHeader>
                    <div className="py-4 space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-lesson-title">Lesson Title</Label>
                            <Input id="edit-lesson-title" value={editingLesson?.title || ''} 
                                onChange={(e) => {
                                    setEditingLesson(prev => prev && { ...prev, title: e.target.value });
                                    if (editLessonError) setEditLessonError(null);
                                }}
                                aria-invalid={!!editLessonError}
                                aria-describedby={editLessonError ? "edit-lesson-error" : undefined}
                                className={editLessonError ? "border-destructive focus-visible:ring-destructive" : ""}
                            />
                            {editLessonError && (
                                <p id="edit-lesson-error" className="text-sm text-red-700 font-semibold mt-1" role="alert">
                                    {editLessonError}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-lesson-description">Lesson Description</Label>
                            <Textarea id="edit-lesson-description" value={editingLesson?.description || ''} onChange={(e) => setEditingLesson(prev => prev && { ...prev, description: e.target.value })} rows={4} />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setEditingLesson(null)}>Cancel</Button>
                            <Button onClick={handleSaveLessonEdit}>Save</Button>
                        </div>
                    </div>
                </SheetContent>
            </Sheet>

        </div>
    );
}

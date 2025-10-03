
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lesson, Block, QuizQuestion, Course, Module, QuizQuestionType } from '@/types/course';
import { getCourseById } from '@/store/feature/api/courses';
import { getModulesByCourseId } from '@/store/feature/api/modules';
import { getLessonsByModuleId } from '@/store/feature/api/lessons';
import { getBlocksByLesson } from '@/store/feature/api/blocks';
import { getFileObjectUrl } from '@/store/feature/api/files';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { ArrowLeft, CheckCircle, XCircle, Download, FileDown, FileJson2 } from 'lucide-react';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { exportToScorm12 } from '@/lib/scorm';
import { exportToXapi } from '@/lib/xapi';
import { useToast } from '@/hooks/use-toast';
import { Editor as TinyMCEEditor } from '@tinymce/tinymce-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// NOTE: This BlockRenderer is duplicated from the lesson preview page.
// In a real app, this would be a shared component.
function BlockRenderer({ block }: { block: Block }) {
    switch (block.type) {
        case 'title':
            return <h1 className="text-4xl font-bold text-foreground mb-4">{block.content}</h1>;
        case 'text':
            return (
                <div className="mb-6">
                    <TinyMCEEditor
                        tinymceScriptSrc="/tinymce/tinymce.min.js"
                        value={String(block.content || '')}
                        disabled
                        init={{
                            license_key: 'gpl',
                            menubar: false,
                            statusbar: false,
                            branding: false,
                            readonly: false,
                            plugins: ['autolink', 'lists'],
                            toolbar: false,
                            content_style:
                                'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, \"Apple Color Emoji\", \"Segoe UI Emoji\"; font-size:18px; line-height:1.7 }',
                        }}
                    />
                </div>
            );
        case 'heading-text':
            return (
                <div className="mb-6">
                    <h2 className="text-3xl font-bold mb-2">{block.content.heading}</h2>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                </div>
            );
        case 'quote':
            return (
                <blockquote className="border-l-4 border-primary pl-4 my-6">
                    <p className="text-xl italic">"{block.content.text}"</p>
                    <footer className="mt-2 text-base text-muted-foreground">- {block.content.author}</footer>
                </blockquote>
            );
        case 'two-column-text':
            return (
                <div className="grid md:grid-cols-2 gap-8 mb-6">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.column1}</p>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.column2}</p>
                </div>
            );
        case 'three-column-text':
            return (
                <div className="grid md:grid-cols-3 gap-8 mb-6">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.column1}</p>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.column2}</p>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.column3}</p>
                </div>
            );
        case 'summary':
            return (
                <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground my-6">
                    <p>{block.content.summary}</p>
                </blockquote>
            );
        case 'image':
            return (
                <div className="relative aspect-video my-6 rounded-lg overflow-hidden">
                    <Image src={block.content.url} alt={block.content.alt} fill className="object-cover" />
                </div>
            );
        case 'two-column-image':
            return (
                <div className="grid grid-cols-2 gap-4 my-6">
                    {block.content.images.map((img: { url: string, alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            <Image src={img.url} alt={img.alt} fill className="object-cover" />
                        </div>
                    ))}
                </div>
            );
        case 'three-column-image':
            return (
                <div className="grid grid-cols-3 gap-4 my-6">
                    {block.content.images.map((img: { url: string, alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            <Image src={img.url} alt={img.alt} fill className="object-cover" />
                        </div>
                    ))}
                </div>
            );
        case 'image-text-bottom':
            return (
                <div className="my-6 space-y-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-cover" />
                    </div>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                </div>
            );
        case 'text-image-bottom':
            return (
                <div className="my-6 space-y-4">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-cover" />
                    </div>
                </div>
            );
        case 'image-text-right':
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-cover" />
                    </div>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                </div>
            );
        case 'text-image-left':
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-cover" />
                    </div>
                </div>
            );
        case 'video':
            return (
                <div className="my-6 aspect-video">
                    <video src={block.content.url} controls className="w-full h-full rounded-lg" />
                </div>
            );
        case 'two-column-video':
            return (
                <div className="grid grid-cols-2 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            <video src={vid.url} controls className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
            );
        case 'three-column-video':
            return (
                <div className="grid grid-cols-3 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            <video src={vid.url} controls className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
            );
        case 'video-text-bottom':
            return (
                <div className="my-6 space-y-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                    </div>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                </div>
            );
        case 'text-video-bottom':
            return (
                <div className="my-6 space-y-4">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                    </div>
                </div>
            );
        case 'video-text-right':
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                    </div>
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                </div>
            );
        case 'text-video-left':
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <p className="text-lg leading-relaxed whitespace-pre-wrap">{block.content.text}</p>
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                    </div>
                </div>
            );
        case 'quiz':
            return <QuizRenderer questions={block.content} />;
        default:
            return null;
    }
}

type AnswerState = Record<string, string | string[]>;

function QuizRenderer({ questions }: { questions: QuizQuestion[] }) {
    const [answers, setAnswers] = useState<AnswerState>({});
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        const initialAnswers: AnswerState = {};
        questions.forEach(q => {
            if (q.questionType === 'multiple-choice') {
                initialAnswers[q.id] = [];
            } else {
                initialAnswers[q.id] = '';
            }
        });
        setAnswers(initialAnswers);
    }, [questions]);

    const handleAnswerChange = (questionId: string, value: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: value }));
    };

    const handleMultiChoiceChange = (questionId: string, option: string, isChecked: boolean) => {
        setAnswers(prev => {
            const currentAnswers = (prev[questionId] as string[] | undefined) || [];
            let newAnswers: string[];
            if (isChecked) {
                newAnswers = [...currentAnswers, option];
            } else {
                newAnswers = currentAnswers.filter(a => a !== option);
            }
            return { ...prev, [questionId]: newAnswers };
        });
    };

    const handleSubmit = () => {
        setSubmitted(true);
    };

    const handleReset = () => {
        const initialAnswers: AnswerState = {};
        questions.forEach(q => {
            if (q.questionType === 'multiple-choice') {
                initialAnswers[q.id] = [];
            } else {
                initialAnswers[q.id] = '';
            }
        });
        setAnswers(initialAnswers);
        setSubmitted(false);
    }

    const allAnswered = questions.every(q => {
        const answer = answers[q.id];
        if (q.questionType === 'multiple-choice') {
            return Array.isArray(answer) && answer.length > 0;
        }
        return !!answer;
    });

    const isCorrect = (q: QuizQuestion, answer: string | string[]): boolean => {
        if (q.questionType === 'multiple-choice') {
            const correctAnswers = q.answer as string[];
            const selectedAnswers = answer as string[];
            return correctAnswers.length === selectedAnswers.length && correctAnswers.every(a => selectedAnswers.includes(a));
        }
        if (q.questionType === 'fill-in-the-blanks') {
            return (answer as string).toLowerCase() === (q.answer as string).toLowerCase();
        }
        return answer === q.answer;
    };

    return (
        <Card className="my-8">
            <CardHeader>
                <CardTitle>Quiz Time!</CardTitle>
                <CardDescription>Test your knowledge with the questions below.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {questions.map((q, index) => (
                    <div key={q.id}>
                        <Label className="font-semibold text-base block mb-4">{index + 1}. {q.question.replace('___', '______')}</Label>

                        {q.questionType === 'single-choice' && q.options &&
                            <RadioGroup value={answers[q.id] as string} onValueChange={(value) => handleAnswerChange(q.id, value)} disabled={submitted}>
                                {q.options.map((option, optIndex) => {
                                    const isSelected = answers[q.id] === option;
                                    const isAnswerCorrect = q.answer === option;
                                    return (
                                        <div key={optIndex} className={cn("flex items-center space-x-3 p-3 rounded-md transition-colors", submitted && isAnswerCorrect && "bg-green-100 dark:bg-green-900/30", submitted && isSelected && !isAnswerCorrect && "bg-red-100 dark:bg-red-900/30")}>
                                            <RadioGroupItem value={option} id={`${q.id}-${optIndex}`} />
                                            <Label htmlFor={`${q.id}-${optIndex}`} className="font-normal flex-1 cursor-pointer">{option}</Label>
                                            {submitted && isSelected && isAnswerCorrect && <CheckCircle className="h-5 w-5 text-green-600" />}
                                            {submitted && isSelected && !isAnswerCorrect && <XCircle className="h-5 w-5 text-red-600" />}
                                        </div>
                                    )
                                })}
                            </RadioGroup>
                        }

                        {q.questionType === 'multiple-choice' && q.options &&
                            <div className="space-y-2">
                                {q.options.map((option, optIndex) => {
                                    const isSelected = (answers[q.id] as string[])?.includes(option);
                                    const isAnswerCorrect = (q.answer as string[])?.includes(option);
                                    return (
                                        <div key={optIndex} className={cn("flex items-center space-x-3 p-3 rounded-md transition-colors", submitted && isAnswerCorrect && "bg-green-100 dark:bg-green-900/30", submitted && isSelected && !isAnswerCorrect && "bg-red-100 dark:bg-red-900/30")}>
                                            <Checkbox id={`${q.id}-${optIndex}`} checked={isSelected} onCheckedChange={(checked) => handleMultiChoiceChange(q.id, option, !!checked)} disabled={submitted} />
                                            <Label htmlFor={`${q.id}-${optIndex}`} className="font-normal flex-1 cursor-pointer">{option}</Label>
                                            {submitted && isSelected && isAnswerCorrect && <CheckCircle className="h-5 w-5 text-green-600" />}
                                            {submitted && isSelected && !isAnswerCorrect && <XCircle className="h-5 w-5 text-red-600" />}
                                        </div>
                                    )
                                })}
                            </div>
                        }

                        {q.questionType === 'true-false' && q.options &&
                            <RadioGroup value={answers[q.id] as string} onValueChange={(value) => handleAnswerChange(q.id, value)} disabled={submitted}>
                                {q.options.map((option, optIndex) => {
                                    const isSelected = answers[q.id] === option;
                                    const isAnswerCorrect = q.answer === option;
                                    return (
                                        <div key={optIndex} className={cn("flex items-center space-x-3 p-3 rounded-md transition-colors", submitted && isAnswerCorrect && "bg-green-100 dark:bg-green-900/30", submitted && isSelected && !isAnswerCorrect && "bg-red-100 dark:bg-red-900/30")}>
                                            <RadioGroupItem value={option} id={`${q.id}-${optIndex}`} />
                                            <Label htmlFor={`${q.id}-${optIndex}`} className="font-normal flex-1 cursor-pointer">{option}</Label>
                                            {submitted && isSelected && isAnswerCorrect && <CheckCircle className="h-5 w-5 text-green-600" />}
                                            {submitted && isSelected && !isAnswerCorrect && <XCircle className="h-5 w-5 text-red-600" />}
                                        </div>
                                    )
                                })}
                            </RadioGroup>
                        }

                        {q.questionType === 'fill-in-the-blanks' &&
                            <Input value={answers[q.id] as string} onChange={(e) => handleAnswerChange(q.id, e.target.value)} disabled={submitted} className={cn(submitted && !isCorrect(q, answers[q.id]) && "border-red-500", submitted && isCorrect(q, answers[q.id]) && "border-green-500")} />
                        }

                        {submitted && !isCorrect(q, answers[q.id]) && (
                            <p className="text-sm mt-2 text-primary">Correct Answer: {Array.isArray(q.answer) ? q.answer.join(', ') : q.answer}</p>
                        )}
                    </div>
                ))}
                <div className="flex gap-2 mt-6">
                    <Button onClick={handleSubmit} disabled={!allAnswered || submitted}>Check Answers</Button>
                    {submitted && <Button variant="outline" onClick={handleReset}>Try Again</Button>}
                </div>
            </CardContent>
        </Card>
    );
}


type PreviewLesson = { id: string; title: string; moduleId: string; blocks: Block[] };
type PreviewModule = { id: string; title: string; courseId: string; lessons: PreviewLesson[] };

interface CourseInfo {
    course: Course;
    modules: PreviewModule[];
}

export default function CoursePreviewPage() {
    const params = useParams();
    const { courseId } = params;
    const { toast } = useToast();
    const [courseInfo, setCourseInfo] = useState<CourseInfo | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchCourseData = useCallback(async () => {
        if (typeof courseId === 'string') {
            setLoading(true);
            try {
                const courseMeta = await getCourseById(courseId as string);
                if (!courseMeta) {
                    setCourseInfo(null);
                    setLoading(false);
                    return;
                }

                const courseIdStr = courseId as string;
                const modulesDtos = await getModulesByCourseId(courseIdStr);
                const populatedModules = await Promise.all(
                    modulesDtos.map(async (moduleDto) => {
                        const lessonsDtos = await getLessonsByModuleId(moduleDto.id as string);
                        const lessons: PreviewLesson[] = await Promise.all(
                            lessonsDtos.map(async (lessonDto) => {
                                const serverBlocks = await getBlocksByLesson(lessonDto.id as string, { page: 0, size: 100, sortBy: 'orderIndex', sortDir: 'asc' });
                                const normalizedBlocks: Block[] = serverBlocks.map((b: any) => {
                                    let parsed: any = b?.content;
                                    if (typeof parsed === 'string') {
                                        try { parsed = JSON.parse(parsed); } catch { parsed = {}; }
                                    }
                                    switch (b.type) {
                                        case 'TITLE':
                                            return { id: b.id, type: 'title', content: parsed?.text || '' } as Block;
                                        case 'TEXT':
                                            return { id: b.id, type: 'text', content: parsed?.text || '' } as Block;
                                        case 'SUMMARY':
                                            return { id: b.id, type: 'summary', content: { summary: parsed?.text || '' } } as Block;
                                        case 'IMAGE':
                                            return { id: b.id, type: 'image', content: { url: parsed?.fileUrl || '', alt: parsed?.altText || '', fileId: parsed?.fileId } } as Block;
                                        case 'VIDEO':
                                            return { id: b.id, type: 'video', content: { url: parsed?.fileUrl || '', title: parsed?.title || '', fileId: parsed?.fileId } } as Block;
                                        case 'QUIZ': {
                                            let questions: any[] = [];
                                            if (Array.isArray(parsed)) questions = parsed;
                                            else if (parsed && typeof parsed === 'object') {
                                                questions = [{ id: `q-${b.id}`, questionType: 'single-choice', question: parsed.question || '', options: parsed.options || [], answer: parsed.correctAnswer || '' }]
                                            }
                                            return { id: b.id, type: 'quiz', content: questions } as Block;
                                        }
                                        default:
                                            return { id: b.id, type: 'text', content: '' } as Block;
                                    }
                                });
                                const lesson: PreviewLesson = { id: lessonDto.id, moduleId: lessonDto.moduleId, title: lessonDto.title || '', blocks: normalizedBlocks } as any;
                                return lesson;
                            })
                        );
                        return { id: moduleDto.id, title: moduleDto.title, courseId: moduleDto.courseId, lessons } as PreviewModule;
                    })
                );

                const course: Course = { id: courseMeta.id, title: courseMeta.title || '', description: (courseMeta as any).description } as any;
                setCourseInfo({ course, modules: populatedModules });

                // Hydrate media previews where only fileId is present
                (async () => {
                    try {
                        const updatedModules: PreviewModule[] = await Promise.all(populatedModules.map(async (mod) => {
                            const updatedLessons = await Promise.all(mod.lessons.map(async (les) => {
                                const updatedBlocks = [...les.blocks];
                                let changed = false;
                                for (let i = 0; i < updatedBlocks.length; i++) {
                                    const blk: any = updatedBlocks[i];
                                    if (blk.type === 'image') {
                                        const fid = blk?.content?.fileId;
                                        if (fid && !blk?.content?.url) {
                                            try {
                                                const obj = await getFileObjectUrl(String(fid));
                                                blk.content = { ...(blk.content || {}), url: obj };
                                                changed = true;
                                            } catch { }
                                        }
                                    }
                                    if (blk.type === 'video') {
                                        const fid = blk?.content?.fileId;
                                        if (fid && !blk?.content?.url) {
                                            try {
                                                const obj = await getFileObjectUrl(String(fid));
                                                blk.content = { ...(blk.content || {}), url: obj };
                                                changed = true;
                                            } catch { }
                                        }
                                    }
                                }
                                return changed ? { ...les, blocks: updatedBlocks } : les;
                            }));
                            return { ...mod, lessons: updatedLessons };
                        }));
                        setCourseInfo({ course, modules: updatedModules });
                    } catch { }
                })();
            } catch (err) {
                console.error('Failed to load course preview data', err);
            }
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchCourseData();
    }, [fetchCourseData]);

    const handleDownloadScorm = async () => {
        if (!courseInfo) return;
        try {
            toast({ title: "Generating SCORM Package...", description: "This may take a moment." });
            await exportToScorm12(courseInfo.course.id);
        } catch (error) {
            console.error("SCORM export failed:", error);
            toast({ variant: "destructive", title: "Export Failed", description: "Could not generate SCORM package." });
        }
    };

    const handleDownloadXapi = async () => {
        if (!courseInfo) return;
        try {
            toast({ title: "Generating xAPI Package...", description: "This may take a moment." });
            await exportToXapi(courseInfo.course.id);
        } catch (error) {
            console.error("xAPI export failed:", error);
            toast({ variant: "destructive", title: "Export Failed", description: "Could not generate xAPI package." });
        }
    };

    const handleDownloadPdf = () => {
        window.print();
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto p-8 space-y-8">
                <Skeleton className="h-12 w-2/3" />
                <Skeleton className="h-8 w-1/3 mt-8" />
                <Skeleton className="h-10 w-3/4" />
                <div className="space-y-6 pt-4">
                    <Skeleton className="h-80 w-full" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-5/6" />
                </div>
            </div>
        );
    }

    if (!courseInfo) {
        return (
            <div className="flex h-screen items-center justify-center text-center">
                <div>
                    <h1 className="text-2xl font-bold">Course Not Found</h1>
                    <p className="text-muted-foreground">This course could not be found.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/courses">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Courses
                        </Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-sm print:hidden">
                <div className="container mx-auto p-4 flex items-center justify-between">
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/courses/${courseInfo.course.id}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Course Details
                        </Link>
                    </Button>
                    <TooltipProvider>
                        <div className="flex items-center gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span>
                                        <Button variant="outline" size="sm" onClick={handleDownloadPdf} disabled className="pointer-events-none">
                                            <FileDown className="mr-2 h-4 w-4" />
                                            PDF
                                        </Button>
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">Coming soon</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span>
                                        <Button variant="outline" size="sm" onClick={handleDownloadScorm} disabled className="pointer-events-none">
                                            <Download className="mr-2 h-4 w-4" />
                                            SCORM
                                        </Button>
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">Coming soon</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span>
                                        <Button variant="outline" size="sm" onClick={handleDownloadXapi} disabled className="pointer-events-none">
                                            <FileJson2 className="mr-2 h-4 w-4" />
                                            xAPI
                                        </Button>
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">Coming soon</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                </div>
            </header>
            <div className="container mx-auto flex gap-8">
                <aside className="hidden md:block w-80 py-8 print:hidden">
                    <div className="sticky top-24">
                        <h3 className="text-lg font-semibold mb-4">Course Navigation</h3>
                        <Accordion type="multiple" defaultValue={courseInfo.modules.map(m => m.id)} className="w-full">
                            {courseInfo.modules.map((module, moduleIndex) => (
                                <AccordionItem key={module.id} value={module.id} className="border-none">
                                    <AccordionTrigger className="py-2 text-base font-medium hover:no-underline">
                                        <a href={`#module-${module.id}`} className="hover:underline">
                                            Module {moduleIndex + 1}: {module.title}
                                        </a>
                                    </AccordionTrigger>
                                    <AccordionContent className="pl-4">
                                        <ol className="list-decimal list-inside space-y-2">
                                            {module.lessons.map((lesson) => (
                                                <li key={lesson.id} className="text-muted-foreground hover:text-foreground">
                                                    <a href={`#lesson-${lesson.id}`}>{lesson.title}</a>
                                                </li>
                                            ))}
                                        </ol>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </aside>
                <main className="flex-1 py-8">
                    <div className="mb-12">
                        <h1 className="text-5xl font-extrabold tracking-tight mb-2">{courseInfo.course.title}</h1>
                        <p className="text-xl text-muted-foreground">{courseInfo.course.description}</p>
                    </div>

                    {courseInfo.modules.map((module, moduleIndex) => (
                        <section key={module.id} id={`module-${module.id}`} className="mb-16 scroll-mt-24">
                            <h2 className="text-3xl font-bold border-b pb-2 mb-8">Module {moduleIndex + 1}: {module.title}</h2>
                            {module.lessons.map((lesson, lessonIndex) => (
                                <article key={lesson.id} id={`lesson-${lesson.id}`} className="mb-12 scroll-mt-24">
                                    <h3 className="text-2xl font-semibold mb-6">Lesson {lessonIndex + 1}: {lesson.title}</h3>
                                    {lesson.blocks.map(block => (
                                        block.type !== 'title' && <BlockRenderer key={block.id} block={block} />
                                    ))}
                                </article>
                            ))}
                        </section>
                    ))}
                </main>
            </div>
        </div>
    );
}


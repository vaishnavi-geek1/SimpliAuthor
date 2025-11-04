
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
import { ArrowLeft, CheckCircle, XCircle, Download, FileDown, FileJson2, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { Editor as TinyMCEEditor } from '@tinymce/tinymce-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useExportCourse } from '@/hooks/use-scorm';
import DOMPurify from "dompurify";
const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
const defaultVideoAsset = "/283431_tiny.mp4";
function BlockRenderer({ block, loadingIds }: { block: Block, loadingIds: Set<string> }) {
    switch (block.type) {
        case 'title':
            return <h1 className="text-4xl font-bold text-foreground mb-4 pb-2 border-b border-sky-500/70">{block.content}</h1>;
        case 'text':
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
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
            const heading = block?.content?.heading || "";
            const safeHeading = DOMPurify.sanitize(heading);
            const textHtml = block?.content?.text || "";
            const safeHtml = DOMPurify.sanitize(textHtml);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHeading }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />
                </div>
            );
        case 'quote':
            return (
                <div className="my-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <p className="text-base">{block.content.text}</p>
                </div>
            );
        case 'two-column-text':
            const column1 = block?.content?.column1 || "";
            const safeColumn1 = DOMPurify.sanitize(column1);
            const column2 = block?.content?.column2 || "";
            const safeColumn2 = DOMPurify.sanitize(column2);
            return (
                <div className="rounded-lg grid md:grid-cols-2 gap-8 mb-6 bg-muted/40 border-l-4 border-emerald-900/2 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeColumn1 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeColumn2 }}
                    />
                </div>
            );
        case 'three-column-text':
            const col1 = block?.content?.column1 || "";
            const safeCol1 = DOMPurify.sanitize(col1);
            const col2 = block?.content?.column2 || "";
            const safeCol2 = DOMPurify.sanitize(col2);
            const col3 = block?.content?.column3 || "";
            const safeCol3 = DOMPurify.sanitize(col3);
            return (
                <div className="grid md:grid-cols-3 gap-8 mb-6 bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol1 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol2 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol3 }}
                    />
                </div>
            );
        case 'summary':
            return (
                <div className="my-6 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border-l-4 border-emerald-600 p-6">
                    <h3 className="text-2xl font-semibold mb-3">Lesson Summary</h3>
                    <p className="text-muted-foreground">{block.content.summary}</p>
                </div>
            );
        case 'image': {
            const isLoading = loadingIds.has(block.id);
            return (
                <div className="relative aspect-video my-6 rounded-lg overflow-hidden bg-muted/30">
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                            Loading image...
                        </div>
                    )}
                    {block.content.url ? (
                        <Image src={block.content.url} alt={block.content.alt} fill className="object-contain" />
                    ) : (
                        <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                    )}
                </div>
            );
        }
        case 'two-column-image':
            return (
                <div className="grid grid-cols-2 gap-4 my-6 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    {block.content.images.map((img: { url: string, alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                            {img.url ? (
                                <Image src={img.url} alt={img.alt} fill className="object-contain" />
                            ) : (
                                <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'three-column-image':
            return (
                <div className="grid grid-cols-3 gap-4 my-6 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    {block.content.images.map((img: { url: string, alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                            {img.url ? (
                                <Image src={img.url} alt={img.alt} fill className="object-contain" />
                            ) : (
                                <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'image-text-bottom':
            const textH = block?.content?.text || "";
            const safeText = DOMPurify.sanitize(textH);
            return (
                <div className="my-6 space-y-4 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/30 ">
                        {block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeText }}
                    />
                </div>
            );
        case 'text-image-bottom':
            const textHt = block?.content?.text || "";
            const safeTextt = DOMPurify.sanitize(textHt);
            return (
                <div className="my-6 space-y-4 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextt }}
                    />
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                        {block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                </div>
            );
        case 'image-text-right':
            const textHrt = block?.content?.text || "";
            const safeTextrt = DOMPurify.sanitize(textHrt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted/30">
                        {block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextrt }}
                    />
                </div>
            );
        case 'text-image-left':
            const textLt = block?.content?.text || "";
            const safeTextlt = DOMPurify.sanitize(textLt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextlt }}
                    />
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted/30">
                        {block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                </div>
            );
        case 'video': {
            const isLoading = loadingIds.has(block.id);
            return (
                <div className="my-6 aspect-video relative rounded-lg overflow-hidden bg-muted/30">
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                            Loading video...
                        </div>
                    )}
                    {block.content.url ? (
                        <video src={block.content.url} controls className="w-full h-full rounded-lg object-contain" />
                    ) : (
                        <video src={defaultVideoAsset} controls className="w-full h-full rounded-lg object-contain" />
                    )}
                </div>
            );
        }
        case 'two-column-video':
            return (
                <div className="grid grid-cols-2 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            {vid.url ? (
                                <video src={vid.url} controls className="w-full h-full object-cover" />
                            ) : (
                                <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'three-column-video':
            return (
                <div className="grid grid-cols-3 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            {vid.url ? (
                                <video src={vid.url} controls className="w-full h-full object-cover" />
                            ) : (
                                <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'video-text-bottom':
            const textBt = block?.content?.text || "";
            const safeTextbt = DOMPurify.sanitize(textBt);
            return (
                <div className="my-6 space-y-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        {block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextbt }}
                    />
                </div>
            );
        case 'text-video-bottom':
            const textBtt = block?.content?.text || "";
            const safeTextbtt = DOMPurify.sanitize(textBtt);
            return (
                <div className="my-6 space-y-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextbtt }}
                    />
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        {block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                </div>
            );
        case 'video-text-right':
            const textRt = block?.content?.text || "";
            const safeTextrttt = DOMPurify.sanitize(textRt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        {block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextrttt }}
                    />
                </div>
            );
        case 'text-video-left':
            const textLtt = block?.content?.text || "";
            const safeTextltt = DOMPurify.sanitize(textLtt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextltt }}
                    />
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        {block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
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
            if (q.quizType === 'multiple-choice') {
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
            if (q.quizType === 'multiple-choice') {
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
        if (q.quizType === 'multiple-choice') {
            return Array.isArray(answer) && answer.length > 0;
        }
        return !!answer;
    });

    const isCorrect = (q: QuizQuestion, answer: string | string[]): boolean => {
        if (q.quizType === 'multiple-choice') {
            const correctAnswers = q.answer as string[];
            const selectedAnswers = answer as string[];
            return correctAnswers.length === selectedAnswers.length && correctAnswers.every(a => selectedAnswers.includes(a));
        }
        if (q.quizType === 'fill-in-the-blanks') {
            return (answer as string).toLowerCase() === (q.answer as string).toLowerCase();
        }
        return answer === q.answer;
    };

    return (
        <div className="my-8 rounded-lg bg-muted/40 border-l-4 border-amber-500 p-6">
            <div className="mb-4">
                <h3 className="text-lg font-semibold">Quiz Time!</h3>
                <p className="text-sm text-muted-foreground">Test your knowledge with the questions below.</p>
            </div>
            <div className="space-y-6">
                {questions.map((q, index) => (
                    <div key={q.id}>
                        <Label className="font-semibold text-base block mb-4">{index + 1}. {q.question.replace('___', '______')}</Label>

                        {q.quizType === 'single-choice' && q.options &&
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

                        {q.quizType === 'multiple-choice' && q.options &&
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

                        {q.quizType === 'true-false' && q.options &&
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

                        {q.quizType === 'fill-in-the-blanks' &&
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
            </div>
        </div>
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
    const exportCourseMutation = useExportCourse();
    const [courseInfo, setCourseInfo] = useState<CourseInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
    const isExporting = Boolean(exportCourseMutation?.isPending);
    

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
                                        case 'HEADING_TEXT':
                                            return { id: b.id, type: 'heading-text', content: { heading: parsed?.heading || '', text: parsed?.text || '' } } as Block;
                                        case 'TEXT':
                                            return { id: b.id, type: 'text', content: parsed?.text || '' } as Block;
                                        case 'TWO_COLUMN_TEXT':
                                            return { id: b.id, type: 'two-column-text', content: { column1: parsed?.column1 || '', column2: parsed?.column2 || '' } } as Block;
                                        case 'THREE_COLUMN_TEXT':
                                            return { id: b.id, type: 'three-column-text', content: { column1: parsed?.column1 || '', column2: parsed?.column2 || '', column3: parsed?.column3 || '' } } as Block;
                                        case 'SUMMARY':
                                            return { id: b.id, type: 'summary', content: { summary: parsed?.text || '' } } as Block;
                                        case 'IMAGE':
                                            return { id: b.id, type: 'image', content: { url: parsed?.fileUrl || '', alt: parsed?.altText || '', fileId: parsed?.fileId } } as Block;
                                        case 'TWO_COLUMN_IMAGE': {
                                            const img1 = parsed?.image1 || {};
                                            const img2 = parsed?.image2 || {};
                                            return { id: b.id, type: 'two-column-image', content: { images: [{ url: img1.fileUrl || '', alt: img1.altText || '', fileId: img1.fileId }, { url: img2.fileUrl || '', alt: img2.altText || '', fileId: img2.fileId }] } } as unknown as Block;
                                        }
                                        case 'THREE_COLUMN_IMAGE': {
                                            const img1 = parsed?.image1 || {};
                                            const img2 = parsed?.image2 || {};
                                            const img3 = parsed?.image3 || {};
                                            return { id: b.id, type: 'three-column-image', content: { images: [{ url: img1.fileUrl || '', alt: img1.altText || '', fileId: img1.fileId }, { url: img2.fileUrl || '', alt: img2.altText || '', fileId: img2.fileId }, { url: img3.fileUrl || '', alt: img3.altText || '', fileId: img3.fileId }] } } as unknown as Block;
                                        }
                                        case 'IMAGE_TEXT_BOTTOM': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'image-text-bottom', content: { image: { url: img.fileUrl || '', alt: img.altText || '', fileId: img.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_IMAGE_BOTTOM': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'text-image-bottom', content: { text: parsed?.text || '', image: { url: img.fileUrl || '', alt: img.altText || '', fileId: img.fileId } } } as unknown as Block;
                                        }
                                        case 'IMAGE_TEXT_RIGHT': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'image-text-right', content: { image: { url: img.fileUrl || '', alt: img.altText || '', fileId: img.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_IMAGE_LEFT': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'text-image-left', content: { text: parsed?.text || '', image: { url: img.fileUrl || '', alt: img.altText || '', fileId: img.fileId } } } as unknown as Block;
                                        }
                                        case 'VIDEO':
                                            return { id: b.id, type: 'video', content: { url: parsed?.fileUrl || '', title: parsed?.title || '', fileId: parsed?.fileId } } as Block;
                                        case 'TWO_COLUMN_VIDEO': {
                                            const v1 = parsed?.video1 || {};
                                            const v2 = parsed?.video2 || {};
                                            return { id: b.id, type: 'two-column-video', content: { videos: [{ url: v1.fileUrl || '', title: v1.title || '', fileId: v1.fileId }, { url: v2.fileUrl || '', title: v2.title || '', fileId: v2.fileId }] } } as unknown as Block;
                                        }
                                        case 'THREE_COLUMN_VIDEO': {
                                            const v1 = parsed?.video1 || {};
                                            const v2 = parsed?.video2 || {};
                                            const v3 = parsed?.video3 || {};
                                            return { id: b.id, type: 'three-column-video', content: { videos: [{ url: v1.fileUrl || '', title: v1.title || '', fileId: v1.fileId }, { url: v2.fileUrl || '', title: v2.title || '', fileId: v2.fileId }, { url: v3.fileUrl || '', title: v3.title || '', fileId: v3.fileId }] } } as unknown as Block;
                                        }
                                        case 'VIDEO_TEXT_BOTTOM': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'video-text-bottom', content: { video: { url: vid.fileUrl || '', title: vid.title || '', fileId: vid.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_VIDEO_BOTTOM': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'text-video-bottom', content: { text: parsed?.text || '', video: { url: vid.fileUrl || '', title: vid.title || '', fileId: vid.fileId } } } as unknown as Block;
                                        }
                                        case 'VIDEO_TEXT_RIGHT': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'video-text-right', content: { video: { url: vid.fileUrl || '', title: vid.title || '', fileId: vid.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_VIDEO_LEFT': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'text-video-left', content: { text: parsed?.text || '', video: { url: vid.fileUrl || '', title: vid.title || '', fileId: vid.fileId } } } as unknown as Block;
                                        }
                                        case 'QUIZ': {
                                            let questions: any[] = [];
                                            if (Array.isArray(parsed)) {
                                                questions = parsed.map((q: any, idx: number) => ({
                                                    id: q.id || `q-${b.id}-${idx}`,
                                                    question: q.question || '',
                                                    options: q.options || [],
                                                    answer: q.correctAnswer ?? q.answer ?? '',
                                                    quizType: q.quizType || (Array.isArray(q?.answer || q?.correctAnswer) ? 'multiple-choice' : 'single-choice'),
                                                }));
                                            } else if (parsed && typeof parsed === 'object') {
                                                questions = [{
                                                    id: `q-${b.id}`,
                                                    quizType: parsed?.quizType || 'single-choice',
                                                    question: parsed.question || '',
                                                    options: parsed.options || [],
                                                    answer: parsed.correctAnswer || parsed.answer || '',
                                                }];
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
                                                setLoadingIds(prev => new Set(prev).add(blk.id));
                                                const obj = await getFileObjectUrl(String(fid));
                                                blk.content = { ...(blk.content || {}), url: obj };
                                                changed = true;
                                            } catch { } finally {
                                                setLoadingIds(prev => {
                                                    const next = new Set(prev);
                                                    next.delete(blk.id);
                                                    return next;
                                                });
                                            }
                                        }
                                    }
                                    if (blk.type === 'video') {
                                        const fid = blk?.content?.fileId;
                                        if (fid && !blk?.content?.url) {
                                            try {
                                                setLoadingIds(prev => new Set(prev).add(blk.id));
                                                const obj = await getFileObjectUrl(String(fid));
                                                blk.content = { ...(blk.content || {}), url: obj };
                                                changed = true;
                                            } catch { } finally {
                                                setLoadingIds(prev => {
                                                    const next = new Set(prev);
                                                    next.delete(blk.id);
                                                    return next;
                                                });
                                            }
                                        }
                                    }
                                     // Two/Three column video blocks
                            if (blk.type === 'two-column-video' || blk.type === 'three-column-video') {
                                const vids = blk?.content?.videos || [];
                                for (let j = 0; j < vids.length; j++) {
                                    const it = vids[j];
                                    if (it?.fileId && !it?.url) {
                                        try {
                                            setLoadingIds(prev => new Set(prev).add(blk.id));
                                            const obj = await getFileObjectUrl(String(it.fileId));
                                            vids[j] = { ...it, url: obj };
                                            changed = true;
                                        } catch { } finally {
                                            setLoadingIds(prev => {
                                                const next = new Set(prev);
                                                next.delete(blk.id);
                                                return next;
                                            });
                                        }
                                    }
                                }
                                if (vids.length > 0) blk.content = { ...(blk.content || {}), videos: vids };
                            }
                            // Video + Text combination blocks
                            if (blk.type === 'video-text-bottom' || blk.type === 'text-video-bottom' || blk.type === 'video-text-right' || blk.type === 'text-video-left') {
                                const vid = blk?.content?.video;
                                if (vid?.fileId && !vid?.url) {
                                    try {
                                        setLoadingIds(prev => new Set(prev).add(blk.id));
                                        const obj = await getFileObjectUrl(String(vid.fileId));
                                        blk.content = { ...(blk.content || {}), video: { ...vid, url: obj } };
                                        changed = true;
                                    } catch { } finally {
                                        setLoadingIds(prev => {
                                            const next = new Set(prev);
                                            next.delete(blk.id);
                                            return next;
                                        });
                                    }
                                }
                            }

                            // Two/Three column image blocks
                            if (blk.type === 'two-column-image' || blk.type === 'three-column-image') {
                                const imgs = blk?.content?.images || [];
                                for (let j = 0; j < imgs.length; j++) {
                                    const it = imgs[j];
                                    if (it?.fileId && !it?.url) {
                                        try {
                                            setLoadingIds(prev => new Set(prev).add(blk.id));
                                            const obj = await getFileObjectUrl(String(it.fileId));
                                            imgs[j] = { ...it, url: obj };
                                            changed = true;
                                        } catch { } finally {
                                            setLoadingIds(prev => {
                                                const next = new Set(prev);
                                                next.delete(blk.id);
                                                return next;
                                            });
                                        }
                                    }
                                }
                                if (imgs.length > 0) {
                                    blk.content = { ...(blk.content || {}), images: imgs };
                                }
                            }

                            // Image + Text combination blocks
                            if (blk.type === 'image-text-bottom' || blk.type === 'text-image-bottom' ||
                                blk.type === 'image-text-right' || blk.type === 'text-image-left') {
                                const img = blk?.content?.image;
                                if (img?.fileId && !img?.url) {
                                    try {
                                        setLoadingIds(prev => new Set(prev).add(blk.id));
                                        const obj = await getFileObjectUrl(String(img.fileId));
                                        blk.content = { ...(blk.content || {}), image: { ...img, url: obj } };
                                        changed = true;
                                    } catch { } finally {
                                        setLoadingIds(prev => {
                                            const next = new Set(prev);
                                            next.delete(blk.id);
                                            return next;
                                        });
                                    }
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

    

    const handleDownloadScorm = async (version: '1.2' | '2004') => {
        try {

            const exportType = version === '1.2' ? 'SCORM_1.2' : 'SCORM_2004';
            const blob = await exportCourseMutation.mutateAsync({ courseId: courseId as string, exportType });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            const filename = `course-${courseId}-scorm-${version}.zip`;
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
            toast({ title: 'SCORM export ready', description: `Downloaded SCORM ${version}` });
        } catch (e: any) {
            toast({ variant: 'destructive', title: 'SCORM export failed', description: e?.message || 'Unable to export SCORM' });
        }
    };

    const handleDownloadXapi = async () => {
        if (!courseInfo) return;
        try {
            toast({ title: "Generating xAPI Package...", description: "This may take a moment." });
        } catch (error) {
            console.error("xAPI export failed:", error);
            toast({ variant: "destructive", title: "Export Failed", description: "Could not generate xAPI package." });
        }
    };

    const handleDownloadPdf = () => {
        window.print();
    };

    // Track active lesson by URL hash for sidepanel highlighting
    const [activeHash, setActiveHash] = useState<string>('');
    useEffect(() => {
        const update = () => setActiveHash(window.location.hash);
        update();
        window.addEventListener('hashchange', update);
        return () => window.removeEventListener('hashchange', update);
    }, []);

    const selectedModuleTitle = (() => {
        if (!courseInfo) return '';
        const hash = activeHash;
        if (hash.startsWith('#module-')) {
            const moduleId = hash.replace('#module-', '');
            return courseInfo.modules.find(m => m.id === moduleId)?.title || courseInfo.modules[0]?.title || '';
        }
        if (hash.startsWith('#lesson-')) {
            const lessonId = hash.replace('#lesson-', '');
            for (const m of courseInfo.modules) {
                if (m.lessons.some(l => l.id === lessonId)) return m.title;
            }
        }
        return courseInfo.modules[0]?.title || '';
    })();

    const selectedLessonTitle = (() => {
        if (!courseInfo) return '';
        const hash = activeHash;
        if (hash.startsWith('#lesson-')) {
            const lessonId = hash.replace('#lesson-', '');
            for (const m of courseInfo.modules) {
                const les = m.lessons.find(l => l.id === lessonId);
                if (les) return les.title;
            }
        }
        return '';
    })();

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
            <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm print:hidden">
                <div className="flex-1 container mx-auto p-4 flex items-center">
                    <nav className="text-sm text-muted-foreground flex items-center gap-2">
                        <Link href={`/courses/${courseInfo.course.id}`} className="hover:underline text-foreground">Course</Link>
                        <span>›</span>
                        <a href={courseInfo.modules.length ? `#module-${courseInfo.modules.find(m => m.title === selectedModuleTitle)?.id || courseInfo.modules[0].id}` : '#'} className="hover:underline">
                            {selectedModuleTitle || 'Module'}
                        </a>
                        {selectedLessonTitle && <>
                            <span>›</span>
                            <a href={`#lesson-${courseInfo.modules.flatMap(m => m.lessons).find(l => l.title === selectedLessonTitle)?.id || ''}`} className="hover:underline">
                                {selectedLessonTitle}
                            </a>
                        </>}
                    </nav>
                </div>
                <div className="container mx-auto p-4 flex flex-wrap md:flex-wrap lg:flex-nowrap sl:flex-nowrap justify-between gap-3">
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/courses/${courseInfo.course.id}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Course Details
                        </Link>
                    </Button>
                    <TooltipProvider>
                        <div className="flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-3">
                            <div className="flex items-center">
                                <Select onValueChange={(v) => handleDownloadScorm(v as '1.2' | '2004')} disabled={isExporting}>
                                    <SelectTrigger className="w-[160px] h-10 text-sm" disabled={isExporting}>
                                        {isExporting ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Exporting...
                                            </>
                                        ) : (
                                            <>
                                                <Download className="mr-2 h-4 w-4" />
                                                <SelectValue placeholder="SCORM" />
                                            </>
                                        )}
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1.2">SCORM 1.2</SelectItem>
                                        <SelectItem value="2004">SCORM 2004</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <span>
                                        <Button variant="outline" size="sm" onClick={handleDownloadPdf} disabled className="pointer-events-none">
                                            <FileDown className="mr-2 h-4 w-4" />
                                            PDF (Coming soon)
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
                                            xAPI (Coming soon)
                                        </Button>
                                    </span>
                                </TooltipTrigger>
                                <TooltipContent side="bottom">Coming soon</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                </div>
            </header>
            <div className="container px-4 mx-auto flex gap-8">
                <aside className="hidden md:block w-80 py-8 print:hidden">
                    <div className="sticky top-24 space-y-4">
                        <div className='px-2'>
                            <h2 className="text-lg font-semibold text-muted-foreground tracking-wider uppercase">{courseInfo.course.title}</h2>
                            <p className="text-sm text-muted-foreground mt-2 mb-3">{selectedModuleTitle}</p>
                            <hr />
                        </div>
                        <div className="border border-muted rounded-md overflow-hidden">
                            <div className="bg-muted px-2 py-3 text-base font-semibold border-b">Course Content</div>
                            <div className="p-0">
                                <Accordion type="multiple" defaultValue={courseInfo.modules.map(m => m.id)} className="w-full">
                                    {courseInfo.modules.map((module, moduleIndex) => (
                                        <AccordionItem key={module.id} value={module.id} className="last:border-b-0">
                                            <AccordionTrigger className=" py-3 px-2 text-base font-semibold hover:no-underline bg-muted/30 border-b">
                                                <a href={`#module-${module.id}`} className="hover:underline">
                                                    {`${String(moduleIndex + 1).padStart(2, '0')}: ${module.title}`}
                                                </a>
                                            </AccordionTrigger>
                                            <AccordionContent className="px-4 pb-3 my-1">
                                                <ul className="space-y-1">
                                                    {module.lessons.map((lesson, idx) => {
                                                        const hash = `#lesson-${lesson.id}`;
                                                        const isActive = activeHash === hash;
                                                        return (
                                                            <li key={lesson.id}>
                                                                <a
                                                                    href={hash}
                                                                    className={cn(
                                                                        "block rounded px-3 py-2 text-base",
                                                                        "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                                                                        isActive && "bg-primary/10 text-primary font-medium"
                                                                    )}
                                                                >
                                                                    {` module ${moduleIndex + 1} ${lesson.title}`}
                                                                </a>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </div>
                            {(() => {
                                const lessonsFlat = courseInfo.modules.flatMap(m => m.lessons.map(l => l.id));
                                const total = lessonsFlat.length || 1;
                                const idx = activeHash.startsWith('#lesson-') ? Math.max(0, lessonsFlat.findIndex(id => id === activeHash.replace('#lesson-', ''))) : 0;
                                const percent = Math.min(100, Math.max(0, Math.round(((idx + 1) / total) * 100)));
                                return (
                                    <div className="mt-4 rounded-md bg-slate-800 text-white p-4">
                                        <div className="text-sm mb-2">Progress</div>
                                        <div className="h-2 w-full rounded bg-slate-600 overflow-hidden">
                                            <div className="h-2 rounded bg-emerald-500" style={{ width: `${percent}%` }} />
                                        </div>
                                        <div className="text-xs mt-2">Lesson {idx + 1} of {total} ({percent}%)</div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </aside>
                <main className="flex-1 py-4 pb-6">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold tracking-tight mb-2 underline">{courseInfo.course.title}</h1>
                        <p className="text-base text-muted-foreground">{courseInfo.course.description}</p>
                    </div>

                    {courseInfo.modules.map((module, moduleIndex) => (
                        <section key={module.id} id={`module-${module.id}`} className="mb-16 scroll-mt-24">
                            <h2 className="text-xl font-semibold border-b-2 pb-2 mb-6" style={{ borderColor: '#3498db' }}>Module {moduleIndex + 1}: {module.title}</h2>
                            {module.lessons.map((lesson, lessonIndex) => (
                                <article key={lesson.id} id={`lesson-${lesson.id}`} className="mb-8 ms-0 scroll-mt-24">
                                    <h3 className="text-lg font-semibold border-b-2 pb-2 mb-4" style={{ borderColor: '#3498db' }}>Lesson {lessonIndex + 1}: {lesson.title}</h3>
                                    {lesson.blocks.map(block => (
                                        block.type !== 'title' && <BlockRenderer key={block.id} block={block} loadingIds={loadingIds} />
                                    ))}
                                </article>
                            ))}
                        </section>
                    ))}

                    {/* Sticky Footer Navigation inside content column */}
                    {(() => {
                        const lessonsFlat = courseInfo.modules.flatMap((m, mi) => m.lessons.map((l, li) => ({ id: l.id, moduleIndex: mi, lessonIndex: li })));
                        const currentIdx = (() => {
                            if (activeHash.startsWith('#lesson-')) {
                                const lid = activeHash.replace('#lesson-', '');
                                return Math.max(0, lessonsFlat.findIndex(x => x.id === lid));
                            }
                            return 0;
                        })();
                        const prev = currentIdx > 0 ? lessonsFlat[currentIdx - 1] : null;
                        const next = currentIdx < lessonsFlat.length - 1 ? lessonsFlat[currentIdx + 1] : null;
                        const onNav = (target?: { id: string } | null) => {
                            if (!target) return;
                            window.location.hash = `#lesson-${target.id}`;
                        };
                        return (
                            <div className="sticky bottom-0 z-30 border-t bg-muted/40 backdrop-blur supports-[backdrop-filter]:bg-muted/60">
                                <div className="py-4 px-4 flex flex-wrap md:flex-nowrap lg:flex-nowrap xl:flex-nowrap gap-3 items-center justify-between">
                                    <Button onClick={() => onNav(prev)} disabled={!prev} className="min-w-[160px]">
                                        Previous Lesson
                                    </Button>
                                    <Button onClick={() => onNav(next)} disabled={!next} className="min-w-[160px]">
                                        {next ? 'Next Lesson' : 'Course Complete!'}
                                    </Button>
                                </div>
                            </div>
                        );
                    })()}
                </main>
            </div>
        </div>
    );
}



'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lesson, Block, QuizQuestion, Course, Module, QuizQuestionType } from '@/types/course';
import { getBlocksByLesson, type ServerBlock } from '@/store/feature/api/blocks';
import { getLessonById } from '@/store/feature/api/lessons';
import { getFileObjectUrl } from '@/store/feature/api/files';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
// no Card styling needed here; using simple containers to match course preview
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { ArrowLeft, CheckCircle, XCircle, Download, FileDown, FileJson2 } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Editor as TinyMCEEditor } from '@tinymce/tinymce-react';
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
        // Initialize answers state based on question types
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

    const resolveCorrectAnswers = (q: QuizQuestion): string[] => {
        // Support backends that store correct answers as strings or indexes
        if (Array.isArray(q.answer)) {
            const arr = q.answer as any[];
            return arr.map((a) => typeof a === 'number' ? (q.options?.[a] ?? String(a)) : String(a));
        }
        const single = q.answer as any;
        if (typeof single === 'number') {
            return [q.options?.[single] ?? String(single)];
        }
        return [String(single ?? '')];
    };

    const isCorrect = (q: QuizQuestion, answer: string | string[]): boolean => {
        const correct = resolveCorrectAnswers(q);
        if (q.quizType === 'multiple-choice') {
            const selected = Array.isArray(answer) ? answer : [];
            return correct.length === selected.length && correct.every(a => selected.includes(a));
        }
        if (q.quizType === 'fill-in-the-blanks') {
            return (String(answer)).trim().toLowerCase() === (correct[0] || '').trim().toLowerCase();
        }
        return (String(answer)) === (correct[0] || '');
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
                            <p className="text-sm mt-2 text-primary">Correct Answer: {resolveCorrectAnswers(q).join(', ')}</p>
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

interface LessonInfo {
    lesson: Lesson;
    module: Module;
    course: Course;
}

export default function PreviewPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const { lessonId } = params;
    const [lessonInfo, setLessonInfo] = useState<LessonInfo | null>(null);
    const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(true);

    const fetchLessonData = useCallback(async () => {
        if (typeof lessonId === 'string') {
            setLoading(true);
            try {
                // // Frontend-only preview support
                // const search = new URLSearchParams(window.location.search);
                // const isLocal = search.get('local') === '1';
                // if (isLocal) {
                //     const saved = sessionStorage.getItem(`preview:${lessonId}`);
                //     if (saved) {
                //         const parsed = JSON.parse(saved) as LessonInfo;
                //         setLessonInfo(parsed);
                //         setLoading(false);
                //         return;
                //     }
                // }

                const meta = await getLessonById(lessonId);
                const serverBlocks = await getBlocksByLesson(lessonId, { page: 0, size: 10, sortBy: 'orderIndex', sortDir: 'asc' });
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
                const lesson: Lesson = { id: lessonId, moduleId: meta?.moduleId || 'unknown', title: meta?.title || '', blocks: normalizedBlocks } as any;
                const module = { id: meta?.moduleId || 'unknown', courseId: meta?.courseId || 'unknown', title: '', lessons: [] } as Module;
                const course = { id: meta?.courseId || 'unknown', title: '' } as any as Course;
                setLessonInfo({ lesson, module, course });

                // Hydrate media previews where only fileId is present
                (async () => {
                    try {
                        const updated = { ...lesson } as Lesson;
                        let changed = false;
                        for (let i = 0; i < updated.blocks.length; i++) {
                            const blk: any = updated.blocks[i];

                            // Single image/video blocks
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
                        if (changed) setLessonInfo({ lesson: updated, module, course });
                    } catch { }
                })();
            } catch (err) {
                console.error('Failed to load preview data', err);
            }
            setLoading(false);
        }
    }, [lessonId]);

    useEffect(() => {
        fetchLessonData();
    }, [fetchLessonData]);

    const handleDownloadScorm = async () => {
        if (!lessonInfo) return;
        try {
            toast({ title: "Generating SCORM Package...", description: "This may take a moment." });
        } catch (error) {
            console.error("SCORM export failed:", error);
            toast({ variant: "destructive", title: "Export Failed", description: "Could not generate SCORM package." });
        }
    };

    const handleDownloadXapi = async () => {
        if (!lessonInfo) return;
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

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto p-8 space-y-6">
                <Skeleton className="h-12 w-2/3" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-5/6" />
                <Skeleton className="h-80 w-full" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-4/6" />
            </div>
        );
    }

    if (!lessonInfo) {
        return (
            <div className="flex h-screen items-center justify-center text-center">
                <div>
                    <h1 className="text-2xl font-bold">Lesson Not Found</h1>
                    <p className="text-muted-foreground">This lesson could not be found. It may have been deleted.</p>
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
            <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm print:hidden">
                <div className="max-w-4xl mx-auto p-4 sm:px-6 md:px-8 flex items-center justify-between">
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/editor/${lessonInfo.lesson.id}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Editor
                        </Link>
                    </Button>
                    <TooltipProvider>
                        <div className="flex items-center gap-2">
                            <Tooltip >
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
            <main className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8">
                {lessonInfo.lesson.blocks.map(block => (
                    <BlockRenderer key={block.id} block={block} loadingIds={loadingIds} />
                ))}
            </main>
        </div>
    );
}


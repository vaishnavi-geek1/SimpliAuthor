
'use client';

import { useEffect, useState } from 'react';
import { QuizQuestion } from '@/types/course';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { CheckCircle, XCircle } from 'lucide-react';

type AnswerState = Record<string, string | string[]>;

export default function QuizRenderer({ questions }: { questions: QuizQuestion[] }) {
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
                    <Button variant={"secondary"} onClick={handleSubmit} disabled={!allAnswered || submitted}>Check Answers</Button>
                    {submitted && <Button variant="outline" onClick={handleReset}>Try Again</Button>}
                </div>
            </div>
        </div>
    );
}
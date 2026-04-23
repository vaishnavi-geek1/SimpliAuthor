"use client";

import { useState, useEffect } from "react";
import { DndContext, useDraggable, useDroppable, DragEndEvent } from "@dnd-kit/core";
import { QuizQuestion } from "@/types/course";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle, GripVertical } from "lucide-react";

function DraggableItem({ id, label, isDragDisabled, status }: { id: string; label: string; isDragDisabled: boolean; status?: 'correct' | 'incorrect' | 'neutral' }) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id,
        disabled: isDragDisabled,
    });
    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: isDragging ? 999 : undefined,
    } : undefined;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={cn(
                "flex items-center w-full max-w-[300px] min-h-[20px]  gap-3 p-4 items-stretch bg-white rounded-md border shadow-sm cursor-grab hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                "dark:bg-zinc-800 dark:border-zinc-700",
                isDragDisabled && "cursor-default opacity-80",
                isDragging && "border-secondary bg-secondary/5 cursor-grabbing"
            )}
        >
            <div className="flex items-center gap-2">
                <GripVertical className={cn("h-5 w-5 text-muted-foreground", (status === 'correct' || status === 'incorrect') && "opacity-0 w-0 h-0 m-0 p-0 hidden")} />
            </div>
            <span className="text-sm font-medium pr-2">{label}</span>

            {status === 'correct' && <CheckCircle className="h-5 w-5 text-green-600 ml-auto shrink-0" />}
            {status === 'incorrect' && <XCircle className="h-5 w-5 text-red-600 ml-auto shrink-0" />}
        </div>
    );
}

function DroppableTarget({
    id,
    label,
    matchedItem,
    status,
    isDragDisabled,
}: {
    id: string;
    label: string;
    matchedItem?: { id: string, label: string };
    status?: 'correct' | 'incorrect' | 'neutral';
    isDragDisabled?: boolean;
}) {
    const { setNodeRef, isOver } = useDroppable({
        id,
    });

    return (
        <div className="flex gap-3 p-3 rounded-md w-full align-center items-center ">

            <div
                ref={setNodeRef}
                className={cn(
                    "w-full min-w-[200px] max-w-[300px] min-h-[20px] items-stretch rounded-md border-2 border-dashed flex items-center justify-center transition-all",
                    isOver ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "border-muted-foreground/20 bg-background/50 hover:border-muted-foreground/40",
                    status === 'correct' && "border-green-500/50 bg-green-500/5 ring-2 ring-green-500/20",
                    status === 'incorrect' && "border-destructive/50 bg-destructive/50 ring-2 ring-destructive/20",
                    matchedItem ? "border-transparent bg-transparent p-0 min-h-0" : ""
                )}
            >
                {matchedItem ? (
                    <DraggableItem
                        id={matchedItem.id}
                        label={matchedItem.label}
                        isDragDisabled={!!isDragDisabled}
                        status={status}
                    />

                ) : (
                    <div className="flex items-center justify-center w-full h-full min-h-[60px] text-muted-foreground/50 text-sm font-medium select-none">
                        Drop here
                    </div>
                )}
            </div>
            <span className="text-sm font-medium break-words md:w-1/3 w-full leading-snug text-foreground/90">{label}</span>
        </div>
    );
}

function DroppableArea({ id, children, className }: { id: string, children: React.ReactNode, className?: string }) {
    const { setNodeRef } = useDroppable({ id });
    return (
        <div ref={setNodeRef} className={className}>
            {children}
        </div>
    );
}

export default function DragAndDropQuiz({
    question,
    onAnswerChange,
    submitted,
    userAnswers,
    ariaLabelledBy
}: {
    question: QuizQuestion;
    onAnswerChange: (matches: Record<string, string>) => void; // targetId -> itemId
    submitted: boolean;
    userAnswers?: Record<string, string>; // targetId -> itemId
    ariaLabelledBy?: string;
}) {
    const [matches, setMatches] = useState<Record<string, string>>(userAnswers || {});

    // Sync with parent state
    useEffect(() => {
        if (userAnswers) {
            setMatches(userAnswers);
        }
    }, [userAnswers]);

    function shuffleEnsureDifferent<T>(array: T[]): T[] {
        if (array.length <= 1) return array;

        let shuffled: T[];
        let sameOrder = true;

        while (sameOrder) {
            shuffled = [...array];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }

            sameOrder = shuffled.every(
                (item, index) => item === array[index]
            );
        }

        return shuffled!;
    }


    const [shuffledTargets] = useState(() =>
        shuffleEnsureDifferent(question.targetItems ?? [])
    );

    const handleDragEnd = (event: DragEndEvent) => {
        if (submitted) return;
        const { active, over } = event;

        if (over && active) {
            const targetId = over.id as string;
            const itemId = active.id as string;

            // Update matches
            const newMatches = { ...matches };

            // If dropped back to available items zone
            if (targetId === "available-items-zone") {
                Object.keys(newMatches).forEach(key => {
                    if (newMatches[key] === itemId) {
                        delete newMatches[key];
                    }
                });
                setMatches(newMatches);
                onAnswerChange(newMatches);
                return;
            }

            // If item was already matched elsewhere, remove it
            Object.keys(newMatches).forEach(key => {
                if (newMatches[key] === itemId) {
                    delete newMatches[key];
                }
            });

            newMatches[targetId] = itemId;
            setMatches(newMatches);
            onAnswerChange(newMatches);
        }
    };

    // availableItems = All items - items currently in matches
    const availableItems = question.draggableItems?.filter(
        item => !Object.values(matches).includes(item.id)
    ) || [];

    const getStatus = (targetId: string): 'correct' | 'incorrect' | 'neutral' => {
        if (!submitted) return 'neutral';
        const matchedItemId = matches[targetId];
        // If nothing matched, and we submitted, it's incorrect (or at least incomplete)
        // But visually maybe we just leave it or show red. Let's show red background on the drop zone if missed?
        // For now, if empty, 'neutral' or handle separately. 
        if (!matchedItemId) return 'neutral';

        const isCorrectMap = question.answerMappings?.some(m => m.targetId === targetId && m.itemId === matchedItemId);
        return isCorrectMap ? 'correct' : 'incorrect';
    };

    return (
        <DndContext onDragEnd={handleDragEnd}>
            <div className="flex gap-8 md:gap-12 mt-4" role={ariaLabelledBy ? "group" : undefined} aria-labelledby={ariaLabelledBy}>
                {/* Left Column: Choices */}
                <div className="space-y-4">
                    <h4 className="font-semibold text-sm text-foreground">Choices</h4>
                    <DroppableArea id="available-items-zone" className="flex flex-col min-w-[200px] max-w-[300px] gap-3 min-h-[100px] p-2 rounded-md border border-transparent transition-colors hover:bg-muted/5">
                        {availableItems.length > 0 ? (
                            availableItems.map(item => (
                                <DraggableItem
                                    key={item.id}
                                    id={item.id}
                                    label={item.label}
                                    isDragDisabled={submitted}
                                />
                            ))
                        ) : (
                            <div className="text-sm text-muted-foreground p-4 text-center border border-dashed rounded-md bg-muted/20">
                                All items matched.
                            </div>

                        )}
                    </DroppableArea>
                </div>

                {/* Right Column: Matches */}
                <div className="space-y-4">
                    <h4 className="font-semibold text-sm text-foreground">Matches</h4>
                    <div className="flex flex-col">
                        {shuffledTargets?.map(target => (
                            <div key={target.id} className={cn(
                                "rounded-lg transition-colors",
                                submitted && getStatus(target.id) === 'incorrect' && "bg-red-50 dark:bg-red-900/10",
                                submitted && getStatus(target.id) === 'correct' && "bg-green-50 dark:bg-green-900/10",
                            )}>
                                <DroppableTarget
                                    id={target.id}
                                    label={target.label}
                                    matchedItem={question.draggableItems?.find(i => i.id === matches[target.id])}
                                    status={getStatus(target.id)}
                                    isDragDisabled={submitted}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </DndContext>
    );
}

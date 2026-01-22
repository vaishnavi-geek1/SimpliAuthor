"use client";

import { useState, useEffect } from "react";
import { DndContext, useDraggable, useDroppable, DragEndEvent } from "@dnd-kit/core";
import { QuizQuestion } from "@/types/course";
import { cn } from "@/lib/utils";
import { CheckCircle, XCircle, GripVertical } from "lucide-react";

function DraggableItem({ id, label, isDragDisabled }: { id: string; label: string; isDragDisabled: boolean }) {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id,
        disabled: isDragDisabled,
    });
    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={cn(
                "flex items-center gap-3 p-4 bg-white rounded-md border shadow-sm cursor-grab hover:border-gray-300 transition-colors w-full",
                "dark:bg-zinc-800 dark:border-zinc-700",
                isDragDisabled && "cursor-default opacity-80"
            )}
        >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium pr-2">{label}</span>
        </div>
    );
}

function DroppableTarget({
    id,
    label,
    matchedItem,
    status
}: {
    id: string;
    label: string;
    matchedItem?: { id: string, label: string };
    status?: 'correct' | 'incorrect' | 'neutral'
}) {
    const { setNodeRef, isOver } = useDroppable({
        id,
    });

    return (
        <div className="flex items-center gap-4">
            <div
                ref={setNodeRef}
                className={cn(
                    "flex-1 p-2 min-h-[50px] rounded-md border-2 border-dashed flex items-center justify-center transition-colors bg-gray-50/50",
                    isOver ? "border-primary bg-primary/5" : "border-gray-200 dark:border-zinc-700",
                    status === 'correct' && "border-green-200 bg-green-50 dark:bg-green-900/20",
                    status === 'incorrect' && "border-red-200 bg-red-50 dark:bg-red-900/20",
                    matchedItem ? "border-solid bg-transparent pl-0 py-0 border-0" : "" // Remove styling if item is dropped 
                )}
            >
                {matchedItem ? (
                    <div className={cn(
                        "flex items-center gap-3 p-3 rounded-md w-full border shadow-sm",
                        "bg-white dark:bg-zinc-800",
                        status === 'correct' && "border-green-200", // Optional: highlight the item itself too
                        status === 'incorrect' && "border-red-200"
                    )}>
                        {!status || status === 'neutral' ? (
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                        ) : null}
                        <span className="text-sm font-medium flex-1">{matchedItem.label}</span>
                        {status === 'correct' && <CheckCircle className="h-5 w-5 text-green-600" />}
                        {status === 'incorrect' && <XCircle className="h-5 w-5 text-red-600" />}
                    </div>
                ) : (
                    <span className="text-sm text-muted-foreground/60 font-medium">Drop here</span>
                )}
            </div>
            <span className="text-base font-medium w-1/3 break-words">{label}</span>
        </div>
    );
}

export default function DragAndDropQuiz({
    question,
    onAnswerChange,
    submitted,
    userAnswers
}: {
    question: QuizQuestion;
    onAnswerChange: (matches: Record<string, string>) => void; // targetId -> itemId
    submitted: boolean;
    userAnswers?: Record<string, string>; // targetId -> itemId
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mt-4">
                {/* Left Column: Choices */}
                <div className="space-y-4">
                    <h4 className="font-semibold text-sm text-foreground">Choices</h4>
                    <div className="flex flex-col gap-3 min-h-[100px]">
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
                    </div>
                </div>

                {/* Right Column: Matches */}
                <div className="space-y-4">
                    <h4 className="font-semibold text-sm text-foreground">Matches</h4>
                    <div className="flex flex-col gap-4">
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
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </DndContext>
    );
}

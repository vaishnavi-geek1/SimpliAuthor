import { useState } from "react";
import { QuizQuestion, QuizQuestionType, Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Trash2, PlusCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import DragAndDropPairsEditor from "./DragAndDropQuizEditor";
import { DeleteConfirmationModal } from "../../common/DeleteConfirmationModal";

interface QuizSettingEditorProps {
    block: Block;
    onBlockUpdate: (updatedBlock: Block) => void;
    showErrors?: boolean;
}

const QuizSettingEditor = ({
    block,
    onBlockUpdate,
    showErrors = false,
}: QuizSettingEditorProps) => {
    const [quizStatus, setQuizStatus] = useState("");
    const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
    const quizContent: QuizQuestion[] = Array.isArray(block.content)
        ? block.content.map((q: any) => ({
            id: q.id || `q${Date.now() + Math.random()}`,
            quizType: q.quizType || "single-choice",
            question: q.question || "",
            options: q.options || [
                "Option 1",
            ],
            answer: q.answer ?? q.correctAnswer ?? "Option 1",
            targetItems: q.targetItems || [],
            draggableItems: q.draggableItems || [],
            answerMappings: q.answerMappings || [],
        }))
        : [];

    const handleQuestionChange = (
        qIndex: number,
        field: keyof QuizQuestion,
        value: any
    ) => {
        const updatedContent = [...quizContent];
        const oldQuestion = updatedContent[qIndex];

        // Create a new question object with the changed field
        const newQuestion: QuizQuestion = { ...oldQuestion, [field]: value };

        // If quizType is changed, reset related fields
        if (field === "quizType") {
            switch (value as QuizQuestionType) {
                case "single-choice":
                    newQuestion.options =
                        oldQuestion.options && oldQuestion.options.length > 0
                            ? oldQuestion.options
                            : ["Option 1"];
                    // Default to first option to avoid invalid answers from other types
                    newQuestion.options && newQuestion.options.length > 0
                        ? (newQuestion.answer = newQuestion.options[0])
                        : (newQuestion.answer = "");
                    break;
                case "multiple-choice":
                    newQuestion.options =
                        oldQuestion.options && oldQuestion.options.length > 0
                            ? oldQuestion.options
                            : ["Option 1"];
                    // Reset to empty for multiple choice
                    newQuestion.answer = [];
                    break;
                case "true-false":
                    newQuestion.options = ["True", "False"];
                    newQuestion.answer = "True";
                    break;
                case "fill-in-the-blanks":
                    delete newQuestion.options;
                    newQuestion.answer = "";
                    break;
                case "drag-and-drop":
                    newQuestion.targetItems = [
                        { id: `target-${Date.now()}-${Math.random()}`, label: "Match 1" },
                        { id: `target-${Date.now()}-${Math.random()}`, label: "Match 2" },
                    ];
                    newQuestion.draggableItems = [
                        { id: `item-${Date.now()}-${Math.random()}`, label: "Choice 1" },
                        { id: `item-${Date.now()}-${Math.random()}`, label: "Choice 2" },
                    ];
                    newQuestion.answerMappings = newQuestion.targetItems.map((target, idx) => ({
                        targetId: target.id,
                        itemId: newQuestion.draggableItems![idx].id
                    }));
                    break;
            }
        }
        updatedContent[qIndex] = newQuestion;
        onBlockUpdate({ ...block, content: updatedContent });
    };

    const handleOptionChange = (
        qIndex: number,
        optIndex: number,
        value: string
    ) => {
        const updatedContent = [...quizContent];
        const newOptions = [...updatedContent[qIndex].options!];
        newOptions[optIndex] = value;
        handleQuestionChange(qIndex, "options", newOptions);
    };

    const handleAnswerChange = (qIndex: number, answer: string | string[]) => {
        handleQuestionChange(qIndex, "answer", answer);
    };

    const handleAddOption = (qIndex: number) => {
        const updatedContent = [...quizContent];
        const options = updatedContent[qIndex].options || [];
        if (options.length >= 10) return;

        const newOptions = [...options, `Option ${options.length + 1}`];
        const newQuestion = { ...updatedContent[qIndex], options: newOptions };
        updatedContent[qIndex] = newQuestion;
        onBlockUpdate({ ...block, content: updatedContent });
        setQuizStatus(`Option ${newOptions.length} added to question ${qIndex + 1}.`);
    };

    const handleRemoveOption = (qIndex: number, optIndex: number) => {
        const updatedContent = [...quizContent];
        const question = updatedContent[qIndex];
        const currentOptions = question.options || [];
        if (currentOptions.length <= 1) return;

        const optionToRemove = currentOptions[optIndex];
        const newOptions = currentOptions.filter((_, i) => i !== optIndex);

        const newQuestion = { ...question, options: newOptions };

        // Handle answer updates if the removed option was selected
        if (question.quizType === "single-choice" && question.answer === optionToRemove) {
            newQuestion.answer = newOptions[0] || "";
        } else if (question.quizType === "multiple-choice" && Array.isArray(question.answer)) {
            newQuestion.answer = question.answer.filter((a) => a !== optionToRemove);
        }

        updatedContent[qIndex] = newQuestion;
        onBlockUpdate({ ...block, content: updatedContent });
        setQuizStatus(`Option ${optIndex + 1} removed from question ${qIndex + 1}.`);
    };

    const handleMultiChoiceAnswerChange = (
        qIndex: number,
        option: string,
        isChecked: boolean
    ) => {
        const currentOptions = quizContent[qIndex].options || [];
        const oldAnswers =
            (quizContent[qIndex].answer as string[] | undefined) || [];

        // Filter out any answers that are no longer valid options
        const validOldAnswers = oldAnswers.filter((a) =>
            currentOptions.includes(a)
        );

        let newAnswers: string[];
        if (isChecked) {
            newAnswers = [...validOldAnswers, option];
        } else {
            newAnswers = validOldAnswers.filter((a) => a !== option);
        }
        handleAnswerChange(qIndex, newAnswers);
    };

    const handleAddQuestion = () => {
        // Get the last question to determine the type
        const lastQuestion =
            quizContent.length > 0 ? quizContent[quizContent.length - 1] : null;

        const newType: QuizQuestionType = "single-choice";

        const newQuestion: QuizQuestion = {
            id: `q${Date.now()}`,
            quizType: newType,
            question: "New Question",
            options: ["Option 1"],
            answer: "Option 1", // Default, will be adjusted below based on type
            targetItems: [],
            draggableItems: [],
            answerMappings: [],
        };

        // Apply specific defaults based on the inherited type
        // switch (newType) {
        //     case "single-choice":
        //         newQuestion.options = ["Option 1", "Option 2", "Option 3", "Option 4"];
        //         newQuestion.answer = "Option 1";
        //         break;
        //     case "multiple-choice":
        //         newQuestion.options = ["Option 1", "Option 2", "Option 3", "Option 4"];
        //         newQuestion.answer = [];
        //         break;
        //     case "true-false":
        //         newQuestion.options = ["True", "False"];
        //         newQuestion.answer = "True";
        //         break;
        //     case "fill-in-the-blanks":
        //         delete newQuestion.options;
        //         newQuestion.answer = "";
        //         break;
        //     case "drag-and-drop":
        //         newQuestion.targetItems = [
        //             { id: `target-${Date.now()}-${Math.random()}`, label: "Match 1" },
        //             { id: `target-${Date.now()}-${Math.random()}`, label: "Match 2" },
        //         ];
        //         newQuestion.draggableItems = [
        //             { id: `item-${Date.now()}-${Math.random()}`, label: "Choice 1" },
        //             { id: `item-${Date.now()}-${Math.random()}`, label: "Choice 2" },
        //         ];
        //         newQuestion.answerMappings = newQuestion.targetItems.map((target, idx) => ({
        //             targetId: target.id,
        //             itemId: newQuestion.draggableItems![idx].id
        //         }));
        //         break;
        // }

        onBlockUpdate({ ...block, content: [...quizContent, newQuestion] });
        setQuizStatus(`Question ${quizContent.length + 1} added.`);
    };

    const handleRemoveQuestion = (qIndex: number) => {
        setDeleteIndex(qIndex);
    };

    const confirmDelete = () => {
        if (deleteIndex === null) return;
        const updatedContent = quizContent.filter((_, index) => index !== deleteIndex);
        onBlockUpdate({ ...block, content: updatedContent });
        setQuizStatus(`Question ${deleteIndex + 1} removed.`);
        setDeleteIndex(null);
    };

    return (
        <div className="space-y-4">
            {quizContent.map((question, qIndex) => (
                <div
                    key={question.id || qIndex}
                    className="space-y-4 rounded-md border p-4 relative"
                >
                    <div className="sr-only" aria-live="polite">
                        {quizStatus}
                    </div>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleRemoveQuestion(qIndex)}
                        disabled={quizContent.length <= 1}
                        aria-label={`Remove Question ${qIndex + 1}`}
                    >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 col-span-2">
                            <Label htmlFor={`quiz-question-${qIndex}`}>
                                Question {qIndex + 1}
                            </Label>
                            <Textarea
                                id={`quiz-question-${qIndex}`}
                                value={question.question}
                                onChange={(e) =>
                                    handleQuestionChange(qIndex, "question", e.target.value)
                                }
                                rows={2}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor={`quiz-type-${qIndex}`}>Question Type</Label>
                            <Select
                                value={question.quizType || "single-choice"}
                                onValueChange={(value: QuizQuestionType) =>
                                    handleQuestionChange(qIndex, "quizType", value)
                                }
                            >
                                <SelectTrigger id={`quiz-type-${qIndex}`}>
                                    <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="single-choice">Single Choice</SelectItem>
                                    <SelectItem value="multiple-choice">
                                        Multiple Choice
                                    </SelectItem>
                                    <SelectItem value="true-false">True/False</SelectItem>
                                    <SelectItem value="fill-in-the-blanks">
                                        Fill in the Blanks
                                    </SelectItem>
                                    <SelectItem value="drag-and-drop">Drag and Drop</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {(question.quizType === "single-choice" ||
                        question.quizType === "multiple-choice") &&
                        question?.options && (
                            <div className="space-y-2">
                                <div className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Options</div>
                                {question?.options.map((option, index) => (
                                    <div key={index} className="flex items-center gap-2 mb-2">
                                        <Textarea
                                            aria-label={`Option ${index + 1}`}
                                            id={`option-${qIndex}-${index}`}
                                            name={`option-${qIndex}-${index}`}
                                            value={option}
                                            onChange={(e) =>
                                                handleOptionChange(qIndex, index, e.target.value)
                                            }
                                            className="flex-1"
                                            placeholder={`Option ${index + 1}`}
                                            rows={1}
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleRemoveOption(qIndex, index)}
                                            disabled={(question.options?.length || 0) <= 1}
                                            aria-label={`Remove Option ${index + 1} from question ${qIndex + 1}`}
                                            className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        >
                                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleAddOption(qIndex)}
                                    disabled={(question.options?.length || 0) >= 10}
                                    className="mt-2"
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add Option
                                </Button>
                            </div>
                        )}
                    {question.quizType === "drag-and-drop" && (
                        <div className="space-y-4">
                            <div className=" flex items-center gap-1">
                                <div className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Choices and Matches</div>
                                <span className="text-xs text-muted-foreground">
                                    (Add upto 100 characters)
                                </span>
                            </div>

                            <div className="space-y-3">
                                {(() => {
                                    const targets = question.targetItems || [];
                                    const draggables = question.draggableItems || [];

                                    return (
                                        <DragAndDropPairsEditor
                                            targets={targets}
                                            draggables={draggables}
                                            showErrors={showErrors}
                                            onChange={(newTargets, newDraggables) => {
                                                const updatedQuestions = [...quizContent];

                                                const answerMappings = newTargets
                                                    .map((target, index) => {
                                                        const draggable = newDraggables[index];
                                                        if (!draggable) return null;

                                                        return {
                                                            targetId: target.id,
                                                            itemId: draggable.id,
                                                        };
                                                    })
                                                    .filter(
                                                        (
                                                            m
                                                        ): m is { targetId: string; itemId: string } =>
                                                            m !== null
                                                    );

                                                updatedQuestions[qIndex] = {
                                                    ...updatedQuestions[qIndex],
                                                    targetItems: newTargets,
                                                    draggableItems: newDraggables,
                                                    answerMappings,
                                                };

                                                onBlockUpdate({
                                                    ...block,
                                                    content: updatedQuestions,
                                                });
                                            }}
                                        />
                                    );
                                })()}
                            </div>
                        </div>
                    )}
                    {question?.quizType !== "drag-and-drop" && (
                        <div className="space-y-2">
                            <Label htmlFor={`quiz-answer-${qIndex}`}>Correct Answer</Label>
                            {question.quizType === "single-choice" &&
                                question?.options && (
                                    <Select
                                        value={question.answer as string}
                                        onValueChange={(value) =>
                                            handleAnswerChange(qIndex, value)
                                        }
                                    >
                                        <SelectTrigger id={`quiz-answer-${qIndex}`}>
                                            <SelectValue placeholder="Select correct answer" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {question.options
                                                .filter((option) => option.trim() !== "")
                                                .map((option, index) => (
                                                    <SelectItem key={index} value={option}>
                                                        {option}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            {question.quizType === "multiple-choice" &&
                                question.options && (
                                    <div className="space-y-2 rounded-md border p-4">
                                        {question.options.map((option, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center gap-2"
                                            >
                                                <Checkbox
                                                    id={`q-${qIndex}-opt-${index}`}
                                                    checked={(
                                                        question.answer as string[]
                                                    )?.includes(option)}
                                                    onCheckedChange={(checked) =>
                                                        handleMultiChoiceAnswerChange(
                                                            qIndex,
                                                            option,
                                                            !!checked
                                                        )
                                                    }
                                                />
                                                <Label
                                                    htmlFor={`q-${qIndex}-opt-${index}`}
                                                    className="font-normal"
                                                >
                                                    {option}
                                                </Label>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            {question.quizType === "true-false" && (
                                <Select
                                    value={question.answer as string}
                                    onValueChange={(value) =>
                                        handleAnswerChange(qIndex, value)
                                    }
                                >
                                    <SelectTrigger id={`quiz-answer-${qIndex}`}>
                                        <SelectValue placeholder="Select correct answer" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="True">True</SelectItem>
                                        <SelectItem value="False">False</SelectItem>
                                    </SelectContent>
                                </Select>
                            )}
                            {question.quizType === "fill-in-the-blanks" && (
                                <Textarea
                                    aria-label="Correct answer"
                                    id={`fill-blank-${qIndex}`}
                                    name={`fill-blank-${qIndex}`}
                                    value={question.answer as string}
                                    onChange={(e) =>
                                        handleAnswerChange(qIndex, e.target.value)
                                    }
                                    placeholder="Enter the correct word or phrase"
                                    rows={1}
                                />
                            )}
                        </div>
                    )}
                </div>
            ))}

            <div className="flex items-center gap-2 mt-4">
                <Button size="sm" variant="outline" onClick={handleAddQuestion}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Question
                </Button>
            </div>

            <DeleteConfirmationModal
                open={deleteIndex !== null}
                onOpenChange={() => setDeleteIndex(null)}
                onConfirm={confirmDelete}
                itemType="question"
            />
        </div>
    );
};

export default QuizSettingEditor;

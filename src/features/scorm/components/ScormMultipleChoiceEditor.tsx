"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

interface ScormMultipleChoiceEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

export default function ScormMultipleChoiceEditor({ block, originalBlock, onUpdate }: ScormMultipleChoiceEditorProps) {
    const content = block.content || {};
    const options = Array.isArray(content.options) ? content.options : [];
    
    const originalContent = originalBlock?.content || {};
    const originalOptions = Array.isArray(originalContent.options) ? originalContent.options : [];

    const handleUpdateQuestion = (question: string) => {
        onUpdate({
            ...block,
            content: {
                ...block.content,
                question,
            },
        });
    };

    const handleUpdateOption = (index: number, field: string, value: any) => {
        const updatedOptions = [...options];
        updatedOptions[index] = { ...updatedOptions[index], [field]: value };
        
        // If it's multiple choice (single correct), uncheck others if this one is set to true
        // Note: The user's JSON says "multipleChoice" but "quizType": "multiple-choice"
        // Usually "multiple-choice" means one answer, and "multiple-response" means multiple.
        // We'll follow the provided data structure.
        if (field === "isCorrect" && value === true && content.quizType === "multiple-choice") {
            updatedOptions.forEach((opt, idx) => {
                if (idx !== index) opt.isCorrect = false;
            });
        }

        onUpdate({
            ...block,
            content: {
                ...block.content,
                options: updatedOptions,
            },
        });
    };

    return (
        <div className="space-y-6">
            {/* Question Section */}
            <div className="space-y-2">
                <Label className="text-xs font-semibold">Question (HTML)</Label>
                <Textarea
                    value={content.question || ""}
                    onChange={(e) => {
                        e.target.style.height = "auto";
                        e.target.style.height = `${e.target.scrollHeight}px`;
                        handleUpdateQuestion(e.target.value);
                    }}
                    ref={(el) => {
                        if (el) {
                            el.style.height = "auto";
                            el.style.height = `${el.scrollHeight}px`;
                        }
                    }}
                    className={cn(
                        "min-h-[80px] resize-none overflow-hidden bg-white text-sm font-mono",
                        originalContent.question && content.question !== originalContent.question && "border-primary/50 ring-1 ring-primary/10"
                    )}
                    placeholder="Question text"
                />
                {originalContent.question && content.question !== originalContent.question && (
                    <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                        <span className="font-bold uppercase text-[9px] block mb-1">Original Question:</span>
                        {originalContent.question}
                    </div>
                )}
            </div>

            {/* Options Section */}
            <div className="space-y-4">
                <h4 className="text-sm font-bold uppercase text-muted-foreground">Options</h4>
                <div className="space-y-3">
                    {options.map((option: any, index: number) => {
                        const originalOption = originalOptions[index];
                        const isTitleChanged = originalOption && option.title !== originalOption.title;
                        const isCorrectChanged = originalOption && option.isCorrect !== originalOption.isCorrect;

                        return (
                            <div key={index} className="flex gap-4 p-4 border rounded-lg bg-muted/5 items-start">
                                <div className="pt-2">
                                    <Checkbox
                                        checked={option.isCorrect}
                                        onCheckedChange={(checked) => handleUpdateOption(index, "isCorrect", checked === true)}
                                        className={cn(isCorrectChanged && "ring-2 ring-primary/20")}
                                    />
                                </div>
                                <div className="flex-1 space-y-2">
                                    <Label className="text-[10px] font-bold uppercase text-muted-foreground flex justify-between">
                                        <span>Option {index + 1} {option.isCorrect ? "(Correct)" : ""}</span>
                                    </Label>
                                    <Input
                                        value={option.title || ""}
                                        onChange={(e) => handleUpdateOption(index, "title", e.target.value)}
                                        className={cn(
                                            "bg-white h-9 text-sm",
                                            isTitleChanged && "border-primary/50 ring-1 ring-primary/10"
                                        )}
                                        placeholder="Option text"
                                    />
                                    {isTitleChanged && originalOption && (
                                        <p className="text-[10px] text-muted-foreground italic">
                                            Original: {originalOption.title || "Untitled"}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

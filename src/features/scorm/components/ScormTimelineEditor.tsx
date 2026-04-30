"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ScormTimelineEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

export default function ScormTimelineEditor({ block, originalBlock, onUpdate }: ScormTimelineEditorProps) {
    const items = Array.isArray(block.content) ? block.content : [];
    const originalItems = Array.isArray(originalBlock?.content) ? originalBlock.content : [];

    const handleUpdateItem = (index: number, field: string, value: string) => {
        const updatedItems = [...items];
        updatedItems[index] = { ...updatedItems[index], [field]: value };
        onUpdate({
            ...block,
            content: updatedItems,
        });
    };

    return (
        <div className="space-y-6">
            {items.map((item: any, index: number) => {
                const originalItem = originalItems[index];
                const isDateChanged = originalItem && item.date !== originalItem.date;
                const isTitleChanged = originalItem && item.title !== originalItem.title;
                const isDescriptionChanged = originalItem && item.description !== originalItem.description;

                return (
                    <div key={index} className="space-y-4 p-4 border rounded-lg bg-muted/20">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground mb-2">
                            <span>Timeline Event {index + 1}</span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-xs font-semibold">Date/Era</Label>
                                <Input
                                    value={item.date || ""}
                                    onChange={(e) => handleUpdateItem(index, "date", e.target.value)}
                                    className={cn(
                                        "bg-white h-9",
                                        isDateChanged && "border-primary/50 ring-1 ring-primary/10"
                                    )}
                                    placeholder="e.g. 1900"
                                />
                                {isDateChanged && originalItem && (
                                    <p className="text-[10px] text-muted-foreground italic">
                                        Original: {originalItem.date || "N/A"}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-semibold">Event Title</Label>
                                <Input
                                    value={item.title || ""}
                                    onChange={(e) => handleUpdateItem(index, "title", e.target.value)}
                                    className={cn(
                                        "bg-white h-9",
                                        isTitleChanged && "border-primary/50 ring-1 ring-primary/10"
                                    )}
                                    placeholder="Event title"
                                />
                                {isTitleChanged && originalItem && (
                                    <p className="text-[10px] text-muted-foreground italic">
                                        Original: {originalItem.title || "Untitled"}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Description (HTML)</Label>
                            <Textarea
                                value={item.description || ""}
                                onChange={(e) => {
                                    e.target.style.height = "auto";
                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                    handleUpdateItem(index, "description", e.target.value);
                                }}
                                ref={(el) => {
                                    if (el) {
                                        el.style.height = "auto";
                                        el.style.height = `${el.scrollHeight}px`;
                                    }
                                }}
                                className={cn(
                                    "min-h-[80px] resize-none overflow-hidden bg-white text-sm font-mono",
                                    isDescriptionChanged && "border-primary/50 ring-1 ring-primary/10"
                                )}
                                placeholder="Event description content"
                            />
                            {isDescriptionChanged && originalItem && (
                                <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                                    <span className="font-bold uppercase text-[9px] block mb-1">Original Content:</span>
                                    {originalItem.description}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

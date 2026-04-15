"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface ScormTabEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

export default function ScormTabEditor({ block, originalBlock, onUpdate }: ScormTabEditorProps) {
    const tabs = Array.isArray(block.content) ? block.content : [];
    const originalTabs = Array.isArray(originalBlock?.content) ? originalBlock.content : [];

    const handleUpdateTab = (index: number, field: string, value: string) => {
        const updatedTabs = [...tabs];
        updatedTabs[index] = { ...updatedTabs[index], [field]: value };
        onUpdate({
            ...block,
            content: updatedTabs,
        });
    };

    return (
        <div className="space-y-6">
            {tabs.map((tab: any, index: number) => {
                const originalTab = originalTabs[index];
                const isTitleChanged = originalTab && tab.title !== originalTab.title;
                const isContentChanged = originalTab && tab.description !== originalTab.description;

                return (
                    <div key={index} className="space-y-4 p-4 border rounded-lg bg-muted/20">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground mb-2">
                            <span>Tab {index + 1}</span>
                        </div>
                        
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Tab Title</Label>
                            <Input
                                value={tab.title || ""}
                                onChange={(e) => handleUpdateTab(index, "title", e.target.value)}
                                className={cn(
                                    "bg-white h-9",
                                    isTitleChanged && "border-primary/50 ring-1 ring-primary/10"
                                )}
                                placeholder="Tab title"
                            />
                            {isTitleChanged && originalTab && (
                                <p className="text-[10px] text-muted-foreground italic">
                                    Original: {originalTab.title || "Untitled"}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Tab Content (HTML)</Label>
                            <Textarea
                                value={tab.description || ""}
                                onChange={(e) => {
                                    e.target.style.height = "auto";
                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                    handleUpdateTab(index, "description", e.target.value);
                                }}
                                ref={(el) => {
                                    if (el) {
                                        el.style.height = "auto";
                                        el.style.height = `${el.scrollHeight}px`;
                                    }
                                }}
                                className={cn(
                                    "min-h-[100px] resize-none overflow-hidden bg-white text-sm font-mono",
                                    isContentChanged && "border-primary/50 ring-1 ring-primary/10"
                                )}
                                placeholder="Tab description content"
                            />
                            {isContentChanged && originalTab && (
                                <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                                    <span className="font-bold uppercase text-[9px] block mb-1">Original Content:</span>
                                    {originalTab.description}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

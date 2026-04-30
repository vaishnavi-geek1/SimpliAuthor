"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ScormSubheadingEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

export default function ScormSubheadingEditor({ block, originalBlock, onUpdate }: ScormSubheadingEditorProps) {
    const content = typeof block.content === 'string' ? block.content : "";
    const originalContent = typeof originalBlock?.content === 'string' ? originalBlock.content : "";
    const isChanged = originalContent !== "" && content !== originalContent;

    return (
        <div className="space-y-2">
            <Label className="text-xs font-semibold text-muted-foreground uppercase">Subheading Text (HTML)</Label>
            <Textarea
                value={content}
                onChange={(e) => {
                    e.target.style.height = "auto";
                    e.target.style.height = `${e.target.scrollHeight}px`;
                    onUpdate({ ...block, content: e.target.value });
                }}
                ref={(el) => {
                    if (el) {
                        el.style.height = "auto";
                        el.style.height = `${el.scrollHeight}px`;
                    }
                }}
                className={cn(
                    "min-h-[60px] resize-none overflow-hidden bg-white text-lg font-medium",
                    isChanged && "border-primary/50 ring-1 ring-primary/10"
                )}
                placeholder="Enter subheading content"
            />
            {isChanged && (
                <div className="mt-2 p-3 bg-slate-50 border rounded-md text-sm text-slate-500 whitespace-pre-wrap">
                    <span className="font-bold uppercase text-[10px] block mb-1">Original Subheading:</span>
                    {originalContent}
                </div>
            )}
        </div>
    );
}

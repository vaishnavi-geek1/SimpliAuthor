"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ScormContinueEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

export default function ScormContinueEditor({ block, originalBlock, onUpdate }: ScormContinueEditorProps) {
    const content = typeof block.content === "string" ? block.content : "";
    const originalContent = typeof originalBlock?.content === "string" ? originalBlock.content : "";
    const isChanged = originalContent !== "" && content !== originalContent;

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label className="text-xs font-semibold">Button label</Label>
                <Input
                    value={content}
                    onChange={(e) => onUpdate({ ...block, content: e.target.value })}
                    className={cn("bg-white h-9", isChanged && "border-primary/50 ring-1 ring-primary/10")}
                    placeholder='e.g. "Click to Proceed"'
                />
                {isChanged && originalContent && (
                    <p className="text-[10px] text-muted-foreground italic">Original: {originalContent}</p>
                )}
            </div>
            <div className="space-y-2 pt-2 border-t border-border/60">
                <Label className="text-xs font-semibold text-muted-foreground">Preview</Label>
                <div className="flex flex-col items-center gap-2 py-4">
                    <div className="h-px w-full max-w-md bg-border" aria-hidden />
                    <Button variant="outline" size="lg" className="min-w-[200px]" type="button" disabled>
                        {content.trim() ? content : "Continue"}
                    </Button>
                    <div className="h-px w-full max-w-md bg-border" aria-hidden />
                </div>
            </div>
        </div>
    );
}

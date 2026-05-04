"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ScormStatementVariantEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

const variantShell: Record<string, string> = {
    a: "rounded-md border border-sky-200/80 bg-sky-50/40 pl-4 border-l-4 border-l-sky-500 min-h-[100px]",
    b: "rounded-md border border-amber-200/80 bg-amber-50/40 pl-4 border-l-4 border-l-amber-500 min-h-[100px]",
    c: "rounded-md border border-violet-200/80 bg-violet-50/40 pl-4 border-l-4 border-l-violet-500 min-h-[100px]",
    d: "rounded-md border border-emerald-200/80 bg-emerald-50/40 pl-4 border-l-4 border-l-emerald-500 min-h-[100px]",
};

export default function ScormStatementVariantEditor({
    block,
    originalBlock,
    onUpdate,
}: ScormStatementVariantEditorProps) {
    const variant = String(block?.type || "").toLowerCase();
    const content = typeof block.content === "string" ? block.content : "";
    const originalContent = typeof originalBlock?.content === "string" ? originalBlock.content : "";
    const isChanged = originalContent !== "" && content !== originalContent;

    const shell = variantShell[variant] ?? variantShell.a;

    return (
        <div className={cn("p-4", shell)}>
            <Label className="text-[10px] font-bold uppercase text-muted-foreground block mb-2">
                Variant {variant.toUpperCase()} — Impact text
            </Label>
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
                    "min-h-[80px] resize-none overflow-hidden bg-white/90 text-sm",
                    isChanged && "border-primary/50 ring-1 ring-primary/10",
                )}
                placeholder="Statement / impact text"
            />
            {isChanged && originalContent && (
                <div className="mt-2 p-2 bg-background/70 border rounded text-[11px] text-muted-foreground whitespace-pre-wrap max-h-28 overflow-auto">
                    <span className="font-bold uppercase text-[9px] block mb-1">Original:</span>
                    {originalContent}
                </div>
            )}
        </div>
    );
}

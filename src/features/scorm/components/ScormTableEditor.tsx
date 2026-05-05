"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ScormTableEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

function readHtml(raw: unknown): string {
    if (raw && typeof raw === "object") {
        const html = (raw as Record<string, unknown>).html;
        return typeof html === "string" ? html : "";
    }
    return "";
}

export default function ScormTableEditor({ block, originalBlock, onUpdate }: ScormTableEditorProps) {
    const html = readHtml(block.content);
    const originalHtml = readHtml(originalBlock?.content);

    return (
        <div className="space-y-2">
            <Label className="text-xs font-semibold">Table HTML</Label>
            <Textarea
                value={html}
                onChange={(e) => {
                    e.target.style.height = "auto";
                    e.target.style.height = `${e.target.scrollHeight}px`;
                    onUpdate({
                        ...block,
                        content: {
                            ...(block.content && typeof block.content === "object" ? block.content : {}),
                            html: e.target.value,
                        },
                    });
                }}
                ref={(el) => {
                    if (el) {
                        el.style.height = "auto";
                        el.style.height = `${el.scrollHeight}px`;
                    }
                }}
                className={cn(
                    "min-h-[140px] resize-none overflow-hidden bg-white text-sm font-mono",
                    html !== originalHtml && "border-primary/50 ring-1 ring-primary/10",
                )}
                placeholder="<table>...</table>"
            />
            {html !== originalHtml && (
                <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-28 overflow-auto">
                    <span className="font-bold uppercase text-[9px] block mb-1">Original Content:</span>
                    {originalHtml || "—"}
                </div>
            )}
        </div>
    );
}

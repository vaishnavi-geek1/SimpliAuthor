"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ScormHeadingParagraphEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

function readPair(content: unknown): { heading: string; paragraph: string } {
    if (content && typeof content === "object") {
        const o = content as { heading?: unknown; paragraph?: unknown };
        return {
            heading: typeof o.heading === "string" ? o.heading : "",
            paragraph: typeof o.paragraph === "string" ? o.paragraph : "",
        };
    }
    return { heading: "", paragraph: "" };
}

export default function ScormHeadingParagraphEditor({
    block,
    originalBlock,
    onUpdate,
}: ScormHeadingParagraphEditorProps) {
    const { heading, paragraph } = readPair(block.content);
    const orig = readPair(originalBlock?.content);
    const isHeadingChanged = heading !== orig.heading;
    const isParagraphChanged = paragraph !== orig.paragraph;

    const patch = (field: "heading" | "paragraph", value: string) => {
        onUpdate({
            ...block,
            content: {
                ...readPair(block.content),
                [field]: value,
            },
        });
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label className="text-xs font-semibold">Heading</Label>
                <Input
                    value={heading}
                    onChange={(e) => patch("heading", e.target.value)}
                    className={cn("bg-white h-9", isHeadingChanged && "border-primary/50 ring-1 ring-primary/10")}
                    placeholder="Heading"
                />
                {isHeadingChanged && (
                    <p className="text-[10px] text-muted-foreground italic">Original: {orig.heading || "—"}</p>
                )}
            </div>
            <div className="space-y-2">
                <Label className="text-xs font-semibold">Paragraph (HTML)</Label>
                <Textarea
                    value={paragraph}
                    onChange={(e) => {
                        e.target.style.height = "auto";
                        e.target.style.height = `${e.target.scrollHeight}px`;
                        patch("paragraph", e.target.value);
                    }}
                    ref={(el) => {
                        if (el) {
                            el.style.height = "auto";
                            el.style.height = `${el.scrollHeight}px`;
                        }
                    }}
                    className={cn(
                        "min-h-[100px] resize-none overflow-hidden bg-white text-sm font-mono",
                        isParagraphChanged && "border-primary/50 ring-1 ring-primary/10",
                    )}
                    placeholder="Paragraph content"
                />
                {isParagraphChanged && orig.paragraph && (
                    <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-28 overflow-auto">
                        <span className="font-bold uppercase text-[9px] block mb-1">Original Content:</span>
                        {orig.paragraph}
                    </div>
                )}
            </div>
        </div>
    );
}

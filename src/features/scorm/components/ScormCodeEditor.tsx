"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ScormCodeEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

type CodeContent = {
    code: string;
    language: string;
};

function readContent(raw: unknown): CodeContent {
    if (raw && typeof raw === "object") {
        const obj = raw as Record<string, unknown>;
        return {
            code: typeof obj.code === "string" ? obj.code : "",
            language: typeof obj.language === "string" ? obj.language : "",
        };
    }
    return { code: "", language: "" };
}

export default function ScormCodeEditor({ block, originalBlock, onUpdate }: ScormCodeEditorProps) {
    const content = readContent(block.content);
    const original = readContent(originalBlock?.content);

    const patch = (field: keyof CodeContent, value: string) => {
        onUpdate({
            ...block,
            content: {
                ...content,
                [field]: value,
            },
        });
    };

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label className="text-xs font-semibold">Language</Label>
                <Input
                    value={content.language}
                    onChange={(e) => patch("language", e.target.value)}
                    className={cn("bg-white h-9", content.language !== original.language && "border-primary/50 ring-1 ring-primary/10")}
                    placeholder="javascript"
                />
                {content.language !== original.language && (
                    <p className="text-[10px] text-muted-foreground italic">Original: {original.language || "—"}</p>
                )}
            </div>

            <div className="space-y-2">
                <Label className="text-xs font-semibold">Code (HTML)</Label>
                <Textarea
                    value={content.code}
                    onChange={(e) => {
                        e.target.style.height = "auto";
                        e.target.style.height = `${e.target.scrollHeight}px`;
                        patch("code", e.target.value);
                    }}
                    ref={(el) => {
                        if (el) {
                            el.style.height = "auto";
                            el.style.height = `${el.scrollHeight}px`;
                        }
                    }}
                    className={cn(
                        "min-h-[120px] resize-none overflow-hidden bg-white text-sm font-mono",
                        content.code !== original.code && "border-primary/50 ring-1 ring-primary/10",
                    )}
                    placeholder="<pre><code class='language-javascript'>...</code></pre>"
                />
                {content.code !== original.code && (
                    <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-28 overflow-auto">
                        <span className="font-bold uppercase text-[9px] block mb-1">Original Content:</span>
                        {original.code || "—"}
                    </div>
                )}
            </div>
        </div>
    );
}

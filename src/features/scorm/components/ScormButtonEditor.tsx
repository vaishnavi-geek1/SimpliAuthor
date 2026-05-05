"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ScormButtonEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

type ButtonContent = {
    label: string;
    description: string;
    destination: string;
};

function readContent(raw: unknown): ButtonContent {
    if (raw && typeof raw === "object") {
        const obj = raw as Record<string, unknown>;
        return {
            label: typeof obj.label === "string" ? obj.label : "",
            description: typeof obj.description === "string" ? obj.description : "",
            destination: typeof obj.destination === "string" ? obj.destination : "",
        };
    }
    return { label: "", description: "", destination: "" };
}

export default function ScormButtonEditor({ block, originalBlock, onUpdate }: ScormButtonEditorProps) {
    const content = readContent(block.content);
    const original = readContent(originalBlock?.content);

    const patch = (field: keyof ButtonContent, value: string) => {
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
                <Label className="text-xs font-semibold">Label</Label>
                <Input
                    value={content.label}
                    onChange={(e) => patch("label", e.target.value)}
                    className={cn("bg-white h-9", content.label !== original.label && "border-primary/50 ring-1 ring-primary/10")}
                    placeholder="Button label"
                />
                {content.label !== original.label && (
                    <p className="text-[10px] text-muted-foreground italic">Original: {original.label || "—"}</p>
                )}
            </div>

            <div className="space-y-2">
                <Label className="text-xs font-semibold">Description (HTML)</Label>
                <Textarea
                    value={content.description}
                    onChange={(e) => {
                        e.target.style.height = "auto";
                        e.target.style.height = `${e.target.scrollHeight}px`;
                        patch("description", e.target.value);
                    }}
                    ref={(el) => {
                        if (el) {
                            el.style.height = "auto";
                            el.style.height = `${el.scrollHeight}px`;
                        }
                    }}
                    className={cn(
                        "min-h-[90px] resize-none overflow-hidden bg-white text-sm font-mono",
                        content.description !== original.description && "border-primary/50 ring-1 ring-primary/10",
                    )}
                    placeholder="<p>Supporting description</p>"
                />
                {content.description !== original.description && (
                    <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                        <span className="font-bold uppercase text-[9px] block mb-1">Original Content:</span>
                        {original.description || "—"}
                    </div>
                )}
            </div>

            <div className="space-y-2">
                <Label className="text-xs font-semibold">Destination</Label>
                <Input
                    value={content.destination}
                    onChange={(e) => patch("destination", e.target.value)}
                    className={cn(
                        "bg-white h-9",
                        content.destination !== original.destination && "border-primary/50 ring-1 ring-primary/10",
                    )}
                    placeholder="URL, lesson id, or email target"
                />
                {content.destination !== original.destination && (
                    <p className="text-[10px] text-muted-foreground italic">Original: {original.destination || "—"}</p>
                )}
            </div>
        </div>
    );
}

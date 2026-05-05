"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ScormButtonStackEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

type ButtonItem = {
    label: string;
    description: string;
    destination: string;
};

function readButtons(raw: unknown): ButtonItem[] {
    const source =
        raw && typeof raw === "object" && Array.isArray((raw as Record<string, unknown>).buttons)
            ? ((raw as Record<string, unknown>).buttons as unknown[])
            : [];

    return source.map((item) => {
        const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
        return {
            label: typeof obj.label === "string" ? obj.label : "",
            description: typeof obj.description === "string" ? obj.description : "",
            destination: typeof obj.destination === "string" ? obj.destination : "",
        };
    });
}

export default function ScormButtonStackEditor({ block, originalBlock, onUpdate }: ScormButtonStackEditorProps) {
    const buttons = readButtons(block.content);
    const originalButtons = readButtons(originalBlock?.content);

    const updateButton = (index: number, field: keyof ButtonItem, value: string) => {
        const updatedButtons = [...buttons];
        updatedButtons[index] = {
            ...updatedButtons[index],
            [field]: value,
        };

        onUpdate({
            ...block,
            content: {
                ...(block.content && typeof block.content === "object" ? block.content : {}),
                buttons: updatedButtons,
            },
        });
    };

    if (buttons.length === 0) {
        return (
            <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                No buttons found in this stack.
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {buttons.map((button, index) => {
                const original = originalButtons[index];
                return (
                    <div key={index} className="space-y-3 rounded-lg border bg-muted/20 p-4">
                        <p className="text-xs font-bold uppercase text-muted-foreground">Button {index + 1}</p>

                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Label</Label>
                            <Input
                                value={button.label}
                                onChange={(e) => updateButton(index, "label", e.target.value)}
                                className={cn(
                                    "bg-white h-9",
                                    original && button.label !== original.label && "border-primary/50 ring-1 ring-primary/10",
                                )}
                                placeholder="Button label"
                            />
                            {original && button.label !== original.label && (
                                <p className="text-[10px] text-muted-foreground italic">Original: {original.label || "—"}</p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Description (HTML)</Label>
                            <Textarea
                                value={button.description}
                                onChange={(e) => {
                                    e.target.style.height = "auto";
                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                    updateButton(index, "description", e.target.value);
                                }}
                                ref={(el) => {
                                    if (el) {
                                        el.style.height = "auto";
                                        el.style.height = `${el.scrollHeight}px`;
                                    }
                                }}
                                className={cn(
                                    "min-h-[80px] resize-none overflow-hidden bg-white text-sm font-mono",
                                    original && button.description !== original.description && "border-primary/50 ring-1 ring-primary/10",
                                )}
                                placeholder="<p>Description</p>"
                            />
                            {original && button.description !== original.description && (
                                <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                                    <span className="font-bold uppercase text-[9px] block mb-1">Original Content:</span>
                                    {original.description || "—"}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Destination</Label>
                            <Input
                                value={button.destination}
                                onChange={(e) => updateButton(index, "destination", e.target.value)}
                                className={cn(
                                    "bg-white h-9",
                                    original && button.destination !== original.destination && "border-primary/50 ring-1 ring-primary/10",
                                )}
                                placeholder="URL, lesson id, or email target"
                            />
                            {original && button.destination !== original.destination && (
                                <p className="text-[10px] text-muted-foreground italic">Original: {original.destination || "—"}</p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

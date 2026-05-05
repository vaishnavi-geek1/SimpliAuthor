"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ColumnCell = { heading: string; paragraph: string };

function normalizeColumns(raw: unknown, columnCount: number): ColumnCell[] {
    const arr: ColumnCell[] = Array.isArray(raw)
        ? raw.map((cell: any) => ({
              heading: typeof cell?.heading === "string" ? cell.heading : "",
              paragraph: typeof cell?.paragraph === "string" ? cell.paragraph : "",
          }))
        : [];
    while (arr.length < columnCount) arr.push({ heading: "", paragraph: "" });
    return arr.slice(0, columnCount);
}

interface ScormMultiColumnEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
    columnCount: 2 | 3;
    sectionLabel: string;
}

export default function ScormMultiColumnEditor({
    block,
    originalBlock,
    onUpdate,
    columnCount,
    sectionLabel,
}: ScormMultiColumnEditorProps) {
    const items = normalizeColumns(block.content, columnCount);
    const originalItems = normalizeColumns(originalBlock?.content, columnCount);

    const handleUpdateItem = (index: number, field: keyof ColumnCell, value: string) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        onUpdate({
            ...block,
            content: updated,
        });
    };

    return (
        <div
            className={cn(
                "grid gap-6",
                columnCount === 2 && "grid-cols-1 lg:grid-cols-2",
                columnCount === 3 && "grid-cols-1 lg:grid-cols-3",
            )}
        >
            {items.map((item: ColumnCell, index: number) => {
                const originalItem = originalItems[index];
                const isHeadingChanged = originalItem && item.heading !== originalItem.heading;
                const isParagraphChanged = originalItem && item.paragraph !== originalItem.paragraph;

                return (
                    <div key={index} className="space-y-4 p-4 border rounded-lg bg-muted/20">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground mb-2">
                            <span>
                                {sectionLabel} {index + 1}
                            </span>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Heading</Label>
                            <Input
                                value={item.heading || ""}
                                onChange={(e) => handleUpdateItem(index, "heading", e.target.value)}
                                className={cn(
                                    "bg-white h-9",
                                    isHeadingChanged && "border-primary/50 ring-1 ring-primary/10",
                                )}
                                placeholder="Heading"
                            />
                            {isHeadingChanged && originalItem && (
                                <p className="text-[10px] text-muted-foreground italic">
                                    Original: {originalItem.heading || "—"}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Paragraph (HTML)</Label>
                            <Textarea
                                value={item.paragraph || ""}
                                onChange={(e) => {
                                    e.target.style.height = "auto";
                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                    handleUpdateItem(index, "paragraph", e.target.value);
                                }}
                                ref={(el) => {
                                    if (el) {
                                        el.style.height = "auto";
                                        el.style.height = `${el.scrollHeight}px`;
                                    }
                                }}
                                className={cn(
                                    "min-h-[80px] resize-none overflow-hidden bg-white text-sm font-mono",
                                    isParagraphChanged && "border-primary/50 ring-1 ring-primary/10",
                                )}
                                placeholder="Paragraph content"
                            />
                            {isParagraphChanged && originalItem && (
                                <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                                    <span className="font-bold uppercase text-[9px] block mb-1">
                                        Original Content:
                                    </span>
                                    {originalItem.paragraph}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

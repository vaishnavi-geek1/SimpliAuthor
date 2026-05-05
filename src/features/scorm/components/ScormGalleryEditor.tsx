"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface ScormGalleryEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

type GalleryItem = {
    url: string;
    alt: string;
    caption: string;
};

function readItems(raw: unknown): GalleryItem[] {
    const source = (() => {
        if (Array.isArray(raw)) return raw;
        if (raw && typeof raw === "object") {
            const obj = raw as Record<string, unknown>;
            if (Array.isArray(obj.items)) return obj.items;
            if (Array.isArray(obj.images)) return obj.images;
        }
        return [];
    })();

    return source.map((item) => {
        const obj = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
        return {
            url: typeof obj.url === "string" ? obj.url : "",
            alt: typeof obj.alt === "string" ? obj.alt : "",
            caption: typeof obj.caption === "string" ? obj.caption : "",
        };
    });
}

export default function ScormGalleryEditor({ block, originalBlock, onUpdate }: ScormGalleryEditorProps) {
    const items = readItems(block.content);
    const originalItems = readItems(originalBlock?.content);

    const updateItem = (index: number, field: keyof GalleryItem, value: string) => {
        const updatedItems = [...items];
        updatedItems[index] = {
            ...updatedItems[index],
            [field]: value,
        };

        const currentContent = block.content;
        if (Array.isArray(currentContent)) {
            onUpdate({ ...block, content: updatedItems });
            return;
        }

        if (currentContent && typeof currentContent === "object" && Array.isArray((currentContent as Record<string, unknown>).images)) {
            onUpdate({
                ...block,
                content: { ...(currentContent as Record<string, unknown>), images: updatedItems },
            });
            return;
        }

        onUpdate({
            ...block,
            content: { ...(currentContent && typeof currentContent === "object" ? currentContent : {}), items: updatedItems },
        });
    };

    if (items.length === 0) {
        return (
            <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
                No gallery items found.
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {items.map((item, index) => {
                const original = originalItems[index];
                return (
                    <div key={index} className="space-y-3 rounded-lg border bg-muted/20 p-4">
                        <p className="text-xs font-bold uppercase text-muted-foreground">Item {index + 1}</p>
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Image URL</Label>
                            <Input
                                value={item.url}
                                onChange={(e) => updateItem(index, "url", e.target.value)}
                                className={cn("bg-white h-9", original && item.url !== original.url && "border-primary/50 ring-1 ring-primary/10")}
                                placeholder="scormcontent/assets/image.jpg"
                            />
                            {original && item.url !== original.url && (
                                <p className="text-[10px] text-muted-foreground italic">Original: {original.url || "—"}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Alt Text</Label>
                            <Input
                                value={item.alt}
                                onChange={(e) => updateItem(index, "alt", e.target.value)}
                                className={cn("bg-white h-9", original && item.alt !== original.alt && "border-primary/50 ring-1 ring-primary/10")}
                                placeholder="Image description"
                            />
                            {original && item.alt !== original.alt && (
                                <p className="text-[10px] text-muted-foreground italic">Original: {original.alt || "—"}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold">Caption</Label>
                            <Input
                                value={item.caption}
                                onChange={(e) => updateItem(index, "caption", e.target.value)}
                                className={cn(
                                    "bg-white h-9",
                                    original && item.caption !== original.caption && "border-primary/50 ring-1 ring-primary/10",
                                )}
                                placeholder="Optional caption"
                            />
                            {original && item.caption !== original.caption && (
                                <p className="text-[10px] text-muted-foreground italic">Original: {original.caption || "—"}</p>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

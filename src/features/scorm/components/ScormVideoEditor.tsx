"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ScormVideoEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
    sessionId: string | null;
    videoPaths: string[];
}

export default function ScormVideoEditor({
    block,
    originalBlock,
    onUpdate,
    sessionId,
    videoPaths,
}: ScormVideoEditorProps) {
    const content = block.content && typeof block.content === "object" ? block.content : {};
    const path =
        typeof (content as { path?: unknown }).path === "string"
            ? (content as { path: string }).path
            : "";

    const originalContent =
        originalBlock?.content && typeof originalBlock.content === "object" ? originalBlock.content : {};
    const originalPath =
        typeof (originalContent as { path?: unknown }).path === "string"
            ? (originalContent as { path: string }).path
            : "";
    const isPathChanged =
        originalPath !== "" ? path !== originalPath : path !== "";

    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
    const serveUrl =
        sessionId && path
            ? `${baseUrl}/api/scorm/editor/sessions/${sessionId}/media/serve?mediaId=${encodeURIComponent(path)}`
            : "";

    const setPath = (next: string) => {
        onUpdate({
            ...block,
            content: {
                ...content,
                path: next,
            },
        });
    };

    const labelFor = (mediaPath: string) => mediaPath.split("/").pop() || mediaPath;

    const selectOptions =
        path && !videoPaths.includes(path) ? [...new Set([path, ...videoPaths])] : videoPaths;

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                <Label className="text-xs font-semibold">Video</Label>
                {videoPaths.length > 0 ? (
                    <Select value={path || undefined} onValueChange={setPath}>
                        <SelectTrigger
                            className={cn(
                                "bg-white h-9",
                                isPathChanged && "border-primary/50 ring-1 ring-primary/10",
                            )}
                        >
                            <SelectValue placeholder="Choose a video" />
                        </SelectTrigger>
                        <SelectContent>
                            {selectOptions.map((p) => (
                                <SelectItem key={p} value={p}>
                                    {labelFor(p)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <>
                        <p className="text-xs text-muted-foreground">
                            No videos were returned for this package. Enter the media path stored in slide JSON if you have
                            it.
                        </p>
                        <Input
                            value={path}
                            onChange={(e) => setPath(e.target.value)}
                            className={cn(
                                "bg-white h-9",
                                isPathChanged && "border-primary/50 ring-1 ring-primary/10",
                            )}
                            placeholder="Path to video asset"
                        />
                    </>
                )}
                {isPathChanged && originalPath && (
                    <p className="text-[10px] text-muted-foreground italic">Original: {labelFor(originalPath)}</p>
                )}
            </div>
            <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground">Preview</Label>
                {serveUrl ? (
                    <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-slate-50">
                        <video src={serveUrl} controls className="h-full w-full object-contain" preload="metadata" />
                    </div>
                ) : (
                    <div className="flex h-28 items-center justify-center rounded-md border-2 border-dashed text-muted-foreground text-sm">
                        Select a video to preview
                    </div>
                )}
            </div>
        </div>
    );
}

"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface ScormAttachmentEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

type AttachmentContent = {
    url: string;
    filename: string;
    mimeType: string;
    size: string;
    originalUrl: string;
};

function readContent(raw: unknown): AttachmentContent {
    if (raw && typeof raw === "object") {
        const obj = raw as Record<string, unknown>;
        return {
            url: typeof obj.url === "string" ? obj.url : "",
            filename: typeof obj.filename === "string" ? obj.filename : "",
            mimeType: typeof obj.mimeType === "string" ? obj.mimeType : "",
            size: typeof obj.size === "string" ? obj.size : "",
            originalUrl: typeof obj.originalUrl === "string" ? obj.originalUrl : "",
        };
    }
    return { url: "", filename: "", mimeType: "", size: "", originalUrl: "" };
}

export default function ScormAttachmentEditor({ block, originalBlock, onUpdate }: ScormAttachmentEditorProps) {
    const content = readContent(block.content);
    const original = readContent(originalBlock?.content);

    const patch = (field: keyof AttachmentContent, value: string) => {
        onUpdate({
            ...block,
            content: {
                ...content,
                [field]: value,
            },
        });
    };

    const fields: { key: keyof AttachmentContent; label: string; placeholder: string }[] = [
        { key: "url", label: "URL", placeholder: "scormcontent/assets/file.pdf" },
        { key: "filename", label: "Filename", placeholder: "stored-file-name.pdf" },
        { key: "originalUrl", label: "Original URL / Name", placeholder: "Original file reference" },
        { key: "mimeType", label: "MIME Type", placeholder: "application/pdf" },
        { key: "size", label: "Size", placeholder: "539286" },
    ];

    return (
        <div className="grid grid-cols-1 gap-4">
            {fields.map((field) => (
                <div key={field.key} className="space-y-2">
                    <Label className="text-xs font-semibold">{field.label}</Label>
                    <Input
                        value={content[field.key]}
                        onChange={(e) => patch(field.key, e.target.value)}
                        className={cn(
                            "bg-white h-9",
                            content[field.key] !== original[field.key] && "border-primary/50 ring-1 ring-primary/10",
                        )}
                        placeholder={field.placeholder}
                    />
                    {content[field.key] !== original[field.key] && (
                        <p className="text-[10px] text-muted-foreground italic">Original: {original[field.key] || "—"}</p>
                    )}
                </div>
            ))}
        </div>
    );
}

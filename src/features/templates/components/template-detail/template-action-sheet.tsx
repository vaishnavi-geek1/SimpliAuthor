'use client';

import { useState, useEffect } from 'react';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export type SheetType = "add-module" | "edit-module" | "add-lesson";

interface TemplateActionSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    type: SheetType | null;
    initialTitle?: string;
    isSubmitting: boolean;
    onSubmit: (data: { title: string; mode: "scratch" | "generate" | "template" }) => void;
}

const MAX_TITLE_LENGTH = 255;

export default function TemplateActionSheet({
    open,
    onOpenChange,
    type,
    initialTitle = "",
    isSubmitting,
    onSubmit
}: TemplateActionSheetProps) {
    const [title, setTitle] = useState(initialTitle);
    const [lessonMode, setLessonMode] = useState<"scratch" | "generate" | "template">("scratch");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setTitle(initialTitle);
            setError(null);
            setLessonMode("scratch");
        }
    }, [open, initialTitle]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) {
            setError("Title is required");
            return;
        }
        if (title.length > MAX_TITLE_LENGTH) {
            setError(`Title cannot exceed ${MAX_TITLE_LENGTH} characters`);
            return;
        }
        onSubmit({ title, mode: lessonMode });
    };

    const getSheetInfo = () => {
        switch (type) {
            case "add-module":
                return {
                    title: "Add New Module",
                    description: "Create a new module to organize your lessons.",
                };
            case "edit-module":
                return {
                    title: "Edit Module",
                    description: "Rename your existing module.",
                };
            case "add-lesson":
                return {
                    title: "Add New Lesson",
                    description: "Create a new lesson within this module.",
                };
            default:
                return { title: "", description: "" };
        }
    };

    const info = getSheetInfo();

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-lg">
                <SheetHeader>
                    <SheetTitle>{info.title}</SheetTitle>
                    <SheetDescription>{info.description}</SheetDescription>
                </SheetHeader>
                <form onSubmit={handleSubmit} className="space-y-6 py-6">
                    <div className="space-y-2">
                        <Label htmlFor="item-title" className="flex justify-between">
                            <span>Title</span>
                            <span className={`text-xs ${title.length > MAX_TITLE_LENGTH ? 'text-destructive' : 'text-muted-foreground'}`}>
                                {title.length} / {MAX_TITLE_LENGTH}
                            </span>
                        </Label>
                        <Input
                            id="item-title"
                            value={title}
                            onChange={(e) => {
                                setTitle(e.target.value);
                                if (error) setError(null);
                            }}
                            placeholder={type === 'add-lesson' ? "Lesson title" : "Module title"}
                            className={error ? "border-destructive focus-visible:ring-destructive" : ""}
                            autoFocus
                        />
                        {error && <p className="text-sm text-destructive font-medium">{error}</p>}
                    </div>

                    {type === 'add-lesson' && (
                        <div className="space-y-4 pt-2">
                            <Label className="font-semibold text-base">Lesson Type</Label>
                            <RadioGroup value={lessonMode} onValueChange={(val: any) => setLessonMode(val)} className="grid gap-3">
                                <div className="flex items-center space-x-3 space-y-0 rounded-md border p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                                    <RadioGroupItem value="scratch" id="scratch" />
                                    <Label htmlFor="scratch" className="font-medium cursor-pointer flex-1">
                                        Create from scratch
                                        <p className="text-xs text-muted-foreground font-normal mt-1">Start with an empty lesson and add blocks manually.</p>
                                    </Label>
                                </div>
                                <div className="flex items-center space-x-3 space-y-0 rounded-md border p-4 opacity-50 cursor-not-allowed bg-muted/20">
                                    <RadioGroupItem value="template" id="template" disabled />
                                    <Label htmlFor="template" className="font-medium flex-1">
                                        Use a template
                                        <p className="text-xs text-muted-foreground font-normal mt-1 text-orange-600">Coming soon</p>
                                    </Label>
                                </div>
                            </RadioGroup>
                        </div>
                    )}

                    <SheetFooter className="pt-4">
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting} variant="secondary">
                            {isSubmitting ? "Saving..." : (type?.startsWith('edit') ? "Update" : "Create")}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}

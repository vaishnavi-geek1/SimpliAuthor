"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

interface ScormAccordionEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (newContent: any) => void;
}

export default function ScormAccordionEditor({ block, originalBlock, onUpdate }: ScormAccordionEditorProps) {
    const { toast } = useToast();
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
    const [tempTitle, setTempTitle] = useState("");

    const items = Array.isArray(block.content) ? block.content : [];
    const originalItems = Array.isArray(originalBlock?.content) ? originalBlock.content : [];

    const handleUpdateItem = (index: number, field: string, value: string) => {
        const updatedItems = [...items];
        updatedItems[index] = { ...updatedItems[index], [field]: value };
        onUpdate({
            ...block,
            content: updatedItems,
        });
    };

    const openEditSheet = (index: number) => {
        setEditingItemIndex(index);
        setTempTitle(items[index].title || "");
        setIsSheetOpen(true);
    };

    const handleSaveTitle = () => {
        if (editingItemIndex !== null) {
            handleUpdateItem(editingItemIndex, "title", tempTitle);
            setIsSheetOpen(false);
            setEditingItemIndex(null);
        }
    };

    return (
        <div className="space-y-6">
            {items.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8 border border-dashed rounded-md">
                    No items found in this accordion.
                </div>
            )}

            <Accordion type="single" collapsible className="grid grid-cols-1 gap-4">
                {items.map((item: any, index: number) => {
                    const originalItem = originalItems[index];
                    const isContentChanged = originalItem && item.description !== originalItem.description;

                    return (
                        <AccordionItem key={`item-${index}`} value={`item-${index}`} className="border rounded-lg bg-muted/30 px-4 transition-all duration-300">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 flex-1">
                                    <AccordionTrigger className="hover:no-underline py-4 flex-1 justify-start gap-4">
                                        <span className="text-sm font-semibold whitespace-nowrap">Item {index + 1}:</span>
                                        <span className="text-sm text-left line-clamp-1">{item.title || "Untitled Item"}</span>
                                    </AccordionTrigger>
                                </div>
                                <div className="flex items-center gap-1">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openEditSheet(index);
                                        }}
                                        className="h-8 w-8"
                                        aria-label="Edit title"
                                    >
                                        <Pencil className="h-4 w-4 text-muted-foreground" />
                                    </Button>
                                </div>
                            </div>
                            <AccordionContent className="pb-4 pt-2 space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">Description (HTML Support)</Label>
                                    <Textarea
                                        value={item.description || ""}
                                        onChange={(e) => {
                                            e.target.style.height = "auto";
                                            e.target.style.height = `${e.target.scrollHeight}px`;
                                            handleUpdateItem(index, "description", e.target.value);
                                        }}
                                        ref={(el) => {
                                            if (el) {
                                                el.style.height = "auto";
                                                el.style.height = `${el.scrollHeight}px`;
                                            }
                                        }}
                                        className="min-h-[100px] resize-none overflow-hidden border-slate-200 focus:border-primary focus:ring-primary/10 text-base font-mono bg-white"
                                        placeholder="Enter content here, tags will be visible."
                                    />

                                    {isContentChanged && (
                                        <div className="mt-4 p-4 bg-slate-50/50 rounded-md border border-slate-100">
                                            <p className="text-xs font-semibold text-slate-400 mb-2">Original State:</p>
                                            <div className="text-sm text-slate-500 whitespace-pre-wrap leading-relaxed max-h-[200px] overflow-auto">
                                                {originalItem.description}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    );
                })}
            </Accordion>

            {/* Title Edit Sheet */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent side="right">
                    <SheetHeader>
                        <SheetTitle>Edit Item Title</SheetTitle>
                    </SheetHeader>
                    <div className="space-y-4 py-6">
                        <div className="space-y-2">
                            <Label htmlFor="edit-title">Title</Label>
                            <Input
                                id="edit-title"
                                value={tempTitle}
                                onChange={(e) => setTempTitle(e.target.value)}
                                maxLength={100}
                                placeholder="Edit title"
                            />
                            <p className="text-xs text-muted-foreground text-right">
                                {tempTitle.length}/100
                            </p>
                        </div>

                        {editingItemIndex !== null && originalItems[editingItemIndex] && tempTitle !== originalItems[editingItemIndex].title && (
                            <div className="p-3 bg-slate-50 rounded-md border border-slate-100">
                                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Original Title</p>
                                <p className="text-sm text-slate-600">{originalItems[editingItemIndex].title || `Item ${editingItemIndex + 1}`}</p>
                            </div>
                        )}
                    </div>
                    <SheetFooter>
                        <Button variant="outline" onClick={() => setIsSheetOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="secondary" onClick={handleSaveTitle}>
                            Update Title
                        </Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </div>
    );
}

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

interface ScormTabEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (newContent: any) => void;
}

export default function ScormTabEditor({ block, originalBlock, onUpdate }: ScormTabEditorProps) {
    const { toast } = useToast();
    const [activeTabIndex, setActiveTabIndex] = useState(0);
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [editingTabIndex, setEditingTabIndex] = useState<number | null>(null);
    const [tempTitle, setTempTitle] = useState("");

    const tabs = Array.isArray(block.content) ? block.content : [];
    const originalTabs = Array.isArray(originalBlock?.content) ? originalBlock.content : [];

    const handleUpdateTab = (index: number, field: string, value: string) => {
        const updatedTabs = [...tabs];
        updatedTabs[index] = { ...updatedTabs[index], [field]: value };
        onUpdate({
            ...block,
            content: updatedTabs,
        });
    };

    const openEditSheet = (index: number) => {
        setEditingTabIndex(index);
        setTempTitle(tabs[index].title || "");
        setIsSheetOpen(true);
    };

    const handleSaveTitle = () => {
        if (editingTabIndex !== null) {
            handleUpdateTab(editingTabIndex, "title", tempTitle);
            setIsSheetOpen(false);
            setEditingTabIndex(null);
        }
    };

    const currentTab = tabs[activeTabIndex];
    const originalTab = originalTabs[activeTabIndex];
    const isContentChanged = originalTab && currentTab && currentTab.description !== originalTab.description;

    return (
        <div className="space-y-6">
            {/* Tab Navigation */}
            <div className="flex flex-wrap gap-2 border-b pb-2">
                {tabs.map((tab: any, index: number) => (
                    <div
                        key={`tab-${index}`}
                        className={cn(
                            "group relative flex items-center gap-2 px-4 py-2 rounded-t-md border-t border-l border-r transition-all cursor-pointer",
                            activeTabIndex === index
                                ? "bg-background border-b-transparent -mb-[9px] z-10"
                                : "bg-muted/50 border-transparent hover:bg-muted"
                        )}
                        onClick={() => setActiveTabIndex(index)}
                    >
                        <span className="text-sm font-medium">
                            {tab.title || `Tab ${index + 1}`}
                        </span>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openEditSheet(index);
                                }}
                                className="p-1 hover:bg-muted rounded"
                                aria-label="Edit title"
                            >
                                <Pencil className="h-3 w-3 text-muted-foreground" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Area */}
            {currentTab && (
                <div className="pt-4">
                    <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">Content (HTML Support)</Label>
                            <Textarea
                                value={currentTab.description || ""}
                                onChange={(e) => {
                                    e.target.style.height = "auto";
                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                    handleUpdateTab(activeTabIndex, "description", e.target.value);
                                }}
                                ref={(el) => {
                                    if (el) {
                                        el.style.height = "auto";
                                        el.style.height = `${el.scrollHeight}px`;
                                    }
                                }}
                                className="min-h-[150px] resize-none overflow-hidden border-slate-200 focus:border-primary focus:ring-primary/10 text-base font-mono"
                                placeholder="Enter content here, tags will be visible."
                            />

                            {isContentChanged && (
                                <div className="mt-4 p-4 bg-slate-50/50 rounded-md border border-slate-100">
                                    <p className="text-xs font-semibold text-slate-400 mb-2">Original State:</p>
                                    <div className="text-sm text-slate-500 whitespace-pre-wrap leading-relaxed max-h-[200px] overflow-auto">
                                        {originalTab.description}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Title Edit Sheet */}
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetContent side="right">
                    <SheetHeader>
                        <SheetTitle>Edit Tab Title</SheetTitle>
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

                        {editingTabIndex !== null && originalTabs[editingTabIndex] && tempTitle !== originalTabs[editingTabIndex].title && (
                            <div className="p-3 bg-slate-50 rounded-md border border-slate-100">
                                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Original Title</p>
                                <p className="text-sm text-slate-600">{originalTabs[editingTabIndex].title || `Tab ${editingTabIndex + 1}`}</p>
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

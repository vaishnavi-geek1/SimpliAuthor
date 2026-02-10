"use client";

import { useEffect, useState } from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, PlusCircle } from "lucide-react";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableItem } from "@/components/ui/sortable-item";
import { useToast } from "@/hooks/use-toast";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function TabEditor({
    block,
    onBlockUpdate,
}: {
    block: Block;
    onBlockUpdate: (updatedBlock: Block) => void;
}) {
    const { toast } = useToast();
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const tabs =
        Array.isArray(block.content?.tabs) && block.content.tabs.length > 0
            ? block.content.tabs
            : Array.from({ length: 1 }).map((_, idx) => ({
                id: `tab-${Date.now()}-${idx}`,
                title: `Tab ${idx + 1}`,
                content: `Content for ${idx + 1}`,
            }));

    // Ensure we start with 3 default tabs when a tab block is first created
    useEffect(() => {
        if (!Array.isArray(block.content?.tabs) || block.content.tabs.length === 0) {
            onBlockUpdate({
                ...block,
                content: {
                    ...block.content,
                    tabs,
                },
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [block.id]);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = tabs.findIndex((item: any) => item.id === active.id);
            const newIndex = tabs.findIndex((item: any) => item.id === over.id);
            const newTabs = arrayMove(tabs, oldIndex, newIndex);

            onBlockUpdate({
                ...block,
                content: {
                    ...block.content,
                    tabs: newTabs,
                },
            });
        }
    };

    const handleAddTab = () => {
        if (tabs.length >= 10) {
            toast({
                variant: "destructive",
                title: "Maximum tabs reached",
                description: "You can add up to 10 tabs.",
            });
            return;
        }

        const newTab = {
            id: `tab-${Date.now()}`,
            title: `Tab ${tabs.length + 1}`,
            content: `Content for ${tabs.length + 1}`,
        };
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                tabs: [...tabs, newTab],
            },
        });
    };

    const handleUpdateTab = (index: number, field: "title" | "content", value: string) => {
        const updatedTabs = [...tabs];
        updatedTabs[index] = { ...updatedTabs[index], [field]: value };
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                tabs: updatedTabs,
            },
        });
    };

    const handleDeleteTab = (index: number) => {
        if (tabs.length <= 1) {
            toast({
                variant: "destructive",
                title: "At least one tab required",
                description: "Tab block must have at least one tab.",
            });
            return;
        }
        setDeleteId(index);
    };

    const confirmDelete = () => {
        if (deleteId === null) return;

        const updatedTabs = tabs.filter((_: any, i: number) => i !== deleteId);
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                tabs: updatedTabs,
            },
        });
        setDeleteId(null);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Label className="text-sm font-medium uppercase text-muted-foreground">
                    Tabs
                </Label>
            </div>

            {tabs.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8 border border-dashed rounded-md">
                    No tabs created yet. Click "Add Tab" to create one.
                </div>
            )}

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={tabs.map((t: any) => t.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-4">
                        {tabs.map((tab: any, index: number) => {
                            const titleEmpty = !String(tab?.title ?? "").trim();
                            const contentEmpty = !String(tab?.content ?? "").trim();

                            return (
                                <SortableItem key={tab.id || index} id={tab.id}>
                                    <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-sm">Tab {index + 1}</h3>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => handleDeleteTab(index)}
                                                disabled={tabs.length <= 1}
                                                className="h-7 w-7 text-destructive hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex justify-between items-center">
                                                <Label htmlFor={`tab-title-${index}`} className="text-sm">
                                                    Title
                                                </Label>
                                                <span className="text-xs text-muted-foreground">
                                                    {(tab.title || "").length}/50
                                                </span>
                                            </div>
                                            <Input
                                                id={`tab-title-${index}`}
                                                placeholder="Tab Title"
                                                value={tab.title || ""}
                                                onChange={(e) => handleUpdateTab(index, "title", e.target.value)}
                                                className={
                                                    titleEmpty
                                                        ? "border-destructive focus-visible:ring-destructive/30"
                                                        : ""
                                                }
                                                maxLength={50}
                                            />
                                            {titleEmpty && (
                                                <p className="text-xs text-destructive">
                                                    Title is required.
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor={`tab-content-${index}`} className="text-sm">
                                                Content
                                            </Label>
                                            <TinyMCEEditor
                                                tinymceScriptSrc="/tinymce/tinymce.min.js"
                                                value={tab.content || ""}
                                                onEditorChange={(content) => handleUpdateTab(index, "content", content)}
                                                init={{
                                                    license_key: "gpl",
                                                    height: 200,
                                                    max_height: 300,
                                                    menubar: false,
                                                    statusbar: false,
                                                    branding: false,
                                                    plugins: ["autolink", "lists"],
                                                    toolbar: "bold italic underline | bullist numlist",
                                                    placeholder: "Content for this tab",
                                                    content_style:
                                                        'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                                                }}
                                            />
                                            {contentEmpty && (
                                                <p className="text-xs text-destructive">
                                                    Content is required.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </SortableItem>
                            );
                        })}
                    </div>
                </SortableContext>
            </DndContext>

            <div className="flex items-center gap-4">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddTab}
                    disabled={tabs.length >= 10}
                    className="h-8"
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Tab
                </Button>
                {tabs.length >= 10 && (
                    <span className="text-xs text-muted-foreground">
                        Maximum 10 tabs allowed.
                    </span>
                )}
            </div>


            <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            tab.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div >
    );
}

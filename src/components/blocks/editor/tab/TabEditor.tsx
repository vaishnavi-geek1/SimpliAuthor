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
    DragOverlay,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableItem } from "@/components/ui/sortable-item";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmationModal } from "../../common/DeleteConfirmationModal";

export default function TabEditor({
    block,
    onBlockUpdate,
    showErrors = false,
}: {
    block: Block;
    onBlockUpdate: (updatedBlock: Block) => void;
    showErrors?: boolean;
}) {
    const { toast } = useToast();
    const [deleteId, setDeleteId] = useState<number | null>(null);
    const [tabStatus, setTabStatus] = useState("");

    const tabs =
        Array.isArray(block.content?.tabs) && block.content.tabs.length > 0
            ? block.content.tabs
            : Array.from({ length: 1 }).map((_, idx) => ({
                id: `tab-${Date.now()}-${idx}`,
                title: ``,
                content: ``,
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

    const [activeId, setActiveId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event: any) => {
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);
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

    const handleDragCancel = () => {
        setActiveId(null);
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
            title: ``,
            content: ``,
        };
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                tabs: [...tabs, newTab],
            },
        });
        setTabStatus(`Tab ${tabs.length + 1} added.`);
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
        setTabStatus(`Tab ${deleteId + 1} deleted.`);
        setDeleteId(null);
    };

    return (
        <div className="space-y-4">
            <div className="sr-only" aria-live="polite">
                {tabStatus}
            </div>
            <div className="flex items-center justify-between">
                <Label className="text-sm font-medium uppercase text-label sr-only">
                    Tabs Configuration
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
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onDragCancel={handleDragCancel}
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
                                    {tab.id === activeId ? (
                                        <div className="border border-dashed rounded-lg p-4 bg-muted/5 min-h-[150px] flex items-center justify-center text-muted-foreground italic text-sm">
                                            Reordering {tab.title || `Tab ${index + 1}`}...
                                        </div>
                                    ) : (
                                        <div className="border rounded-lg p-4 space-y-4 bg-muted/30">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-semibold text-sm">Tab {index + 1}</h3>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    aria-label={`Delete Tab ${index + 1}`}
                                                    onClick={() => handleDeleteTab(index)}
                                                    disabled={tabs.length <= 1}
                                                    className="h-7 w-7 text-destructive hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <Trash2 className="h-4 w-4" aria-hidden="true" />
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
                                                        showErrors && titleEmpty
                                                            ? "border-destructive focus-visible:ring-destructive/30"
                                                            : ""
                                                    }
                                                    maxLength={50}
                                                />
                                                {showErrors && titleEmpty && (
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
                                                    id={`tab-content-${tab.id}`}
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
                                                        toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                                                        font_family_formats:
                                                            "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                                                        placeholder: "Content for this tab",
                                                        content_style:
                                                            'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                                                    }}
                                                />
                                                {showErrors && contentEmpty && (
                                                    <p className="text-xs text-destructive">
                                                        Content is required.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </SortableItem>
                            );
                        })}
                    </div>
                </SortableContext>

                <DragOverlay adjustScale={false}>
                    {activeId ? (
                        (() => {
                            const activeTab = tabs.find((t: any) => t.id === activeId);
                            return activeTab ? (
                                <div className="border rounded-lg p-4 space-y-3 bg-background shadow-2xl opacity-90 border-primary/50 cursor-grabbing w-full">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-semibold text-sm text-primary">Moving Tab</h3>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="text-sm font-semibold">{activeTab.title || "Untitled Tab"}</div>
                                        {activeTab.content && (
                                            <div
                                                className="text-xs text-muted-foreground line-clamp-3 italic bg-muted/20 p-2 rounded"
                                                dangerouslySetInnerHTML={{ __html: activeTab.content }}
                                            />
                                        )}
                                    </div>
                                </div>
                            ) : null;
                        })()
                    ) : null}
                </DragOverlay>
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
            <DeleteConfirmationModal
                open={deleteId !== null}
                onOpenChange={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                itemType="tab"
            />
        </div>
    );
}

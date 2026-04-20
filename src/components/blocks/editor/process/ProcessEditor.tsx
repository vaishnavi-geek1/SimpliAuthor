"use client";

import { useEffect, useState } from "react";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Trash2,
  PlusCircle,
  Image as ImageIcon,
  Video,
  Globe,
  Upload,
  Sparkles,
  Library,
  ChevronDown,
  GripVertical,
  Eye,
  EyeOff
} from "lucide-react";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { Switch } from "@/components/ui/switch";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export default function ProcessEditor({
  block,
  onBlockUpdate,
  showErrors = false,
  onOpenImageLibrary,
  onOpenVideoLibrary,
}: {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  showErrors?: boolean;
  onOpenImageLibrary?: (index: number | string) => void;
  onOpenVideoLibrary?: (index: number | string) => void;
}) {
  const { toast } = useToast();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const items = Array.isArray(block.content) && block.content.length > 0
    ? block.content
    : [
      { id: 'intro', type: 'intro', title: 'Introduction', description: '', isHidden: false, orderIndex: 1 },
      { id: `step-${crypto.randomUUID()}`, type: 'step', title: 'Step 1', description: '', isHidden: false, orderIndex: 2 },
      { id: 'summary', type: 'summary', title: 'Summary', description: '', isHidden: false, orderIndex: 3 }
    ];

  const introduction = items.find((it: any) => it.type === 'intro') || { type: 'intro', title: 'Introduction', description: '', isHidden: false, orderIndex: 1 };
  const summary = items.find((it: any) => it.type === 'summary') || { type: 'summary', title: 'Summary', description: '', isHidden: false, orderIndex: items.length + 1 };
  const steps = items.filter((it: any) => it.type === 'step');

  useEffect(() => {
    if (!Array.isArray(block.content) || block.content.length === 0) {
      onBlockUpdate({
        ...block,
        content: items,
      });
    }
  }, [block.id]);


  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && active.id !== over.id) {
      const oldIndex = steps.findIndex((it: any) => it.id === active.id);
      const newIndex = steps.findIndex((it: any) => it.id === over.id);
      const newSteps = arrayMove(steps, oldIndex, newIndex);

      // Rebuild items array: Intro + Moving Steps + Summary
      const newItems = [
        introduction,
        ...newSteps,
        summary
      ].map((item, idx) => ({ ...item, orderIndex: idx + 1 }));

      onBlockUpdate({
        ...block,
        content: newItems,
      });
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };


  const stripHtml = (html: string) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  const handleUpdateItem = (id: string, field: string, value: any) => {
    let finalValue = value;

    // Enforce limits
    if (field === "title" && value.length > 100) finalValue = value.substring(0, 100);

    const newItems = items.map((item: any) =>
      item.id === id ? { ...item, [field]: finalValue } : item
    );
    onBlockUpdate({ ...block, content: newItems });
  };


  const handleAddStep = () => {
    if (steps.length >= 10) {
      toast({ variant: "destructive", title: "Limit reached", description: "Maximum 10 steps allowed." });
      return;
    }
    const newStep = {
      id: `step-${crypto.randomUUID()}`,
      type: 'step',
      title: `Step ${steps.length + 1}`,
      description: "",
      isHidden: false,
      media: null,
      orderIndex: items.length // Temporary, will be reindexed on save
    };

    const newItems = [
      introduction,
      ...steps,
      newStep,
      summary
    ].map((item, idx) => ({ ...item, orderIndex: idx + 1 }));

    onBlockUpdate({
      ...block,
      content: newItems,
    });
  };


  const handleDeleteStep = (id: string) => {
    if (steps.length <= 1) {
      toast({ variant: "destructive", title: "Required", description: "At least one step is required." });
      return;
    }
    setDeleteId(id);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    const newItems = items.filter((s: any) => s.id !== deleteId)
      .map((item: any, idx: number) => ({ ...item, orderIndex: idx + 1 }));

    onBlockUpdate({
      ...block,
      content: newItems,
    });
    setDeleteId(null);
  };


  const renderMediaDropdown = (id: string, currentMedia: any) => (
    <div className="pt-4 border-t space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Label className="text-xs uppercase font-bold">Media</Label>
          <p className="text-[11px] text-muted-foreground">Upload an image or video file, or embed something from the web.</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 border border-transparent hover:border-primary/30">
              <ImageIcon className="h-4 w-4 mr-2" />
              <ChevronDown className="h-3 w-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={() => onOpenImageLibrary?.(id)}>
              <Library className="mr-2 h-4 w-4" />
              <span>Search Content Library</span>
            </DropdownMenuItem>
            {/* Other options simplified for prompt */}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {currentMedia?.url && (
        <div className="relative aspect-video rounded-md overflow-hidden bg-black/5 border group">
          <img src={currentMedia.url} alt="Preview" className="w-full h-full object-contain" />
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => handleUpdateItem(id, "media", null)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );


  return (
    <div className="space-y-8">
      {/* Introduction - PINNED */}
      <div className={cn("border rounded-lg p-5 space-y-4 bg-primary/5 border-primary/20", introduction.isHidden && "opacity-60")}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase text-primary tracking-wider">01. Introduction (Pinned)</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-medium text-muted-foreground mr-1">{introduction.isHidden ? 'Hidden' : 'Visible'}</span>
            <Switch
              checked={!introduction.isHidden}
              onCheckedChange={(checked) => handleUpdateItem('intro', 'isHidden', !checked)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-xs uppercase font-semibold required">Title</Label>
            <span className={cn("text-[10px]", introduction.title?.length > 100 ? "text-destructive" : "text-muted-foreground")}>
              {introduction.title?.length || 0} / 100
            </span>
          </div>
          <Input
            value={introduction.title}
            onChange={(e) => handleUpdateItem('intro', 'title', e.target.value)}
            placeholder="Introduction Title"
            className={cn(showErrors && !introduction.isHidden && !introduction.title?.trim() && "border-destructive focus-visible:ring-destructive")}
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-xs uppercase font-semibold required">Description</Label>
            <span className={cn("text-[10px]", stripHtml(introduction.description || "").length > 1000 ? "text-destructive" : "text-muted-foreground")}>
              {stripHtml(introduction.description || "").length} / 1000
            </span>
          </div>
          <div className={cn(
            "rounded-md border bg-background overflow-hidden",
            showErrors && !introduction.isHidden && !stripHtml(introduction.description || "") && "border-destructive ring-1 ring-destructive"
          )}>
            <TinyMCEEditor
              id="intro-desc"
              tinymceScriptSrc="/tinymce/tinymce.min.js"
              value={introduction.description || ""}
              onEditorChange={(newValue) => handleUpdateItem('intro', 'description', newValue)}
              init={{
                license_key: "gpl",
                height: 180,
                menubar: false,
                statusbar: false,
                branding: false,
                plugins: ["autolink", "lists", "link"],
                toolbar: "bold italic underline | bullist numlist | link",
                font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                placeholder: "Introduce the process...",
                content_style: 'body { font-family: Inter, system-ui; font-size: 14px; }',
              }}
            />
          </div>
        </div>
        {/* Media Block Commented Out */}
      </div>


      {/* Steps - SORTABLE */}
      <div className="space-y-4">
        <h3 className="font-bold text-xs uppercase text-muted-foreground tracking-wider px-1">Intermediate Steps</h3>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <SortableContext items={steps.map((s: any) => s.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {steps.map((step: any, index: number) => (
                <SortableItem key={step.id} id={step.id}>
                  {step.id === activeId ? (
                    <div className="border border-dashed rounded-lg p-5 bg-muted/5 min-h-[150px] flex items-center justify-center text-muted-foreground italic text-sm">
                      Reordering Step...
                    </div>
                  ) : (
                    <div className="border rounded-lg p-5 space-y-4 bg-muted/20 relative group">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
                          <h3 className="font-bold text-xs uppercase text-muted-foreground">Step {index + 1}</h3>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteStep(step.id)}
                          disabled={steps.length <= 1}
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs uppercase font-semibold required">Title</Label>
                          <span className={cn("text-[10px]", step.title?.length > 100 ? "text-destructive" : "text-muted-foreground")}>
                            {step.title?.length || 0} / 100
                          </span>
                        </div>
                        <Input
                          value={step.title}
                          onChange={(e) => handleUpdateItem(step.id, 'title', e.target.value)}
                          placeholder="Step Title"
                          className={cn("font-semibold", showErrors && !step.title?.trim() && "border-destructive focus-visible:ring-destructive")}
                        />
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs uppercase font-semibold required">Description</Label>
                          <span className={cn("text-[10px]", stripHtml(step.description || "").length > 1000 ? "text-destructive" : "text-muted-foreground")}>
                            {stripHtml(step.description || "").length} / 1000
                          </span>
                        </div>
                        <div className={cn(
                          "rounded-md border bg-background overflow-hidden min-h-[120px]",
                          showErrors && !stripHtml(step.description || "") && "border-destructive ring-1 ring-destructive"
                        )}>
                          <TinyMCEEditor
                            id={`step-desc-${step.id}`}
                            tinymceScriptSrc="/tinymce/tinymce.min.js"
                            value={step.description || ""}
                            onEditorChange={(newValue) => handleUpdateItem(step.id, "description", newValue)}
                            init={{
                              license_key: "gpl",
                              height: 150,
                              menubar: false,
                              statusbar: false,
                              branding: false,
                              plugins: ["autolink", "lists", "link"],
                              toolbar: "bold italic underline | bullist numlist | link",
                              font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                              placeholder: "Describe this step...",
                              content_style: 'body { font-family: Inter, system-ui; font-size: 14px; }',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </SortableItem>
              ))}
            </div>
          </SortableContext>

          <DragOverlay adjustScale={false}>
            {activeId ? (
              (() => {
                const activeStep = steps.find((s: any) => s.id === activeId);
                return activeStep ? (
                  <div className="border rounded-lg p-5 space-y-4 bg-background shadow-2xl opacity-95 border-primary/50 cursor-grabbing w-full">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h3 className="font-bold text-xs uppercase text-primary">Moving Step</h3>
                      <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm font-bold text-primary">{activeStep.title || "Untitled Step"}</div>
                      {activeStep.description && (
                        <div
                          className="text-[11px] text-muted-foreground line-clamp-3 italic bg-muted/30 p-2 rounded border"
                          dangerouslySetInnerHTML={{ __html: activeStep.description }}
                        />
                      )}
                    </div>
                  </div>
                ) : null;
              })()
            ) : null}
          </DragOverlay>
        </DndContext>
        <Button
          type="button"
          variant="outline"
          className="w-full border-dashed py-6 hover:bg-primary/5 hover:border-primary/50"
          onClick={handleAddStep}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Step
        </Button>
      </div>

      {/* Summary - PINNED */}
      <div className={cn("border rounded-lg p-5 space-y-4 bg-primary/5 border-primary/20", summary.isHidden && "opacity-60")}>
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase text-primary tracking-wider">Final. Summary (Pinned)</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-medium text-muted-foreground mr-1">{summary.isHidden ? 'Hidden' : 'Visible'}</span>
            <Switch
              checked={!summary.isHidden}
              onCheckedChange={(checked) => handleUpdateItem('summary', 'isHidden', !checked)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-xs uppercase font-semibold required">Title</Label>
            <span className={cn("text-[10px]", summary.title?.length > 100 ? "text-destructive" : "text-muted-foreground")}>
              {summary.title?.length || 0} / 100
            </span>
          </div>
          <Input
            value={summary.title}
            onChange={(e) => handleUpdateItem('summary', 'title', e.target.value)}
            placeholder="Summary Title"
            className={cn(showErrors && !summary.isHidden && !summary.title?.trim() && "border-destructive focus-visible:ring-destructive")}
          />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <Label className="text-xs uppercase font-semibold required">Description</Label>
            <span className={cn("text-[10px]", stripHtml(summary.description || "").length > 1000 ? "text-destructive" : "text-muted-foreground")}>
              {stripHtml(summary.description || "").length} / 1000
            </span>
          </div>
          <div className={cn(
            "rounded-md border bg-background overflow-hidden",
            showErrors && !summary.isHidden && !stripHtml(summary.description || "") && "border-destructive ring-1 ring-destructive"
          )}>
            <TinyMCEEditor
              id="summary-desc"
              tinymceScriptSrc="/tinymce/tinymce.min.js"
              value={summary.description || ""}
              onEditorChange={(newValue) => handleUpdateItem('summary', 'description', newValue)}
              init={{
                license_key: "gpl",
                height: 180,
                menubar: false,
                statusbar: false,
                branding: false,
                plugins: ["autolink", "lists", "link"],
                toolbar: "bold italic underline | bullist numlist | link",
                font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                placeholder: "Summarize the outcome...",
                content_style: 'body { font-family: Inter, system-ui; font-size: 14px; }',
              }}
            />
          </div>
        </div>
        {/* Media Block Commented Out */}
      </div>


      <DeleteConfirmationModal
        open={deleteId !== null}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        itemType="step"
      />
    </div>
  );
}

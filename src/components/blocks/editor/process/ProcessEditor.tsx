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
  GripVertical
} from "lucide-react";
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

  const content = block.content || {
    introduction: { title: "Introduction", text: "", media: null },
    steps: [{ id: `step-${crypto.randomUUID()}`, title: "Step 1", text: "", media: null }],
    summary: { title: "Summary", text: "", media: null }
  };

  const { introduction, steps, summary } = content;

  useEffect(() => {
    if (!block.content || !block.content.introduction) {
      onBlockUpdate({
        ...block,
        content: {
          introduction: { title: "Introduction", text: "", media: null },
          steps: [{ id: `step-${crypto.randomUUID()}`, title: "Step 1", text: "", media: null }],
          summary: { title: "Summary", text: "", media: null }
        },
      });
    }
  }, [block.id]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = steps.findIndex((it: any) => it.id === active.id);
      const newIndex = steps.findIndex((it: any) => it.id === over.id);
      const newSteps = arrayMove(steps, oldIndex, newIndex);
      onBlockUpdate({
        ...block,
        content: { ...content, steps: newSteps },
      });
    }
  };

  const handleUpdateField = (section: 'introduction' | 'summary' | number, field: string, value: any) => {
    const newContent = { ...content };
    if (section === 'introduction') {
      newContent.introduction = { ...newContent.introduction, [field]: value };
    } else if (section === 'summary') {
      newContent.summary = { ...newContent.summary, [field]: value };
    } else {
      const newSteps = [...steps];
      newSteps[section] = { ...newSteps[section], [field]: value };
      newContent.steps = newSteps;
    }
    onBlockUpdate({ ...block, content: newContent });
  };

  const handleAddStep = () => {
    if (steps.length >= 10) {
      toast({ variant: "destructive", title: "Limit reached", description: "Maximum 10 steps allowed." });
      return;
    }
    const newStep = {
      id: `step-${crypto.randomUUID()}`,
      title: `Step ${steps.length + 1}`,
      text: "",
      media: null
    };
    onBlockUpdate({
      ...block,
      content: { ...content, steps: [...steps, newStep] },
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
    const newSteps = steps.filter((s: any) => s.id !== deleteId);
    onBlockUpdate({
      ...block,
      content: { ...content, steps: newSteps },
    });
    setDeleteId(null);
  };

  const renderMediaDropdown = (section: 'introduction' | 'summary' | number, currentMedia: any) => (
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
            <DropdownMenuItem onClick={() => onOpenImageLibrary?.(section === 'introduction' ? 'intro' : section === 'summary' ? 'summary' : section)}>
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
            onClick={() => handleUpdateField(section, "media", null)}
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
      <div className="border rounded-lg p-5 space-y-4 bg-primary/5 border-primary/20">
        <h3 className="font-bold text-xs uppercase text-primary tracking-wider">01. Introduction (Pinned)</h3>
        <div className="space-y-2">
          <Label className="text-xs uppercase font-semibold">Title</Label>
          <Input 
            value={introduction.title} 
            onChange={(e) => handleUpdateField('introduction', 'title', e.target.value)}
            placeholder="Introduction Title"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs uppercase font-semibold">Description</Label>
          <Textarea 
            value={introduction.text} 
            onChange={(e) => handleUpdateField('introduction', 'text', e.target.value)}
            placeholder="Introduce the process..."
            rows={3}
          />
        </div>
        {renderMediaDropdown('introduction', introduction.media)}
      </div>

      {/* Steps - SORTABLE */}
      <div className="space-y-4">
        <h3 className="font-bold text-xs uppercase text-muted-foreground tracking-wider px-1">Intermediate Steps</h3>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={steps.map((s: any) => s.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {steps.map((step: any, index: number) => (
                <SortableItem key={step.id} id={step.id}>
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
                    <Input 
                      value={step.title} 
                      onChange={(e) => handleUpdateField(index, 'title', e.target.value)}
                      placeholder="Step Title"
                      className="font-semibold"
                    />
                    <Textarea 
                      value={step.text} 
                      onChange={(e) => handleUpdateField(index, 'text', e.target.value)}
                      placeholder="Describe this step..."
                    />
                    {renderMediaDropdown(index, step.media)}
                  </div>
                </SortableItem>
              ))}
            </div>
          </SortableContext>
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
      <div className="border rounded-lg p-5 space-y-4 bg-primary/5 border-primary/20">
        <h3 className="font-bold text-xs uppercase text-primary tracking-wider">Final. Summary (Pinned)</h3>
        <div className="space-y-2">
          <Label className="text-xs uppercase font-semibold">Title</Label>
          <Input 
            value={summary.title} 
            onChange={(e) => handleUpdateField('summary', 'title', e.target.value)}
            placeholder="Summary Title"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs uppercase font-semibold">Description</Label>
          <Textarea 
            value={summary.text} 
            onChange={(e) => handleUpdateField('summary', 'text', e.target.value)}
            placeholder="Summarize the outcome..."
            rows={3}
          />
        </div>
        {renderMediaDropdown('summary', summary.media)}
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

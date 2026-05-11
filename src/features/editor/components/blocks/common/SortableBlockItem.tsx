"use client";
import { useState } from "react";
import {
  Block,
  BlockType,

} from "@/types/course";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  Trash2,
  GripVertical,
  Pencil,
  Type,
  Settings,
  Palette
} from "lucide-react";
import { cn } from "@/lib/utils";
import DOMPurify from "dompurify";
import {
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import RenderBlockPreview from "../renderBlockPreview";
import AddBlockMenu from "../addBlockMenu";
import { setLastTrigger } from "@/lib/focus-tracker";
import { blockIcons } from "./block-icons";
import { BlockConfigModal } from "../config/BlockConfigModal";
import { BlockStyleModal } from "../config/BlockStyleModal";

export default function SortableBlockItem({
  block,
  onSelectBlock,
  onRemoveBlock,
  onAddBlock,
  onBlockUpdate,
  selectedBlockId,
  index,
  stepNumber,
  loadingBlocks,
  totalBlocks,
}: {
  block: Block;
  onSelectBlock: (id: string) => void;
  onRemoveBlock: (id: string) => void;
  onAddBlock: (type: BlockType, index: number) => void;
  onBlockUpdate: (updatedBlock: Block) => void;
  selectedBlockId: string | null;
  index: number;
  stepNumber?: number;
  loadingBlocks?: Set<string>;
  totalBlocks?: number;
}) {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isStyleOpen, setIsStyleOpen] = useState(false);
  
  const HIDE_EDIT_ICON_TYPES = new Set<BlockType>(["section-break", "step-marker", "spacing"]);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id, disabled: block.type.toLowerCase() === "title" });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
  };

  const Icon = blockIcons[block.type] || Type;
  const shouldShowEditIcon = !HIDE_EDIT_ICON_TYPES.has(block.type);
  const scenarioTypeKey = String(block.type ?? "").toUpperCase().replace(/-/g, "_");
  const isScenarioBlockPreview = scenarioTypeKey === "SCENARIO";

  // Determine if the "Insert block here" button should be visible by default
  // This applies only when there are exactly 2 blocks (Title + Text) and we are at the second block (index 1)
  const isDefaultState = totalBlocks === 2 && index === 1;

  return (
    <div className="relative group/item">
      <div
        ref={setNodeRef}
        style={style}
        onClick={(e) => {
          setLastTrigger(e.currentTarget as HTMLElement);
          onSelectBlock(block.id);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            if (e.target !== e.currentTarget) return; // Don't trigger if a child (like a button) is focused
            e.preventDefault();
            setLastTrigger(e.currentTarget as HTMLElement);
            onSelectBlock(block.id);
          }
        }}
        tabIndex={0}
        role="button"
        aria-pressed={selectedBlockId === block.id}
        aria-label={`Select ${block.type.replace(/-/g, " ").replace(/_/g, " ")} block`}
        className={cn(
          "rounded-md border bg-card p-4 cursor-pointer transition-all relative group/block flex gap-4 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          selectedBlockId === block.id
            ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
            : "hover:border-primary/50",
          isDragging
        )}
      >
        <div
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder block"
          role="button"
          tabIndex={0}
          className={cn(
            "touch-none self-center h-full flex items-center text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:rounded-sm",
            block.type.toLowerCase() === "title" ? "invisible w-0" : "cursor-grab w-7"
          )}
        >
          {block.type.toLowerCase() !== "title" && <GripVertical className="h-5 w-5" aria-hidden="true" />}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 font-mono text-xs uppercase text-muted-foreground">
            <Icon className="h-3 w-3" />
            {block.type === "heading-text" || block.type === "HEADING_TEXT"
              ? "Heading with text"
              : block.type.replace(/-/g, " ").replace(/_/g, " ")}
          </div>
          <div
            className={cn(
              "mt-2",
              block.type === "text" || block.type === "TEXT"
                ? "whitespace-pre-wrap"
                : "min-w-0 whitespace-normal",
            )}
          >
            {block.type === "text" || block.type === "TEXT" ? (
              <div className="prose max-w-none tinymce-readonly">
                <div
                  className="prose prose-slate max-w-none [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                  style={{ maxHeight: "200px", overflowY: "scroll" }}
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(block.content) }}
                />

              </div>
              // <TextBlock content={block.content as string} onUpdate={(content) => onBlockUpdate({ ...block, content })} isRecentlyDropped={block.id === selectedBlockId}/>
            ) : isScenarioBlockPreview ? (
              <div
                className="min-w-0"
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
              >
                {RenderBlockPreview(block, loadingBlocks, stepNumber)}
              </div>
            ) : (
              RenderBlockPreview(block, loadingBlocks, stepNumber)
            )}
          </div>
        </div>

        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/block:opacity-100 group-focus-within/block:opacity-100 transition-opacity">
          {shouldShowEditIcon && (
            <Button
              aria-label="Edit block"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground focus-visible:ring-primary font-mono"
              onClick={(e) => {
                e.stopPropagation();
                setLastTrigger(e.currentTarget as HTMLElement);
                onSelectBlock(block.id);
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          )}
          {shouldShowEditIcon && (
            <Button
              aria-label="Configure block"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground focus-visible:ring-primary font-mono"
              onClick={(e) => {
                e.stopPropagation();
                setLastTrigger(e.currentTarget as HTMLElement);
                setIsConfigOpen(true);
              }}
            >
              <Settings className="h-4 w-4" />
            </Button>
          )}
          {shouldShowEditIcon && (
            <Button
              aria-label="Style block"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground focus-visible:ring-primary font-mono"
              onClick={(e) => {
                e.stopPropagation();
                setLastTrigger(e.currentTarget as HTMLElement);
                setIsStyleOpen(true);
              }}
            >
              <Palette className="h-4 w-4" />
            </Button>
          )}
          {block.type.toLowerCase() !== "title" && (
            <Button
              aria-label="Delete block"
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive hover:bg-destructive/10 hover:text-destructive focus-visible:ring-primary"
              onClick={(e) => {
                e.stopPropagation();
                setLastTrigger(e.currentTarget as HTMLElement);
                onRemoveBlock(block.id);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      <div
        className={cn(
          "h-8 flex items-center justify-center transition-opacity",
          isDefaultState
            ? "opacity-100"
            : "opacity-0 group-hover/item:opacity-100 group-focus-within/item:opacity-100"
        )}
      >
        <AddBlockMenu
          onAddBlock={(type) => onAddBlock(type, index + 1)}
          trigger={
            <Button variant="ghost" size="sm" className="h-7 text-xs focus-visible:ring-primary">
              <PlusCircle className="mr-2 h-4 w-4" />
              Insert block here
            </Button>
          }
        />
      </div>

      <BlockConfigModal
        isOpen={isConfigOpen}
        onOpenChange={setIsConfigOpen}
        block={block}
        onUpdate={onBlockUpdate}
      />
      <BlockStyleModal
        isOpen={isStyleOpen}
        onOpenChange={setIsStyleOpen}
        block={block}
        onUpdate={onBlockUpdate}
      />
    </div>
  );
}
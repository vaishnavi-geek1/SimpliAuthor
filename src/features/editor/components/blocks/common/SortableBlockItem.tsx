"use client";
import {
  Block,
  BlockType,

} from "@/types/course";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  Type,
  Image as ImageIcon,
  Video,
  HelpCircle,
  Trash2,
  GripVertical,
  FileText,
  Pilcrow,
  Quote,
  Columns,
  Baseline,
  PictureInPicture,
  PictureInPicture2,
  GalleryVertical,
  GalleryHorizontal,
  ChevronsUpDown,
  ChevronsDownUp,
  ChevronsDownUp as ChevronsDownUpIcon,
  Pencil,
  CreditCard,
  List,
  Sparkles,
  LayoutGrid,
  BarChart3,
  Megaphone,
  Info,
  Folder,
  SeparatorHorizontal,
  Milestone,
  MoveVertical,
  Flag,
  Target,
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
export const blockIcons: Record<BlockType, React.ElementType> = {
  title: Type,
  text: Type,
  summary: FileText,
  "heading-text": Pilcrow,
  "heading-only": Pilcrow,
  quote: Quote,
  "quote-large-text": Quote,
  "quote-boxed": Quote,
  "quote-bg-image": Quote,
  "quote-carousel": GalleryHorizontal,
  "two-column-text": Columns,
  "three-column-text": Baseline,
  image: ImageIcon,
  table: LayoutGrid,
  "two-column-image": GalleryHorizontal,
  "three-column-image": GalleryVertical,
  "image-text-bottom": ChevronsDownUp,
  "text-image-bottom": ChevronsUpDown,
  "image-text-right": PictureInPicture,
  "text-image-left": PictureInPicture2,
  video: Video,
  "two-column-video": GalleryHorizontal,
  "three-column-video": GalleryVertical,
  "video-text-bottom": ChevronsDownUp,
  "text-video-bottom": ChevronsUpDown,
  "video-text-right": PictureInPicture,
  "text-video-left": PictureInPicture2,
  quiz: HelpCircle,
  "quiz-true-false": HelpCircle,
  "quiz-single-choice": HelpCircle,
  "quiz-multiple-choice": HelpCircle,
  "quiz-fill-in-the-blanks": HelpCircle,
  "quiz-drag-and-drop": HelpCircle,
  flash_cards_grid: CreditCard,
  flash_cards_stack: CreditCard,
  accordion: List,
  tabs: Folder,
  subheading: Baseline,
  "subheading-with-paragraph": Baseline,
  "paragraph-with-subheading": Baseline,
  "four-column-image": LayoutGrid,
  "image-carousel": GalleryHorizontal,
  timeline: GalleryVertical,
  process: List,
  "bar-chart": BarChart3,
  "line-chart": BarChart3,
  "pie-chart": BarChart3,
  BAR_CHART: BarChart3,
  LINE_CHART: BarChart3,
  PIE_CHART: BarChart3,
  list: List,
  "bulleted-list": List,
  "checkbox-list": List,
  "number-list": List,
  BULLETED_LIST: List,
  NUMBERED_LIST: List,
  CHECKBOX_LIST: List,
  announcement: Megaphone,
  "callout-note": Info,
  "section-break": SeparatorHorizontal,
  "step-marker": Milestone,
  "spacing": MoveVertical,
  "checkpoint": Flag,
  "labeled-graphics": Target,
  LABELED_GRAPHIC: Target,
  LABELED_GRAPHICS: Target,
  BANNER_IMAGE: ImageIcon,
};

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
  const HIDE_EDIT_ICON_TYPES = new Set<BlockType>(["section-break", "step-marker", "spacing"]);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id, disabled: block.type === "title" });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : undefined,
  };

  const Icon = blockIcons[block.type] || Type;
  const shouldShowEditIcon = !HIDE_EDIT_ICON_TYPES.has(block.type);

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
        aria-label={`Select ${block.type.replace(/-/g, " ")} block`}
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
            block.type === "title" ? "invisible w-0" : "cursor-grab w-7"
          )}
        >
          {block.type !== "title" && <GripVertical className="h-5 w-5" aria-hidden="true" />}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase text-muted-foreground">
            <Icon className="h-3 w-3" />
            {block.type === "heading-text"
              ? "Heading with text"
              : block.type.replace(/-/g, " ")}
          </div>
          <div className="mt-2 whitespace-pre-wrap">
            {block.type === "text" ? (
              <div className="prose max-w-none tinymce-readonly">
                <div
                  className="prose prose-slate max-w-none [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                  style={{ maxHeight: "200px", overflowY: "scroll" }}
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(block.content) }}
                />
                {/* <TinyMCEEditor
                    tinymceScriptSrc="/tinymce/tinymce.min.js"
                    value={String(block.content || "")}
                    onEditorChange={(newValue) =>
                      onBlockUpdate({ ...block, content: newValue })
                    }
                    init={{
                      license_key: "gpl",
                      height: 100,
                      max_height: 100,
                      menubar: false,
                      statusbar: false,
                      branding: false,
                      toolbar: false,
                      plugins: [""],
                      inline: false,
                      readonly: true,
                      content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; pointer-events: none; }',
                    }}
                    disabled
                  /> */}
              </div>
              // <TextBlock content={block.content as string} onUpdate={(content) => onBlockUpdate({ ...block, content })} isRecentlyDropped={block.id === selectedBlockId}/>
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
          {block.type !== "title" && (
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
    </div>
  );
}
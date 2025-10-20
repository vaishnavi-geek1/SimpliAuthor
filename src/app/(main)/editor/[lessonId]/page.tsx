"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Lesson,
  Block,
  QuizQuestion,
  BlockType,
  QuizQuestionType,
} from "@/types/course";
// Removed local db usage; migrated to API
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Eye,
  Save,
  Sparkles,
  Wand2,
  PlusCircle,
  Type,
  Image as ImageIcon,
  Video,
  HelpCircle,
  Trash2,
  GripVertical,
  FileText,
  ArrowLeft,
  Pilcrow,
  Quote,
  Columns,
  Baseline,
  ChevronDown,
  PictureInPicture,
  PictureInPicture2,
  GalleryVertical,
  GalleryHorizontal,
  ChevronsUpDown,
  ChevronsDownUp,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
// import { generateSampleText } from "@/ai/flows/generate-sample-text";
import { generateAiText } from "@/store/feature/api/ai";
import { suggestQuizQuestions } from "@/ai/flows/suggest-quiz-questions";
// import { generateImage } from "@/ai/flows/generate-image";
// import { generateVideo as generateVideoFlow } from "@/ai/flows/generate-video";
// import { generateSummary } from "@/ai/flows/generate-summary";
import DOMPurify from "dompurify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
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
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  useBlocksByLesson,
  useSaveBlocks,
  useUpdateBlocks,
} from "@/hooks/use-blocks";
import { useLessonById } from "@/hooks/use-lessons";
import { ServerBlock } from "@/store/feature/api/blocks";
import { deleteBlock } from "@/store/feature/api/blocks";

import { uploadFile } from "@/store/feature/api/files";
import { getFileObjectUrl } from "@/store/feature/api/files";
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
import { useModuleById } from "@/hooks/use-modules";
import { useCourseById } from "@/hooks/use-courses";
const blockIcons: Record<BlockType, React.ElementType> = {
  title: Type,
  text: Type,
  "heading-text": Pilcrow,
  quote: Quote,
  "two-column-text": Columns,
  "three-column-text": Baseline,
  image: ImageIcon,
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
  summary: FileText,
};

function renderBlockPreview(block: Block, loadingBlocks?: Set<string>) {
  switch (block.type) {
    case "title":
      const titleContent =
        typeof block.content === "string" ? block.content : "";
      return (
        <h2
          className="text-xl font-bold break-words overflow-hidden"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {titleContent}
        </h2>
      );
    case "text":
      const textContent =
        typeof block.content === "string"
          ? block.content
          : block.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textContent);
      return (
        <div
          className="prose prose-sm max-w-none text-muted-foreground break-words"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      );
    case "heading-text":
      return (
        <div>
          <h3 className="font-semibold truncate">{block.content.heading}</h3>
          <p className="text-sm text-muted-foreground truncate">
            {block.content.text}
          </p>
        </div>
      );
    case "quote":
      return (
        <blockquote className="pl-2 border-l-2">
          <p
            className="text-sm text-muted-foreground italic break-words overflow-hidden"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
            }}
          >
            "{block.content.text}"
          </p>
        </blockquote>
      );
    case "image":
      const isImageLoading = loadingBlocks?.has(block.id);
      if (isImageLoading) {
        return (
          <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
            <div className="text-xs text-muted-foreground">Loading...</div>
          </div>
        );
      }
      return block?.content?.url ? (
        <Image
          src={block.content.url}
          alt={block.content.alt || "Image"}
          width={80}
          height={45}
          className="rounded-sm object-cover"
        />
      ) : (
        <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
          <ImageIcon className="h-6 w-6 text-muted-foreground" />
        </div>
      );
    case "video":
      const isVideoLoading = loadingBlocks?.has(block.id);
      if (isVideoLoading) {
        return (
          <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
            <div className="text-xs text-muted-foreground">Loading...</div>
          </div>
        );
      }
      return block?.content?.url ? (
        <video
          src={block.content.url}
          className="w-20 h-12 rounded-sm object-cover"
          muted
          preload="metadata"
        />
      ) : (
        <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
          <Video className="h-6 w-6 text-muted-foreground" />
        </div>
      );
    case "quiz":
      const questions = Array.isArray(block.content) ? block.content : [];
      return (
        <div>
          <p className="text-sm font-semibold">
            {questions.length} Question(s)
          </p>
          {questions.slice(0, 2).map((q: QuizQuestion, index: number) => (
            <div key={q.id || index} className="mt-1">
              <p className="text-xs text-muted-foreground uppercase">
                {(q.questionType || "single-choice").replace("-", " ")}
              </p>
              <p
                className="text-sm text-muted-foreground break-words overflow-hidden"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {index + 1}. {q.question}
              </p>
            </div>
          ))}
        </div>
      );
    case "summary":
      const summaryText =
        typeof block.content === "string"
          ? block.content
          : block.content?.summary || "";
      return (
        <p
          className="text-sm text-muted-foreground italic break-words overflow-hidden"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
          }}
        >
          {summaryText}
        </p>
      );
    case "two-column-text":
      return (
        <p className="text-sm text-muted-foreground truncate">
          [Two column text]
        </p>
      );
    case "three-column-text":
      return (
        <p className="text-sm text-muted-foreground truncate">
          [Three column text]
        </p>
      );
    case "two-column-image":
      return (
        <p className="text-sm text-muted-foreground truncate">
          [Two column image]
        </p>
      );
    case "three-column-image":
      return (
        <p className="text-sm text-muted-foreground truncate">
          [Three column image]
        </p>
      );
    case "image-text-bottom":
    case "text-image-bottom":
    case "image-text-right":
    case "text-image-left":
      return (
        <p className="text-sm text-muted-foreground truncate">[Image & Text]</p>
      );
    case "two-column-video":
      return (
        <p className="text-sm text-muted-foreground truncate">
          [Two column video]
        </p>
      );
    case "three-column-video":
      return (
        <p className="text-sm text-muted-foreground truncate">
          [Three column video]
        </p>
      );
    case "video-text-bottom":
    case "text-video-bottom":
    case "video-text-right":
    case "text-video-left":
      return (
        <p className="text-sm text-muted-foreground truncate">[Video & Text]</p>
      );
    default:
      return (
        <p className="text-sm text-muted-foreground">No preview available.</p>
      );
  }
}

function AddBlockMenu({
  onAddBlock,
  trigger,
}: {
  onAddBlock: (type: BlockType) => void;
  trigger: React.ReactNode;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className="w-60 p-1 rounded-md shadow-lg">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
            <Type className="mr-2 h-4 w-4" />
            Text
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-56 p-1 rounded-md shadow-lg">
              <DropdownMenuItem onClick={() => onAddBlock("text")} className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
                <Type className="mr-2 h-4 w-4" />
                Text
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("heading-text")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <Pilcrow className="mr-2 h-4 w-4" />
                Heading + Text
              </DropdownMenuItem>
              <DropdownMenuItem disabled onClick={() => onAddBlock("quote")} className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
                <Quote className="mr-2 h-4 w-4" />
                Quote
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("two-column-text")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <Columns className="mr-2 h-4 w-4" />
                Two Column Text
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("three-column-text")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <Baseline className="mr-2 h-4 w-4" />
                Three Column Text
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center gap-2 px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
            <ImageIcon className="mr-2 h-4 w-4" />
            Image
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-56 p-1 rounded-md shadow-lg">
              <DropdownMenuItem onClick={() => onAddBlock("image")} className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
                <ImageIcon className="mr-2 h-4 w-4" />
                Single Image
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("two-column-image")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <GalleryHorizontal className="mr-2 h-4 w-4" />
                Two Column Image
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("three-column-image")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <GalleryVertical className="mr-2 h-4 w-4" />
                Three Column Image
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("image-text-bottom")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <ChevronsDownUp className="mr-2 h-4 w-4" />
                Image on top, text on bottom
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("text-image-bottom")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <ChevronsUpDown className="mr-2 h-4 w-4" />
                Text on top, image on bottom
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("image-text-right")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <PictureInPicture className="mr-2 h-4 w-4" />
                Image on left, text on right
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("text-image-left")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <PictureInPicture2 className="mr-2 h-4 w-4" />
                Text on left, image on right
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center gap-2 px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
            <Video className="mr-2 h-4 w-4" />
            Video
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-56 p-1 rounded-md shadow-lg">
              <DropdownMenuItem onClick={() => onAddBlock("video")} className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
                <Video className="mr-2 h-4 w-4" />
                Single Video
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("two-column-video")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <GalleryHorizontal className="mr-2 h-4 w-4" />
                Two Column Video
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("three-column-video")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <GalleryVertical className="mr-2 h-4 w-4" />
                Three Column Video
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("video-text-bottom")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <ChevronsDownUp className="mr-2 h-4 w-4" />
                Video on top, text on bottom
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("text-video-bottom")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <ChevronsUpDown className="mr-2 h-4 w-4" />
                Text on top, video on bottom
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("video-text-right")}
                className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10"
              >
                <PictureInPicture className="mr-2 h-4 w-4" />
                Video on left, text on right
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled
                onClick={() => onAddBlock("text-video-left")}
                className="px-2 py-1.5 rounded-sm hover:bg-muted focus:bg-muted"
              >
                <PictureInPicture2 className="mr-2 h-4 w-4" />
                Video on right, text on left
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <DropdownMenuItem onClick={() => onAddBlock("quiz")} className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
          <HelpCircle className="mr-2 h-4 w-4" />
          Quiz
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onAddBlock("summary")} className="px-2 py-1.5 text-destructive hover:text-destructive focus:text-destructive data-[state=open]:text-destructive hover:bg-destructive/10 focus:bg-destructive/10 data-[state=open]:bg-destructive/10">
          <FileText className="mr-2 h-4 w-4" />
          Summary
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SortableBlockItem({
  block,
  onSelectBlock,
  onRemoveBlock,
  onAddBlock,
  onBlockUpdate,
  selectedBlockId,
  index,
  loadingBlocks,
}: {
  block: Block;
  onSelectBlock: (id: string) => void;
  onRemoveBlock: (id: string) => void;
  onAddBlock: (type: BlockType, index: number) => void;
  onBlockUpdate: (updatedBlock: Block) => void;
  selectedBlockId: string | null;
  index: number;
  loadingBlocks?: Set<string>;
}) {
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

  return (
    <div className="relative group/item">
      <div
        ref={setNodeRef}
        style={style}
        onClick={() => onSelectBlock(block.id)}
        className={cn(
          "rounded-md border bg-card p-4 cursor-pointer transition-all relative group/block flex gap-4",
          selectedBlockId === block.id
            ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
            : "hover:bg-muted/50",
          isDragging && "opacity-50"
        )}
      >
        {block.type !== "title" && (
          <div
            {...attributes}
            {...listeners}
            className="touch-none self-center h-full flex items-center text-muted-foreground hover:text-foreground cursor-grab"
          >
            <GripVertical className="h-5 w-5" />
          </div>
        )}
        {block.type === "title" && <div className="w-7"></div>}

        <div className="flex-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase text-muted-foreground">
            <Icon className="h-3 w-3" />
            {block.type.replace(/-/g, " ")}
          </div>
          <div className="mt-2 whitespace-pre-wrap">
            {block.type === "text" ? (
              <div className="prose max-w-none pointer-events-none tinymce-readonly">
                <div
                   className="prose prose-slate max-w-none [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
                   style={{maxHeight: "200px", overflowY: "scroll"}}
                  dangerouslySetInnerHTML={{ __html: block.content}}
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
              renderBlockPreview(block, loadingBlocks)
            )}
          </div>
        </div>

        {block.type !== "title" && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover/block:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveBlock(block.id);
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="h-8 flex items-center justify-center opacity-0 group-hover/item:opacity-100 transition-opacity">
        <AddBlockMenu
          onAddBlock={(type) => onAddBlock(type, index + 1)}
          trigger={
            <Button variant="ghost" size="sm" className="h-7 text-xs">
              <PlusCircle className="mr-2 h-4 w-4" />
              Insert block here
            </Button>
          }
        />
      </div>
    </div>
  );
}

function EditorCanvas({
  lesson,
  selectedBlockId,
  onSelectBlock,
  onRemoveBlock,
  onAddBlock,
  onBlockUpdate,
  onSortEnd,
  loadingBlocks,
}: {
  lesson: Lesson;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string) => void;
  onRemoveBlock: (blockId: string) => void;
  onAddBlock: (type: BlockType, index: number) => void;
  onBlockUpdate: (updatedBlock: Block) => void;
  onSortEnd: (event: DragEndEvent) => void;
  loadingBlocks?: Set<string>;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!lesson || !lesson.blocks) {
    return (
      <div className="flex-1 rounded-lg bg-background p-8 shadow-inner overflow-auto relative flex items-center justify-center">
        <p>Error: Lesson data is invalid.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 rounded-lg bg-background p-4 md:p-8 shadow-inner overflow-auto relative">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onSortEnd}
      >
        <SortableContext
          items={lesson.blocks.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-0">
            {lesson.blocks.map((block, index) => (
              <SortableBlockItem
                key={block.id}
                index={index}
                block={block}
                onSelectBlock={onSelectBlock}
                onRemoveBlock={onRemoveBlock}
                onAddBlock={onAddBlock}
                onBlockUpdate={onBlockUpdate}
                selectedBlockId={selectedBlockId}
                loadingBlocks={loadingBlocks}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      {/* {lesson.blocks.length <= 1 && (
         <div className="text-center">
             <AddBlockMenu 
                onAddBlock={(type) => onAddBlock(type, 1)}
                trigger={
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Insert block here
                    </Button>
                }
            />
         </div>
      )} */}
    </div>
  );
}

function BlockEditor({
  lesson,
  block,
  onBlockUpdate,
  onLessonUpdate,
  onUploadingChange,
}: {
  lesson: Lesson;
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [wordCount, setWordCount] = useState<number | undefined>(100);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showAiConfirm, setShowAiConfirm] = useState(false);
  const [showSummaryConfirm, setShowSummaryConfirm] = useState(false);

  // Strip HTML tags to plain text for non-rich-text blocks
  const htmlToPlainText = (html: string) => {
    if (typeof window !== "undefined") {
      const div = document.createElement("div");
      div.innerHTML = html;
      return (div.textContent || div.innerText || "")
        .replace(/\s+/g, " ")
        .trim();
    }
    return html
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const handleGenerateText = async (
    targetField: "text" | "column1" | "column2" | "column3" = "text"
  ) => {
    if (!aiPrompt) {
      toast({
        variant: "destructive",
        title: "Prompt is required",
        description: "Please enter a prompt for the AI.",
      });
      return;
    }
    setIsLoading(true);
    try {
      const clampedWordCount = Math.min(100, Math.max(1, wordCount || 100));
      const result = await generateAiText({
        prompt: `${aiPrompt} in ${clampedWordCount} words`,
        context: aiPrompt,
      });

      // Strip tags for all blocks so generated content is plain text everywhere
      const textOut = htmlToPlainText(result.text);
      if (block.type === "text") {
        onBlockUpdate({ ...block, content: textOut });
        return;
      }

      let newContent = { ...block.content } as any;
      if (block.type === "summary" || block.type === "quote") {
        newContent.text = textOut;
      } else if (typeof newContent === "object" && newContent !== null) {
        newContent[targetField] = textOut;
      }

      onBlockUpdate({ ...block, content: newContent });
    } catch (error) {
      console.error("AI text generation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to generate sample text.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestQuiz = async () => {
    if (block.type !== "quiz") return;
    setIsLoading(true);
    try {
      const textContent = lesson.blocks
        .filter((b) => b.type.includes("text") || b.type === "summary")
        .map((b) => {
          if (typeof b.content === "string") return b.content;
          if (b.content.text) return b.content.text;
          if (b.content.column1)
            return `${b.content.column1}\n${b.content.column2 || ""}\n${b.content.column3 || ""
              }`;
          return "";
        })
        .join("\n\n");

      if (!textContent.trim()) {
        toast({
          variant: "destructive",
          title: "No content to base quiz on",
          description: "Please add some text blocks to the lesson first.",
        });
        return;
      }

      const result = await suggestQuizQuestions({
        lessonContent: textContent as string,
      });
      if (result.questions && result.questions.length > 0) {
        onBlockUpdate({
          ...block,
          content: result.questions.map((q, i) => ({
            ...q,
            id: `q${Date.now()}${i}`,
            questionType: "single-choice",
          })),
        });
      }
    } catch (error) {
      console.error("AI quiz suggestion failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to suggest quiz questions.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (block.type !== "summary") return;
    setIsLoading(true);
    try {
      const htmlToPlainText = (html: string) => {
        if (typeof window !== "undefined") {
          const div = document.createElement("div");
          div.innerHTML = html;
          return (div.textContent || div.innerText || "")
            .replace(/\s+/g, " ")
            .trim();
        }
        return html
          .replace(/<[^>]*>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
      };

      const textContent = lesson.blocks
        .filter(
          (b) =>
            b.type === "text" ||
            b.type === "heading-text" ||
            b.type === "two-column-text" ||
            b.type === "three-column-text"
        )
        .map((b: any) => {
          if (typeof b.content === "string") return htmlToPlainText(b.content);
          if (b.content?.text) return htmlToPlainText(String(b.content.text));
          if (b.content?.column1) {
            return htmlToPlainText(
              `${b.content.column1}\n${b.content.column2 || ""}\n${b.content.column3 || ""
              }`
            );
          }
          return "";
        })
        .filter(Boolean)
        .join("\n\n");

      if (!textContent.trim()) {
        toast({
          variant: "destructive",
          title: "No content to summarize",
          description: "Please add some text blocks to the lesson first.",
        });
        return;
      }

      // const result = await generateSummary({
      //   prompt: textContent,
      //   context: textContent,
      // });
      const result = await generateAiText({
        prompt: `Summarize the following in about 500 words.\n\n${textContent}`,
        context: textContent,
      });
      // Save plain text (no HTML tags) to summary field
      onBlockUpdate({
        ...block,
        content: { summary: htmlToPlainText(result.text) },
      });
    } catch (error) {
      console.error("AI summary generation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to generate summary.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // const handleGenerateImage = async (field?: "image" | number) => {
  //   if (!aiPrompt) {
  //     toast({
  //       variant: "destructive",
  //       title: "Prompt Required",
  //       description: "Please enter a prompt to generate an image.",
  //     });
  //     return;
  //   }
  //   setIsLoading(true);
  //   try {
  //     const result = await generateImage({ prompt: aiPrompt });
  //     let newContent = { ...block.content };
  //     if (field === "image") {
  //       newContent.image = { ...newContent.image, url: result.imageUrl };
  //     } else if (typeof field === "number") {
  //       newContent.images[field] = {
  //         ...newContent.images[field],
  //         url: result.imageUrl,
  //       };
  //     } else {
  //       newContent = { ...newContent, url: result.imageUrl };
  //     }
  //     onBlockUpdate({ ...block, content: newContent });
  //     toast({
  //       title: "Image Generated!",
  //       description: "The AI has generated a new image for you.",
  //     });
  //   } catch (error) {
  //     console.error("AI image generation failed:", error);
  //     toast({
  //       variant: "destructive",
  //       title: "AI Error",
  //       description: "Failed to generate the image. Please try again.",
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // const handleGenerateVideo = async (field?: "video" | number) => {
  //   if (!aiPrompt) {
  //     toast({
  //       variant: "destructive",
  //       title: "Prompt Required",
  //       description: "Please enter a prompt to generate a video.",
  //     });
  //     return;
  //   }
  //   setIsLoading(true);
  //   try {
  //     const result = await generateVideoFlow({ prompt: aiPrompt });
  //     let newContent = { ...block.content };
  //     if (field === "video") {
  //       newContent.video = { ...newContent.video, url: result.videoUrl };
  //     } else if (typeof field === "number") {
  //       newContent.videos[field] = {
  //         ...newContent.videos[field],
  //         url: result.videoUrl,
  //       };
  //     } else {
  //       newContent = { ...newContent, url: result.videoUrl };
  //     }
  //     onBlockUpdate({ ...block, content: newContent });
  //     toast({
  //       title: "Video Generated!",
  //       description: "The AI has generated a new video for you.",
  //     });
  //   } catch (error) {
  //     console.error("AI video generation failed:", error);
  //     toast({
  //       variant: "destructive",
  //       title: "AI Error",
  //       description: "Failed to generate the video. Please try again.",
  //     });
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field?: "image" | number
  ) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    setIsUploadingImage(true);
    onUploadingChange?.(true);
    try {
      const uploaded = await uploadFile(file);
      // Keep a preview url locally while storing fileId for payload
      const previewUrl = URL.createObjectURL(file);
      // Deep clone content to avoid mutating shared references
      let newContent = JSON.parse(JSON.stringify(block.content || {}));
      if (field === "image") {
        newContent.image = {
          ...(newContent.image || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      } else if (typeof field === "number") {
        const images = Array.isArray(newContent.images)
          ? [...newContent.images]
          : [];
        images[field] = {
          ...(images[field] || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
        newContent.images = images;
      } else {
        newContent = {
          ...newContent,
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      }
      onBlockUpdate({ ...block, content: newContent });
    } catch (err) {
      console.error("Image upload failed:", err);
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: "Could not upload image.",
      });
    } finally {
      setIsUploadingImage(false);
      // If video upload isn't in progress, release busy state
      if (!isUploadingVideo) onUploadingChange?.(false);
    }
  };

  const handleVideoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field?: "video" | number
  ) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    // Client-side validation: only .mp4 and <= 50 MB
    const isMp4 = file.type === 'video/mp4' || file.name.toLowerCase().endsWith('.mp4');
    const maxSizeBytes = 50 * 1024 * 1024; // 50 MB
    if (!isMp4) {
      toast({
        variant: 'destructive',
        title: 'Invalid file type',
        description: 'Only .mp4 videos are supported.',
      });
      return;
    }
    if (file.size > maxSizeBytes) {
      toast({
        variant: 'destructive',
        title: 'File too large',
        description: 'Maximum allowed size is 50 MB.',
      });
      return;
    }
    setIsUploadingVideo(true);
    onUploadingChange?.(true);
    try {
      const uploaded = await uploadFile(file);
      const previewUrl = URL.createObjectURL(file);
      // Deep clone content to avoid mutating shared references
      let newContent = JSON.parse(JSON.stringify(block.content || {}));
      if (field === "video") {
        newContent.video = {
          ...(newContent.video || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      } else if (typeof field === "number") {
        const videos = Array.isArray(newContent.videos)
          ? [...newContent.videos]
          : [];
        videos[field] = {
          ...(videos[field] || {}),
          url: previewUrl,
          fileId: uploaded.fileId,
        };
        newContent.videos = videos;
      } else {
        newContent = {
          ...newContent,
          url: previewUrl,
          fileId: uploaded.fileId,
        };
      }
      onBlockUpdate({ ...block, content: newContent });
    } catch (err) {
      console.error("Video upload failed:", err);
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: "Could not upload video.",
      });
    } finally {
      setIsUploadingVideo(false);
      // If image upload isn't in progress, release busy state
      if (!isUploadingImage) onUploadingChange?.(false);
    }
  };

  const renderImageEditor = (opts: {
    field?: "image" | number;
    alt: string;
    onAltChange: (val: string) => void;
  }) => {
    return (
      <div className="space-y-4">
        <Tabs defaultValue="upload">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="url" disabled>
              URL
            </TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="generate" disabled>
              Generate
            </TabsTrigger>
          </TabsList>
          {/* URL tab disabled */}
          {/* <TabsContent value="url" className="pt-4"> ... </TabsContent> */}
          <TabsContent value="upload" className="pt-4">
            <div className="space-y-2">
              <Label>Upload from Desktop</Label>
              <Input
                key={`image-upload-${(block as any)?.id}-${String(opts.field ?? 'single')}`}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, opts.field)}
                disabled={isUploadingImage}
              />
              {isUploadingImage && (
                <p className="text-sm text-muted-foreground italic">Uploading...</p>
              )}
            </div>
          </TabsContent>
          {/* Generate tab disabled */}
          {/* <TabsContent value="generate" className="pt-4"> ... </TabsContent> */}
        </Tabs>
        <div className="space-y-2 pt-4">
          <Label>Alt Text</Label>
          <Input
            value={opts.alt}
            onChange={(e) => opts.onAltChange(e.target.value)}
            placeholder="Descriptive text for the image"
          />
        </div>
      </div>
    );
  };

  const renderVideoEditor = (opts: { field?: "video" | number }) => {
    return (
      <div className="space-y-4">
        <Tabs defaultValue="upload">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="url" disabled>
              URL
            </TabsTrigger>
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="generate" disabled>
              Generate
            </TabsTrigger>
          </TabsList>
          {/* URL tab disabled */}
          {/* <TabsContent value="url" className="pt-4"> ... </TabsContent> */}
          <TabsContent value="upload" className="pt-4">
            <div className="space-y-2">
              <Label>Upload from Desktop</Label>
              <Input
                key={`video-upload-${(block as any)?.id}-${String(opts.field ?? 'single')}`}
                type="file"
                accept="video/mp4"
                onChange={(e) => handleVideoUpload(e, opts.field)}
                disabled={isUploadingVideo}
                className="cursor-pointer"
              />
              <div className="space-y-1">
                {isUploadingVideo && (
                  <p className="text-sm text-muted-foreground italic">Uploading...</p>
                )}
                <p className="text-xs italic text-muted-foreground">Supported format: .mp4</p>
                <p className="text-xs italic text-muted-foreground">File size: Upto 50 mb</p>
              </div>
            </div>
          </TabsContent>
          {/* Generate tab disabled */}
          {/* <TabsContent value="generate" className="pt-4"> ... </TabsContent> */}
        </Tabs>
      </div>
    );
  };

  const renderEditor = () => {
    switch (block.type) {
      case "title":
        return (
          <div className="space-y-2">
            <Label htmlFor="title-content">Title</Label>
            <Textarea
              id="title-content"
              value={block.content}
              onChange={(e) =>
                onBlockUpdate({ ...block, content: e.target.value })
              }
              className="text-lg font-bold"
            />
          </div>
        );
      case "text":
        return (
          <div className="space-y-4">
            <div>
              <Label>Text Content</Label>
              <div className="prose max-w-none">
                <TinyMCEEditor
                  tinymceScriptSrc="/tinymce/tinymce.min.js"
                  value={String(block.content || "")}
                  onEditorChange={(newValue) =>
                    onBlockUpdate({ ...block, content: newValue })
                  }
                  init={{
                    license_key: "gpl",
                    height: 300,
                    max_height: 300,
                    menubar: false,
                    statusbar: false,
                    branding: false,
                    plugins: ["autolink", "lists"],
                    toolbar: "bold italic underline | bullist numlist",
                    placeholder: "New text block. Edit this content.",
                    content_style:
                      'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                  }}
                />
              </div>
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Wand2 className="h-4 w-4" />
                  AI Content Generation
                </h4>
                <p className="text-xs text-muted-foreground">
                  Generate content for this block using an AI prompt.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="ai-text-prompt">Prompt</Label>
                  <span className="text-xs text-muted-foreground">
                    {aiPrompt?.length || 0}/200
                  </span>
                </div>
                <Textarea
                  id="ai-text-prompt"
                  placeholder='e.g., "Explain the theory of relativity in simple terms"'
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={3}
                  maxLength={200}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center ">
                  <Label htmlFor="ai-word-count">Approximate Word Count </Label> &nbsp;
                  <span className="text-xs text-muted-foreground">(Max 100)</span>
                </div>
                <Input
                  id="ai-word-count"
                  type="number"
                  min={1}
                  max={100}
                  value={wordCount}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    if (Number.isNaN(v)) {
                      setWordCount(undefined);
                    } else {
                      const clamped = Math.min(100, Math.max(1, v));
                      setWordCount(clamped);
                    }
                  }}
                  placeholder="e.g., 150"
                />
              </div>

              <Button
                onClick={() => setShowAiConfirm(true)}
                disabled={isLoading}
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading ? "Generating..." : "Generate with AI"}
              </Button>
              <AlertDialog open={showAiConfirm} onOpenChange={setShowAiConfirm}>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Replace existing content?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This will replace all your existing content available in
                      this block. Click OK to proceed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setShowAiConfirm(false)}>
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        setShowAiConfirm(false);
                        handleGenerateText();
                      }}
                    >
                      OK
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        );
      case "heading-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="heading-content">Heading</Label>
              <Textarea
                id="heading-content"
                value={block.content.heading}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, heading: e.target.value },
                  })
                }
                className="text-lg font-bold"
              />
            </div>
            <div>
              <Label htmlFor="text-content">Text Content</Label>
              <Textarea
                id="text-content"
                value={block.content.text}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, text: e.target.value },
                  })
                }
                rows={8}
              />
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Wand2 className="h-4 w-4" />
                  AI Content Generation
                </h4>
                <p className="text-xs text-muted-foreground">
                  Generate content for the text section.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ai-text-prompt">Prompt</Label>
                <Textarea
                  id="ai-text-prompt"
                  placeholder='e.g., "Explain the theory of relativity in simple terms"'
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  rows={3}
                />
              </div>
              <Button
                onClick={() => handleGenerateText("text")}
                disabled={isLoading}
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading ? "Generating..." : "Generate with AI"}
              </Button>
            </div>
          </div>
        );
      case "quote":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="quote-text">Quote Text</Label>
              <Textarea
                id="quote-text"
                value={block.content.text}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, text: e.target.value },
                  })
                }
                rows={4}
                placeholder='"The journey of a thousand miles begins with a single step."'
              />
            </div>
            <div>
              <Label htmlFor="quote-author">Author</Label>
              <Textarea
                id="quote-author"
                value={block.content.author}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, author: e.target.value },
                  })
                }
                placeholder="Lao Tzu"
                rows={1}
              />
            </div>
          </div>
        );
      case "two-column-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="col1-text">Column 1 Text</Label>
              <Textarea
                id="col1-text"
                value={block.content.column1}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, column1: e.target.value },
                  })
                }
                rows={8}
              />
            </div>
            <div>
              <Label htmlFor="col2-text">Column 2 Text</Label>
              <Textarea
                id="col2-text"
                value={block.content.column2}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, column2: e.target.value },
                  })
                }
                rows={8}
              />
            </div>
          </div>
        );
      case "three-column-text":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="col1-text-3">Column 1 Text</Label>
              <Textarea
                id="col1-text-3"
                value={block.content.column1}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, column1: e.target.value },
                  })
                }
                rows={6}
              />
            </div>
            <div>
              <Label htmlFor="col2-text-3">Column 2 Text</Label>
              <Textarea
                id="col2-text-3"
                value={block.content.column2}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, column2: e.target.value },
                  })
                }
                rows={6}
              />
            </div>
            <div>
              <Label htmlFor="col3-text-3">Column 3 Text</Label>
              <Textarea
                id="col3-text-3"
                value={block.content.column3}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, column3: e.target.value },
                  })
                }
                rows={6}
              />
            </div>
          </div>
        );
      case "summary":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center  mb-2">
                <Label htmlFor="summary-content">Summary</Label>&nbsp;
                <span className="text-xs text-muted-foreground">(Max 500)</span>
              </div>
              <Textarea
                id="summary-content"
                value={block.content.summary}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { summary: e.target.value },
                  })
                }
                rows={5}
                maxLength={500}
                className="italic"
              />
            </div>
            <div className="space-y-4 rounded-md border bg-muted/50 p-4">
              <div className="space-y-1">
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <Wand2 className="h-4 w-4" />
                  AI Summary Generation
                </h4>
                <p className="text-xs text-muted-foreground">
                  Generate a summary from the lesson's text content.
                </p>
              </div>
              <Button
                onClick={() => setShowSummaryConfirm(true)}
                disabled={isLoading}
                className="w-full"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading ? "Generating..." : "Generate with AI"}
              </Button>
              <AlertDialog
                open={showSummaryConfirm}
                onOpenChange={setShowSummaryConfirm}
              >
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Replace existing content?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This will replace all your existing content available in
                      this block. Click OK to proceed.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel
                      onClick={() => setShowSummaryConfirm(false)}
                    >
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => {
                        setShowSummaryConfirm(false);
                        handleGenerateSummary();
                      }}
                    >
                      OK
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        );
      case "image":
        return renderImageEditor({
          alt: block.content.alt,
          onAltChange: (val) =>
            onBlockUpdate({
              ...block,
              content: { ...block.content, alt: val },
            }),
        });
      case "two-column-image":
      case "three-column-image":
        return (
          <div className="space-y-6">
            {block.content.images.map(
              (img: { url: string; alt: string }, index: number) => (
                <div key={index} className="space-y-4 rounded-md border p-4">
                  <Label className="font-semibold">Image {index + 1}</Label>
                  {renderImageEditor({
                    field: index,
                    alt: img.alt,
                    onAltChange: (val) => {
                      const newImages = [...block.content.images];
                      newImages[index].alt = val;
                      onBlockUpdate({
                        ...block,
                        content: { ...block.content, images: newImages },
                      });
                    },
                  })}
                </div>
              )
            )}
          </div>
        );
      case "image-text-bottom":
      case "text-image-bottom":
      case "image-text-right":
      case "text-image-left":
        return (
          <div className="space-y-6">
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold">Image</Label>
              {renderImageEditor({
                field: "image",
                alt: block.content.image.alt,
                onAltChange: (val) =>
                  onBlockUpdate({
                    ...block,
                    content: {
                      ...block.content,
                      image: { ...block.content.image, alt: val },
                    },
                  }),
              })}
            </div>
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold">Text</Label>
              <Textarea
                value={block.content.text}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, text: e.target.value },
                  })
                }
                rows={6}
              />
            </div>
          </div>
        );
      case "quiz":
        const quizContent: QuizQuestion[] = Array.isArray(block.content)
          ? block.content
          : [];

        const handleQuestionChange = (
          qIndex: number,
          field: keyof QuizQuestion,
          value: any
        ) => {
          const updatedContent = [...quizContent];
          const oldQuestion = updatedContent[qIndex];

          // Create a new question object with the changed field
          const newQuestion: QuizQuestion = { ...oldQuestion, [field]: value };

          // If questionType is changed, reset related fields
          if (field === "questionType") {
            switch (value as QuizQuestionType) {
              case "single-choice":
                newQuestion.options =
                  oldQuestion.options && oldQuestion.options.length > 0
                    ? oldQuestion.options
                    : ["Option 1", "Option 2", "Option 3", "Option 4"];
                newQuestion.answer = Array.isArray(oldQuestion.answer)
                  ? oldQuestion.answer[0] || ""
                  : (oldQuestion.answer as string);
                break;
              case "multiple-choice":
                newQuestion.options =
                  oldQuestion.options && oldQuestion.options.length > 0
                    ? oldQuestion.options
                    : ["Option 1", "Option 2", "Option 3", "Option 4"];
                newQuestion.answer = Array.isArray(oldQuestion.answer)
                  ? oldQuestion.answer
                  : [oldQuestion.answer as string];
                break;
              case "true-false":
                newQuestion.options = ["True", "False"];
                newQuestion.answer = "True";
                break;
              case "fill-in-the-blanks":
                delete newQuestion.options;
                newQuestion.answer = "";
                break;
            }
          }

          updatedContent[qIndex] = newQuestion;
          onBlockUpdate({ ...block, content: updatedContent });
        };

        const handleOptionChange = (
          qIndex: number,
          optIndex: number,
          value: string
        ) => {
          const updatedContent = [...quizContent];
          const newOptions = [...updatedContent[qIndex].options!];
          newOptions[optIndex] = value;
          handleQuestionChange(qIndex, "options", newOptions);
        };

        const handleAnswerChange = (
          qIndex: number,
          answer: string | string[]
        ) => {
          handleQuestionChange(qIndex, "answer", answer);
        };

        const handleMultiChoiceAnswerChange = (
          qIndex: number,
          option: string,
          isChecked: boolean
        ) => {
          const oldAnswers =
            (quizContent[qIndex].answer as string[] | undefined) || [];
          let newAnswers: string[];
          if (isChecked) {
            newAnswers = [...oldAnswers, option];
          } else {
            newAnswers = oldAnswers.filter((a) => a !== option);
          }
          handleAnswerChange(qIndex, newAnswers);
        };

        const handleAddQuestion = () => {
          const newQuestion: QuizQuestion = {
            id: `q${Date.now()}`,
            questionType: "single-choice",
            question: "New Question",
            options: ["Option 1", "Option 2", "Option 3", "Option 4"],
            answer: "Option 1",
          };
          onBlockUpdate({ ...block, content: [...quizContent, newQuestion] });
        };

        const handleRemoveQuestion = (qIndex: number) => {
          const updatedContent = quizContent.filter(
            (_, index) => index !== qIndex
          );
          onBlockUpdate({ ...block, content: updatedContent });
        };

        return (
          <div className="space-y-4">
            {quizContent.map((question, qIndex) => (
              <div
                key={question.id || qIndex}
                className="space-y-4 rounded-md border p-4 relative"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive"
                  onClick={() => handleRemoveQuestion(qIndex)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2">
                    <Label htmlFor={`quiz-question-${qIndex}`}>
                      Question {qIndex + 1}
                    </Label>
                    <Textarea
                      id={`quiz-question-${qIndex}`}
                      value={question.question}
                      onChange={(e) =>
                        handleQuestionChange(qIndex, "question", e.target.value)
                      }
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Question Type</Label>
                    <Select
                      value={question.questionType}
                      onValueChange={(value: QuizQuestionType) =>
                        handleQuestionChange(qIndex, "questionType", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single-choice">
                          Single Choice
                        </SelectItem>
                        <SelectItem value="multiple-choice" disabled>
                          Multiple Choice
                        </SelectItem>
                        <SelectItem value="true-false" disabled>
                          True/False
                        </SelectItem>
                        <SelectItem value="fill-in-the-blanks" disabled>
                          Fill in the Blanks
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {(question.questionType === "single-choice" ||
                  question.questionType === "multiple-choice") &&
                  question?.options && (
                    <div className="space-y-2">
                      <Label>Options</Label>
                      {question?.options.map((option, index) => (
                        <Textarea
                          key={index}
                          value={option}
                          onChange={(e) =>
                            handleOptionChange(qIndex, index, e.target.value)
                          }
                          className="mb-2"
                          placeholder={`Option ${index + 1}`}
                          rows={1}
                        />
                      ))}
                    </div>
                  )}

                <div className="space-y-2">
                  <Label>Correct Answer</Label>
                  {question.questionType === "single-choice" &&
                    question?.options && (
                      <Select
                        value={question.answer as string}
                        onValueChange={(value) =>
                          handleAnswerChange(qIndex, value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select correct answer" />
                        </SelectTrigger>
                        {/* <SelectContent>
                          {question?.options.map((option, index) => (
                            <SelectItem key={index} value={option}>
                              {option || `Option ${index + 1}`}
                            </SelectItem>
                          ))}
                        </SelectContent> */}
                        <SelectContent>
                          {question.options
                            .filter((option) => option.trim() !== "")
                            .map((option, index) => (
                              <SelectItem key={index} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    )}
                  {question.questionType === "multiple-choice" &&
                    question.options && (
                      <div className="space-y-2 rounded-md border p-4">
                        {question.options.map((option, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Checkbox
                              id={`q-${qIndex}-opt-${index}`}
                              checked={(question.answer as string[])?.includes(
                                option
                              )}
                              onCheckedChange={(checked) =>
                                handleMultiChoiceAnswerChange(
                                  qIndex,
                                  option,
                                  !!checked
                                )
                              }
                            />
                            <Label
                              htmlFor={`q-${qIndex}-opt-${index}`}
                              className="font-normal"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </div>
                    )}
                  {question.questionType === "true-false" && (
                    <Select
                      value={question.answer as string}
                      onValueChange={(value) =>
                        handleAnswerChange(qIndex, value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select correct answer" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="True">True</SelectItem>
                        <SelectItem value="False">False</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  {question.questionType === "fill-in-the-blanks" && (
                    <Textarea
                      value={question.answer as string}
                      onChange={(e) =>
                        handleAnswerChange(qIndex, e.target.value)
                      }
                      placeholder="Enter the correct word or phrase"
                      rows={1}
                    />
                  )}
                </div>
              </div>
            ))}

            <div className="flex items-center gap-2 mt-4">
              <Button size="sm" variant="outline" onClick={handleAddQuestion}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Question
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleSuggestQuiz}
                disabled
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isLoading ? "Suggesting..." : "Suggest a Quiz with AI"}
              </Button>
            </div>
          </div>
        );
      case "video":
        return renderVideoEditor({});
      case "two-column-video":
      case "three-column-video":
        return (
          <div className="space-y-6">
            {block.content.videos.map((vid: { url: string }, index: number) => (
              <div key={index} className="space-y-4 rounded-md border p-4">
                <Label className="font-semibold">Video {index + 1}</Label>
                {renderVideoEditor({
                  field: index,
                })}
              </div>
            ))}
          </div>
        );
      case "video-text-bottom":
      case "text-video-bottom":
      case "video-text-right":
      case "text-video-left":
        return (
          <div className="space-y-6">
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold">Video</Label>
              {renderVideoEditor({
                field: "video",
              })}
            </div>
            <div className="space-y-4 rounded-md border p-4">
              <Label className="font-semibold">Text</Label>
              <Textarea
                value={block.content.text}
                onChange={(e) =>
                  onBlockUpdate({
                    ...block,
                    content: { ...block.content, text: e.target.value },
                  })
                }
                rows={6}
              />
            </div>
          </div>
        );
      default:
        return (
          <p className="text-sm text-muted-foreground text-center py-8">
            Select a block to see its properties.
          </p>
        );
    }
  };

  const Icon = block ? blockIcons[block.type] || Type : null;

  return (
    <div className="flex-1 rounded-md border bg-background p-4 overflow-auto">
      {block && Icon && (
        <div className="flex items-center gap-2 font-mono text-sm uppercase text-muted-foreground mb-4">
          <Icon className="h-3 w-3" />
          {block.type.replace(/-/g, " ")}
        </div>
      )}
      {block && renderEditor()}
    </div>
  );
}

function BlockSettings({
  lesson,
  block,
  onBlockUpdate,
  onLessonUpdate,
  onUploadingChange,
}: {
  lesson: Lesson | null;
  block: Block | null;
  onBlockUpdate: (updatedBlock: Block) => void;
  onLessonUpdate: (updatedLesson: Lesson) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}) {
  if (!lesson) {
    return (
      <div className="hidden w-96 flex-col gap-4 bg-card p-4 lg:flex">
        <h2 className="text-xl font-semibold">Block Settings</h2>
        <div className="flex-1 rounded-md border border-dashed flex items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-96 flex-shrink-0 flex-col gap-4 bg-card p-4 flex">
      <h2 className="text-xl font-semibold">Block Settings</h2>
      {block ? (
        <BlockEditor
          lesson={lesson}
          block={block}
          onBlockUpdate={onBlockUpdate}
          onLessonUpdate={onLessonUpdate}
          onUploadingChange={onUploadingChange}
        />
      ) : (
        <div className="flex-1 rounded-md border border-dashed flex items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Select a block to edit
          </p>
        </div>
      )}
    </div>
  );
}

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const { lessonId } = params;
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [courseId, setCourseId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [isDirty, setIsDirty] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [loadingBlocks, setLoadingBlocks] = useState<Set<string>>(new Set());
  const { data: serverBlocks, isLoading: blocksLoading } = useBlocksByLesson(
    typeof lessonId === "string" ? lessonId : undefined
  );
  const saveBlocksMutation = useSaveBlocks();
  const updateBlocksMutation = useUpdateBlocks();
  const { data: lessonMeta } = useLessonById(
    typeof lessonId === "string" ? (lessonId as string) : undefined
  );
  const isSaving = Boolean(
    updateBlocksMutation?.isPending || saveBlocksMutation?.isPending
  );
  const isBusy = isSaving || isUploading;
  const [blockToDelete, setBlockToDelete] = useState<{
    id: string;
    serverId?: string;
  } | null>(null);
  const [deleteConfirmationInput, setDeleteConfirmationInput] = useState("");
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null
  );
  const {
    data: module,
    isLoading: moduleLoading,
    error: moduleError,
  } = useModuleById(lessonMeta?.moduleId as string);
  const {
    data: course,
    isLoading: courseLoading,
    error: courseError,
  } = useCourseById(module?.courseId as string);
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
        return "";
      }
    };
    if (isDirty) {
      window.addEventListener("beforeunload", handleBeforeUnload);
    } else {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    }
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isDirty) {
      e.preventDefault();
      setPendingNavigation("/courses");
      setShowExitDialog(true);
    }
    // else allow navigation
  };
  const confirmExit = () => {
    setShowExitDialog(false);
    if (pendingNavigation) {
      router.push(pendingNavigation);
    }
  };

  // Cancel navigation
  const cancelExit = () => {
    setShowExitDialog(false);
    setPendingNavigation(null);
  };

  useEffect(() => {
    // Derive lesson model from server blocks
    const initializedRef =
      (EditorPage as any)._initRef ||
      ((EditorPage as any)._initRef = {
        initialized: false,
        hash: null as string | null,
      });
    const init = () => {
      // wait until query has data or is settled to avoid seeding prematurely
      if (blocksLoading) return;
      if (typeof lessonId !== "string") return;
      const blocks = serverBlocks || [];
      const hash = JSON.stringify(blocks);
      if (initializedRef.initialized && initializedRef.hash === hash) {
        setLoading(false);
        return;
      }
      // Do not overwrite local edits while there are unsaved changes
      if (initializedRef.initialized && isDirty) {
        setLoading(false);
        return;
      }

      let normalizedBlocks: Block[];
      if (blocks.length === 0) {
        // Seed a full set of starter blocks when empty
        const newId = () => `blk-${crypto.randomUUID()}`;
        normalizedBlocks = [
          { id: newId(), type: "title", content: "Lesson Title" } as Block,
          {
            id: newId(),
            type: "text",
            content: "",
          } as Block,
          {
            id: newId(),
            type: "image",
            content: { url: "", alt: "Alt text for the image" },
          } as unknown as Block,
          {
            id: newId(),
            type: "video",
            content: { url: "" },
          } as unknown as Block,
          {
            id: newId(),
            type: "quiz",
            content: [
              {
                id: `q-${Date.now()}`,
                questionType: "single-choice",
                question: "Your new question here",
                options: ["Option 1", "Option 2", "Option 3", "Option 4"],
                answer: "Option 1",
              },
            ],
          } as unknown as Block,
          {
            id: newId(),
            type: "summary",
            content: {
              summary: "This is a summary block. Summarize the key takeaways.",
            },
          } as unknown as Block,
        ];
      } else {
        normalizedBlocks = blocks
          .sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
          .map((b: any) => {
            // Safely parse content if backend returns JSON string
            let parsed: any = b?.content;
            if (typeof parsed === "string") {
              try {
                parsed = JSON.parse(parsed);
              } catch {
                parsed = {};
              }
            }
            switch (b.type) {
              case "TITLE": {
                const text =
                  typeof parsed?.text === "string"
                    ? parsed.text
                    : "Lesson Title";
                const block = {
                  id: b.id,
                  type: "title",
                  content: text,
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "TEXT": {
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const block = {
                  id: b.id,
                  type: "text",
                  content: text,
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "IMAGE": {
                const url = parsed?.fileUrl || "";
                const alt = parsed?.altText || "";
                const block = {
                  id: b.id,
                  type: "image",
                  content: { url, alt, fileId: parsed?.fileId },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "VIDEO": {
                const url = parsed?.fileUrl || "";
                const title = parsed?.title || "";
                const block = {
                  id: b.id,
                  type: "video",
                  content: { url, title, fileId: parsed?.fileId },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "QUIZ": {
                let quizArray: any[] = [];
                if (Array.isArray(parsed)) {
                  quizArray = parsed;
                } else if (
                  parsed &&
                  typeof parsed === "object" &&
                  (parsed.question || parsed.options)
                ) {
                  quizArray = [
                    {
                      id: `q-${b.id}`,
                      questionType: "single-choice",
                      question: parsed.question || "",
                      options: Array.isArray(parsed.options)
                        ? parsed.options
                        : [],
                      answer:
                        parsed.correctAnswer ||
                        (Array.isArray(parsed.options)
                          ? parsed.options[0]
                          : ""),
                    },
                  ];
                }
                const block = {
                  id: b.id,
                  type: "quiz",
                  content: quizArray,
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              case "SUMMARY": {
                const text =
                  typeof parsed?.text === "string" ? parsed.text : "";
                const block = {
                  id: b.id,
                  type: "summary",
                  content: { summary: text },
                } as Block & { serverId?: string };
                (block as any).serverId = b.id;
                return block;
              }
              default:
                return {
                  id: b.id || `blk-${crypto.randomUUID()}`,
                  type: "text",
                  content: "",
                } as Block;
            }
          });

        // Ensure first block is a title
        if (normalizedBlocks[0]?.type !== "title") {
          normalizedBlocks.unshift({
            id: `blk-${crypto.randomUUID()}`,
            type: "title",
            content: "Lesson Title",
          });
        }
      }

      const model: Lesson = {
        id: lessonId,
        moduleId: "unknown",
        title: "Untitled Lesson",
        blocks: normalizedBlocks,
      } as any;

      setLesson(model);
      // After setting, hydrate previews for image and video blocks that have fileId but no url
      (async () => {
        try {
          const updated = { ...model } as Lesson;
          let changed = false;
          for (let i = 0; i < updated.blocks.length; i++) {
            const blk: any = updated.blocks[i];
            if (blk.type === "image" || blk.type === "video") {
              const fileId = blk?.content?.fileId;
              const hasUrl = Boolean(blk?.content?.url);
              if (fileId && !hasUrl) {
                try {
                  setLoadingBlocks(prev => new Set(prev).add(blk.id));
                  const objUrl = await getFileObjectUrl(String(fileId));
                  blk.content = { ...(blk.content || {}), url: objUrl };
                  changed = true;
                } catch {
                  /* ignore preview fetch errors */
                } finally {
                  setLoadingBlocks(prev => {
                    const next = new Set(prev);
                    next.delete(blk.id);
                    return next;
                  });
                }
              }
            }
          }
          if (changed) setLesson({ ...updated });
        } catch {
          /* ignore */
        }
      })();
      if (model.blocks.length > 0 && !selectedBlockId) {
        setSelectedBlockId(model.blocks[0].id);
      }
      initializedRef.initialized = true;
      initializedRef.hash = hash;
      setLoading(false);
    };
    init();
    return () => {
      // reset init flag when leaving editor so we rebuild fresh on return
      initializedRef.initialized = false;
      initializedRef.hash = null;
    };
  }, [lessonId, serverBlocks, isDirty, blocksLoading]);

  // Force refetch when navigating back to this page to avoid stale cache
  useEffect(() => {
    try {
      if (typeof lessonId === "string") {
        const key = ["blocks", "byLesson", lessonId];
        // React Query will refetch on mount due to hook settings; this ensures on client nav too
        (window as any).___rqForceRefetch?.(key);
      }
    } catch {/* noop */ }
  }, [lessonId]);

  const handleSave = async () => {
    if (isBusy) return; // prevent re-entry while saving or uploading
    if (!lesson) return;
    try {
      // Map editor blocks to server payload schema
      const makeBlockPayload = (b: any, orderIndex: number) => {
        switch (b.type) {
          case "title":
            return {
              id: b.serverId,
              type: "TITLE",
              content: { text: String(b.content) },
              orderIndex,
            };
          case "text":
            return {
              id: b.serverId,
              type: "TEXT",
              content: { text: String(b.content) },
              orderIndex,
            };
          case "image":
            return {
              id: b.serverId,
              type: "IMAGE",
              content: {
                altText: b.content?.alt || "Alt text for the image",
                fileId: b.content?.fileId,
              },
              orderIndex,
            } as any;
          case "video":
            return {
              id: b.serverId,
              type: "VIDEO",
              content: {
                title: b.content?.title || "",
                fileId: b.content?.fileId,
              },
              orderIndex,
            };
          case "quiz": {
            const questions = Array.isArray(b.content) ? b.content : [];
            const payloadArray = questions.map((q: any) => ({
              question: q?.question || "",
              options: Array.isArray(q?.options) ? q.options : [],
              correctAnswer: q?.answer ?? "",
              // questionType: q?.questionType || 'single-choice',
            }));
            return {
              id: b.serverId,
              type: "QUIZ",
              content: payloadArray,
              orderIndex,
              status: "ACTIVE",
            } as any;
          }
          case "summary":
            return {
              id: b.serverId,
              type: "SUMMARY",
              content: { text: b.content?.summary || "" },
              orderIndex,
            };
          default:
            return {
              id: b.serverId,
              type: "TEXT",
              content: { text: "" },
              orderIndex,
            };
        }
      };
      const allPayload = lesson.blocks.map((b: any, idx) =>
        makeBlockPayload(b, idx + 1)
      );
      const updatePayload = allPayload.filter((p) => Boolean(p.id));
      const createPayload = allPayload
        .filter((p) => !p.id)
        .map(({ id, ...rest }) => rest) as any[];

      if (updatePayload.length > 0) {
        await updateBlocksMutation.mutateAsync({
          lessonId: String(lessonId),
          blocks: updatePayload as any,
        });
      }
      if (createPayload.length > 0) {
        await saveBlocksMutation.mutateAsync({
          lessonId: String(lessonId),
          blocks: createPayload as any,
        });
      }

      setIsDirty(false);
      // toast({
      //   title: "Lesson Saved!",
      //   description: "Changes have been saved.",
      // });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Save failed",
        description: err?.message || "Unable to save lesson.",
      });
    } finally {
      setTimeout(() => {
        window.open(`/preview/${lesson.id}`, "_blank");
      }, 3000);
    }
  };

  const handlePreview = async () => {
    if (!lesson) return;
    try {
      const localLesson = { ...lesson } as Lesson;
      const module = {
        id: (lessonMeta as any)?.moduleId || "unknown",
        courseId: (lessonMeta as any)?.courseId || "unknown",
        title: "",
        lessons: [],
      } as any;
      const course = {
        id: (lessonMeta as any)?.courseId || "unknown",
        title: "",
      } as any;
      const payload = { lesson: localLesson, module, course };
      sessionStorage.setItem(
        `preview:${localLesson.id}`,
        JSON.stringify(payload)
      );
      window.open(`/preview/${localLesson.id}?local=1`, "_blank");
    } catch {
      // Fallback to save if storage fails
      await handleSave();
      window.open(`/preview/${lesson.id}`, "_blank");
    }
  };

  const handleBlockUpdate = (updatedBlock: Block) => {
    setLesson((prevLesson) => {
      if (!prevLesson) return null;
      const newBlocks = prevLesson.blocks.map((b) =>
        b.id === updatedBlock.id ? updatedBlock : b
      );
      return { ...prevLesson, blocks: newBlocks };
    });
    setIsDirty(true);
  };

  const handleLessonUpdate = (updatedLesson: Lesson) => {
    setLesson(updatedLesson);
    setIsDirty(true);
  };

  const handleAddBlock = (type: BlockType, index: number) => {
    setLesson((prevLesson) => {
      if (!prevLesson) return null;

      const newId = `blk-${crypto.randomUUID()}`;
      let newBlock: Block;

      const defaultImage = {
        url: `https://picsum.photos/seed/${newId}/600/400`,
        alt: "Alt text for the image",
      };
      const defaultVideo = { url: "" };

      switch (type) {
        case "title":
          newBlock = { id: newId, type: "title", content: "Lesson Title" };
          break;
        case "text":
          newBlock = {
            id: newId,
            type: "text",
            content: "",
          };
          break;
        case "heading-text":
          newBlock = {
            id: newId,
            type: "heading-text",
            content: {
              heading: "New Heading",
              text: "This is the supporting text.",
            },
          };
          break;
        case "quote":
          newBlock = {
            id: newId,
            type: "quote",
            content: { text: "This is a new quote.", author: "Author" },
          };
          break;
        case "two-column-text":
          newBlock = {
            id: newId,
            type: "two-column-text",
            content: { column1: "Column 1 text.", column2: "Column 2 text." },
          };
          break;
        case "three-column-text":
          newBlock = {
            id: newId,
            type: "three-column-text",
            content: {
              column1: "Column 1 text.",
              column2: "Column 2 text.",
              column3: "Column 3 text.",
            },
          };
          break;
        case "image":
          newBlock = {
            id: newId,
            type: "image",
            content: { url: "", alt: "Alt text for the image" },
          };
          break;
        case "two-column-image":
          newBlock = {
            id: newId,
            type: "two-column-image",
            content: {
              images: [
                { url: "", alt: "Image 1" },
                { url: "", alt: "Image 2" },
              ],
            },
          };
          break;
        case "three-column-image":
          newBlock = {
            id: newId,
            type: "three-column-image",
            content: {
              images: [
                { url: "", alt: "Image 1" },
                { url: "", alt: "Image 2" },
                { url: "", alt: "Image 3" },
              ],
            },
          };
          break;
        case "image-text-bottom":
          newBlock = {
            id: newId,
            type: "image-text-bottom",
            content: {
              image: { url: "", alt: "Image" },
              text: "Supporting text for the image above.",
            },
          };
          break;
        case "text-image-bottom":
          newBlock = {
            id: newId,
            type: "text-image-bottom",
            content: {
              text: "Introductory text for the image below.",
              image: { url: "", alt: "Image" },
            },
          };
          break;
        case "image-text-right":
          newBlock = {
            id: newId,
            type: "image-text-right",
            content: {
              image: { url: "", alt: "Image" },
              text: "Text accompanying the image on the left.",
            },
          };
          break;
        case "text-image-left":
          newBlock = {
            id: newId,
            type: "text-image-left",
            content: {
              text: "Text accompanying the image on the right.",
              image: { url: "", alt: "Image" },
            },
          };
          break;
        case "video":
          newBlock = { id: newId, type: "video", content: { url: "" } };
          break;
        case "two-column-video":
          newBlock = {
            id: newId,
            type: "two-column-video",
            content: { videos: [{ url: "" }, { url: "" }] },
          };
          break;
        case "three-column-video":
          newBlock = {
            id: newId,
            type: "three-column-video",
            content: { videos: [{ url: "" }, { url: "" }, { url: "" }] },
          };
          break;
        case "video-text-bottom":
          newBlock = {
            id: newId,
            type: "video-text-bottom",
            content: {
              video: { url: "" },
              text: "Supporting text for the video above.",
            },
          };
          break;
        case "text-video-bottom":
          newBlock = {
            id: newId,
            type: "text-video-bottom",
            content: {
              text: "Introductory text for the video below.",
              video: { url: "" },
            },
          };
          break;
        case "video-text-right":
          newBlock = {
            id: newId,
            type: "video-text-right",
            content: {
              video: { url: "" },
              text: "Text accompanying the video on the left.",
            },
          };
          break;
        case "text-video-left":
          newBlock = {
            id: newId,
            type: "text-video-left",
            content: {
              text: "Text accompanying the image on the right.",
              video: { url: "" },
            },
          };
          break;
        case "quiz":
          newBlock = {
            id: newId,
            type: "quiz",
            content: [
              {
                id: `q-${Date.now()}`,
                questionType: "single-choice",
                question: "Your new question here",
                options: ["Option 1", "Option 2", "Option 3", "Option 4"],
                answer: "Option 1",
              },
            ],
          };
          break;
        case "summary":
          newBlock = {
            id: newId,
            type: "summary",
            content: {
              summary: "This is a summary block. Summarize the key takeaways.",
            },
          };
          break;
        default:
          return prevLesson;
      }

      const updatedBlocks = [...prevLesson.blocks];
      updatedBlocks.splice(index, 0, newBlock);

      setSelectedBlockId(newId);
      setIsDirty(true);

      return { ...prevLesson, blocks: updatedBlocks };
    });
  };

  const handleRemoveBlock = async (blockId: string) => {
    if (!lesson) return;

    const blockToRemove = lesson.blocks.find((b) => b.id === blockId);
    if (blockToRemove?.type === "title") {
      toast({
        variant: "destructive",
        title: "Cannot Remove Title",
        description: "The title block cannot be removed from the lesson.",
      });
      return;
    }

    // Store the block info and open confirmation modal
    setBlockToDelete({
      id: blockId,
      serverId: (blockToRemove as any)?.serverId,
    });
    setDeleteConfirmationInput(""); // Reset confirmation input
  };
  const confirmDeleteBlock = async () => {
    if (!blockToDelete || !lesson) return;

    try {
      // If block has serverId (already saved), call delete API
      if (blockToDelete.serverId) {
        await deleteBlock(blockToDelete.serverId);
        toast({
          title: "Block Deleted",
          description: "The block has been deleted from the server.",
        });
      }

      // Remove from UI state
      setLesson((prev) => {
        if (!prev) return null;
        const updatedBlocks = prev.blocks.filter(
          (b) => b.id !== blockToDelete.id
        );

        if (selectedBlockId === blockToDelete.id) {
          const currentIndex = prev.blocks.findIndex(
            (b) => b.id === blockToDelete.id
          );
          const newSelectedIndex = Math.max(0, currentIndex - 1);
          if (updatedBlocks.length > 0) {
            setSelectedBlockId(updatedBlocks[newSelectedIndex].id);
          } else {
            setSelectedBlockId(null);
          }
        }

        setIsDirty(true);
        return { ...prev, blocks: updatedBlocks };
      });

      if (!blockToDelete.serverId) {
        toast({
          title: "Block Removed",
          description: "The unsaved block has been removed.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: error?.message || "Could not delete the block.",
      });
    } finally {
      setBlockToDelete(null);
      setDeleteConfirmationInput("");
    }
  };

  const handleSortEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (lesson && over && active.id !== over.id) {
      const oldIndex = lesson.blocks.findIndex((b) => b.id === active.id);
      const newIndex = lesson.blocks.findIndex((b) => b.id === over.id);

      if (
        lesson.blocks[oldIndex].type === "title" ||
        lesson.blocks[newIndex].type === "title"
      ) {
        toast({
          variant: "destructive",
          title: "Action not allowed",
          description: "The title block cannot be moved.",
        });
        return;
      }

      const newBlocks = arrayMove(lesson.blocks, oldIndex, newIndex);
      setLesson({ ...lesson, blocks: newBlocks });
      setIsDirty(true);
    }
  };

  const selectedBlock =
    lesson?.blocks.find((b) => b.id === selectedBlockId) || null;

  if (loading || blocksLoading) {
    return (
      <div className="p-8">
        <Skeleton className="h-10 w-1/3" />
        <div className="mt-8 flex flex-col lg:flex-row gap-8">
          <Skeleton className="flex-1 h-[600px]" />
          <Skeleton className="w-full lg:w-96 h-[600px]" />
        </div>
      </div>
    );
  }

  if (!lesson) {
    return null;
  }

  return (
    <div className="flex h-full flex-col">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm print:hidden">
        <div className="flex-1 container mx-auto p-4 flex items-center">
          <nav className="text-sm text-muted-foreground flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
            <Link href="/courses" className="hover:underline text-foreground">
              Courses
            </Link>
            {course &&
              typeof course === "object" &&
              "id" in course &&
              "title" in course && (
                <>
                  <span>›</span>
                  <a
                    href={`/courses/${course?.id}`}
                    className="hover:underline"
                  >
                    {course.title || "Loading..."}
                  </a>
                </>
              )}
            {course && typeof course === "object" && "id" in course && (
              <>
                <span>›</span>
                <span>{lessonMeta?.title || "Loading..."}</span>
              </>
            )}
          </nav>
        </div>
        <div className="container mx-auto p-4 flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center justify-between gap-4">
          <div className="flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-4">
            <Button
              asChild
              variant="outline"
              size="sm"
              disabled={!lessonMeta?.courseId}
            >
              <Link href={`/courses/${course?.id}`}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Course
              </Link>
            </Button>
            <h1 className="text-xl font-bold">
              {lessonMeta?.title || lesson.title}
            </h1>
          </div>

          <div className="flex items-center gap-2 me-5">
            {/* <Button variant="outline" size="sm" onClick={handlePreview}>
            <Eye className="mr-2 h-4 w-4" /> Preview
          </Button> */}
            <Button size="sm" onClick={handleSave} disabled={isBusy}>
              <Save className="mr-2 h-4 w-4" />{" "}
              {isSaving ? "Saving..." : "Save & Preview"}
            </Button>
          </div>
        </div>
      </header>
      <main className="flex flex-1 flex-col lg:flex-row overflow-hidden p-4 md:p-6 gap-6">
        <div className="flex-1 flex flex-col">
          <EditorCanvas
            lesson={lesson}
            selectedBlockId={selectedBlockId}
            onSelectBlock={setSelectedBlockId}
            onRemoveBlock={handleRemoveBlock}
            onAddBlock={handleAddBlock}
            onBlockUpdate={handleBlockUpdate}
            onSortEnd={handleSortEnd}
            loadingBlocks={loadingBlocks}
          />
        </div>
        <BlockSettings
          lesson={lesson}
          block={selectedBlock}
          onBlockUpdate={handleBlockUpdate}
          onLessonUpdate={handleLessonUpdate}
          onUploadingChange={setIsUploading}
        />
        <AlertDialog
          open={!!blockToDelete}
          onOpenChange={() => setBlockToDelete(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="text-destructive" /> Confirm Delete
              </AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the
                block
                {blockToDelete && (blockToDelete as any).serverId
                  ? " from the server"
                  : " from the editor"}
                .
                <br />
                <br />
                To confirm, please type <strong>DELETE</strong> in the box
                below.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <Input
              value={deleteConfirmationInput}
              onChange={(e) => setDeleteConfirmationInput(e.target.value)}
              placeholder="DELETE"
              className="my-2"
              autoFocus
            />
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setBlockToDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={confirmDeleteBlock}
                disabled={deleteConfirmationInput !== "DELETE"}
              >
                Delete Forever
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Exit confirmation dialog */}
        <AlertDialog open={showExitDialog} onOpenChange={cancelExit}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <AlertTriangle className="text-destructive" /> Unsaved Changes
              </AlertDialogTitle>
              <AlertDialogDescription>
                You have unsaved changes. Are you sure you want to leave this
                page? All unsaved changes will be lost.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={cancelExit}>Stay</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={confirmExit}
              >
                Leave Anyway
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
}

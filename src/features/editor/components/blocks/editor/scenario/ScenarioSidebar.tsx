"use client";

import {
  ChevronDown,
  ChevronRight,
  Copy,
  GripVertical,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ScenarioContent, ScenarioScene } from "./types";

/* ------------------------------- types --------------------------------- */

type ScenarioSidebarProps = {
  scenes: ScenarioScene[];
  activeSceneId: string | null;
  activeContentId: string | null;
  selectedMode: "scene" | "content";
  expanded: Record<string, boolean>;
  onToggleExpand: (sceneId: string) => void;
  onSelectScene: (sceneId: string) => void;
  onSelectContent: (sceneId: string, contentId: string) => void;
  onAddScene: () => void;
  onAddContent: () => void;
  onDeleteScene: (sceneId: string) => void;
  onDeleteContent: (sceneId: string, contentId: string) => void;
  onDuplicateContent: (sceneId: string, contentId: string) => void;
  onReorderScenes: (event: DragEndEvent) => void;
  onReorderContents: (sceneId: string, event: DragEndEvent) => void;
};

/* ------------------------------- rows ---------------------------------- */

type SceneRowProps = {
  scene: ScenarioScene;
  active: boolean;
  expanded: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
  onDelete: () => void;
};

function SceneRow({
  scene,
  active,
  expanded,
  canDelete,
  onSelect,
  onToggleExpand,
  onDelete,
}: SceneRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: scene.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group relative flex items-center gap-1.5 px-5 py-1.5 text-[12.5px] transition-colors",
        active ? "bg-[#e6e6e6]" : "hover:bg-[#e9e9e9]",
        isDragging && "opacity-60",
      )}
    >
      {active && <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-black" />}

      <button
        type="button"
        className="cursor-grab text-[#9a9a9a]"
        aria-label="Reorder scene"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-3 w-3" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
      >
        <span className="shrink-0 text-[11px] font-semibold tabular-nums text-foreground">
          {scene.orderIndex}.0
        </span>
        <span
          className={cn(
            "line-clamp-2 min-w-0 break-words text-left font-semibold leading-snug",
            active ? "text-foreground" : "text-[#3d3d3d]",
          )}
        >
          {scene.title || `Scene ${scene.orderIndex}`}
        </span>
      </button>

      <span
        role="button"
        aria-label={expanded ? "Collapse scene" : "Expand scene"}
        aria-expanded={expanded}
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          onToggleExpand();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onToggleExpand();
          }
        }}
        className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-[#6b6b6b] hover:bg-black/5"
      >
        {expanded ? (
          <ChevronDown className="h-3 w-3" />
        ) : (
          <ChevronRight className="h-3 w-3" />
        )}
      </span>

      {canDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete scene"
          className="invisible text-[#9a9a9a] hover:text-destructive group-hover:visible"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

type ContentRowProps = {
  scene: ScenarioScene;
  content: ScenarioContent;
  active: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
};

function ContentRow({
  scene,
  content,
  active,
  canDelete,
  onSelect,
  onDelete,
  onDuplicate,
}: ContentRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: content.id,
  });

  const fallback =
    content.type === "dialogue"
      ? "New step"
      : content.orderIndex === 1
      ? "Title"
      : "End";
  const label = content.heading?.trim() || content.text?.trim() || fallback;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group relative flex items-start gap-1.5 pl-7 pr-5 py-1.5 text-[12px] transition-colors",
        active ? "bg-[#e6e6e6]" : "hover:bg-[#e9e9e9]",
        isDragging && "opacity-60",
      )}
    >
      {active && <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-black" />}

      <button
        type="button"
        className="mt-[1px] cursor-grab text-[#9a9a9a]"
        aria-label="Reorder content"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-3 w-3" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-start gap-1.5 text-left"
      >
        <span className="mt-[1px] shrink-0 text-[10.5px] font-semibold tabular-nums text-foreground">
          {scene.orderIndex}.{content.orderIndex}
        </span>
        <span
          className={cn(
            "line-clamp-2 min-w-0 flex-1 leading-snug",
            active ? "text-foreground" : "text-[#525252]",
          )}
          title={label}
        >
          {label}
        </span>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Content actions"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className={cn(
              "mt-[1px] text-[#6b6b6b] hover:text-foreground",
              active ? "visible" : "invisible group-hover:visible",
            )}
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-44 p-1"
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenuItem
            onClick={() => onDuplicate()}
            className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm text-black hover:bg-black/10 hover:text-black focus:bg-black/10 focus:text-black"
          >
            <Copy className="h-4 w-4 shrink-0" aria-hidden />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() => {
              if (canDelete) onDelete();
            }}
            disabled={!canDelete}
            className={cn(
              "flex cursor-pointer items-center gap-2 px-3 py-2 text-sm",
              canDelete
                ? "text-destructive hover:bg-destructive/10 hover:text-destructive focus:bg-destructive/10 focus:text-destructive"
                : "cursor-not-allowed text-muted-foreground focus:bg-transparent focus:text-muted-foreground",
            )}
            title={canDelete ? undefined : "A scene must have at least one step"}
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/* ------------------------------ sidebar -------------------------------- */

export default function ScenarioSidebar({
  scenes,
  activeSceneId,
  activeContentId,
  selectedMode,
  expanded,
  onToggleExpand,
  onSelectScene,
  onSelectContent,
  onAddScene,
  onAddContent,
  onDeleteScene,
  onDeleteContent,
  onDuplicateContent,
  onReorderScenes,
  onReorderContents,
}: ScenarioSidebarProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  return (
    <aside className="flex min-h-0 min-w-0 flex-col bg-[#efefef]">
      <div className="shrink-0 space-y-2 border-b border-[#dedede] px-5 py-3">
        <p className="text-xs font-medium leading-snug text-muted-foreground">Structure</p>
        <button
          type="button"
          onClick={onAddScene}
          className="flex h-8 w-full items-center justify-center gap-1 rounded-md border border-[#d4d4d4] bg-white text-[11px] font-semibold text-foreground shadow-sm transition hover:bg-[#fafafa] active:scale-[0.99]"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden />
          Add scene
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1 pb-2">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onReorderScenes}>
          <SortableContext items={scenes.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <div>
              {scenes.map((scene) => {
                const isExpanded = expanded[scene.id] ?? true;
                const sceneActive = scene.id === activeSceneId && selectedMode === "scene";
                return (
                  <div key={scene.id}>
                    <SceneRow
                      scene={scene}
                      active={sceneActive}
                      expanded={isExpanded}
                      canDelete={scenes.length > 1}
                      onSelect={() => onSelectScene(scene.id)}
                      onToggleExpand={() => onToggleExpand(scene.id)}
                      onDelete={() => onDeleteScene(scene.id)}
                    />

                    {isExpanded && (
                      <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={(e) => onReorderContents(scene.id, e)}
                      >
                        <SortableContext
                          items={scene.contents.map((c) => c.id)}
                          strategy={verticalListSortingStrategy}
                        >
                          <div>
                            {scene.contents.map((content) => {
                              const active =
                                scene.id === activeSceneId &&
                                content.id === activeContentId &&
                                selectedMode === "content";
                              return (
                                <ContentRow
                                  key={content.id}
                                  scene={scene}
                                  content={content}
                                  active={active}
                                  canDelete={scene.contents.length > 1}
                                  onSelect={() => onSelectContent(scene.id, content.id)}
                                  onDelete={() => onDeleteContent(scene.id, content.id)}
                                  onDuplicate={() => onDuplicateContent(scene.id, content.id)}
                                />
                              );
                            })}
                          </div>
                        </SortableContext>
                      </DndContext>
                    )}
                  </div>
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <div className="shrink-0 border-t border-[#dedede] bg-[#efefef] px-5 py-3">
        <Button
          type="button"
          onClick={onAddContent}
          className="h-auto min-h-10 w-full whitespace-normal rounded-md bg-black px-3 py-2.5 text-center text-sm font-medium leading-snug text-white hover:bg-black/90"
        >
          <span className="inline-flex items-center justify-center gap-2">
            <Plus className="h-4 w-4 shrink-0" aria-hidden />
            Add content
          </span>
        </Button>
      </div>
    </aside>
  );
}

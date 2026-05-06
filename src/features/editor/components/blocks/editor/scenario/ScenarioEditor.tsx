"use client";

import { useEffect, useMemo, useState } from "react";
import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { BlockEditorProps } from "../registry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDown, GripVertical, MoreHorizontal, Pencil, Plus, Trash2, Upload, Wand2, Search, Library } from "lucide-react";
import Image from "next/image";
import { defaultAction, defaultContent, defaultResponse, defaultScene, expressionOptions, normalizeScenario, actionOptions } from "./scenario-utils";
import { ScenarioContent, ScenarioContentRoot, ScenarioNextActionType, ScenarioResponse, ScenarioScene } from "./types";
import CourseMediaModal from "./CourseMediaModal";
import CharacterSelectionModal from "./CharacterSelectionModal";
import { mockCharacters } from "./mockCharacters";
import ScenePreview from "./ScenePreview";

function SortItem({ id, label, selected, onClick, onDelete, thumbUrl, compact = false }: { id: string; label: string; selected: boolean; onClick: () => void; onDelete?: () => void; thumbUrl?: string; compact?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group flex items-center gap-1 border px-2 py-1.5 text-xs ${selected ? "border-l-2 border-l-black border-r-[#d6d6d6] border-t-[#d6d6d6] border-b-[#d6d6d6] bg-[#eaeaea]" : "border-transparent hover:border-[#dddddd] hover:bg-[#f0f0f0]"}`}
    >
      <button type="button" className="cursor-grab text-muted-foreground" {...attributes} {...listeners}><GripVertical className="h-3.5 w-3.5" /></button>
      <button type="button" onClick={onClick} className="flex flex-1 items-center truncate text-left">
        <span className="truncate">{label}</span>
      </button>
      {!compact && <ChevronDown className="h-3 w-3 text-muted-foreground" />}
      {thumbUrl ? (
        <div className="relative h-6 w-10 overflow-hidden rounded border">
          <Image src={thumbUrl} alt="Scene thumbnail" fill className="object-cover" unoptimized />
        </div>
      ) : null}
      {compact && <button type="button" className="text-muted-foreground"><MoreHorizontal className="h-3.5 w-3.5" /></button>}
      {onDelete && (
        <button type="button" onClick={onDelete} className="text-muted-foreground hover:text-destructive">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

export default function ScenarioEditor({ block, onBlockUpdate }: BlockEditorProps) {
  const scenario = useMemo(() => normalizeScenario(block.content), [block.content]);
  const [selectedSceneId, setSelectedSceneId] = useState<string>(scenario.scenes[0]?.id);
  const [selectedContentId, setSelectedContentId] = useState<string>(scenario.scenes[0]?.contents[0]?.id);
  const [selectedMode, setSelectedMode] = useState<"scene" | "content">("scene");
  const [characterPickerOpen, setCharacterPickerOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mediaTab, setMediaTab] = useState<"ai" | "upload" | "library" | "sources">("ai");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  useEffect(() => {
    const scene = scenario.scenes.find((s) => s.id === selectedSceneId) || scenario.scenes[0];
    if (!scene) return;
    if (!selectedSceneId || !scenario.scenes.some((s) => s.id === selectedSceneId)) setSelectedSceneId(scene.id);
    if (!selectedContentId || !scene.contents.some((c) => c.id === selectedContentId)) setSelectedContentId(scene.contents[0]?.id);
  }, [scenario, selectedSceneId, selectedContentId]);

  const updateScenario = (updater: (current: ScenarioContentRoot) => ScenarioContentRoot) => {
    onBlockUpdate({ ...block, content: updater(scenario) });
  };

  const selectedScene = scenario.scenes.find((s) => s.id === selectedSceneId) || scenario.scenes[0];
  const selectedContent = selectedScene?.contents.find((c) => c.id === selectedContentId) || selectedScene?.contents[0];

  const handleSceneSort = (event: DragEndEvent) => {
    if (!event.over || event.active.id === event.over.id) return;
    updateScenario((curr) => {
      const oldIndex = curr.scenes.findIndex((s) => s.id === event.active.id);
      const newIndex = curr.scenes.findIndex((s) => s.id === event.over?.id);
      const moved = arrayMove(curr.scenes, oldIndex, newIndex).map((s, i) => ({ ...s, orderIndex: i + 1, title: s.title || `Scene ${i + 1}` }));
      return { ...curr, scenes: moved };
    });
  };

  const handleContentSort = (event: DragEndEvent) => {
    if (!selectedScene || !event.over || event.active.id === event.over.id) return;
    updateScenario((curr) => {
      const sceneIndex = curr.scenes.findIndex((s) => s.id === selectedScene.id);
      if (sceneIndex < 0) return curr;
      const contents = curr.scenes[sceneIndex].contents;
      const oldIndex = contents.findIndex((c) => c.id === event.active.id);
      const newIndex = contents.findIndex((c) => c.id === event.over?.id);
      if (oldIndex < 0 || newIndex < 0) return curr;
      const moved = arrayMove(contents, oldIndex, newIndex).map((c, i) => ({ ...c, orderIndex: i + 1 }));
      const scenes = [...curr.scenes];
      scenes[sceneIndex] = { ...scenes[sceneIndex], contents: moved };
      return { ...curr, scenes };
    });
  };

  const updateScene = (patch: Partial<ScenarioScene>) => {
    if (!selectedScene) return;
    updateScenario((curr) => ({ ...curr, scenes: curr.scenes.map((s) => s.id === selectedScene.id ? { ...s, ...patch } : s) }));
  };

  const updateContent = (patch: Partial<ScenarioContent>) => {
    if (!selectedScene || !selectedContent) return;
    updateScenario((curr) => ({
      ...curr,
      scenes: curr.scenes.map((s) => s.id !== selectedScene.id ? s : {
        ...s,
        contents: s.contents.map((c) => c.id === selectedContent.id ? { ...c, ...patch } : c),
      }),
    }));
  };

  const allContentTargets = scenario.scenes.flatMap((s) => s.contents.map((c) => ({ sceneId: s.id, contentId: c.id, label: `${s.title} / ${c.orderIndex}. ${c.type}` })));
  const responseUpdate = (responseId: string, patch: Partial<ScenarioResponse>) => {
    if (!selectedScene || !selectedContent || selectedContent.type !== "dialogue") return;
    updateContent({
      responses: (selectedContent.responses || []).map((r) => r.id === responseId ? { ...r, ...patch } : r),
    });
  };

  return (
    <div className="grid grid-cols-[180px_minmax(0,1fr)] gap-0">
      <div className="min-w-0 space-y-2 border-r bg-[#f6f6f6] p-2.5">
        <div className="flex items-center justify-between">
          <Label className="text-[11px] uppercase tracking-wide text-muted-foreground">Content Order</Label>
          <Button size="sm" variant="ghost" className="h-6 px-1 text-xs" onClick={() => updateScenario((curr) => ({ ...curr, scenes: [...curr.scenes, defaultScene(curr.scenes.length + 1)] }))}><Plus className="mr-1 h-3.5 w-3.5" />Add Scene</Button>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleSceneSort}>
          <SortableContext items={scenario.scenes.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-1">
              {scenario.scenes.map((scene) => (
                <SortItem
                  key={scene.id}
                  id={scene.id}
                  label={`${scene.orderIndex}.0 ${scene.title}`}
                  thumbUrl={scene.background?.url || undefined}
                  selected={scene.id === selectedScene?.id && selectedMode === "scene"}
                  onClick={() => { setSelectedSceneId(scene.id); setSelectedContentId(scene.contents[0]?.id); setSelectedMode("scene"); }}
                  onDelete={scenario.scenes.length > 1 ? () => updateScenario((curr) => ({ ...curr, scenes: curr.scenes.filter((s) => s.id !== scene.id).map((s, i) => ({ ...s, orderIndex: i + 1 })) })) : undefined}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {!!selectedScene && (
          <>
            <div className="flex items-center justify-between pt-2">
              <Label className="text-xs">Content</Label>
              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => updateScenario((curr) => {
                const sceneIdx = curr.scenes.findIndex((s) => s.id === selectedScene.id);
                if (sceneIdx < 0) return curr;
                const next = [...curr.scenes];
                const order = next[sceneIdx].contents.length + 1;
                next[sceneIdx] = { ...next[sceneIdx], contents: [...next[sceneIdx].contents, defaultContent(order, "dialogue")] };
                return { ...curr, scenes: next };
              })}><Plus className="mr-1 h-3.5 w-3.5" />Add</Button>
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleContentSort}>
              <SortableContext items={(selectedScene.contents || []).map((c) => c.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-1">
                  {selectedScene.contents.map((content) => (
                    <SortItem
                      key={content.id}
                      id={content.id}
                      label={`${selectedScene.orderIndex}.${content.orderIndex} ${content.heading || (content.type === "dialogue" ? "Add dialogue text here..." : "Scenario Title")}`}
                      compact
                      selected={content.id === selectedContent?.id && selectedMode === "content"}
                      onClick={() => { setSelectedContentId(content.id); setSelectedMode("content"); }}
                      onDelete={selectedScene.contents.length > 1 ? () => updateScenario((curr) => {
                        const sceneIdx = curr.scenes.findIndex((s) => s.id === selectedScene.id);
                        if (sceneIdx < 0) return curr;
                        const next = [...curr.scenes];
                        next[sceneIdx] = {
                          ...next[sceneIdx],
                          contents: next[sceneIdx].contents.filter((c) => c.id !== content.id).map((c, i) => ({ ...c, orderIndex: i + 1 })),
                        };
                        return { ...curr, scenes: next };
                      }) : undefined}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
            <Button
              className="mt-3 w-full rounded-none bg-black text-white hover:bg-black/90"
              onClick={() => updateScenario((curr) => {
                const sceneIdx = curr.scenes.findIndex((s) => s.id === selectedScene.id);
                if (sceneIdx < 0) return curr;
                const next = [...curr.scenes];
                const order = next[sceneIdx].contents.length + 1;
                next[sceneIdx] = { ...next[sceneIdx], contents: [...next[sceneIdx].contents, defaultContent(order, "dialogue")] };
                return { ...curr, scenes: next };
              })}
            >
              ADD CONTENT
            </Button>
          </>
        )}
      </div>

      {selectedScene && selectedContent && (
        <div className="min-w-0 space-y-3 bg-[#fcfcfc] p-3.5">
          {selectedMode === "scene" ? (
            <>
              <div className="space-y-1.5 border-b pb-2.5">
                <p className="text-xl font-medium">Scene {selectedScene.orderIndex}</p>
                <p className="text-[13px] text-muted-foreground">Edit the background and character for this scene.</p>
              </div>

              <ScenePreview scene={selectedScene} />

              <div className="grid grid-cols-1 gap-2.5">
                <div className="rounded border bg-white p-3">
                  <div className="mb-2 flex items-center justify-between text-sm font-medium">
                    <span>Background</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs">
                          <Pencil className="h-3 w-3" /> Edit
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem onClick={() => {
                          setMediaTab("upload");
                          setMediaOpen(true);
                        }}>
                          <Upload className="mr-2 h-3.5 w-3.5" /> Upload image
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          setMediaTab("ai");
                          setMediaOpen(true);
                        }}>
                          <Wand2 className="mr-2 h-3.5 w-3.5" /> Generate with AI
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          setMediaTab("sources");
                          setMediaOpen(true);
                        }}>
                          <Search className="mr-2 h-3.5 w-3.5" /> Search your sources
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => {
                          setMediaTab("library");
                          setMediaOpen(true);
                        }}>
                          <Library className="mr-2 h-3.5 w-3.5" /> Search Content Library
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Blur background throughout scene</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs">{selectedScene.blurBackground ? "On" : "Off"}</span>
                        <Switch checked={selectedScene.blurBackground} onCheckedChange={(checked) => updateScene({ blurBackground: checked })} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="rounded border bg-white p-3">
                  <div className="mb-2 flex items-center justify-between text-sm font-medium">
                    <span>Character</span>
                    <Button size="sm" variant="ghost" className="h-7 gap-1 text-xs" onClick={() => setCharacterPickerOpen(true)}>
                      <Pencil className="h-3 w-3" /> Edit
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Show character throughout scene</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs">{selectedScene.showCharacter ? "On" : "Off"}</span>
                        <Switch checked={selectedScene.showCharacter} onCheckedChange={(checked) => updateScene({ showCharacter: checked })} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <p className="text-lg">{selectedScene.orderIndex}.{selectedContent.orderIndex}</p>
                <Select
                  value={selectedContent.type}
                  onValueChange={(v) => {
                    if (selectedContent.type === "dialogue" && v === "text") {
                      const ok = window.confirm("Switching Dialogue to Text will remove responses. Continue?");
                      if (!ok) return;
                    }
                    updateContent(v === "dialogue"
                      ? { type: "dialogue", responses: selectedContent.responses?.length ? selectedContent.responses : [defaultResponse(1)], nextAction: undefined }
                      : { type: "text", responses: undefined, nextAction: selectedContent.nextAction || defaultAction() });
                  }}
                >
                  <SelectTrigger className="h-8 w-[120px]"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="dialogue">Dialogue</SelectItem><SelectItem value="text">Text</SelectItem></SelectContent>
                </Select>
              </div>

              <Accordion type="multiple" defaultValue={["basics", "character", "responses"]} className="w-full rounded-md border bg-white">
                <AccordionItem value="basics">
                  <AccordionTrigger className="px-3 py-2 text-sm font-semibold">Content Basics</AccordionTrigger>
                  <AccordionContent className="space-y-3 px-3 pb-3">
                    <Input value={selectedContent.heading || ""} onChange={(e) => updateContent({ heading: e.target.value })} placeholder="Add heading ..." className="max-w-[260px] border-black/30" />
                    <Textarea rows={3} value={selectedContent.text} onChange={(e) => updateContent({ text: e.target.value })} placeholder={selectedContent.type === "dialogue" ? "Add dialogue text here..." : "Add text here..."} />
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="character">
                  <AccordionTrigger className="px-3 py-2 text-sm font-semibold">Character & Accessibility</AccordionTrigger>
                  <AccordionContent className="space-y-3 px-3 pb-3">
                    <div className="space-y-2">
                      <Label>Character:</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs">Show character</span>
                        <span className="text-xs">{selectedContent.showCharacter ? "On" : "Off"}</span>
                        <Switch checked={selectedContent.showCharacter} onCheckedChange={(checked) => updateContent({ showCharacter: checked })} />
                      </div>
                      <Select value={selectedContent.expression} onValueChange={(v) => updateContent({ expression: v })}>
                        <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                        <SelectContent>{expressionOptions.map((exp) => <SelectItem key={exp} value={exp}>{exp[0].toUpperCase() + exp.slice(1)}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label>Scene description (accessibility):</Label>
                      <Textarea rows={2} value={selectedContent.description || ""} onChange={(e) => updateContent({ description: e.target.value })} placeholder="Add description here ..." />
                    </div>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <p className="font-medium text-foreground">Audio</p>
                      <p>Record or upload audio, or create AI audio.</p>
                    </div>
                  </AccordionContent>
                </AccordionItem>

                {selectedContent.type === "dialogue" ? (
                  <AccordionItem value="responses">
                    <AccordionTrigger className="px-3 py-2 text-sm font-semibold">Responses</AccordionTrigger>
                    <AccordionContent className="space-y-3 px-3 pb-3">
                      <div className="flex items-center justify-between">
                        <Label>Responses</Label>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={(selectedContent.responses || []).length >= 4}
                          onClick={() => updateContent({ responses: [...(selectedContent.responses || []), defaultResponse((selectedContent.responses || []).length + 1)] })}
                        >
                          <Plus className="mr-1 h-3.5 w-3.5" /> Add response
                        </Button>
                      </div>
                      {(selectedContent.responses || []).map((res, idx) => (
                        <div key={res.id} className="space-y-2 border-t pt-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">{String(idx + 1).padStart(2, "0")}</Label>
                        <Button
                          size="icon"
                          variant="ghost"
                          disabled={(selectedContent.responses || []).length <= 1}
                          onClick={() => updateContent({ responses: (selectedContent.responses || []).filter((r) => r.id !== res.id).map((r, i) => ({ ...r, orderIndex: i + 1 })) })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <Input value={res.text} onChange={(e) => responseUpdate(res.id, { text: e.target.value })} placeholder="Learners who choose this response will continue on." />
                      <Label>Character:</Label>
                      <Select value={res.expression} onValueChange={(v) => responseUpdate(res.id, { expression: v })}>
                        <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                        <SelectContent>{expressionOptions.map((exp) => <SelectItem key={exp} value={exp}>{exp[0].toUpperCase() + exp.slice(1)}</SelectItem>)}</SelectContent>
                      </Select>
                      <Label>Feedback:</Label>
                      <Textarea rows={2} value={res.feedback} onChange={(e) => responseUpdate(res.id, { feedback: e.target.value })} placeholder="Add feedback..." />
                      <Label>Scene description (accessibility):</Label>
                      <Textarea rows={2} value={res.description} onChange={(e) => responseUpdate(res.id, { description: e.target.value })} placeholder="Add description here..." />

                      <div className="grid grid-cols-1 gap-2">
                        <Select value={res.nextAction.type} onValueChange={(v) => responseUpdate(res.id, { nextAction: { ...res.nextAction, type: v as ScenarioNextActionType } })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>{actionOptions.map((op) => <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>)}</SelectContent>
                        </Select>
                        {(res.nextAction.type === "ANOTHER_SCENE" || res.nextAction.type === "SPECIFIC_CONTENT") && (
                          <Select value={res.nextAction.targetSceneId || ""} onValueChange={(v) => responseUpdate(res.id, { nextAction: { ...res.nextAction, targetSceneId: v } })}>
                            <SelectTrigger><SelectValue placeholder="Target scene" /></SelectTrigger>
                            <SelectContent>{scenario.scenes.map((s) => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}</SelectContent>
                          </Select>
                        )}
                      </div>

                      {res.nextAction.type === "SPECIFIC_CONTENT" && (
                        <Select value={res.nextAction.targetContentId || ""} onValueChange={(v) => responseUpdate(res.id, { nextAction: { ...res.nextAction, targetContentId: v } })}>
                          <SelectTrigger><SelectValue placeholder="Target content" /></SelectTrigger>
                          <SelectContent>
                            {allContentTargets.filter((t) => !res.nextAction.targetSceneId || t.sceneId === res.nextAction.targetSceneId).map((t) => (
                              <SelectItem key={t.contentId} value={t.contentId}>{t.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                        </div>
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                ) : (
                  <AccordionItem value="navigation">
                    <AccordionTrigger className="px-3 py-2 text-sm font-semibold">Navigation</AccordionTrigger>
                    <AccordionContent className="px-3 pb-3">
                      <div className="max-w-[280px]">
                        <Label>Go to:</Label>
                        <Select value={selectedContent.nextAction?.type || "NEXT_CONTENT"} onValueChange={(v) => updateContent({ nextAction: { ...(selectedContent.nextAction || defaultAction()), type: v as ScenarioNextActionType } })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>{actionOptions.map((op) => <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )}
              </Accordion>
            </>
          )}
        </div>
      )}

      <CharacterSelectionModal
        open={characterPickerOpen}
        onOpenChange={setCharacterPickerOpen}
        characters={mockCharacters}
        selectedCharacterUrl={selectedScene?.character?.url}
        onSelect={(character) => {
          updateScene({
            persona: character.gender.toLowerCase() as "male" | "female",
            character: {
              ...(selectedScene?.character || {}),
              url: character.image,
              altText: character.name,
            },
            showCharacter: true,
          });
        }}
      />

      <CourseMediaModal
        open={mediaOpen}
        initialTab={mediaTab}
        onOpenChange={setMediaOpen}
        onSelectImage={({ url, fileId }) => {
          updateScene({
            background: {
              ...(selectedScene?.background || {}),
              url,
              fileId: fileId ?? selectedScene?.background?.fileId ?? null,
            },
          });
        }}
      />
    </div>
  );
}


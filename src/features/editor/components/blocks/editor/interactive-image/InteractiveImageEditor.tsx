"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Info,
  HelpCircle,
  Check,
  X,
  Heart,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Trash2,
  ChevronDown as ExpandIcon,
  ChevronUp as CollapseIcon,
  Pencil,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import RichTextEditor from "@/components/ui/rich-text-editor";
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

interface InteractiveImageEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  onOpenImageLibrary: (target?: any) => void;
  renderImageEditor?: (opts: any) => React.ReactNode;
  showErrors?: boolean;
}

const MARKER_STYLES = [
  { id: "plus", icon: Plus },
  { id: "info", icon: Info },
  { id: "help", icon: HelpCircle },
  { id: "check", icon: Check },
  { id: "cross", icon: X },
  { id: "heart", icon: Heart },
  { id: "pin", icon: MapPin },
  { id: "left", icon: ChevronLeft },
  { id: "right", icon: ChevronRight },
  { id: "up", icon: ChevronUp },
  { id: "down", icon: ChevronDown },
  { id: "01", label: "1" },
  { id: "02", label: "2" },
  { id: "03", label: "3" },
  { id: "04", label: "4" },
  { id: "05", label: "5" },
  { id: "06", label: "6" },
  { id: "07", label: "7" },
  { id: "08", label: "8" },
  { id: "09", label: "9" },
  { id: "00", label: "0" },
];

const InteractiveImageEditor: React.FC<InteractiveImageEditorProps> = ({
  block,
  onBlockUpdate,
  renderImageEditor,
  showErrors = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [draggingMarkerId, setDraggingMarkerId] = useState<string | null>(null);
  const content = block.content || { backgroundImage: {}, markers: [] };
  const backgroundImage = content.backgroundImage || content.image || {};
  const markers = content.markers || [];

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const updateContent = (updates: any) => {
    onBlockUpdate({
      ...block,
      content: { ...content, ...updates },
    });
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    if ((e.target as HTMLElement).closest(".marker-item")) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newMarker = {
      id: `marker-${crypto.randomUUID()}`,
      title: `Item ${markers.length + 1}`,
      description: "",
      x,
      y,
      icon: "plus",
      media: { type: "none" },
    };

    const newMarkers = [...markers, newMarker];
    updateContent({ markers: newMarkers });
    setSelectedMarkerId(newMarker.id);
  };

  const updateMarker = (id: string, updates: any) => {
    const newMarkers = markers.map((m: any) =>
      m.id === id ? { ...m, ...updates } : m
    );
    updateContent({ markers: newMarkers });
  };

  const removeMarker = (id: string) => {
    const newMarkers = markers.filter((m: any) => m.id !== id);
    updateContent({ markers: newMarkers });
    if (selectedMarkerId === id) setSelectedMarkerId(null);
  };

  const handleListDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = markers.findIndex((m: any) => m.id === active.id);
      const newIndex = markers.findIndex((m: any) => m.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const newMarkers = arrayMove(markers, oldIndex, newIndex);
        updateContent({ markers: newMarkers });
      }
    }
  };

  const handleMarkerDrag = (e: React.PointerEvent, markerId: string) => {
    if (!containerRef.current) return;
    e.preventDefault();
    e.stopPropagation();

    setDraggingMarkerId(markerId);
    setSelectedMarkerId(markerId);

    const container = containerRef.current;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      let x = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      let y = ((moveEvent.clientY - rect.top) / rect.height) * 100;
      x = Math.max(0, Math.min(100, x));
      y = Math.max(0, Math.min(100, y));

      const newMarkers = markers.map((m: any) =>
        m.id === markerId ? { ...m, x, y } : m
      );
      updateContent({ markers: newMarkers });
    };

    const onPointerUp = () => {
      setDraggingMarkerId(null);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const selectedMarker = markers.find((m: any) => m.id === selectedMarkerId);

  const getMarkerIcon = (marker: any) => {
    const iconId = marker.icon || marker.style || "plus";
    const style = MARKER_STYLES.find((s) => s.id === iconId);
    if (!style) return <Plus className="h-4 w-4" />;
    if (style.icon) {
      const Icon = style.icon;
      return <Icon className="h-4 w-4" />;
    }
    return <span className="text-[10px] font-bold">{style.label}</span>;
  };

  const toggleMarker = (id: string) => {
    setSelectedMarkerId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Background Image — full width */}
      <div className="space-y-4 border-b pb-6">
        <Label className="text-sm font-bold uppercase tracking-tight text-muted-foreground required">
          Background Image
        </Label>
        {renderImageEditor &&
          renderImageEditor({
            field: "backgroundImage",
            alt: backgroundImage.altText || "",
            onAltChange: (val: string) =>
              updateContent({ backgroundImage: { ...backgroundImage, altText: val } }),
            required: true,
            showErrors: showErrors,
          })}
      </div>

      {/* Markers Overlay — full width image */}
      <div className="space-y-2">
        <Label className="text-sm font-bold uppercase tracking-tight text-muted-foreground">
          Markers Overlay
        </Label>
        <p className="text-xs text-muted-foreground">
          Click anywhere on the image to add a new marker.
        </p>

        <div
          ref={containerRef}
          className="relative w-full rounded-lg overflow-hidden border bg-muted cursor-crosshair group/board"
          onClick={handleImageClick}
        >
          {backgroundImage.url ? (
            <Image
              src={backgroundImage.url}
              alt={backgroundImage.altText || "Base Image"}
              className="w-full h-auto select-none pointer-events-none"
              width={1200}
              height={675}
              layout="responsive"
              unoptimized
            />
          ) : (
            <div className="aspect-video flex items-center justify-center bg-muted/50">
              <p className="text-sm text-muted-foreground italic">No image selected</p>
            </div>
          )}

          {/* Markers on image */}
          {markers.map((marker: any) => (
            <button
              key={marker.id}
              onPointerDown={(e) => handleMarkerDrag(e, marker.id)}
              onClick={(e) => {
                e.stopPropagation();
                toggleMarker(marker.id);
              }}
              className={cn(
                "marker-item absolute h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all shadow-md transform -translate-x-1/2 -translate-y-1/2 touch-none",
                selectedMarkerId === marker.id
                  ? "bg-primary border-primary text-white scale-110 z-20"
                  : "bg-white border-[#F15A24] text-[#F15A24] hover:scale-105 z-10",
                draggingMarkerId === marker.id
                  ? "cursor-grabbing opacity-80"
                  : "cursor-grab"
              )}
              style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
            >
              {getMarkerIcon(marker)}
            </button>
          ))}
        </div>
      </div>

      {/* Marker List + Inline Edit — full width below image */}
      <div className="space-y-3 border rounded-lg p-4 bg-muted/20">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Markers ({markers.length})
          </h4>
        </div>

        {markers.length === 0 ? (
          <p className="text-xs italic text-muted-foreground text-center py-8">
            No markers added yet. Click on the image above to add one.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleListDragEnd}
          >
            <SortableContext
              items={markers.map((m: any) => m.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {markers.map((m: any, idx: number) => {
                  const isOpen = selectedMarkerId === m.id;
                  return (
                    <SortableItem key={m.id} id={m.id}>
                      <div
                        className={cn(
                          "rounded-lg border transition-all duration-200",
                          isOpen
                            ? "border-primary bg-primary/5 shadow-sm"
                            : "bg-background border-border hover:border-primary/40"
                        )}
                      >
                        {/* List Row — click to toggle inline edit */}
                        <div
                          className="flex items-center gap-3 p-3 cursor-pointer"
                          onClick={() => toggleMarker(m.id)}
                        >
                          <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-primary border border-primary/20 shrink-0">
                            {getMarkerIcon(m)}
                          </div>
                          <span className="text-sm font-medium flex-1 truncate">
                            {m.title || `Item ${idx + 1}`}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <Pencil
                              className={cn(
                                "h-3.5 w-3.5 transition-colors",
                                isOpen ? "text-primary" : "text-muted-foreground"
                              )}
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeMarker(m.id);
                              }}
                              className="ml-1 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                              title="Delete marker"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                            {isOpen ? (
                              <CollapseIcon className="h-4 w-4 text-primary" />
                            ) : (
                              <ExpandIcon className="h-4 w-4 text-muted-foreground" />
                            )}

                          </div>
                        </div>

                        {/* Inline Edit Panel */}
                        {isOpen && (
                          <div className="border-t px-4 py-4 space-y-5 bg-background rounded-b-lg">
                            {/* Title */}
                            <div className="space-y-1.5">
                              <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground required">
                                Hotspot Title
                              </Label>
                              <Input
                                value={m.title}
                                onChange={(e) =>
                                  updateMarker(m.id, { title: e.target.value })
                                }
                                placeholder="Enter title..."
                                className="bg-background"
                              />
                            </div>

                            {/* Marker Style */}
                            <div className="space-y-1.5">
                              <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">
                                Style
                              </Label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="h-10 w-full justify-start gap-2 bg-background"
                                  >
                                    <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                      {getMarkerIcon(m)}
                                    </div>
                                    <span className="text-sm">Change Style</span>
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-64 p-3" align="start">
                                  <div className="grid grid-cols-5 gap-2">
                                    {MARKER_STYLES.map((style) => {
                                      const Icon = style.icon;
                                      return (
                                        <Button
                                          key={style.id}
                                          variant={
                                            (m.icon || m.style) === style.id
                                              ? "default"
                                              : "ghost"
                                          }
                                          size="icon"
                                          className="h-9 w-9 rounded-full"
                                          onClick={() =>
                                            updateMarker(m.id, { icon: style.id })
                                          }
                                        >
                                          {Icon ? (
                                            <Icon className="h-4 w-4" />
                                          ) : (
                                            <span className="text-xs font-bold">
                                              {style.label}
                                            </span>
                                          )}
                                        </Button>
                                      );
                                    })}
                                  </div>
                                </PopoverContent>
                              </Popover>
                            </div>

                            {/* Rich Text Content */}
                            <div className="space-y-1.5">
                              <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground required">
                                Description
                              </Label>
                              <div className="min-h-[220px] border rounded-md bg-background overflow-hidden">
                                <RichTextEditor
                                  id={`text-content-${m.id}`}
                                  value={String(m.description || "")}
                                  onEditorChange={(newValue) =>
                                    updateMarker(m.id, { description: newValue })
                                  }
                                  height={250}
                                  placeholder="New text block. Edit this content."
                                />
                              </div>
                            </div>

                            {/* Marker Image (Optional) */}
                            {renderImageEditor && (
                              <div className="space-y-1.5 pt-2 border-t">
                                <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">
                                  Media Content (Optional)
                                </Label>
                                {renderImageEditor({
                                  field: `marker-${m.id}`,
                                  alt:
                                    m.media?.image?.altText ||
                                    m.media?.altText ||
                                    "",
                                  onAltChange: (val: string) =>
                                    updateMarker(m.id, {
                                      media: {
                                        ...(m.media || { type: "image" }),
                                        type: "image",
                                        image: {
                                          ...(m.media?.image || {}),
                                          altText: val,
                                        },
                                      },
                                    }),
                                  showErrors: showErrors,
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </SortableItem>
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
};

export default InteractiveImageEditor;

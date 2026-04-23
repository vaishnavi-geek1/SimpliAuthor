"use client";

import React, { useState, useRef, useEffect } from "react";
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
  GripVertical
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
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

interface LabeledGraphicEditorProps {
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

const LabeledGraphicEditor: React.FC<LabeledGraphicEditorProps> = ({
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

    // If the click was on an existing marker or its contents, don't add a new one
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

      // Constrain to bounds
      x = Math.max(0, Math.min(100, x));
      y = Math.max(0, Math.min(100, y));

      const newMarkers = markers.map((m: any) =>
        m.id === markerId ? { ...m, x, y } : m
      );
      updateContent({ markers: newMarkers });
    };

    const onPointerUp = () => {
      setDraggingMarkerId(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const selectedMarker = markers.find((m: any) => m.id === selectedMarkerId);

  const getMarkerIcon = (marker: any) => {
    const iconId = marker.icon || marker.style || "plus";
    const style = MARKER_STYLES.find(s => s.id === iconId);
    if (!style) return <Plus className="h-4 w-4" />;
    if (style.icon) {
      const Icon = style.icon;
      return <Icon className="h-4 w-4" />;
    }
    return <span className="text-[10px] font-bold">{style.label}</span>;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Base Image Configuration */}
      <div className="space-y-4 border-b pb-6">
        <Label className="text-sm font-bold uppercase tracking-tight text-muted-foreground">Background Image</Label>
        {renderImageEditor && renderImageEditor({
          field: "backgroundImage",
          alt: backgroundImage.altText || "",
          onAltChange: (val: string) => updateContent({ backgroundImage: { ...backgroundImage, altText: val } }),
          required: true,
          showErrors: showErrors
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual Board */}
        <div className="lg:col-span-2 space-y-2">
          <Label className="text-sm font-bold uppercase tracking-tight text-muted-foreground">Markers Overlay</Label>
          <p className="text-xs text-muted-foreground mb-4">Click anywhere on the image to add a new marker.</p>

          <div
            ref={containerRef}
            className="relative w-full rounded-lg overflow-hidden border bg-muted cursor-crosshair group/board"
            onClick={handleImageClick}
          >
            {backgroundImage.url ? (
              <img
                src={backgroundImage.url}
                alt={backgroundImage.altText || "Base Image"}
                className="w-full h-auto select-none pointer-events-none"
              />
            ) : (
              <div className="aspect-video flex items-center justify-center bg-muted/50">
                <p className="text-sm text-muted-foreground italic">No image selected</p>
              </div>
            )}

            {/* Markers */}
            {markers.map((marker: any) => (
              <button
                key={marker.id}
                onPointerDown={(e) => handleMarkerDrag(e, marker.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedMarkerId(marker.id);
                }}
                className={cn(
                  "marker-item absolute h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all shadow-md transform -translate-x-1/2 -translate-y-1/2 touch-none",
                  selectedMarkerId === marker.id
                    ? "bg-primary border-primary text-white scale-110 z-20"
                    : "bg-white border-[#F15A24] text-[#F15A24] hover:scale-105 z-10",
                  draggingMarkerId === marker.id ? "cursor-grabbing opacity-80" : "cursor-grab"
                )}
                style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
              >
                {getMarkerIcon(marker)}
              </button>
            ))}
          </div>
        </div>

        {/* Sidebar: List & Properties */}
        <div className="space-y-4 border rounded-lg p-4 bg-muted/30 h-fit">
          <Tabs defaultValue="list" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="list">List</TabsTrigger>
              <TabsTrigger value="edit" disabled={!selectedMarkerId}>Edit Content</TabsTrigger>
            </TabsList>

            <TabsContent value="list" className="space-y-4 mt-0">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Markers ({markers.length})</h4>
              </div>

              <div className="space-y-2 max-h-[400px] overflow-auto pr-1">
                {markers.length === 0 ? (
                  <p className="text-xs italic text-muted-foreground text-center py-8">No markers added yet. Click on the image to add one.</p>
                ) : (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleListDragEnd}>
                    <SortableContext items={markers.map((m: any) => m.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-2">
                        {markers.map((m: any, idx: number) => (
                          <SortableItem key={m.id} id={m.id}>
                            <div
                              className={cn(
                                "flex items-center gap-2 p-2 rounded-md border group transition-colors cursor-pointer",
                                selectedMarkerId === m.id ? "bg-primary/5 border-primary" : "bg-background hover:border-primary/50"
                              )}
                              onClick={() => setSelectedMarkerId(m.id)}
                            >
                              {/* <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" /> */}
                              <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-primary border border-primary/20 shrink-0">
                                {getMarkerIcon(m)}
                              </div>
                              <span className="text-sm font-medium flex-1 truncate">{m.title || `Item ${idx + 1}`}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeMarker(m.id);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </SortableItem>
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>
            </TabsContent>

            <TabsContent value="edit" className="mt-0">
              {selectedMarker ? (
                <div className="space-y-6">
                  {/* Marker Title */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Marker Title</Label>
                    <Input
                      value={selectedMarker.title}
                      onChange={(e) => updateMarker(selectedMarker.id, { title: e.target.value })}
                      placeholder="Enter title..."
                      className="bg-background"
                    />
                  </div>

                  {/* Marker Style */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Marker Style</Label>
                    <div className="flex items-center gap-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="h-10 w-full justify-start gap-2 bg-background">
                            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                              {getMarkerIcon(selectedMarker)}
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
                                  variant={ (selectedMarker.icon || selectedMarker.style) === style.id ? "default" : "ghost"}
                                  size="icon"
                                  className="h-9 w-9 rounded-full"
                                  onClick={() => updateMarker(selectedMarker.id, { icon: style.id })}
                                >
                                  {Icon ? <Icon className="h-4 w-4" /> : <span className="text-xs font-bold">{style.label}</span>}
                                </Button>
                              );
                            })}
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  {/* Marker Description */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Marker Content (Rich Text)</Label>
                    <div className="min-h-[250px] border rounded-md bg-background overflow-hidden">
                      <TinyMCEEditor
                        id="text-content"
                        tinymceScriptSrc="/tinymce/tinymce.min.js"
                        value={String(selectedMarker.description || "")}
                        onEditorChange={(newValue) =>
                          updateMarker(selectedMarker.id, { description: newValue })
                        }
                        // onFocus={() => onFocus("text-content")}
                        // onBlur={onBlur}
                        init={{
                          license_key: "gpl",
                          height: 300,
                          max_height: 300,
                          menubar: false,
                          statusbar: false,
                          branding: false,
                          plugins: ["autolink", "lists", "link"],
                          toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist | link",
                          font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                          placeholder: "New text block. Edit this content.",
                          content_style:
                            'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
                        }}
                      />
                    </div>
                  </div>

                  {/* Marker Image (Optional) */}
                  <div className="space-y-2 pt-2 border-t">
                    <Label className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Marker Image (Optional)</Label>
                    {renderImageEditor && renderImageEditor({
                      field: `marker-${selectedMarker.id}`,
                      alt: selectedMarker.media?.image?.altText || selectedMarker.media?.altText || "",
                      onAltChange: (val: string) => updateMarker(selectedMarker.id, {
                        media: { 
                          ...(selectedMarker.media || { type: "image" }), 
                          type: "image",
                          image: { ...(selectedMarker.media?.image || {}), altText: val } 
                        }
                      }),
                      showErrors: showErrors
                    })}
                  </div>

                  <Button
                    variant="ghost"
                    className="w-full text-destructive hover:bg-destructive/10"
                    onClick={() => removeMarker(selectedMarker.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Marker
                  </Button>
                </div>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-sm text-muted-foreground italic">Select a marker on the image or from the list to edit its content.</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default LabeledGraphicEditor;

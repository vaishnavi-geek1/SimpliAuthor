"use client";

import { Block } from "@/types/course";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, ChevronRight } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useState, useEffect } from "react";

import { BlockEditorProps } from "../registry";

interface ActionButtonEditorProps extends BlockEditorProps {
  moduleLessons?: any[];
}

export default function ActionButtonEditor({
  block,
  onBlockUpdate,
  moduleLessons = [],
  isLessonTemplate = false,
}: ActionButtonEditorProps) {
  const content = block.content || {};
  
  // Find initial module if destination is already set
  const initialModuleId = moduleLessons?.find(m => 
    m.lessons?.some((l: any) => l.lessonId === content.destination)
  )?.moduleId;

  const [selectedModuleId, setSelectedModuleId] = useState<string | undefined>(initialModuleId);

  // Sync selectedModuleId if destination changes externally
  useEffect(() => {
    if (content.actionType === 'NAVIGATE_LESSON' && content.destination) {
      const modId = moduleLessons?.find(m => 
        m.lessons?.some((l: any) => l.lessonId === content.destination)
      )?.moduleId;
      if (modId) setSelectedModuleId(modId);
    }
  }, [content.destination, content.actionType, moduleLessons]);

  const updateContent = (updates: any) => {
    onBlockUpdate({
      ...block,
      content: {
        ...content,
        ...updates,
      },
    });
  };

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.slice(0, 100);
    updateContent({ buttonText: value });
  };

  const actionTypes = [
    { value: "WEB_LINK", label: "External Webpage" },
    { value: "INTERNAL_LINK", label: "Relative URL" },
    { value: "EMAIL", label: "Email Address" },
    ...(!isLessonTemplate ? [{ value: "NAVIGATE_LESSON", label: "Lesson Navigation" }] : []),
    { value: "EXIT_COURSE", label: "Exit Course (LMS Only)" },
  ];

  const getDestinationPlaceholder = () => {
    switch (content.actionType) {
      case "WEB_LINK":
        return "example.com";
      case "INTERNAL_LINK":
        return "/lessons/next-steps";
      case "EMAIL":
        return "support@example.com";
      case "NAVIGATE_LESSON":
        return "Select a lesson from dropdown";
      default:
        return "";
    }
  };

  const getDisplayValue = () => {
    const dest = content.destination || "";
    if (content.actionType === "WEB_LINK") {
      if (dest.startsWith("https://")) return dest.substring(8);
      if (dest.startsWith("http://")) return dest.substring(7);
    }
    if (content.actionType === "EMAIL") {
      if (dest.startsWith("mailto:")) return dest.substring(7);
    }
    return dest;
  };

  const handleDisplayValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (content.actionType === "WEB_LINK") {
      if (val.startsWith("https://")) val = val.substring(8);
      else if (val.startsWith("http://")) val = val.substring(7);
      updateContent({ destination: `https://${val}` });
    } else if (content.actionType === "EMAIL") {
      if (val.startsWith("mailto:")) val = val.substring(7);
      updateContent({ destination: `mailto:${val}` });
    } else {
      updateContent({ destination: val });
    }
  };


  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label htmlFor="button-label" className="flex items-center gap-1">
            Button Text <span className="text-destructive">*</span>
          </Label>
          <span className={`text-xs ${content.buttonText?.length >= 100 ? 'text-destructive font-bold' : 'text-muted-foreground'}`}>
            {content.buttonText?.length || 0}/100
          </span>
        </div>
        <Input
          id="button-label"
          placeholder="Enter button label..."
          value={content.buttonText || ""}
          onChange={handleLabelChange}
          maxLength={100}
        />
        {content.buttonText?.length >= 100 && (
          <p className="text-[10px] text-destructive">Maximum character limit reached.</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="supporting-text">Supporting Text
        </Label>
        <Textarea
          id="supporting-text"
          placeholder="Enter supporting text..."
          value={content.supportingText || ""}
          onChange={(e) => updateContent({ supportingText: e.target.value })}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="action-type" className="flex items-center gap-1">
            Action Type <span className="text-destructive">*</span>
          </Label>
          <Select
            value={content.actionType || "WEB_LINK"}
            onValueChange={(value) => updateContent({ actionType: value, destination: "" })}
          >
            <SelectTrigger id="action-type">
              <SelectValue placeholder="Select action type" />
            </SelectTrigger>
            <SelectContent>
              {actionTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {content.actionType !== "EXIT_COURSE" && (
          <div className="space-y-2">
            <Label htmlFor="destination" className="flex items-center gap-1">
              Destination <span className="text-destructive">*</span>
            </Label>
            {content.actionType === "NAVIGATE_LESSON" ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">1. Select Module</Label>
                  <Select
                    value={selectedModuleId || ""}
                    onValueChange={(val) => {
                      setSelectedModuleId(val);
                      updateContent({ destination: "" }); // Reset lesson when module changes
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a module..." />
                    </SelectTrigger>
                    <SelectContent>
                      {moduleLessons.map((m: any) => (
                        <SelectItem key={m.moduleId} value={m.moduleId}>
                          {m.moduleTitle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] text-muted-foreground uppercase tracking-wider font-bold">2. Select Lesson</Label>
                  <Select
                    value={content.destination || ""}
                    onValueChange={(val) => updateContent({ destination: val })}
                    disabled={!selectedModuleId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={selectedModuleId ? "Choose a lesson..." : "Select a module first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {moduleLessons
                        .find((m: any) => m.moduleId === selectedModuleId)
                        ?.lessons?.map((l: any) => (
                          <SelectItem key={l.lessonId} value={l.lessonId}>
                            {l.lessonTitle}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : content.actionType === "WEB_LINK" || content.actionType === "EMAIL" ? (
              <div className="flex rounded-md border border-input bg-white overflow-hidden focus-within:ring-2 focus-within:ring-black focus-within:ring-offset-2 h-10">
                <span className="flex items-center px-3 border-r bg-muted text-muted-foreground text-xs select-none">
                  {content.actionType === "WEB_LINK" ? "https://" : "mailto:"}
                </span>
                <Input
                  id="destination"
                  placeholder={getDestinationPlaceholder()}
                  value={getDisplayValue()}
                  onChange={handleDisplayValueChange}
                  className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 h-full"
                />
              </div>
            ) : (
              <Input
                id="destination"
                placeholder={getDestinationPlaceholder()}
                value={content.destination || ""}
                onChange={(e) => updateContent({ destination: e.target.value })}
              />
            )}
          </div>
        )}
      </div>

      {content.actionType === "EXIT_COURSE" && (
        <Alert variant="default" className="bg-blue-50 border-blue-200">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-700 text-xs">
            The "Exit Course" action will attempt to close the window or signal the LMS to exit. This behavior depends on the learner's browser and LMS environment.
          </AlertDescription>
        </Alert>
      )}

      {/* <div className="pt-4 border-t">
        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Live Preview</Label>
        <div className="mt-4 p-8 border rounded-lg bg-slate-50 flex flex-col items-center justify-center text-center gap-3">
          {content.supportingText && (
            <p className="text-sm text-muted-foreground max-w-md italic">
              {content.supportingText}
            </p>
          )}
          <button
            className="bg-primary text-primary-foreground px-6 py-2.5 rounded-md font-medium shadow-sm hover:bg-primary/90 transition-colors"
            style={{ maxWidth: '100%' }}
          >
            <span className="truncate block max-w-[200px]">
              {content.buttonText || "Button Label"}
            </span>
          </button>
        </div>
      </div> */}
    </div>
  );
}

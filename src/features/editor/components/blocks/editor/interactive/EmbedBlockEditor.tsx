"use client";

import { useState, useEffect } from "react";
import { Block, EmbedContent } from "@/types/course";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { apiPost } from "@/lib/api-client";
import { AlertCircle, Loader2, Link2, RotateCcw, Info } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { BlockEditorProps } from "../registry";
import { cn } from "@/lib/utils";

export default function EmbedBlockEditor({
  block,
  onBlockUpdate,
  showErrors = false,
}: BlockEditorProps) {
  const content = (block.content as EmbedContent) || {};
  const [inputValue, setInputValue] = useState(content.input || content.originalUrl || "");
  const [isResolving, setIsResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateContent = (updates: Partial<EmbedContent>) => {
    onBlockUpdate({
      ...block,
      content: {
        ...content,
        ...updates,
      },
    });
  };

  const validateIframe = (input: string): string | null => {
    const trimmed = input.trim();
    if (!trimmed) return "Please enter a URL or iframe code.";

    if (trimmed.toLowerCase().includes("<iframe")) {
      // Check for matching tags
      if (!trimmed.toLowerCase().startsWith("<iframe") || !trimmed.toLowerCase().endsWith("</iframe>")) {
        return "Please enter a valid iframe. Don't add text outside the tags.";
      }

      // Check for single quotes
      if (trimmed.includes("'")) {
        return "Please use double quotes for iframe attributes instead of single quotes.";
      }

      // Check for curly/smart quotes
      if (trimmed.includes("“") || trimmed.includes("”") || trimmed.includes("‘") || trimmed.includes("’")) {
        return "Please use straight double quotes instead of curly quotes.";
      }
    }

    return null;
  };

  const handleResolve = async () => {
    const validationError = validateIframe(inputValue);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsResolving(true);

    try {
      const response = await apiPost<any>("/blocks/embed/resolve", { input: inputValue });
      const data = response.data;

      if (data?.resolved) {
        updateContent({
          originalUrl: data.originalUrl,
          embedUrl: data.embedUrl,
          input: inputValue,
          title: data.title,
          description: data.description,
          thumbnail: data.thumbnail,
          provider: data.provider,
          providerUrl: data.providerUrl,
          favicon: data.favicon,
          resolvedBy: data.resolvedBy,
          showMetaData: content.showMetaData ?? true,
        });
      } else {
        setError(data?.reason || response.message || "Unable to resolve this content. Please check the URL or iframe code.");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred while resolving the content.");
    } finally {
      setIsResolving(false);
    }
  };

  const handleReset = () => {
    updateContent({
      originalUrl: "",
      embedUrl: "",
      input: "",
      title: "",
      description: "",
      thumbnail: "",
      provider: "",
      providerUrl: "",
      favicon: "",
      resolvedBy: undefined,
    });
    setInputValue("");
    setError(null);
  };

  const isResolved = !!content.embedUrl;

  if (!isResolved) {
    return (
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Paste URL or iframe code</Label>
          <Textarea
            placeholder="e.g., https://www.youtube.com/watch?v=... or <iframe src='...'></iframe>"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                handleResolve();
              }
            }}
            className={cn(
              "min-h-[120px] font-mono text-sm transition-all duration-200",
              (error || (showErrors && !inputValue.trim())) && "border-destructive ring-destructive focus-visible:ring-destructive"
            )}
          />
          <p className="text-[10px] text-muted-foreground">
            Press Ctrl+Enter to resolve. Supports YouTube, Vimeo, and custom iframes.
          </p>
        </div>

        {error && (
          <div className="flex items-center justify-center gap-2 py-2 px-3 bg-destructive/10 text-destructive border border-destructive/20 rounded-lg font-medium">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p className="text-xs text-center m-0">{error}</p>
          </div>
        )}

        <Button
          onClick={handleResolve}
          disabled={isResolving || !inputValue.trim()}
          className="w-full"
        >
          {isResolving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Resolving...
            </>
          ) : (
            "Embed Content"
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {content.favicon && (
            <img src={content.favicon} alt="" className="w-4 h-4 rounded-sm" />
          )}
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {content.provider || "Embedded Content"}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReset}
          className="h-8 text-xs text-primary hover:text-primary hover:bg-primary/5"
        >
          <RotateCcw className="mr-2 h-3 w-3" />
          Change
        </Button>
      </div>

      <div className="space-y-4">
        <div className="relative aspect-video bg-slate-100 rounded-lg overflow-hidden border group">
          <iframe
            src={content.embedUrl}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          />
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
          <div className="space-y-0.5">
            <Label className="text-sm font-medium">Show metadata</Label>
            <p className="text-[10px] text-muted-foreground">Display title and description in lesson</p>
          </div>
          <Switch
            checked={content.showMetaData ?? true}
            onCheckedChange={(checked) => updateContent({ showMetaData: checked })}
          />
        </div>

        {(content.showMetaData ?? true) && (
          <div className="space-y-4 p-4 bg-white border rounded-lg shadow-sm">
            <div className="space-y-2">
              <Label htmlFor="embed-title" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Title</Label>
              <Input
                id="embed-title"
                value={content.title || ""}
                onChange={(e) => updateContent({ title: e.target.value })}
                placeholder="Enter title..."
                className="text-sm font-bold"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="embed-desc" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</Label>
              <Textarea
                id="embed-desc"
                value={content.description || ""}
                onChange={(e) => updateContent({ description: e.target.value })}
                placeholder="Enter description..."
                className="text-xs text-muted-foreground min-h-[80px]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

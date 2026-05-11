import React, { useState, useEffect } from "react";
import { Block } from "@/types/course";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { TextBlockConfig } from "./panels/TextBlockConfig";
import { StepFlowConfig } from "./panels/StepFlowConfig";
import { QuoteConfig } from "./panels/QuoteConfig";

interface BlockConfigModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  block: Block;
  onUpdate: (block: Block) => void;
}

export function BlockConfigModal({ isOpen, onOpenChange, block, onUpdate }: BlockConfigModalProps) {
  const [localBlock, setLocalBlock] = useState<Block>(block);

  useEffect(() => {
    if (isOpen) {
      setLocalBlock(block);
    }
  }, [block, isOpen]);

  const handleApply = () => {
    onUpdate(localBlock);
    onOpenChange(false);
  };

  const renderConfigPanel = () => {
    switch (localBlock.type) {
      case "TEXT":
      case "text":
        return <TextBlockConfig block={localBlock} onUpdate={setLocalBlock} />;
      case "STEP_FLOW":
        return <StepFlowConfig block={localBlock} onUpdate={setLocalBlock} />;
      case "QUOTE":
      case "quote":
        return <QuoteConfig block={localBlock} onUpdate={setLocalBlock} />;
      default:
        // Render a generic configuration panel for other blocks
        return <TextBlockConfig block={localBlock} onUpdate={setLocalBlock} />;
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent 
        className="sm:max-w-[400px] h-full flex flex-col p-0 gap-0 overflow-hidden"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => {
          if (e.target instanceof Element && e.target.closest('.tox-tinymce-aux, .moxman-window, .tam-assetmanager-root')) {
            e.preventDefault();
          }
        }}
        onFocusOutside={(e) => {
          if (e.target instanceof Element && e.target.closest('.tox-tinymce-aux, .moxman-window, .tam-assetmanager-root')) {
            e.preventDefault();
          }
        }}
      >
        <SheetHeader className="p-4 border-b flex flex-row items-center justify-between sticky top-0 bg-background z-10">
          <SheetTitle className="text-base font-semibold">Format</SheetTitle>
        </SheetHeader>
        <div className="p-4 overflow-y-auto flex-1 space-y-6">
          {renderConfigPanel()}
        </div>
        <SheetFooter className="p-4 border-t flex flex-row justify-end gap-2 bg-background">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="secondary" size="sm" onClick={handleApply}>
            Update
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

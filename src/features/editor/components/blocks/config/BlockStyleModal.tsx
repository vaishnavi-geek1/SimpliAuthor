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
import { StyleConfig } from "./panels/StyleConfig";

interface BlockStyleModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  block: Block;
  onUpdate: (block: Block) => void;
}

export function BlockStyleModal({ isOpen, onOpenChange, block, onUpdate }: BlockStyleModalProps) {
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

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent 
        className="sm:max-w-[320px] h-full flex flex-col p-0 gap-0 overflow-hidden"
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
          <SheetTitle className="text-base font-semibold">Style</SheetTitle>
        </SheetHeader>
        <div className="p-4 overflow-y-auto flex-1 bg-muted/30">
          <StyleConfig block={localBlock} onUpdate={setLocalBlock} />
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

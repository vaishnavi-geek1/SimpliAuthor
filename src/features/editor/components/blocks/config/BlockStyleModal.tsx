import React from "react";
import { Block } from "@/types/course";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { StyleConfig } from "./panels/StyleConfig";

interface BlockStyleModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  block: Block;
  onUpdate: (block: Block) => void;
}

export function BlockStyleModal({ isOpen, onOpenChange, block, onUpdate }: BlockStyleModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[320px] max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b flex flex-row items-center justify-between sticky top-0 bg-background z-10">
          <DialogTitle className="text-base font-semibold">Style</DialogTitle>
        </DialogHeader>
        <div className="p-4 overflow-y-auto flex-1 bg-muted/30">
          <StyleConfig block={block} onUpdate={onUpdate} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

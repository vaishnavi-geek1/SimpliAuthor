"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface HowAICreditsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HowAICreditsModal({ open, onOpenChange }: HowAICreditsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>How AI Credits Are Used</DialogTitle>
          <DialogDescription>
            Understand how different actions consume AI credits so you can plan
            your usage.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="rounded-lg border bg-card p-4">
            <h4 className="font-semibold">What are AI Credits?</h4>
            <p className="mt-2 text-sm text-muted-foreground">
              AI credits are a prepaid balance for using our AI-powered features.
              A certain number of credits are deducted each time you use a
              feature like generating a course outline or creating an image.
            </p>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <h4 className="font-semibold">Credit Consumption by Activity</h4>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">AI Course Generation:</strong>{" "}
                Based on number of lessons and content depth.
              </li>
              <li>
                <strong className="text-foreground">AI Text Enhancement:</strong>{" "}
                Based on text length and complexity.
              </li>
              <li>
                <strong className="text-foreground">AI Image Creation:</strong>{" "}
                Based on resolution and variations.
              </li>
              <li>
                <strong className="text-foreground">AI Video Generation:</strong>{" "}
                Based on video length and quality.
              </li>
            </ul>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <h4 className="font-semibold">Important Notes</h4>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted-foreground">
              <li>Credits are only deducted for successful AI actions.</li>
              <li>
                Credit usage for text and course generation can vary based on
                content complexity.
              </li>
              <li>
                All credit usage is logged in your transaction history for full
                transparency.
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

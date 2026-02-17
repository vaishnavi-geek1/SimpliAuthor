"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function AICreditsInfoSheet() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="How AI Credits Are Used"
        >
          <Info className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto p-0">
        <SheetHeader className="px-6 py-6 border-b bg-muted/40">
          <SheetTitle className="text-2xl font-bold text-foreground">How AI Credits Are Used</SheetTitle>
          <SheetDescription className="text-base text-muted-foreground">
            Understand how different actions consume AI credits so you can plan
            your usage.
          </SheetDescription>
        </SheetHeader>

        <div className="p-6 space-y-6">
          <div className="rounded-md border border-border bg-card p-6">
            <h4 className="text-lg font-bold text-foreground">
              What are AI Credits?
            </h4>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              AI credits are like a prepaid balance for using our AI-powered
              features. Each time you use a feature like generating a course
              outline or creating an image, a certain number of credits are
              deducted from your account. This allows you to pay only for what
              you use.
            </p>
          </div>

          <div className="rounded-md border border-border bg-card p-6">
            <h4 className="text-lg font-bold text-foreground">
              Credit Consumption by Activity
            </h4>
            <ul className="mt-4 space-y-3 text-base text-muted-foreground">
              <li>
                <span className="font-bold text-foreground">
                  AI Course Generation
                </span>
                <br />
                <span className="text-sm">Based on number of lessons and content depth.</span>
              </li>
              <li>
                <span className="font-bold text-foreground">
                  AI Text Enhancement
                </span>
                <br />
                <span className="text-sm">Based on text length and complexity.</span>
              </li>
              <li>
                <span className="font-bold text-foreground">
                  AI Image Creation
                </span>
                <br />
                <span className="text-sm">Based on resolution and variations.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-md border border-border bg-card p-6">
            <h4 className="text-lg font-bold text-foreground">
              Important Notes
            </h4>
            <ul className="mt-4 list-outside list-disc pl-5 space-y-2 text-base leading-relaxed text-muted-foreground">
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
      </SheetContent>
    </Sheet>
  );
}

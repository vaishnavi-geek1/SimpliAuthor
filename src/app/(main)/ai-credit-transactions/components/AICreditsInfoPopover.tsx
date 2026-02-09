"use client";

import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function AICreditsInfoPopover() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="How AI Credits Are Used"
        >
          <Info className="h-5 w-5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[400px] max-w-[95vw] p-0"
        align="start"
        sideOffset={8}
      >
        <div className="p-5">
          <h3 className="text-base font-bold text-foreground">
            How AI Credits Are Used
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Understand how different actions consume AI credits so you can plan
            your usage.
          </p>

          <div className="mt-4 space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h4 className="text-sm font-semibold text-foreground">
                What are AI Credits?
              </h4>
              <p className="mt-2 text-sm text-muted-foreground">
                AI credits are like a prepaid balance for using our AI-powered
                features. Each time you use a feature like generating a course
                outline or creating an image, a certain number of credits are
                deducted from your account. This allows you to pay only for what
                you use.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h4 className="text-sm font-semibold text-foreground">
                Credit Consumption by Activity
              </h4>
              <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
                <li>
                  <span className="font-semibold text-foreground">
                    AI Course Generation
                  </span>
                  <br />
                  Based on number of lessons and content depth.
                </li>
                <li>
                  <span className="font-semibold text-foreground">
                    AI Text Enhancement
                  </span>
                  <br />
                  Based on text length and complexity.
                </li>
                <li>
                  <span className="font-semibold text-foreground">
                    AI Image Creation
                  </span>
                  <br />
                  Based on resolution and variations.
                </li>
                <li>
                  <span className="font-semibold text-foreground">
                    AI Video Generation
                  </span>
                  <br />
                  Based on video length and quality.
                </li>
              </ul>
            </div>

            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h4 className="text-sm font-semibold text-foreground">
                Important Notes
              </h4>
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
        </div>
      </PopoverContent>
    </Popover>
  );
}

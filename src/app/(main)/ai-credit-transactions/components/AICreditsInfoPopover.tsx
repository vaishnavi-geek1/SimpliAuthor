"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function AICreditsInfoPopover() {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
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
        className="w-[420px] max-w-[95vw] p-0"
        align="start"
        sideOffset={8}
      >
        <div className="relative p-6">
          {/* Close button - top right */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-2 top-2 h-8 w-8 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            onClick={() => setOpen(false)}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </Button>

          <h3 className="inline-block rounded-md bg-primary px-3 py-2 pr-12 text-2xl font-bold text-white">
            How AI Credits Are Used
          </h3>
          <p className="mt-2 text-base text-[#6B7280]">
            Understand how different actions consume AI credits so you can plan
            your usage.
          </p>

          <div className="mt-6 space-y-6">
            <div className="rounded-md border border-[#E5E7EB] bg-white p-6">
              <h4 className="text-lg font-bold text-[#1F2937]">
                What are AI Credits?
              </h4>
              <p className="mt-4 text-base leading-relaxed text-[#6B7280]">
                AI credits are like a prepaid balance for using our AI-powered
                features. Each time you use a feature like generating a course
                outline or creating an image, a certain number of credits are
                deducted from your account. This allows you to pay only for what
                you use.
              </p>
            </div>

            <div className="rounded-md border border-[#E5E7EB] bg-white p-6">
              <h4 className="text-lg font-bold text-[#1F2937]">
                Credit Consumption by Activity
              </h4>
              <ul className="mt-4 space-y-3 text-base text-[#6B7280]">
                <li>
                  <span className="font-bold text-[#1F2937]">
                    AI Course Generation
                  </span>
                  <br />
                  <span className="text-sm">Based on number of lessons and content depth.</span>
                </li>
                <li>
                  <span className="font-bold text-[#1F2937]">
                    AI Text Enhancement
                  </span>
                  <br />
                  <span className="text-sm">Based on text length and complexity.</span>
                </li>
                <li>
                  <span className="font-bold text-[#1F2937]">
                    AI Image Creation
                  </span>
                  <br />
                  <span className="text-sm">Based on resolution and variations.</span>
                </li>
                <li>
                  <span className="font-bold text-[#1F2937]">
                    AI Video Generation
                  </span>
                  <br />
                  <span className="text-sm">Based on video length and quality.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-md border border-[#E5E7EB] bg-white p-6">
              <h4 className="text-lg font-bold text-[#1F2937]">
                Important Notes
              </h4>
              <ul className="mt-4 list-inside list-disc space-y-2 text-base leading-relaxed text-[#6B7280]">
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

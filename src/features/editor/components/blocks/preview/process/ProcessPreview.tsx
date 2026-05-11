"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import DOMPurify from "dompurify";

interface ProcessItem {
  type: 'intro' | 'step' | 'summary';
  title: string;
  description: string;
  isHidden?: boolean;
  media?: {
    type: "image" | "video" | "web";
    url: string;
  } | null;
}

interface ProcessPreviewProps {
  content: ProcessItem[];
  onComplete?: () => void;
}


export default function ProcessPreview({ content, onComplete }: ProcessPreviewProps) {
  const items = Array.isArray(content) ? content : [];
  const slides = items.filter(item => !item.isHidden);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  if (slides.length === 0) return null;


  const totalSlides = slides.length;
  const isLastSlide = currentSlide === totalSlides - 1;
  useEffect(() => {
    if (isLastSlide) onComplete?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLastSlide]);

  const isFirstSlide = currentSlide === 0;

  const stepsCount = slides.filter(s => s.type === 'step').length;
  const currentStepIndex = slides.slice(0, currentSlide + 1).filter(s => s.type === 'step').length;


  const paginate = (newDirection: number) => {
    const nextSlide = currentSlide + newDirection;
    if (nextSlide >= 0 && nextSlide < totalSlides) {
      setDirection(newDirection);
      setCurrentSlide(nextSlide);
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0
    })
  };

  const activeItem = slides[currentSlide];

  return (
    <div className="w-full max-w-4xl mx-auto my-8 border rounded-xl overflow-hidden bg-white shadow-sm flex flex-col min-h-[500px]">
      {/* Progress Header */}
      <div className="bg-muted/30 px-6 py-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-2">
          {activeItem.type === 'intro' && <span className="text-[10px] font-bold uppercase text-primary bg-primary/10 px-2 py-0.5 rounded">Intro</span>}
          {activeItem.type === 'summary' && <span className="text-[10px] font-bold uppercase text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Summary</span>}
          {activeItem.type === 'step' && <span className="text-[10px] font-bold uppercase text-muted-foreground border px-2 py-0.5 rounded">Step {currentStepIndex} of {stepsCount}</span>}
        </div>
        <div className="text-xs font-medium text-muted-foreground">
          {currentSlide + 1} / {totalSlides}
        </div>
      </div>


      {/* Slide Content */}
      <div className="flex-1 relative overflow-hidden flex flex-col">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            className="absolute inset-0 p-5 sm:p-8 flex flex-col gap-6 overflow-y-auto"
          >
            <div className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {activeItem?.title || (activeItem.type === 'intro' ? "Introduction" : activeItem.type === 'summary' ? "Summary" : `Step ${currentStepIndex}`)}
              </h2>
              {activeItem?.description && (
                <div
                  className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(activeItem.description) }}
                />
              )}
            </div>


            {/* Media Section Commented Out
            {activeItem?.media?.url && (
              <div className="relative flex-1 min-h-[200px] rounded-lg overflow-hidden bg-black/5 border border-black/5">
                ...
              </div>
            )}
            */}

          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-muted w-full relative">
        <motion.div
          className="h-full bg-primary"
          initial={false}
          animate={{ width: `${((currentSlide + 1) / totalSlides) * 100}%` }}
        />
      </div>

      {/* Navigation Footer */}
      <div className="p-4 px-3 sm:px-6 bg-muted/10 border-t flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          onClick={() => paginate(-1)}
          disabled={isFirstSlide}
          className={cn("gap-2 px-2 sm:px-4", isFirstSlide && "opacity-0 pointer-events-none")}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <div className="flex gap-1">
          {slides.map((_, idx) => (
            <div
              key={idx}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                currentSlide === idx ? "w-6 bg-primary" : "w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50 cursor-pointer"
              )}
              onClick={() => {
                setDirection(idx > currentSlide ? 1 : -1);
                setCurrentSlide(idx);
              }}
            />
          ))}
        </div>

        {isLastSlide ? (
          <Button
            variant="outline"
            onClick={() => {
              setDirection(-1);
              setCurrentSlide(0);
            }}
            className="gap-2 px-3 sm:px-4 bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800"
          >
            <RotateCcw className="h-4 w-4" />
            Restart
          </Button>
        ) : (
          <Button
            onClick={() => paginate(1)}
            disabled={isLastSlide}
            className="gap-2 px-4 sm:px-8"
          >
            {isFirstSlide ? "Start Process" : "Next Step"}
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

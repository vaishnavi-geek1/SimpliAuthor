"use client";

import * as React from "react";
import { Block, SortAndLearnContent, SortAndLearnCard, SortAndLearnGroup } from "@/types/course";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragEndEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverlay,
  defaultDropAnimationSideEffects
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, RotateCcw, AlertCircle, GripVertical, XCircle } from "lucide-react";

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

interface AnimatingCard {
  card: SortAndLearnCard;
  isCorrect: boolean;
}

function GroupDropWrapper({
  group,
  isMobile,
  selectedCardId,
  onEvaluate,
  justDropped,
  animatingCard
}: {
  group: SortAndLearnGroup,
  isMobile: boolean,
  selectedCardId: string | null,
  onEvaluate: (itemId: string, groupId: string) => void,
  justDropped?: boolean,
  animatingCard?: AnimatingCard | null
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: group.id,
  });

  return (
    <motion.div
      ref={setNodeRef}
      onClick={isMobile && selectedCardId ? () => onEvaluate(selectedCardId, group.id) : undefined}
      animate={
        justDropped
          ? { scale: [1, 1.05, 0.98, 1.02, 1], transition: { duration: 0.4 } }
          : isOver
            ? { scale: 1.02, backgroundColor: "rgba(var(--primary), 0.05)" }
            : { scale: 1 }
      }
      className={cn(
        "relative flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all duration-200 text-center gap-1 w-full max-w-[220px] h-[140px] md:max-w-[260px] md:h-[160px] mx-auto bg-muted/30 border-dotted border-muted-foreground/30",
        justDropped
          ? "border-green-500/50 bg-green-50/50 ring-2 ring-green-400/20"
          : isOver
            ? "border-primary/50 bg-primary/5 shadow-sm"
            : "hover:border-muted-foreground/50",
        isMobile && "cursor-pointer active:scale-95",
        isMobile && selectedCardId && "border-primary/30 ring-2 ring-primary/5"
      )}
    >
      <span className="font-bold text-xs md:text-sm text-foreground/80">{group.title}</span>

      <AnimatePresence>
        {animatingCard && (
          <motion.div
            initial={{ scale: 1, opacity: 1, x: 0 }}
            animate={
              animatingCard.isCorrect
                ? { scale: 0.8, opacity: 0, filter: "blur(8px)" }
                : { x: [0, -15, 15, -15, 15, 0], opacity: [1, 1, 0] }
            }
            transition={{ duration: animatingCard.isCorrect ? 0.8 : 0.6 }}
            className={cn(
              "absolute inset-0 z-50 flex items-center justify-center bg-white rounded-xl border-2 shadow-xl p-4",
              animatingCard.isCorrect ? "border-green-500" : "border-destructive"
            )}
          >
            <div className="flex flex-col items-center gap-2">
              {animatingCard.isCorrect ? (
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              ) : (
                <XCircle className="h-8 w-8 text-destructive" />
              )}
              <span className="text-xs font-bold text-center">{animatingCard.card.text}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isMobile && !justDropped && !animatingCard && (
        <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-tight">
          {selectedCardId ? "Tap to Sort" : ""}
        </span>
      )}
      {isOver && !animatingCard && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -top-2 -right-2 bg-primary text-white rounded-full p-0.5 shadow-sm"
        >
          <CheckCircle2 className="h-3 w-3" />
        </motion.div>
      )}
      {justDropped && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full p-0.5 shadow-sm"
        >
          <CheckCircle2 className="h-3 w-3" />
        </motion.div>
      )}
    </motion.div>
  );
}
interface DraggableCardProps {
  card: SortAndLearnCard;
  isIncorrect: boolean;
  isSelected: boolean;
  onSelect?: () => void;
  isMobile: boolean;
  index: number;
  total: number;
  isVisuallyTop?: boolean;
}

function DraggableCard({
  card,
  isIncorrect,
  isSelected,
  onSelect,
  isMobile,
  index,
  total,
  isVisuallyTop = false
}: DraggableCardProps) {
  const isTop = index === total - 1;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
    disabled: !isTop
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : undefined;

  // Offset for cards behind the top one
  const offset = (total - 1 - index) * 4;
  const scale = 1 - (total - 1 - index) * 0.05;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...(isTop ? { ...listeners, ...attributes } : {})}
      onClick={isTop && isMobile ? onSelect : undefined}
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{
        opacity: 1,
        scale: isDragging ? 1.02 : scale,
        y: isDragging ? 0 : offset,
        x: isIncorrect ? [0, -15, 15, -15, 15, -10, 10, 0] : 0,
        zIndex: index,
        transition: {
          x: isIncorrect ? { duration: 0.5, ease: "easeInOut" } : undefined,
          default: { type: "spring", stiffness: 300, damping: 25 }
        }
      }}
      exit={{
        opacity: 0,
        scale: 0.5,
        filter: "blur(8px)",
        transition: { duration: 0.4, ease: "easeIn" }
      }}
      className={cn(
        "absolute w-[220px] h-[140px] md:w-[260px] md:h-[160px] flex flex-col items-center justify-center p-6 bg-white border-2 border-muted-foreground/10 rounded-xl shadow-lg select-none transition-all touch-none",
        isDragging && "shadow-2xl border-primary/40 ring-4 ring-primary/5 opacity-0",
        isIncorrect && "border-destructive/60 bg-destructive/5 shadow-[0_0_20px_rgba(239,68,68,0.2)]",
        isSelected && "border-primary/40 bg-primary/5 ring-4 ring-primary/5",
        (isTop || isVisuallyTop) ? "cursor-grab active:cursor-grabbing" : "pointer-events-none opacity-80"
      )}
    >
      <div className="flex-1 flex items-center justify-center w-full">
        {isIncorrect ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-1 text-destructive"
          >
            <XCircle className="h-8 w-8" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Try Again</span>
          </motion.div>
        ) : (isTop || isVisuallyTop) ? (
          <span className="text-sm md:text-base font-bold text-center leading-tight tracking-tight text-foreground/90">
            {card.text}
          </span>
        ) : null}
      </div>
      {(isTop || isVisuallyTop) && !isIncorrect && (
        <div className="mt-auto pt-2 flex flex-col items-center gap-0.5 opacity-30 group-active:opacity-100 transition-opacity">
          <div className="w-6 h-0.5 bg-muted-foreground rounded-full" />
          <div className="w-6 h-0.5 bg-muted-foreground rounded-full" />
        </div>
      )}
    </motion.div>
  );
}

export default function SortAndLearnPreview({ block }: { block: Block }) {
  const content = (block.content as SortAndLearnContent) || { groups: [], cards: [] };
  const groups = (content.groups || []).sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  const initialCards = React.useMemo(() => {
    const rawCards = content.cards || (content as any).items || [];
    return [...rawCards].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  }, [content.cards, (content as any).items]);

  const [pool, setPool] = React.useState<SortAndLearnCard[]>([]);
  const [completed, setCompleted] = React.useState<SortAndLearnCard[]>([]);
  const [incorrectId, setIncorrectId] = React.useState<string | null>(null);
  const [attempts, setAttempts] = React.useState<Record<string, number>>({});
  const [firstAttemptCorrectCount, setFirstAttemptCorrectCount] = React.useState(0);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = React.useState<string | null>(null);
  const [isMobile, setIsMobile] = React.useState(false);
  const [justDroppedGroupId, setJustDroppedGroupId] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [animatingCards, setAnimatingCards] = React.useState<Record<string, AnimatingCard>>({});

  // Disable body scroll when dragging to prevent mobile scroll interference
  React.useEffect(() => {
    if (isDragging) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isDragging]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    })
  );

  React.useEffect(() => {
    setPool(shuffleArray([...initialCards]));
    setCompleted([]);
    setAttempts({});
    setFirstAttemptCorrectCount(0);
    setSelectedCardId(null);
  }, [initialCards]);

  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    setIsDragging(true);
  };

  const evaluateMatch = (cardId: string, groupId: string) => {
    const card = pool.find(it => it.id === cardId);
    if (!card) return;

    const isCorrect = card.groupId === groupId;
    const currentAttempts = attempts[cardId] || 0;

    if (isCorrect) {
      if (currentAttempts === 0) {
        setFirstAttemptCorrectCount(prev => prev + 1);
      }

      // Trigger animation at bucket
      setAnimatingCards(prev => ({
        ...prev,
        [groupId]: { card, isCorrect: true }
      }));

      // Remove from pool immediately to show second card
      setPool(prev => prev.filter(it => it.id !== cardId));

      setTimeout(() => {
        setCompleted(prev => [...prev, card]);
        setAnimatingCards(prev => {
          const next = { ...prev };
          delete next[groupId];
          return next;
        });
        setJustDroppedGroupId(groupId);
        setTimeout(() => setJustDroppedGroupId(null), 500);
      }, 900);

      setIncorrectId(null);
      setSelectedCardId(null);
    } else {
      setAttempts(prev => ({ ...prev, [cardId]: currentAttempts + 1 }));

      // Trigger shake at bucket
      setAnimatingCards(prev => ({
        ...prev,
        [groupId]: { card, isCorrect: false }
      }));

      setTimeout(() => {
        setAnimatingCards(prev => {
          const next = { ...prev };
          delete next[groupId];
          return next;
        });
        // Now set incorrect ID to show hint at stack if needed
        setIncorrectId(cardId);
        setTimeout(() => setIncorrectId(null), 600);
      }, 600);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    setIsDragging(false);
    const { active, over } = event;
    if (over) {
      evaluateMatch(active.id as string, over.id as string);
    }
  };

  const handleRetry = () => {
    setPool(shuffleArray([...initialCards]));
    setCompleted([]);
    setAttempts({});
    setFirstAttemptCorrectCount(0);
    setSelectedCardId(null);
  };

  const activeCard = pool.find(it => it.id === activeId);
  const isFinished = pool.length === 0 && initialCards.length > 0;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-12 p-6 md:p-10 bg-background rounded-[2rem] shadow-2xl border-4 border-muted/20">
      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key="game"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-12"
          >
            {/* Cards Pool (Stacked UI) */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {completed.length}
                  </div>
                  <h4 className="text-sm font-bold uppercase tracking-widest text-muted-foreground/80">
                    Sorted {completed.length} / {initialCards.length}
                  </h4>
                </div>
                {selectedCardId && isMobile && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCardId(null)}
                    className="h-8 text-[11px] uppercase font-bold tracking-tight text-primary hover:bg-primary/5"
                  >
                    Deselect Card
                  </Button>
                )}
              </div>

              <DndContext
                sensors={sensors}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <div className="relative h-[220px] md:h-[260px] flex items-center justify-center">
                  <AnimatePresence>
                    {/* Show only top 3 cards for visual stack effect */}
                    {pool.slice(0).reverse().slice(-3).map((card, i, arr) => {
                      const isActuallyDragging = activeId === card.id;
                      // If the very top card is being dragged, the one immediately below it should show details
                      const isVisuallyTop = activeId
                        ? (isActuallyDragging ? true : (i === 1 && activeId === arr[0].id))
                        : i === 0;

                      return (
                        <DraggableCard
                          key={card.id}
                          card={card}
                          isIncorrect={incorrectId === card.id}
                          isSelected={selectedCardId === card.id}
                          isMobile={isMobile}
                          index={arr.length - 1 - i}
                          total={arr.length}
                          isVisuallyTop={isVisuallyTop}
                          onSelect={isMobile ? () => setSelectedCardId(card.id) : undefined}
                        />
                      );
                    })}
                  </AnimatePresence>
                </div>

                <DragOverlay dropAnimation={null}>
                  {activeCard ? (
                    <div className="w-[220px] h-[140px] md:w-[260px] md:h-[160px] flex flex-col items-center justify-center p-6 bg-white border-2 border-primary/40 rounded-xl shadow-2xl scale-105 opacity-95 cursor-grabbing touch-none">
                      <div className="flex-1 flex items-center justify-center w-full">
                        <span className="text-sm md:text-base font-bold text-center leading-tight tracking-tight text-foreground/90">
                          {activeCard.text}
                        </span>
                      </div>
                      <div className="mt-auto pt-2 flex flex-col items-center gap-0.5 opacity-60">
                        <div className="w-6 h-0.5 bg-primary rounded-full" />
                        <div className="w-6 h-0.5 bg-primary rounded-full" />
                      </div>
                    </div>
                  ) : null}
                </DragOverlay>

                {/* Drop Zones */}
                <div className="space-y-6">
                  <div className="flex items-center gap-2 px-4">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
                      Target Categories
                    </h4>
                  </div>
                  <div className={cn(
                    "grid gap-4 w-full max-w-[500px] mx-auto",
                    groups.length === 1 && "grid-cols-1 max-w-xs mx-auto",
                    (groups.length === 2 || groups.length === 4) && "grid-cols-2",
                    groups.length === 3 && "grid-cols-2 md:grid-cols-3",
                  )}>
                    {groups.map((group) => (
                      <GroupDropWrapper
                        key={group.id}
                        group={group}
                        isMobile={isMobile}
                        selectedCardId={selectedCardId}
                        onEvaluate={evaluateMatch}
                        justDropped={justDroppedGroupId === group.id}
                        animatingCard={animatingCards[group.id]}
                      />
                    ))}
                  </div>
                </div>
              </DndContext>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="summary"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-16 flex flex-col items-center justify-center text-center space-y-8"
          >
            <div className="relative">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-primary/10 p-10 rounded-full"
              >
                <CheckCircle2 className="h-20 w-20 text-primary" />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute -bottom-2 -right-2 bg-background border-2 border-primary rounded-full px-4 py-1 shadow-lg"
              >
                <span className="text-xs font-bold text-primary">Done!</span>
              </motion.div>
            </div>

            <div className="space-y-3">
              <h2 className="text-4xl font-extrabold tracking-tight">Great Job!</h2>
              <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
                You successfully sorted everything.
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-primary font-bold text-sm mt-2">
                <CheckCircle2 className="h-4 w-4" />
                {firstAttemptCorrectCount}/{initialCards.length} correct on first attempt
              </div>
            </div>

            <Button
              onClick={handleRetry}
              size="lg"
              className="mt-4 gap-3 rounded-full px-10 h-14 text-base font-bold shadow-xl shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-95"
            >
              <RotateCcw className="h-5 w-5" />
              Restart Activity
            </Button>
          </motion.div>
        )}
      </AnimatePresence>


    </div>
  );
}

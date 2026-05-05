"use client";

import * as React from "react";
import { Block, SortAndLearnContent, SortAndLearnCard, SortAndLearnGroup } from "@/types/course";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragEndEvent,
  PointerSensor,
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
import { CheckCircle2, RotateCcw, AlertCircle, GripVertical, Layers } from "lucide-react";

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

function GroupDropWrapper({ group, isMobile, selectedCardId, onEvaluate, justDropped }: { group: SortAndLearnGroup, isMobile: boolean, selectedCardId: string | null, onEvaluate: (itemId: string, groupId: string) => void, justDropped?: boolean }) {
  const { isOver, setNodeRef } = useDroppable({
    id: group.id,
  });

  return (
    <motion.div
      ref={setNodeRef}
      onClick={isMobile && selectedCardId ? () => onEvaluate(selectedCardId, group.id) : undefined}
      animate={
        justDropped
          ? { scale: [1, 1.08, 0.96, 1.03, 1], transition: { duration: 0.45 } }
          : isOver
          ? { scale: 1.03 }
          : { scale: 1 }
      }
      className={cn(
        "relative flex flex-col items-center justify-center p-4 md:p-6 rounded-[1.5rem] border-4 transition-colors duration-200 text-center gap-2 w-[180px] h-[180px] md:w-[220px] md:h-[220px] mx-auto shadow-lg bg-background",
        justDropped
          ? "border-green-500 bg-green-50 ring-4 ring-green-400/30"
          : isOver
          ? "border-primary bg-primary/10 shadow-lg"
          : "border-muted-foreground/20 bg-muted/30",
        isMobile && "cursor-pointer active:scale-95",
        isMobile && selectedCardId && "border-primary/40 ring-4 ring-primary/5"
      )}
    >
      <span className="font-bold text-sm md:text-base">{group.title}</span>
      {isMobile && <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">
        {selectedCardId ? "Tap to Sort Here" : "Select a card"}
      </span>}
      {isOver && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute -top-3 -right-3 bg-primary text-white rounded-full p-1 shadow-md"
        >
          <CheckCircle2 className="h-4 w-4" />
        </motion.div>
      )}
      {justDropped && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="absolute -top-3 -right-3 bg-green-500 text-white rounded-full p-1 shadow-md"
        >
          <CheckCircle2 className="h-4 w-4" />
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
}

function DraggableCard({ card, isIncorrect, isSelected, onSelect, isMobile, index, total }: DraggableCardProps) {
  const isTop = index === total - 1;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
    disabled: isMobile || !isTop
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
      {...(isTop && !isMobile ? { ...listeners, ...attributes } : {})}
      onClick={isTop && isMobile ? onSelect : undefined}
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{
        opacity: 1,
        scale: isDragging ? 1.05 : scale,
        y: isDragging ? 0 : offset,
        x: isIncorrect ? [0, -10, 10, -10, 10, 0] : 0,
        zIndex: index,
        transition: {
          x: isIncorrect ? { duration: 0.4 } : undefined,
          default: { type: "spring", stiffness: 300, damping: 25 }
        }
      }}
      exit={{ opacity: 0, scale: 0.4, y: -20, transition: { duration: 0.35, ease: "backIn" } }}
      className={cn(
        "absolute w-[180px] h-[180px] md:w-[220px] md:h-[220px] flex items-center justify-center p-6 bg-background border-4 rounded-[1.5rem] shadow-lg select-none transition-colors",
        isDragging && "shadow-2xl border-primary ring-8 ring-primary/5",
        isIncorrect && "border-destructive bg-destructive/5",
        isSelected && "border-primary bg-primary/5 ring-8 ring-primary/10",
        isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none opacity-80"
      )}
    >
      {isTop && !isMobile && <GripVertical className="h-5 w-5 text-muted-foreground/20 absolute left-4" />}
      <span className="text-base md:text-xl font-bold text-center leading-tight tracking-tight">{card.text}</span>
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

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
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
      // Trigger bucket celebration animation
      setJustDroppedGroupId(groupId);
      setTimeout(() => setJustDroppedGroupId(null), 600);
      setPool(prev => prev.filter(it => it.id !== cardId));
      setCompleted(prev => [...prev, card]);
      setIncorrectId(null);
      setSelectedCardId(null);
    } else {
      setAttempts(prev => ({ ...prev, [cardId]: currentAttempts + 1 }));
      setIncorrectId(cardId);
      setTimeout(() => setIncorrectId(null), 500);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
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
                    {pool.slice(0).reverse().slice(-3).map((card, i, arr) => (
                      <DraggableCard
                        key={card.id}
                        card={card}
                        isIncorrect={incorrectId === card.id}
                        isSelected={selectedCardId === card.id}
                        isMobile={isMobile}
                        index={i}
                        total={arr.length}
                        onSelect={isMobile ? () => setSelectedCardId(card.id) : undefined}
                      />
                    ))}
                  </AnimatePresence>
                </div>

                <DragOverlay dropAnimation={{
                  sideEffects: defaultDropAnimationSideEffects({
                    styles: {
                      active: {
                        opacity: '0.4',
                      },
                    },
                  }),
                }}>
                  {activeCard ? (
                    <div className="w-[180px] h-[180px] md:w-[220px] md:h-[220px] p-6 bg-background border-4 border-primary rounded-[1.5rem] shadow-2xl scale-110 opacity-95 cursor-grabbing flex items-center justify-center">
                      <span className="text-base md:text-xl font-bold text-center leading-tight tracking-tight">{activeCard.text}</span>
                    </div>
                  ) : null}
                </DragOverlay>

                {/* Drop Zones */}
                <div className="space-y-6 pt-12">
                  <div className="flex items-center gap-2 px-4">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                    <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
                      Target Categories
                    </h4>
                  </div>
                  <div className={cn(
                    "grid gap-4",
                    groups.length === 1 && "grid-cols-1 max-w-xs mx-auto",
                    groups.length === 2 && "grid-cols-2",
                    groups.length === 3 && "grid-cols-2 md:grid-cols-3",
                    groups.length === 4 && "grid-cols-2",
                    isMobile && "grid-cols-1"
                  )}>
                    {groups.map((group) => (
                      <GroupDropWrapper
                        key={group.id}
                        group={group}
                        isMobile={isMobile}
                        selectedCardId={selectedCardId}
                        onEvaluate={evaluateMatch}
                        justDropped={justDroppedGroupId === group.id}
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

      <div className="pt-6 border-t flex items-center justify-between text-[11px] font-bold text-muted-foreground/40 uppercase tracking-widest">
        <span className="flex items-center gap-2">
          <Layers className="h-3 w-3" />
          Sort & Learn
        </span>
        <div className="flex gap-6">
          <span className="flex items-center gap-1.5">
            <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground/30" />
            Practice Mode
          </span>
        </div>
      </div>
    </div>
  );
}

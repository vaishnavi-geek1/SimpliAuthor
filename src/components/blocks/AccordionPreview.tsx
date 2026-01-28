"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, ChevronUp, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface AccordionPreviewProps {
    items: any[]
}

export default function AccordionPreview({
    items,
}: AccordionPreviewProps) {
    const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set([0]));

    const toggleItem = (index: number) => {
        setExpandedItems((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    const getIcon = (isExpanded: boolean) => {
        switch ((items as any).items[0].iconStyle) {
            case "PlusMinus":
                return isExpanded ? (
                    <Minus className="h-5 w-5" />
                ) : (
                    <Plus className="h-5 w-5" />
                );
            case "Chevron":
                return isExpanded ? (
                    <ChevronDown className="h-5 w-5" />
                ) : (
                    <ChevronRight className="h-5 w-5" />
                );
            case "ArrowUpDown":
            default:
                return isExpanded ? (
                    <ChevronUp className="h-5 w-5" />
                ) : (
                    <ChevronDown className="h-5 w-5" />
                );
        }
    };

    if (!(items as any).items || (items as any).items.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-8">
                No accordion items to display
            </div>
        );
    }

    return (
        <div className="space-y-2">
            {(items as any).items.map((item: any, index: number) => {
                const isExpanded = expandedItems.has(index);
                return (
                    <div
                        key={item.orderIndex || index}
                        className="border rounded-lg overflow-hidden"
                    >
                        <button
                            onClick={() => toggleItem(index)}
                            className={cn(
                                "w-full px-4 py-3 flex items-center gap-3 transition-colors text-white bg-secondary hover:bg-secondary/80",
                                item?.iconPosition !== "Left" && "justify-between"
                            )}
                        >
                            {item?.iconPosition === "Left" && (
                                <div className="flex-shrink-0">{getIcon(isExpanded)}</div>
                            )}
                            <h3 className="font-semibold text-left flex-1">
                                {item.title || `Item ${index + 1}`}
                            </h3>
                            {item?.iconPosition === "Right" && (
                                <div className="flex-shrink-0">{getIcon(isExpanded)}</div>
                            )}
                        </button>

                        <AnimatePresence initial={false}>
                            {isExpanded && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.3, ease: "easeInOut" }}
                                    className="overflow-hidden"
                                >
                                    <div className="px-4 py-3 bg-white border-t">
                                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                            {item.description || item.content || "No description"}
                                        </p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
}

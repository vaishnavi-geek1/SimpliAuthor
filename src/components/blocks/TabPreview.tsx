"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import DOMPurify from "dompurify";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";

export default function TabPreview({ tabs }: { tabs: any[] }) {
    const [activeTab, setActiveTab] = useState(0);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [showLeftArrow, setShowLeftArrow] = useState(false);
    const [showRightArrow, setShowRightArrow] = useState(false);

    const checkOverflow = () => {
        const container = scrollContainerRef.current;
        if (container) {
            const { scrollLeft, scrollWidth, clientWidth } = container;
            setShowLeftArrow(scrollLeft > 0);
            setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 1); // -1 for rounding tolerance
        }
    };

    useEffect(() => {
        const check = () => checkOverflow();

        // Check immediately
        check();

        // Check after a small delay to ensure rendering is complete
        const timeoutId = setTimeout(check, 100);

        // Watch for container resize events
        const container = scrollContainerRef.current;
        let observer: ResizeObserver | null = null;

        if (container) {
            observer = new ResizeObserver(() => {
                check();
            });
            observer.observe(container);
        }

        window.addEventListener("resize", check);

        return () => {
            window.removeEventListener("resize", check);
            clearTimeout(timeoutId);
            if (observer) {
                observer.disconnect();
            }
        };
    }, [tabs]);

    const scroll = (direction: "left" | "right") => {
        const container = scrollContainerRef.current;
        if (container) {
            const scrollAmount = 200;
            const newScrollLeft = direction === "left"
                ? container.scrollLeft - scrollAmount
                : container.scrollLeft + scrollAmount;

            container.scrollTo({
                left: newScrollLeft,
                behavior: "smooth"
            });
            // checkOverflow will be called by onScroll event or we can call it after timeout, 
            // but onScroll is better.
        }
    };

    if (!tabs || tabs.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-8 border border-dashed rounded-md bg-muted/30">
                No tabs to display
            </div>
        );
    }

    return (
        <div className="w-full my-6">
            {/* Tab Headers Container */}
            <div className="relative flex items-center">
                {/* Left Arrow */}
                {showLeftArrow && (
                    <button
                        onClick={() => scroll("left")}
                        className="absolute left-0 z-10 p-1 bg-background/80 backdrop-blur-sm border rounded-full shadow-sm hover:bg-muted focus:outline-none -ml-2"
                        aria-label="Scroll left"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                )}

                <div className="grid grid-cols-1 gap-4 lg:col-span-3 ">
                    <div>
                        <div className="relative">
                            <div className="relative  sm:overflow-hidden">
                                <div className="">
                                    <div className="hidden sm:block">
                                        <div className=" border-gray-200">
                                            <div
                                                className=" flex space-x-8 overflow-x-auto overflow-y-hidden"
                                                style={{ scrollbarWidth: "none" }}
                                                ref={scrollContainerRef}
                                                onScroll={checkOverflow}
                                                aria-label="Tabs"
                                            >
                                                {tabs.map((tab: any, index: number) => (
                                                    <button
                                                        key={tab.id || index}
                                                        onClick={() => {
                                                            setActiveTab(index);
                                                            // Optional: Scroll to active tab
                                                        }}
                                                        className={cn(
                                                            "whitespace-nowrap px-4 py-2 text-sm font-medium rounded-t-lg transition-colors -mb-[5px] flex-shrink-0",
                                                            activeTab === index
                                                                ? "border-secondary text-secondary-foreground bg-secondary/50"
                                                                : "border-transparent text-muted-foreground hover:text-white hover:bg-secondary/50"
                                                        )}
                                                    >
                                                        {tab.title || `Tab ${index + 1}`}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                {/* Right Arrow */}
                {showRightArrow && (
                    <button
                        onClick={() => scroll("right")}
                        className="absolute right-0 z-10 p-1 bg-background/80 backdrop-blur-sm border rounded-full shadow-sm hover:bg-muted focus:outline-none -mr-2"
                        aria-label="Scroll right"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Tab Content */}
            <div className="rounded-lg bg-muted/20 border min-h-[100px]">
                {tabs[activeTab] && (
                    <TinyMCEEditor
                        tinymceScriptSrc="/tinymce/tinymce.min.js"
                        value={tabs[activeTab].content || "No content"}
                        init={{
                            readonly: true,
                            toolbar: false,
                            menubar: false,
                            statusbar: false,
                            plugins: ["autoresize"],
                            branding: false,
                            placeholder: "Item description",
                            autoresize_bottom_margin: 0,
                            content_style:
                                'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; overflow: hidden; }',
                        }}
                    />
                    // <div
                    //     className="prose prose-sm max-w-none dark:prose-invert"
                    //     dangerouslySetInnerHTML={{
                    //         __html: DOMPurify.sanitize(tabs[activeTab].content || "No content")
                    //     }}
                    // />
                )}
            </div>
        </div>
    );
}

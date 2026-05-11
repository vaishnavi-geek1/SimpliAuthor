import React from "react";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface EditorHeaderProps {
    lessonTitle: string;
    breadcrumbs: { label: string; href?: string }[];
    backLabel: string;
    handleBack: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
    handleSave: () => void;
    isBusy: boolean;
    isSaving: boolean;
}

export const EditorHeader = React.memo(({
    lessonTitle,
    breadcrumbs,
    backLabel,
    handleBack,
    handleSave,
    isBusy,
    isSaving,
}: EditorHeaderProps) => {
    return (
        <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm print:hidden border-b">
            <div className="flex-1 p-4 flex items-center">
                <nav className="text-sm text-muted-foreground flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
                    {breadcrumbs.map((crumb, idx) => (
                        <span key={idx} className="flex items-center gap-2">
                            {idx > 0 && <span>›</span>}
                            {crumb.href ? (
                                <Link href={crumb.href} className="hover:underline text-foreground inline-block max-w-[150px] truncate align-middle">
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span>{crumb.label}</span>
                            )}
                        </span>
                    ))}
                </nav>
            </div>
            <div className="p-4 flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center justify-between gap-4">
                <div className="flex flex-wrap md:flex-nowrap lg:flex-wrap xl:flex-nowrap items-center gap-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleBack}
                        aria-label={backLabel}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {backLabel}
                    </Button>
                    <h1 className="text-xl font-bold">
                        {lessonTitle}
                    </h1>
                </div>

                <div className="flex items-center gap-2 me-5">
                    <Button variant={"secondary"} size="sm" onClick={handleSave} disabled={isBusy}>
                        <Save className="mr-2 h-4 w-4" />{" "}
                        {isSaving ? "Saving" : "Save & Preview"}
                    </Button>
                </div>
            </div>
        </header>
    );
});

EditorHeader.displayName = "EditorHeader";

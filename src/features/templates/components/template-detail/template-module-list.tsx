'use client';

import { Module, Lesson } from "@/types/course";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, FileText, PlusCircle, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type PopulatedModule = Omit<Module, "lessons"> & { lessons: Lesson[] };

interface TemplateModuleListProps {
    modules: PopulatedModule[];
    onEditModule: (module: PopulatedModule, event: React.MouseEvent) => void;
    onDeleteModule: (module: PopulatedModule, event: React.MouseEvent) => void;
    onAddLesson: (moduleId: string, event: React.MouseEvent) => void;
    onDeleteLesson: (lesson: Lesson, event: React.MouseEvent) => void;
}

export default function TemplateModuleList({
    modules,
    onEditModule,
    onDeleteModule,
    onAddLesson,
    onDeleteLesson
}: TemplateModuleListProps) {
    if (modules.length === 0) {
        return (
            <div className="text-center py-12 bg-muted/20 rounded-xl border-2 border-dashed">
                <p className="text-muted-foreground">No modules yet. Click "New Module" to get started.</p>
            </div>
        );
    }

    return (
        <Accordion
            type="multiple"
            defaultValue={modules.map((m) => m.id)}
            className="w-full space-y-4"
        >
            {modules.map((module) => (
                <AccordionItem
                    value={module.id}
                    key={module.id}
                    className="border rounded-lg bg-card"
                >
                    <div className="flex items-center w-full p-6 group">
                        <AccordionTrigger className="p-0 text-lg font-semibold hover:no-underline flex-1 text-left">
                            <span>{module.title}</span>
                        </AccordionTrigger>
                        <div className="flex items-center gap-2 ml-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-primary/10 hover:text-primary"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEditModule(module, e);
                                }}
                            >
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteModule(module, e);
                                }}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                    <AccordionContent className="p-6 pt-0">
                        <div className="pt-4">
                            {module.lessons.length > 0 ? (
                                <ul className="space-y-2">
                                    {module.lessons.map((lesson) => (
                                        <li
                                            key={lesson.id}
                                            className="flex items-center justify-between rounded-md p-3 hover:bg-muted/50 transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-background rounded border">
                                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                                <Link href={`/templates/editor/${lesson.id}`}>
                                                    <span className="font-medium cursor-pointer">
                                                        {lesson.title}
                                                    </span>
                                                </Link>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                    asChild
                                                >
                                                    <Link href={`/templates/editor/${lesson.id}`}>
                                                        <Pencil className="h-4 w-4" />
                                                    </Link>
                                                </Button>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            className="text-destructive focus:text-destructive focus:bg-destructive/10"
                                                            onClick={(e) => onDeleteLesson(lesson, e as any)}
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-muted-foreground text-center p-8 bg-muted/10 rounded-md border border-dashed">
                                    No lessons in this module yet.
                                </p>
                            )}
                            <div className="mt-4 flex justify-start">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={(e) => onAddLesson(module.id, e)}
                                >
                                    <PlusCircle className="mr-2 h-4 w-4" />
                                    Add Lesson
                                </Button>
                            </div>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}

'use client';

import { useRouter } from "next/navigation";
import { Template } from '@/types/course';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash2, Edit2, Eye, Copy } from 'lucide-react';
import Link from 'next/link';
import { badgeVariants } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TemplatesGridProps {
    templates: Template[];
    onDelete: (id: string) => void;
}

export default function TemplatesGrid({ templates, onDelete }: TemplatesGridProps) {
    const router = useRouter();

    const handleNavigate = (id: string) => {
        router.push(`/templates/${id}`);
    };

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {templates.map((template) => (
                <Card key={template.id} className="flex flex-col hover:shadow-md transition-shadow transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
                    <div 
                        className="flex-grow cursor-pointer outline-none"
                        onClick={() => handleNavigate(template.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleNavigate(template.id);
                            }
                        }}
                    >
                        <CardContent className="p-6 flex-1">
                            <h3 className="font-bold text-xl line-clamp-1">
                                {template.name}
                            </h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                                {template.description || "No description provided."}
                            </p>
                        </CardContent>
                    </div>
                    <CardFooter className="flex items-center justify-between pt-0 px-6 pb-4">
                        <div className={cn(badgeVariants({ variant: "secondary" }), "capitalize cursor-default")}>
                            Course
                        </div>
                        
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-muted-foreground hover:text-white"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <MoreHorizontal className="h-5 w-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-xl border-muted/40">
                                <DropdownMenuItem asChild className="cursor-pointer py-2.5">
                                    <Link href={`/templates/${template.id}`} className="flex items-center w-full">
                                        <Eye className="h-4 w-4 mr-3 opacity-70" /> Open
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer py-2.5">
                                    <Edit2 className="h-4 w-4 mr-3 opacity-70" /> Rename
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive cursor-pointer py-2.5 focus:text-destructive focus:bg-destructive/5" onClick={() => onDelete(template.id)}>
                                    <Trash2 className="h-4 w-4 mr-3 opacity-70" /> Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}

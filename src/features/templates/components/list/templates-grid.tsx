'use client';

import { Template } from '@/types/course';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash2, Edit2, Eye, Copy } from 'lucide-react';
import Link from 'next/link';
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
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
                <Card key={template.id} className="group overflow-hidden border-2 hover:border-primary/20 transition-all duration-300">
                    <CardHeader className="p-0">
                        <div className="aspect-[16/9] bg-muted flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
                            <span className="text-4xl font-bold text-primary/20 uppercase tracking-widest select-none">
                                {template.name.charAt(0)}
                            </span>
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                <Button asChild size="sm" variant="secondary" className="rounded-full shadow-lg">
                                    <Link href={`/templates/${template.id}`}>
                                        <Edit2 className="h-4 w-4 mr-2" /> Edit
                                    </Link>
                                </Button>
                                <Button asChild size="sm" variant="secondary" className="rounded-full shadow-lg">
                                    <Link href={`/templates/preview/course/${template.id}`}>
                                        <Eye className="h-4 w-4 mr-2" /> Preview
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-5">
                        <h3 className="font-bold text-lg line-clamp-1 group-hover:text-primary transition-colors">
                            {template.name}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-2 h-10">
                            {template.description || "No description provided."}
                        </p>
                    </CardContent>
                    <CardFooter className="p-4 bg-muted/30 flex items-center justify-between border-t">
                        <span className="text-xs text-muted-foreground">
                            Created {new Date(template.createdAt || 0).toLocaleDateString()}
                        </span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                    <Link href={`/templates/${template.id}`} className="flex items-center">
                                        <Edit2 className="h-4 w-4 mr-2" /> Edit Template
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-destructive" onClick={() => onDelete(template.id)}>
                                    <Trash2 className="h-4 w-4 mr-2" /> Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}

'use client';

import { useRouter } from "next/navigation";
import { Template } from '@/types/course';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from '@/components/ui/button';
import { Trash2, Edit2, Eye, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import { badgeVariants } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TemplatesTableProps {
    templates: Template[];
    onDelete: (id: string) => void;
}

export default function TemplatesTable({ templates, onDelete }: TemplatesTableProps) {
    const router = useRouter();

    const handleNavigate = (id: string) => {
        router.push(`/templates/${id}`);
    };

    return (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right">
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {templates.map((template) => (
                        <TableRow 
                            key={template.id} 
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleNavigate(template.id)}
                        >
                            <TableCell className="font-medium">
                                <Link href={`/templates/${template.id}`} className="hover:text-primary transition-colors">
                                    {template.name}
                                </Link>
                            </TableCell>
                            <TableCell className="text-muted-foreground max-w-md truncate">
                                {template.description || "-"}
                            </TableCell>
                            <TableCell>
                                <div className={cn(badgeVariants({ variant: "secondary" }), "capitalize cursor-default")}>
                                    Course
                                </div>
                            </TableCell>
                            <TableCell className="text-right py-5">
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
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
    );
}

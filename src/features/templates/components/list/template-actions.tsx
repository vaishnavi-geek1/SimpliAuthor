'use client';

import { Button } from '@/components/ui/button';
import { LayoutGrid, List as ListIcon, Plus, SortAsc, Clock } from 'lucide-react';
import Link from 'next/link';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TemplateActionsProps {
    viewType: 'grid' | 'table';
    setViewType: (view: 'grid' | 'table') => void;
    sortBy: 'name' | 'createdAt';
    setSortBy: (sort: 'name' | 'createdAt') => void;
}

export default function TemplateActions({ viewType, setViewType, sortBy, setSortBy }: TemplateActionsProps) {
    return (
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9">
                        {sortBy === 'name' ? <SortAsc className="mr-2 h-4 w-4" /> : <Clock className="mr-2 h-4 w-4" />}
                        Sort by: {sortBy === 'name' ? 'Name' : 'Recent'}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setSortBy('createdAt')}>
                        <Clock className="mr-2 h-4 w-4" /> Recent
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setSortBy('name')}>
                        <SortAsc className="mr-2 h-4 w-4" /> Name
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex items-center bg-muted rounded-md p-1 border">
                <Button
                    variant={viewType === 'grid' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-7 w-7 rounded-sm"
                    onClick={() => setViewType('grid')}
                >
                    <LayoutGrid className="h-4 w-4" />
                </Button>
                <Button
                    variant={viewType === 'table' ? 'secondary' : 'ghost'}
                    size="icon"
                    className="h-7 w-7 rounded-sm"
                    onClick={() => setViewType('table')}
                >
                    <ListIcon className="h-4 w-4" />
                </Button>
            </div>

            <Button asChild size="sm" className="h-9">
                <Link href="/templates/new">
                    <Plus className="mr-2 h-4 w-4" /> New Template
                </Link>
            </Button>
        </div>
    );
}

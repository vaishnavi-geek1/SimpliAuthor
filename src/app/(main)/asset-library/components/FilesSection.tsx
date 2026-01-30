'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Trash2, MoreHorizontal, Download, FileText, UploadCloud } from 'lucide-react';
import { format } from 'date-fns';
import { formatBytes } from '@/lib/utils';
import { UploadFileSheet } from './UploadFileSheet';
import { Asset } from '../types';

interface FilesSectionProps {
    assets: Asset[];
    onSave: (asset: Asset) => void;
}

export const FilesSection = ({ assets, onSave }: FilesSectionProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');
    const [isUploadSheetOpen, setIsUploadSheetOpen] = useState(false);

    const { filteredFiles, uniqueTypes, uniqueUploaders } = useMemo(() => {
        const types = new Set<string>();
        const uploaders = new Set<string>();
        assets.forEach(asset => {
            types.add(asset.type);
            uploaders.add(asset.uploadedBy);
        });

        const filtered = assets.filter(asset => {
            const searchMatch = asset.name.toLowerCase().includes(searchQuery.toLowerCase());
            const typeMatch = fileTypeFilter === 'all' || asset.type === fileTypeFilter;
            const uploaderMatch = uploaderFilter === 'all' || asset.uploadedBy === uploaderFilter;
            const tagMatch = tagFilter.trim() === '' || (asset.tags && asset.tags.some(tag => tag.toLowerCase().includes(tagFilter.toLowerCase().trim())));
            return searchMatch && typeMatch && uploaderMatch && tagMatch;
        });

        return {
            filteredFiles: filtered,
            uniqueTypes: Array.from(types),
            uniqueUploaders: Array.from(uploaders),
        };
    }, [assets, searchQuery, fileTypeFilter, uploaderFilter, tagFilter]);

    const getFileIcon = (fileType: string) => {
        if (fileType.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
        if (fileType.includes('word')) return <FileText className="h-6 w-6 text-blue-500" />;
        if (fileType.includes('presentation') || fileType.includes('powerpoint')) return <FileText className="h-6 w-6 text-orange-500" />;
        return <FileText className="h-6 w-6 text-muted-foreground" />;
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Uploaded Files</CardTitle>
                            <CardDescription>Documents and other files in your library.</CardDescription>
                        </div>
                        <Button onClick={() => setIsUploadSheetOpen(true)}>
                            <UploadCloud className="mr-2 h-4 w-4" /> Upload File
                        </Button>
                    </div>
                    <div className="flex items-center gap-2 pt-4">
                        <div className="w-full max-w-xs relative">
                            <Input
                                id="search-files"
                                name="search"
                                placeholder="Search by name ..."
                                className="pl-8"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                        <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All File Types</SelectItem>
                                {uniqueTypes.map(type => (
                                    <SelectItem key={type} value={type}>{type}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={uploaderFilter} onValueChange={setUploaderFilter}>
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Filter by uploader" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Uploaders</SelectItem>
                                {uniqueUploaders.map(uploader => (
                                    <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="w-full max-w-xs relative">
                            <Input
                                id="tag-filter"
                                name="tag-filter"
                                placeholder="Filter by tag ..."
                                className="pl-8"
                                value={tagFilter}
                                onChange={(e) => setTagFilter(e.target.value)}
                            />
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Type</TableHead>
                                <TableHead>File Name</TableHead>
                                <TableHead>Size</TableHead>
                                <TableHead>Upload Date</TableHead>
                                <TableHead>Uploaded By</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredFiles.map(asset => (
                                <TableRow key={asset.id}>
                                    <TableCell>{getFileIcon(asset.type)}</TableCell>
                                    <TableCell className="font-medium">{asset.name}</TableCell>
                                    <TableCell>{formatBytes(asset.size)}</TableCell>
                                    <TableCell>{format(asset.uploadedAt, 'PP')}</TableCell>
                                    <TableCell>{asset.uploadedBy}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem><Download className="mr-2 h-4 w-4" /> Download</DropdownMenuItem>
                                                <DropdownMenuItem className="text-destructive focus:text-destructive"><Trash2 className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    {filteredFiles.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground">
                            No files found matching your criteria.
                        </div>
                    )}
                </CardContent>
            </Card>
            <UploadFileSheet open={isUploadSheetOpen} onOpenChange={setIsUploadSheetOpen} onSave={onSave} />
        </>
    );
};

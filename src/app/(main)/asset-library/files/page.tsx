'use client';

import { useState, useMemo } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { Search, MoreHorizontal, UploadCloud, FileText, Download, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { formatBytes } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Import the shared components and types
import { FilesSection } from '../components';
import { Asset } from '../types';

// Dummy data - in a real app, this would come from a database/API
const dummyFiles: Asset[] = [
  { id: 'file1', name: 'compliance_guide.pdf', description: 'The official compliance guide for all employees.', alt: 'Compliance guide PDF', type: 'application/pdf', source: 'upload', size: 2300000, uploadedBy: 'Charlie', uploadedAt: new Date(2024, 5, 10), url: '#', duration: null, dimensions: null, tags: ['compliance', 'guide', 'hr'], isAiGenerated: false, exif: null },
  { id: 'file2', name: 'product_spec_sheet.docx', description: 'Detailed specification sheet for the new product.', alt: 'Product spec sheet', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', source: 'upload', size: 450000, uploadedBy: 'Alice', uploadedAt: new Date(2024, 5, 9), url: '#', duration: null, dimensions: null, tags: ['product', 'specs'], isAiGenerated: false, exif: null },
];

export default function FilesPage() {
    const [allFiles, setAllFiles] = useState(dummyFiles);
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');

    const { filteredFiles, uniqueTypes, uniqueUploaders } = useMemo(() => {
        const types = new Set<string>();
        const uploaders = new Set<string>();
        allFiles.forEach(asset => {
            types.add(asset.type);
            uploaders.add(asset.uploadedBy);
        });

        const filtered = allFiles.filter(asset => {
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
    }, [allFiles, searchQuery, fileTypeFilter, uploaderFilter, tagFilter]);

    const handleSaveGeneratedAsset = (newAsset: Asset) => {
        setAllFiles(prevAssets => [newAsset, ...prevAssets]);
    };

    const getFileIcon = (fileType: string) => {
        if (fileType.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
        if (fileType.includes('word')) return <FileText className="h-6 w-6 text-blue-500" />;
        if (fileType.includes('presentation') || fileType.includes('powerpoint')) return <FileText className="h-6 w-6 text-orange-500" />;
        return <FileText className="h-6 w-6 text-muted-foreground" />;
    };

    const AssetActions = ({ asset }: { asset: Asset }) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem>
                    <Download className="mr-2 h-4 w-4" /> Download
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    return (
        <div className=" flex flex-col border rounded-lg mt-8 pb-7 ">
            {/* Header */}
            <div className="pt-3 px-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-semibold">Uploaded Files</h2>
                        <p className="text-sm text-muted-foreground">Documents and other files in your library.</p>
                    </div>
                    <Button onClick={() => {/* Open upload modal */}}>
                        <UploadCloud className="mr-2 h-4 w-4" /> Upload File
                    </Button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-auto px-8 py-6">
                {/* Filters */}
                <div className="flex items-center gap-3 mb-6">
                    <div className=" max-w-sm relative">
                        <Input
                            placeholder="Search by name..."
                            className="pl-8"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                    <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="All File Types" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All File Types</SelectItem>
                            {uniqueTypes.map(type => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={uploaderFilter} onValueChange={setUploaderFilter}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="All Uploaders" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Uploaders</SelectItem>
                            {uniqueUploaders.map(uploader => (
                                <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <div className="w-80 max-w-sm relative">
                        <Input
                            placeholder="Filter by tag..."
                            className="pl-8"
                            value={tagFilter}
                            onChange={(e) => setTagFilter(e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                </div>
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
                                    <AssetActions asset={asset} />
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                {filteredFiles.length === 0 && (
                    <div className="text-center py-5 text-muted-foreground">
                        No files found matching your criteria.
                    </div>
                )}
            </div>
        </div>
    );
}
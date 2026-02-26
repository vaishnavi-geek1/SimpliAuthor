'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Eye, Trash2, MoreHorizontal, Play, Download, FileText, UploadCloud, Sparkles, LayoutGrid, List } from 'lucide-react';
import { format } from 'date-fns';
import { formatBytes } from '@/lib/utils';
import { Asset } from '../types';

type ViewType = 'grid' | 'table';

const formatDuration = (seconds: number | null) => {
    if (seconds === null) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

interface AssetSectionProps {
    title: string;
    description: string;
    assets: Asset[];
    type: 'image' | 'video' | 'file';
    onAssetClick: (asset: Asset) => void;
    onGenerateClick?: () => void;
    onUploadClick?: () => void;
}

export const AssetSection = ({ title, description, assets, type, onAssetClick, onGenerateClick, onUploadClick }: AssetSectionProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [view, setView] = useState<ViewType>('table');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');

    const { filteredAssets, uniqueTypes, uniqueUploaders } = useMemo(() => {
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
            const tagMatch = tagFilter.trim() === '' || asset.tags.some(tag => tag.toLowerCase().includes(tagFilter.toLowerCase().trim()));
            return searchMatch && typeMatch && uploaderMatch && tagMatch;
        });

        return {
            filteredAssets: filtered,
            uniqueTypes: Array.from(types),
            uniqueUploaders: Array.from(uploaders),
        };
    }, [assets, searchQuery, fileTypeFilter, uploaderFilter, tagFilter]);

    const getFileIcon = (fileType: string) => {
        if (fileType.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
        if (fileType.includes('word')) return <FileText className="h-6 w-6 text-blue-500" />;
        if (fileType.includes('presentation') || fileType.includes('powerpoint')) return <FileText className="h-6 w-6 text-orange-500" />;
        return <FileText className="h-6 w-6 text-muted-foreground" />;
    }

    const getImageAlt = (asset: Asset, context: 'grid' | 'table') => {
        if (asset.alt && asset.alt.trim()) return asset.alt.trim();
        const rawName = asset.name || '';
        const withoutExt = rawName.replace(/\.[^/.]+$/, '');
        const pretty = withoutExt.replace(/[-_]+/g, ' ').trim();
        const base = pretty || 'image asset';
        const prefix = context === 'grid' ? 'Image thumbnail of' : 'Image of';
        return `${prefix} ${base}`;
    };

    const handleRowClick = (asset: Asset) => {
        if (type === 'image' || type === 'video') {
            onAssetClick(asset);
        }
    };

    const imageColumns = [
        { key: 'thumbnail', label: 'Thumbnail' },
        { key: 'name', label: 'File Name' },
        { key: 'uploadedAt', label: 'Upload Date' },
        { key: 'uploadedBy', label: 'Uploaded By' },
    ];
    const videoColumns = [
        { key: 'preview', label: 'Preview' },
        { key: 'name', label: 'File Name' },
        { key: 'duration', label: 'Duration' },
        { key: 'uploadedAt', label: 'Upload Date' },
        { key: 'uploadedBy', label: 'Uploaded By' },
    ];
    const fileColumns = [
        { key: 'icon', label: 'Type' },
        { key: 'name', label: 'File Name' },
        { key: 'size', label: 'Size' },
        { key: 'uploadedAt', label: 'Upload Date' },
        { key: 'uploadedBy', label: 'Uploaded By' },
    ];
    const columns = type === 'image' ? imageColumns : type === 'video' ? videoColumns : fileColumns;

    const AssetActions = ({ asset }: { asset: Asset }) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Open asset actions menu"
                    title="Open asset actions menu"
                >
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleRowClick(asset); }}>
                    {(type === 'image' || type === 'video') && <><Eye className="mr-2 h-4 w-4" /> View Details</>}
                    {type === 'file' && <><Download className="mr-2 h-4 w-4" /> Download</>}
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                        {onUploadClick && (
                            <Button variant="outline" onClick={onUploadClick}>
                                <UploadCloud className="mr-2 h-4 w-4" />
                                Upload {type.charAt(0).toUpperCase() + type.slice(1)}
                            </Button>
                        )}
                        {onGenerateClick && (
                            <Button onClick={onGenerateClick}>
                                <Sparkles className="mr-2 h-4 w-4" />
                                Generate {type === 'image' ? 'Image' : 'Video'}
                            </Button>
                        )}
                        {(type === 'image' || type === 'video') && (
                            <div className="flex items-center gap-1 rounded-md p-1">
                                <Button
                                    variant={view === 'grid' ? 'secondary' : 'outline'}
                                    size="sm"
                                    onClick={() => setView('grid')}
                                    className="h-10 px-3"
                                    aria-label={`Show ${type} assets in grid view`}
                                    aria-pressed={view === 'grid'}
                                    title="Grid view"
                                >
                                    <LayoutGrid className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant={view === 'table' ? 'secondary' : 'outline'}
                                    size="sm"
                                    onClick={() => setView('table')}
                                    className="h-10 px-3"
                                    aria-label={`Show ${type} assets in table view`}
                                    aria-pressed={view === 'table'}
                                    title="Table view"
                                >
                                    <List className="h-4 w-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2 pt-4">
                    <div className="w-full max-w-xs relative">
                        <Input
                            id="search-assets"
                            name="search"
                            placeholder="Search by name"
                            aria-label={`Search ${type} assets by name`}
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
                            <SelectItem value="all">All Types</SelectItem>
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
                            placeholder="Filter by tag"
                            aria-label={`Filter ${type} assets by tag`}
                            className="pl-8"
                            value={tagFilter}
                            onChange={(e) => setTagFilter(e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {view === 'table' || type === 'file' ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                {columns.map(col => <TableHead key={col.key}>{col.label}</TableHead>)}
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredAssets.map(asset => (
                                <TableRow key={asset.id} className={(type === 'image' || type === 'video') ? 'cursor-pointer' : ''} onClick={() => handleRowClick(asset)}>
                                    {columns.map(col => (
                                        <TableCell key={`${asset.id}-${col.key}`}>
                                            {
                                                col.key === 'thumbnail' && asset.type.startsWith('image') ? <Image src={asset.url} alt={getImageAlt(asset, 'table')} width={64} height={64} className="rounded-md object-cover w-16 h-16" /> :
                                                    col.key === 'preview' && asset.type.startsWith('video') ? <div className="w-24 h-16 bg-slate-800 rounded-md flex items-center justify-center"><Play className="h-6 w-6 text-white" /></div> :
                                                        col.key === 'icon' ? getFileIcon(asset.type) :
                                                            col.key === 'size' ? formatBytes(asset.size) :
                                                                col.key === 'duration' ? formatDuration(asset.duration) :
                                                                    col.key === 'uploadedAt' ? format(asset.uploadedAt, 'PP') :
                                                                        (asset as any)[col.key]
                                            }
                                        </TableCell>
                                    ))}
                                    <TableCell className="text-right">
                                        <AssetActions asset={asset} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredAssets.map(asset => (
                            <Card key={asset.id} className="group cursor-pointer" onClick={() => handleRowClick(asset)}>
                                <div className="relative aspect-video">
                                    {type === 'image' ? (
                                        <Image src={asset.url} alt={getImageAlt(asset, 'grid')} fill className="object-cover rounded-t-lg" />
                                    ) : (
                                        <div className="w-full h-full bg-slate-800 rounded-t-lg flex items-center justify-center"><Play className="h-8 w-8 text-white" /></div>
                                    )}
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <AssetActions asset={asset} />
                                    </div>
                                </div>
                                <CardFooter className="p-3">
                                    <p className="text-sm font-medium truncate" title={asset.name}>{asset.name}</p>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
                {filteredAssets.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                        No assets found matching your search.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

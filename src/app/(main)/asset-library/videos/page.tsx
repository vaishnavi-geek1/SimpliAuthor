'use client';

import { useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { Search, MoreHorizontal, UploadCloud, Wand2, LayoutGrid, List, Play } from 'lucide-react';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Import the shared components and types
import { VideoDetailsSlider, UploadVideoSheet } from '../components';
import { Asset } from '../types';

// Dummy data - in a real app, this would come from a database/API
const dummyVideos: Asset[] = [
  { id: 'vid1', name: 'onboarding_tutorial.mp4', description: 'A complete walkthrough of the onboarding process for new users.', alt: 'Onboarding tutorial video', type: 'video/mp4', source: 'upload', size: 55000000, uploadedBy: 'Bob', uploadedAt: new Date(2024, 5, 12), url: 'https://storage.googleapis.com/web-dev-assets/video-and-source-tags/chrome.mp4', duration: 365, dimensions: {width: 1920, height: 1080}, tags: ['tutorial', 'onboarding'], isAiGenerated: false, exif: null },
  { id: 'vid2', name: 'ai_explainer.mp4', description: 'An AI-generated explainer video about our latest feature.', alt: 'AI explainer video', type: 'video/mp4', source: 'ai', size: 72000000, uploadedBy: 'AI Generator', uploadedAt: new Date(2024, 5, 11), url: 'https://storage.googleapis.com/web-dev-assets/video-and-source-tags/chrome.mp4', duration: 122, dimensions: {width: 1920, height: 1080}, tags: ['ai', 'feature'], isAiGenerated: true, exif: null },
];

type ViewType = 'grid' | 'table';

const formatDuration = (seconds: number | null) => {
    if (seconds === null) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export default function VideosPage() {
    const [allVideos, setAllVideos] = useState(dummyVideos);
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const [isVideoSliderOpen, setIsVideoSliderOpen] = useState(false);
    const [isUploadVideoSheetOpen, setIsUploadVideoSheetOpen] = useState(false);
    const [view, setView] = useState<ViewType>('table');
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');
    const [activeTab, setActiveTab] = useState('uploaded');

    const { filteredAssets, uniqueTypes, uniqueUploaders } = useMemo(() => {
        const types = new Set<string>();
        const uploaders = new Set<string>();
        allVideos.forEach(asset => {
            types.add(asset.type);
            uploaders.add(asset.uploadedBy);
        });

        const filtered = allVideos.filter(asset => {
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
    }, [allVideos, searchQuery, fileTypeFilter, uploaderFilter, tagFilter]);

    const handleAssetClick = (asset: Asset) => {
        setSelectedAsset(asset);
        setIsVideoSliderOpen(true);
    };

    const handleSaveAsset = (updatedAsset: Asset) => {
        setAllVideos(prevAssets => 
            prevAssets.map(asset => 
                asset.id === updatedAsset.id ? updatedAsset : asset
            )
        );
    };

    const handleSaveGeneratedAsset = (newAsset: Asset) => {
        setAllVideos(prevAssets => [newAsset, ...prevAssets]);
    };

    const uploadedVideos = filteredAssets.filter(a => a.source === 'upload');

    const AssetActions = ({ asset }: { asset: Asset }) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAssetClick(asset); }}>
                    View Details
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive">
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    return (
        <div className="h-full flex flex-col">
            {/* Tabs and Content */}
            <div className="flex-1 overflow-auto px-8 py-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="mb-1">
                        <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground w-auto mb-6">
                            <TabsTrigger value="uploaded" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <UploadCloud className="h-4 w-4 mr-2" />
                                Uploaded
                            </TabsTrigger>
                            <TabsTrigger value="ai" disabled className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <Wand2 className="h-4 w-4 mr-2" />
                                AI Generated (Coming Soon)
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="uploaded" className="mt-0">
                        <div className="border rounded-lg px-4 sm:px-8 pt-2 pb-7 max-w-[calc(100%-60px)]">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold mb-1">Uploaded Videos</h2>
                                    <p className="text-sm text-muted-foreground">Videos uploaded manually by your team.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button onClick={() => setIsUploadVideoSheetOpen(true)} className="w-full sm:w-auto">
                                        <UploadCloud className="mr-2 h-4 w-4" />
                                        Upload Video
                                    </Button>
                                    
                                    <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                                        <Button
                                            variant={view === 'grid' ? 'secondary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setView('grid')}
                                            className="h-8 px-3"
                                        >
                                            <LayoutGrid className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant={view === 'table' ? 'secondary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setView('table')}
                                            className="h-8 px-3"
                                        >
                                            <List className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                            
                            
                            {/* Filters */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
                                <div className="w-full sm:w-80 relative">
                                    <Input 
                                        placeholder="Search by name..." 
                                        className="pl-8"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                                <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                                    <SelectTrigger className="w-full sm:w-[140px]">
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        {uniqueTypes.map(type => (
                                            <SelectItem key={type} value={type}>{type}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={uploaderFilter} onValueChange={setUploaderFilter}>
                                    <SelectTrigger className="w-full sm:w-[150px]">
                                        <SelectValue placeholder="All Uploaders" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Uploaders</SelectItem>
                                        {uniqueUploaders.map(uploader => (
                                            <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <div className="w-full sm:w-80 relative">
                                    <Input 
                                        placeholder="Filter by tag..." 
                                        className="pl-8"
                                        value={tagFilter}
                                        onChange={(e) => setTagFilter(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                            
                            {view === 'table' ? (
                            <div className="overflow-x-auto">
                                <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-20">Preview</TableHead>
                                        <TableHead className="flex-1 ">File Name</TableHead>
                                        <TableHead className="w-20">Duration</TableHead>
                                        <TableHead className="w-30">Upload Date</TableHead>
                                        <TableHead className="w-30">Uploaded By</TableHead>
                                        <TableHead className="text-right w-20">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {uploadedVideos.map(asset => (
                                        <TableRow key={asset.id} className="cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                            <TableCell>
                                                <div className="w-24 h-16 bg-slate-800 rounded-md flex items-center justify-center">
                                                    <Play className="h-6 w-6 text-white"/>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-medium">{asset.name}</TableCell>
                                            <TableCell>{formatDuration(asset.duration)}</TableCell>
                                            <TableCell>{format(asset.uploadedAt, 'PP')}</TableCell>
                                            <TableCell>{asset.uploadedBy}</TableCell>
                                            <TableCell className="text-right">
                                                <AssetActions asset={asset} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                                </Table>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pl-7">
                                {uploadedVideos.map(asset => (
                                    <div key={asset.id} className="group cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                        <div className="relative aspect-video rounded-lg overflow-hidden border">
                                            <div className="w-full h-full bg-slate-800 rounded-lg flex items-center justify-center">
                                                <Play className="h-8 w-8 text-white"/>
                                            </div>
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <AssetActions asset={asset} />
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                        {uploadedVideos.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                No uploaded videos found matching your search.
                            </div>
                        )}
                        </div>
                    </TabsContent>
                    
                    <TabsContent value="ai" className="mt-0">
                        <div className="px-8 pb-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold mb-1">AI Generated Videos</h2>
                                    <p className="text-sm text-muted-foreground">Videos created using AI generation tools.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button disabled>
                                        <Wand2 className="mr-2 h-4 w-4" />
                                        Generate Video (Coming Soon)
                                    </Button>
                                    
                                    <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                                        <Button
                                            variant={view === 'grid' ? 'secondary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setView('grid')}
                                            className="h-8 px-3"
                                        >
                                            <LayoutGrid className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant={view === 'table' ? 'secondary' : 'ghost'}
                                            size="sm"
                                            onClick={() => setView('table')}
                                            className="h-8 px-3"
                                        >
                                            <List className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Filters */}
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-80 relative">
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
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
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
                                <div className="w-80 relative">
                                    <Input 
                                        placeholder="Filter by tag..." 
                                        className="pl-8"
                                        value={tagFilter}
                                        onChange={(e) => setTagFilter(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        </div>
                        
                        <div className="text-center py-12 text-muted-foreground">
                            <Wand2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <h3 className="text-lg font-medium mb-2">AI Generation Coming Soon</h3>
                            <p className="text-sm">AI-powered video generation will be available in a future update.</p>
                        </div>
                    </TabsContent>
                    
                </Tabs>
            </div>
            
            {/* Modals */}
            <VideoDetailsSlider 
                asset={selectedAsset} 
                open={isVideoSliderOpen} 
                onOpenChange={setIsVideoSliderOpen} 
                onSave={handleSaveAsset}
            />
            <UploadVideoSheet
                open={isUploadVideoSheetOpen}
                onOpenChange={setIsUploadVideoSheetOpen}
                onSave={handleSaveGeneratedAsset}
            />
        </div>
    );
}
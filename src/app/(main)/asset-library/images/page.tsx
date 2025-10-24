'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Search, MoreHorizontal, UploadCloud, Database, Wand2, LayoutGrid, List } from 'lucide-react';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Import the shared components and types
import { ImageDetailsSlider, UploadImageSheet } from '../components';
import { Asset } from '../types';

// Dummy data - in a real app, this would come from a database/API
const dummyImages: Asset[] = [
  { id: 'img1', name: 'product_shot_1.png', description: 'A close-up shot of the new product, highlighting its main features.', alt: 'New product on a clean background', type: 'image/png', source: 'upload', size: 1200000, uploadedBy: 'Alice', uploadedAt: new Date(2024, 5, 15), url: 'https://picsum.photos/seed/img1/800/600', duration: null, dimensions: { width: 800, height: 600 }, tags: ['product', 'marketing'], isAiGenerated: false, exif: { camera: 'Canon EOS R5', exposure: '1/125s at f/2.8', iso: 100, focalLength: '50mm' } },
  { id: 'img2', name: 'marketing_banner_ai.jpg', description: 'AI-generated abstract banner for the summer marketing campaign.', alt: 'Abstract colorful banner', type: 'image/jpeg', source: 'ai', size: 850000, uploadedBy: 'AI Generator', uploadedAt: new Date(2024, 5, 14), url: 'https://picsum.photos/seed/img2/1200/400', duration: null, dimensions: { width: 1200, height: 400 }, tags: ['banner', 'abstract'], isAiGenerated: true, exif: null },
  { id: 'img3', name: 'stock_photo_workspace.jpg', description: 'A modern office workspace with a laptop and coffee.', alt: 'Modern office desk', type: 'image/jpeg', source: 'stock', size: 2100000, uploadedBy: 'Stock Library', uploadedAt: new Date(2024, 5, 13), url: 'https://picsum.photos/seed/img3/800/600', duration: null, dimensions: { width: 800, height: 600 }, tags: ['office', 'desk', 'tech'], isAiGenerated: false, exif: { camera: 'Sony A7 IV', exposure: '1/250s at f/4.0', iso: 400, focalLength: '35mm' } },
];

type ViewType = 'grid' | 'table';

export default function ImagesPage() {
    const [allImages, setAllImages] = useState(dummyImages);
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const [isImageSliderOpen, setIsImageSliderOpen] = useState(false);
    const [isUploadImageSheetOpen, setIsUploadImageSheetOpen] = useState(false);
    const [view, setView] = useState<ViewType>('table');
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');
    const [activeTab, setActiveTab] = useState('uploaded');

    const { filteredAssets, uniqueTypes, uniqueUploaders } = useMemo(() => {
        const types = new Set<string>();
        const uploaders = new Set<string>();
        allImages.forEach(asset => {
            types.add(asset.type);
            uploaders.add(asset.uploadedBy);
        });

        const filtered = allImages.filter(asset => {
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
    }, [allImages, searchQuery, fileTypeFilter, uploaderFilter, tagFilter]);

    const handleAssetClick = (asset: Asset) => {
        setSelectedAsset(asset);
        setIsImageSliderOpen(true);
    };

    const handleSaveAsset = (updatedAsset: Asset) => {
        setAllImages(prevAssets => 
            prevAssets.map(asset => 
                asset.id === updatedAsset.id ? updatedAsset : asset
            )
        );
    };

    const handleSaveGeneratedAsset = (newAsset: Asset) => {
        setAllImages(prevAssets => [newAsset, ...prevAssets]);
    };

    const uploadedImages = filteredAssets.filter(a => a.source === 'upload');
    const stockImages = filteredAssets.filter(a => a.source === 'stock');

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
            <div className="flex-1 overflow-auto px-4">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="pt-6 pb-2">
                        <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground w-auto mb-6">
                            <TabsTrigger value="uploaded" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <UploadCloud className="h-4 w-4 mr-2" />
                                Uploaded
                            </TabsTrigger>
                            <TabsTrigger value="stock" disabled className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <Database className="h-4 w-4 mr-2" />
                                Stock Images (Coming Soon)
                            </TabsTrigger>
                            <TabsTrigger value="ai" disabled className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <Wand2 className="h-4 w-4 mr-2" />
                                AI Generated (Coming Soon)
                            </TabsTrigger>
                        </TabsList>
                    </div>
                    <TabsContent value="uploaded" className="mt-0 border rounded-lg">
                        <div className="px-6 pt-4">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold mb-1">Uploaded Images</h2>
                                    <p className="text-sm text-muted-foreground">Images uploaded manually by your team.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button onClick={() => setIsUploadImageSheetOpen(true)}>
                                        <UploadCloud className="mr-2 h-4 w-4" />
                                        Upload Image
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
                                <div className="w-78 relative">
                                    <Input 
                                        placeholder="Search by name..." 
                                        className="pl-8"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                                <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                                    <SelectTrigger className="w-[135px]">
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
                        
                        {view === 'table' ? (
                            <div className="px-8 pb-8">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-10">Thumbnail</TableHead>
                                            <TableHead className="flex-1 w-10">File Name</TableHead>
                                            <TableHead className="w-32">Upload Date</TableHead>
                                            <TableHead className="w-32">Uploaded By</TableHead>
                                            <TableHead className="text-right w-16">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {uploadedImages.map(asset => (
                                            <TableRow key={asset.id} className="cursor-pointer hover:bg-muted/50" onClick={() => handleAssetClick(asset)}>
                                                <TableCell>
                                                    <Image src={asset.url} alt={asset.name} width={48} height={48} className="rounded-md object-cover w-12 h-12" />
                                                </TableCell>
                                                <TableCell className="font-medium">{asset.name}</TableCell>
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
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4 pl-7">
                                {uploadedImages.map(asset => (
                                    <div key={asset.id} className="group cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                        <div className="relative aspect-video rounded-lg overflow-hidden border">
                                            <Image src={asset.url} alt={asset.alt || asset.name} fill className="object-cover" />
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <AssetActions asset={asset} />
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                        {uploadedImages.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                No uploaded images found matching your search.
                            </div>
                        )}
                    </TabsContent>
                    
                    <TabsContent value="stock" className="mt-0">
                        <div className="px-8 pb-6">
                            <h2 className="text-xl font-semibold mb-2">Stock Images</h2>
                            <p className="text-sm text-muted-foreground mb-4">High-quality images from our stock library.</p>
                            
                            {/* Filters */}
                            <div className="flex items-center gap-2">
                                <div className="w-full max-w-xs relative">
                                    <Input 
                                        placeholder="Search by name..." 
                                        className="pl-8"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                                <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                                    <SelectTrigger className="w-[180px]">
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
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="All Uploaders" />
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
                                        placeholder="Filter by tag..." 
                                        className="pl-8"
                                        value={tagFilter}
                                        onChange={(e) => setTagFilter(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        </div>
                        
                        {view === 'table' ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Thumbnail</TableHead>
                                        <TableHead>File Name</TableHead>
                                        <TableHead>Upload Date</TableHead>
                                        <TableHead>Uploaded By</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {stockImages.map(asset => (
                                        <TableRow key={asset.id} className="cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                            <TableCell>
                                                <Image src={asset.url} alt={asset.name} width={64} height={64} className="rounded-md object-cover w-16 h-16" />
                                            </TableCell>
                                            <TableCell className="font-medium">{asset.name}</TableCell>
                                            <TableCell>{format(asset.uploadedAt, 'PP')}</TableCell>
                                            <TableCell>{asset.uploadedBy}</TableCell>
                                            <TableCell className="text-right">
                                                <AssetActions asset={asset} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {stockImages.map(asset => (
                                    <div key={asset.id} className="group cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                        <div className="relative aspect-video rounded-lg overflow-hidden border">
                                            <Image src={asset.url} alt={asset.alt || asset.name} fill className="object-cover" />
                                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <AssetActions asset={asset} />
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                        {stockImages.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                No stock images found matching your search.
                            </div>
                        )}
                    </TabsContent>
                    
                    <TabsContent value="ai" className="mt-0">
                        <div className="px-8 pb-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold mb-1">AI Generated Images</h2>
                                    <p className="text-sm text-muted-foreground">Images created using AI generation tools.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Button disabled>
                                        <Wand2 className="mr-2 h-4 w-4" />
                                        Generate Image (Coming Soon)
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
                                <div className="w-full max-w-sm relative">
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
                                <div className="w-full max-w-sm relative">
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
                            <p className="text-sm">AI-powered image generation will be available in a future update.</p>
                        </div>
                    </TabsContent>
                    
                </Tabs>
            </div>
            
            {/* Modals */}
            <ImageDetailsSlider 
                asset={selectedAsset} 
                open={isImageSliderOpen} 
                onOpenChange={setIsImageSliderOpen} 
                onSave={handleSaveAsset}
            />
            <UploadImageSheet 
                open={isUploadImageSheetOpen}
                onOpenChange={setIsUploadImageSheetOpen}
                onSave={handleSaveGeneratedAsset}
            />
        </div>
    );
}
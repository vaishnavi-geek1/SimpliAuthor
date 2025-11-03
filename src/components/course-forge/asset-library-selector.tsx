"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  CheckCircle,
  Database,
  UploadCloud,
  Wand2,
  LayoutGrid,
  List,
  Sparkles,
  Loader2,
  FolderOpen,
} from "lucide-react";
import { FileAsset } from "@/types/course";
import { Skeleton } from "../ui/skeleton";
import { cn, formatBytes } from "@/lib/utils";
import { ScrollArea } from "../ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { generateImage } from "@/ai/flows/generate-image";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "../ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "../ui/separator";
import { Label } from "../ui/label";
import { useFilesInfinite } from "@/hooks/use-files";

interface AssetLibrarySelectorProps {
  onSelectImage: (imageUrl: string) => void;
}

type ViewType = "grid" | "table";

const AssetSection = ({
  assets,
  onAssetClick,
  selectedAssetId,
  view,
}: {
  assets: FileAsset[];
  onAssetClick: (asset: FileAsset) => void;
  selectedAssetId: string | null;
  view: ViewType;
}) => {
  if (assets.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <FolderOpen className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-lg font-semibold">No Images Found</h3>
        <p className="mt-1 text-sm">There are no images in this category.</p>
      </div>
    );
  }

  if (view === "grid") {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {assets.map((asset) => (
          <Card
            key={asset.id}
            className={cn(
              "group cursor-pointer transition-all overflow-hidden",
              selectedAssetId === asset.id && "ring-2 ring-primary"
            )}
            onClick={() => onAssetClick(asset)}
          >
            <div className="relative aspect-square">
              <Image
                src={asset.url}
                alt={asset.name}
                fill
                className="object-cover"
              />
              {selectedAssetId === asset.id && (
                <div className="absolute inset-0 bg-primary/60 flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-primary-foreground" />
                </div>
              )}
            </div>
            <CardFooter className="p-2">
              <p className="text-xs font-medium truncate" title={asset.name}>
                {asset.name}
              </p>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[80px]">Thumbnail</TableHead>
          <TableHead>File Name</TableHead>
          <TableHead>Uploaded By</TableHead>
          <TableHead>Upload Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((asset) => (
          <TableRow
            key={asset.id}
            className={cn(
              "cursor-pointer",
              selectedAssetId === asset.id && "bg-muted"
            )}
            onClick={() => onAssetClick(asset)}
          >
            <TableCell>
              <Image
                src={asset.url}
                alt={asset.name}
                width={40}
                height={40}
                className="rounded-md object-cover w-10 h-10"
              />
            </TableCell>
            <TableCell className="font-medium">{asset.name}</TableCell>
            <TableCell>
              {/* {asset.source === 'upload' ? 'Current User' : 'N/A'} */}
              current user
            </TableCell>
            <TableCell>{format(new Date(asset.uploadedAt), "PP")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

const UploadImageDropdown = ({
  onUpload,
}: {
  onUpload: (file: File) => void;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button>
          <UploadCloud className="mr-2 h-4 w-4" /> Upload Image
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => inputRef.current?.click()}>
          From Device
          <input
            type="file"
            ref={inputRef}
            className="hidden"
            onChange={handleFileChange}
            accept="image/*"
          />
        </DropdownMenuItem>
        <DropdownMenuItem disabled>From Google Drive</DropdownMenuItem>
        <DropdownMenuItem disabled>From OneDrive</DropdownMenuItem>
        <DropdownMenuItem disabled>From Dropbox</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export function AssetLibrarySelector({
  onSelectImage,
}: AssetLibrarySelectorProps) {
  const [allAssets, setAllAssets] = useState<FileAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<FileAsset | null>(null);
  const [view, setView] = useState<ViewType>("grid");

  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const [typeFilter, setTypeFilter] = useState("all");
  const [uploaderFilter, setUploaderFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");

  const infinite = useFilesInfinite(10, "image", {
    //   contentTypeDetail: fileTypeFilter !== "all" ? fileTypeFilter : undefined,
    uploader: uploaderFilter !== "all" ? uploaderFilter : undefined,
    name: searchQuery || undefined,
    tag: tagFilter.trim() || undefined,
  });
  console.log(infinite);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    // const allFiles = await db.getAll('files');
    // const imageAssets = allFiles.filter(file => file.type.startsWith('image/'));
    // setAllAssets(imageAssets);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const { filteredAssets, uniqueTypes, uniqueUploaders, uniqueTags } =
    useMemo(() => {
      const types = new Set<string>();
      const uploaders = new Set<string>([
        "AI Generator",
        "Stock Library",
        "Current User",
      ]); // Mock
      const tags = new Set<string>();

      allAssets.forEach((asset) => {
        types.add(asset.type);
        if (asset.tags) asset.tags.forEach((tag) => tags.add(tag));
      });

      const filtered = allAssets.filter((asset) => {
        const searchMatch = asset.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const typeMatch = typeFilter === "all" || asset.type === typeFilter;
        // Uploader filter is mocked as we don't have real user data on assets yet
        const uploaderMatch = uploaderFilter === "all";
        const tagMatch =
          tagFilter === "all" || (asset.tags && asset.tags.includes(tagFilter));

        return searchMatch && typeMatch && uploaderMatch && tagMatch;
      });

      return {
        filteredAssets: filtered,
        uniqueTypes: Array.from(types),
        uniqueUploaders: Array.from(uploaders),
        uniqueTags: Array.from(tags),
      };
    }, [allAssets, searchQuery, typeFilter, uploaderFilter, tagFilter]);

  //   const uploadedImages = filteredAssets.filter(a => a.source === 'upload');
  //   const aiImages = filteredAssets.filter(a => a.source === 'ai');
  //   const stockImages = filteredAssets.filter(a => a.source === 'stock');

  const handleUpload = (file: File) => {
    const newAsset: FileAsset = {
      id: `upload_${crypto.randomUUID()}`,
      name: file.name,
      type: file.type,
      size: file.size,
      url: URL.createObjectURL(file),
      uploadedAt: new Date().toISOString(),
      // source: 'upload',
      tags: [],
    };
    setAllAssets((prev) => [newAsset, ...prev]);
    toast({
      title: "Image Uploaded",
      description: `${file.name} is now available in your library.`,
    });
  };

  //   const handleGenerateImage = async () => {
  //     if (!aiPrompt) return;
  //     setIsGenerating(true);
  //     try {
  //         const result = await generateImage({ prompt: aiPrompt });
  //         const newAsset: FileAsset = {
  //             id: `ai_${crypto.randomUUID()}`,
  //             name: `${aiPrompt.substring(0, 30).replace(/\s/g, '_')}.jpg`,
  //             type: 'image/jpeg',
  //             size: Math.floor(Math.random() * (2000000 - 500000) + 500000), // Mock size
  //             url: result.imageUrl,
  //             uploadedAt: new Date().toISOString(),
  //             source: 'ai',
  //             tags: [aiPrompt.split(' ')[0]],
  //         };
  //         setAllAssets(prev => [newAsset, ...prev]);
  //         setSelectedAsset(newAsset);
  //         setAiPrompt('');
  //         toast({ title: "Image Generated!" });
  //     } catch(e) {
  //         toast({ variant: 'destructive', title: "Generation Failed" });
  //     } finally {
  //         setIsGenerating(false);
  //     }
  //   }

  return (
    <div className="flex flex-col h-full pt-2">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-hidden h-full">
        <div className="md:col-span-2 flex flex-col h-full">
          <Tabs
            defaultValue="uploaded"
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-shrink-0 mb-4 pr-4 border-b pb-4">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <TabsList>
                    <TabsTrigger value="uploaded">
                      <UploadCloud className="mr-2 h-4 w-4" /> Uploaded
                    </TabsTrigger>
                    <TabsTrigger disabled value="stock">
                      <Database className="mr-2 h-4 w-4" /> Stock (Coming soon)
                    </TabsTrigger>
                    <TabsTrigger disabled value="ai">
                      <Wand2 className="mr-2 h-4 w-4" /> AI Generated (Coming
                      soon)
                    </TabsTrigger>
                  </TabsList>
                </div>
                <div className="flex items-center gap-1 rounded-md bg-muted p-1">
                  <Button
                    variant={view === "grid" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setView("grid")}
                    className="h-8 px-3"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={view === "table" ? "secondary" : "ghost"}
                    size="sm"
                    onClick={() => setView("table")}
                    className="h-8 px-3"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {uniqueTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={tagFilter} onValueChange={setTagFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by tag" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tags</SelectItem>
                    {uniqueTags.map((tag) => (
                      <SelectItem key={tag} value={tag}>
                        {tag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={uploaderFilter}
                  onValueChange={setUploaderFilter}
                >
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Filter by uploader" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Uploaders</SelectItem>
                    {uniqueUploaders.map((uploader) => (
                      <SelectItem key={uploader} value={uploader}>
                        {uploader}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <ScrollArea className="flex-1 mt-4 pr-4">
              {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="aspect-square" />
                  ))}
                </div>
              ) : (
                <>
                  <TabsContent value="uploaded">
                    <div className="flex justify-end mb-4">
                      <UploadImageDropdown onUpload={handleUpload} />
                    </div>
                    {/* <AssetSection assets={uploadedImages} onAssetClick={setSelectedAsset} selectedAssetId={selectedAsset?.id || null} view={view}/> */}
                  </TabsContent>
                  <TabsContent value="stock">
                    {/* <AssetSection assets={stockImages} onAssetClick={setSelectedAsset} selectedAssetId={selectedAsset?.id || null} view={view}/> */}
                  </TabsContent>
                  <TabsContent value="ai">
                    <div className="p-4 border rounded-lg mb-6 bg-muted/50">
                      <Label htmlFor="ai-prompt" className="font-semibold">
                        Generate a new image
                      </Label>
                      <div className="flex gap-2 mt-2">
                        <Textarea
                          id="ai-prompt"
                          value={aiPrompt}
                          onChange={(e) => setAiPrompt(e.target.value)}
                          placeholder='e.g., "A photorealistic cat wearing a wizard hat"'
                          rows={1}
                        />
                        <Button disabled={isGenerating}>
                          {isGenerating ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Sparkles className="mr-2 h-4 w-4" />
                          )}
                          Generate
                        </Button>
                      </div>
                    </div>
                    {/* <AssetSection assets={aiImages} onAssetClick={setSelectedAsset} selectedAssetId={selectedAsset?.id || null} view={view}/> */}
                  </TabsContent>
                </>
              )}
            </ScrollArea>
          </Tabs>
        </div>
        <div className="hidden md:block col-span-1 bg-muted/50 rounded-lg p-4 h-full overflow-y-auto">
          <h3 className="font-semibold mb-4">Image Details</h3>
          {selectedAsset ? (
            <div className="space-y-3">
              <div className="relative aspect-video rounded-lg overflow-hidden border">
                <Image
                  src={selectedAsset.url}
                  alt={selectedAsset.name}
                  fill
                  className="object-cover"
                />
              </div>
              <p className="text-sm font-semibold break-words">
                {selectedAsset.name}
              </p>
              <Separator />
              <div className="text-xs text-muted-foreground space-y-2">
                <div className="flex justify-between">
                  <span>File Type:</span>{" "}
                  <span className="font-medium text-foreground">
                    {selectedAsset.type}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>File Size:</span>{" "}
                  <span className="font-medium text-foreground">
                    {formatBytes(selectedAsset.size)}
                  </span>
                </div>
                {/* <div className="flex justify-between"><span>Dimensions:</span> <span className="font-medium text-foreground">{selectedAsset.dimensions ? `${selectedAsset.dimensions.width} x ${selectedAsset.dimensions.height}` : 'N/A'}</span></div>
                             <div className="flex justify-between"><span>Source:</span> <span className="font-medium text-foreground capitalize">{selectedAsset.source}</span></div> */}
                <div className="flex justify-between">
                  <span>Uploaded:</span>{" "}
                  <span className="font-medium text-foreground">
                    {format(new Date(selectedAsset.uploadedAt), "PP")}
                  </span>
                </div>
              </div>
              {selectedAsset.tags && selectedAsset.tags.length > 0 && (
                <div>
                  <Separator className="my-3" />
                  <h4 className="text-sm font-semibold mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedAsset.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-sm text-muted-foreground">
                Select an image to see details
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 flex-shrink-0 flex justify-end">
        <Button
          onClick={() => selectedAsset && onSelectImage(selectedAsset.url)}
          disabled={!selectedAsset}
        >
          Insert Image
        </Button>
      </div>
    </div>
  );
}

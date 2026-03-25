"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { FileAsset, User } from "@/types/course";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  LayoutGrid,
  List,
  MoreHorizontal,
  Trash2,
  AlertTriangle,
  UploadCloud,
  File as FileIcon,
  ImageIcon,
  VideoIcon,
  AudioWaveform,
  FileText,
  Copy,
  Download,
  Link as LinkIcon,
  Loader2,
  Edit,
  X,
  Search,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";
import { useCookie } from "@/hooks/use-cookie";
import { formatDistanceToNow, parseISO } from "date-fns";
import { formatBytes } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ViewType = "grid" | "table";

function GoogleDriveIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18.88 10.04 12 20.92 5.12 10.04H18.88z" />
      <path d="M5.12 10.04 8.56 4h6.88l3.44 6.04" />
      <path d="m12 20.92-3.44-6.04h6.88L12 20.92z" />
    </svg>
  );
}

function OneDriveIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18 17l-5.68-5.34a2 2 0 0 0-2.65 0L4 17" />
      <path d="M18 17l-5.68-5.34a2 2 0 0 0-2.65 0L4 17" />
      <path d="M13.2 2.09c.45-.2.95-.3 1.45-.3 2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4c0-.5.1-1 .3-1.45" />
      <path d="M13.2 2.09c.45-.2.95-.3 1.45-.3 2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4c0-.5.1-1 .3-1.45" />
      <path d="M17.3 6.29c.1.45.2.95.2 1.45 0 2.21-1.79 4-4 4s-4-1.79-4-4c0-.5.1-1 .2-1.45" />
    </svg>
  );
}

function renderFilePreview(file: FileAsset) {
  const fileType = file.type.split("/")[0];
  switch (fileType) {
    case "image":
      return (
        <Image src={file.url} alt={file.name} fill className="object-cover" />
      );
    case "video":
      return <VideoIcon className="w-10 h-10 text-muted-foreground" />;
    case "audio":
      return <AudioWaveform className="w-10 h-10 text-muted-foreground" />;
    case "text":
      return <FileText className="w-10 h-10 text-muted-foreground" />;
    case "application":
      if (file.type.includes("pdf"))
        return <FileIcon className="w-10 h-10 text-red-500" />;
      return <FileIcon className="w-10 h-10 text-muted-foreground" />;
    default:
      return <FileIcon className="w-10 h-10 text-muted-foreground" />;
  }
}

export default function FileLibraryPage() {
  const [files, setFiles] = useState<FileAsset[]>([]);
  const [view, setView] = useState<ViewType>("grid");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileToDelete, setFileToDelete] = useState<FileAsset | null>(null);
  const [user] = useCookie<User | null>("userData", null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUrlDialogOpen, setIsUrlDialogOpen] = useState(false);
  const [urlToUpload, setUrlToUpload] = useState("");
  const [isUrlUploading, setIsUrlUploading] = useState(false);

  const [editFile, setEditFile] = useState<FileAsset | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [currentTag, setCurrentTag] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("all");

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const { filteredFiles, uniqueFileTypes } = useMemo(() => {
    const allTypes = new Set<string>();
    files.forEach((file) => {
      const typeGroup = file.type.split("/")[0];
      if (typeGroup) allTypes.add(typeGroup);
    });

    const filtered = files.filter((file) => {
      const searchMatch =
        searchQuery.trim() === "" ||
        file.name.toLowerCase().includes(searchQuery.toLowerCase());

      const typeMatch =
        selectedType === "all" || file.type.startsWith(selectedType);

      return searchMatch && typeMatch;
    });

    return {
      filteredFiles: filtered,
      uniqueFileTypes: Array.from(allTypes),
    };
  }, [files, searchQuery, selectedType]);

  const handleFileUpload = async (uploadedFiles: FileList | null) => {
    if (!uploadedFiles || uploadedFiles.length === 0 || !user) return;
    setUploading(true);

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      const progress = ((i + 1) / uploadedFiles.length) * 100;
      setUploadProgress(progress);

      try {
        const fileDataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (error) => reject(error);
          reader.readAsDataURL(file);
        });

        const newFile: FileAsset = {
          id: crypto.randomUUID(),
          name: file.name,
          type: file.type,
          size: file.size,
          url: fileDataUrl,
          uploadedAt: new Date().toISOString(),
          tenantId: user.tenantId,
          tags: [],
        };
      } catch (error) {
        console.error("File upload failed:", error);
        toast({
          variant: "destructive",
          title: "Upload Error",
          description: `Could not upload ${file.name}.`,
        });
      }
    }

    setUploading(false);
    setUploadProgress(0);
    toast({
      title: "Upload Complete",
      description: `${uploadedFiles.length} file(s) have been added to your library.`,
    });
    fetchFiles();
  };

  const handleUrlUpload = async () => {
    if (!urlToUpload || !user) return;
    setIsUrlUploading(true);
    try {
      const response = await fetch(urlToUpload);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const blob = await response.blob();
      const fileName =
        urlToUpload.substring(urlToUpload.lastIndexOf("/") + 1) || "untitled";

      const fileDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });

      const newFile: FileAsset = {
        id: crypto.randomUUID(),
        name: fileName,
        type: blob.type,
        size: blob.size,
        url: fileDataUrl,
        uploadedAt: new Date().toISOString(),
        tenantId: user.tenantId,
        tags: [],
      };
      toast({
        title: "File Imported",
        description: `"${newFile.name}" has been added to your library.`,
      });
      fetchFiles();
    } catch (error) {
      console.error("URL upload failed:", error);
      toast({
        variant: "destructive",
        title: "Import Error",
        description:
          "Could not import the file from the URL. The server may be blocking requests.",
      });
    } finally {
      setIsUrlUploading(false);
      setIsUrlDialogOpen(false);
      setUrlToUpload("");
    }
  };

  const confirmDeleteFile = (file: FileAsset) => {
    setFileToDelete(file);
  };

  const handleDeleteFile = async () => {
    if (!fileToDelete) return;
    toast({
      title: "File Deleted",
      description: `"${fileToDelete.name}" has been permanently deleted.`,
    });
    setFileToDelete(null);
    fetchFiles();
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({
      title: "URL Copied!",
      description: "The file URL has been copied to your clipboard.",
    });
  };

  const handleDownload = (file: FileAsset) => {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditFile = (file: FileAsset) => {
    setEditFile({ ...file });
  };

  const handleSaveFile = async () => {
    if (!editFile) return;
    setNameError(null);
    if (!editFile.name.trim()) {
      setNameError("File name is required");
      return;
    }
    toast({
      title: "File Updated",
      description: "Your changes have been saved.",
    });
    setEditFile(null);
    setNameError(null);
    fetchFiles();
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && currentTag && editFile) {
      e.preventDefault();
      const newTags = [...(editFile.tags || []), currentTag];
      setEditFile({ ...editFile, tags: newTags });
      setCurrentTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    if (editFile) {
      const newTags = editFile.tags?.filter((tag) => tag !== tagToRemove);
      setEditFile({ ...editFile, tags: newTags });
    }
  };

  const FileActions = ({ file }: { file: FileAsset }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => handleEditFile(file)}>
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleDownload(file)}>
          <Download className="mr-2 h-4 w-4" />
          Download
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleCopyUrl(file.url)}>
          <Copy className="mr-2 h-4 w-4" />
          Copy URL
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive focus:text-destructive focus:bg-destructive/10"
          onClick={() => confirmDeleteFile(file)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const FilesGrid = () => (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
      {filteredFiles.map((file) => (
        <Card
          key={file.id}
          className="flex flex-col hover:shadow-md transition-shadow group"
        >
          <CardHeader className="p-0 relative aspect-square w-full bg-muted flex items-center justify-center">
            {renderFilePreview(file)}
            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <FileActions file={file} />
            </div>
          </CardHeader>
          <CardContent className="p-2 flex-grow">
            <p
              className="text-sm font-medium truncate w-full"
              title={file.name}
            >
              {file.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatBytes(file.size)}
            </p>
          </CardContent>
          {file.tags && file.tags.length > 0 && (
            <CardFooter className="p-2 flex flex-wrap gap-1">
              {file.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </CardFooter>
          )}
        </Card>
      ))}
    </div>
  );

  const FilesTable = () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12"></TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Size</TableHead>
          <TableHead>Tags</TableHead>
          <TableHead>Date Uploaded</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredFiles.map((file) => (
          <TableRow key={file.id}>
            <TableCell className="p-1">
              <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                {renderFilePreview(file)}
              </div>
            </TableCell>
            <TableCell className="font-medium">{file.name}</TableCell>
            <TableCell>
              <Badge variant="outline">{file.type}</Badge>
            </TableCell>
            <TableCell>{formatBytes(file.size)}</TableCell>
            <TableCell className="max-w-xs">
              <div className="flex flex-wrap gap-1">
                {file.tags?.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </TableCell>
            <TableCell>
              {formatDistanceToNow(parseISO(file.uploadedAt), {
                addSuffix: true,
              })}
            </TableCell>
            <TableCell className="text-right">
              <FileActions file={file} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
      {Array.from({ length: 16 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="p-0">
            <Skeleton className="aspect-square w-full" />
          </CardHeader>
          <CardFooter className="p-2 flex-col items-start space-y-1">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-1/2" />
          </CardFooter>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center justify-between mb-8 gap-4">
        <h1 className="text-3xl font-bold">File Library</h1>
        <div className="flex flex-wrap lg:flex-wrap xl:flex-nowrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-md  p-1">
            <Button
              variant={view === "grid" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("grid")}
              className="h-10 px-3"
            >
              <LayoutGrid />
            </Button>
            <Button
              variant={view === "table" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setView("table")}
              className="h-10 px-3"
            >
              <List />
            </Button>
          </div>

          <Dialog open={isUrlDialogOpen} onOpenChange={setIsUrlDialogOpen}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button>
                  <UploadCloud className="mr-2 h-4 w-4" /> Upload
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onSelect={() => fileInputRef.current?.click()}
                >
                  <UploadCloud className="mr-2 h-4 w-4" /> From Computer
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setIsUrlDialogOpen(true)}>
                  <LinkIcon className="mr-2 h-4 w-4" /> From URL
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem disabled>
                  <GoogleDriveIcon className="mr-2 h-4 w-4" /> Google Drive
                </DropdownMenuItem>
                <DropdownMenuItem disabled>
                  <OneDriveIcon className="mr-2 h-4 w-4" /> OneDrive
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Upload from URL</DialogTitle>
                <DialogDescription>
                  Enter the public URL of the file you want to import.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="url" className="text-right">
                    URL
                  </Label>
                  <Input
                    id="url"
                    value={urlToUpload}
                    onChange={(e) => setUrlToUpload(e.target.value)}
                    className="col-span-3"
                    placeholder="https://example.com/file.jpg"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsUrlDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleUrlUpload}
                  disabled={!urlToUpload || isUrlUploading}
                >
                  {isUrlUploading && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isUrlUploading ? "Importing..." : "Import"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files)}
          />
        </div>
      </div>

      <div className="flex items-center gap-4 mb-8">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by file name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All File Types</SelectItem>
            {uniqueFileTypes.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {uploading && (
        <Card className="mb-8">
          <CardContent className="p-6">
            <p className="mb-2 text-sm font-medium">Uploading files...</p>
            <Progress value={uploadProgress} />
          </CardContent>
        </Card>
      )}

      {loading ? (
        <LoadingSkeleton />
      ) : filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 text-center">
          <h2 className="text-xl font-semibold">
            {searchQuery || selectedType !== "all"
              ? "No Matching Files"
              : "Your Library is Empty"}
          </h2>
          <p className="text-muted-foreground mt-2">
            {searchQuery || selectedType !== "all"
              ? "Try adjusting your search or filters."
              : "Get started by uploading your first file."}
          </p>
          <Button
            className="mt-4"
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadCloud className="mr-2 h-4 w-4" />
            Upload from Computer
          </Button>
        </div>
      ) : view === "grid" ? (
        <FilesGrid />
      ) : (
        <FilesTable />
      )}

      <AlertDialog
        open={!!fileToDelete}
        onOpenChange={() => setFileToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the file "{fileToDelete?.name}". This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={handleDeleteFile}
            >
              Delete Forever
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={!!editFile} onOpenChange={(open) => {
        if (!open) {
          setEditFile(null);
          setNameError(null);
        }
      }}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit File</SheetTitle>
            <SheetDescription>
              Update the file's name and tags.
            </SheetDescription>
          </SheetHeader>
          {editFile && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="fileName">File Name</Label>
                <Input
                  id="fileName"
                  value={editFile.name}
                  onChange={(e) => {
                    setEditFile({ ...editFile, name: e.target.value });
                    if (nameError) setNameError(null);
                  }}
                  maxLength={255}
                  aria-invalid={!!nameError}
                  aria-describedby={nameError ? "file-name-error" : undefined}
                  className={nameError ? "border-destructive focus-visible:ring-destructive" : ""}
                />
                {nameError && (
                  <p id="file-name-error" className="text-sm text-red-700 font-semibold mt-1" role="alert">
                    {nameError}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="fileTags">Tags</Label>
                <Input
                  id="fileTags"
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="Type a tag and press Enter"
                />
                <div className="flex flex-wrap gap-2 pt-2">
                  {editFile.tags?.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      {tag}
                      <button
                        onClick={() => removeTag(tag)}
                        className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}
          <SheetFooter>
            <Button variant="outline" onClick={() => setEditFile(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveFile}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

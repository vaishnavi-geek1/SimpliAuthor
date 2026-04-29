import { useState } from "react";
import { AssetLibrarySelector } from "@/features/file-library/components/asset-library-selector";
import { Button } from "@/components/ui/button";
import { FileAsset } from "@/types/course";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface ImageLibraryProps {
  isAssetLibraryOpen: boolean;
  setIsAssetLibraryOpen: (open: boolean) => void;
  setNewCourseAssetURL: (url: string) => void;
  setNewCourseAssetId: (id: string) => void;
  type?: "image" | "video" | "document" | "audio";
}

export default function ImageLibrary({
  isAssetLibraryOpen,
  setIsAssetLibraryOpen,
  setNewCourseAssetURL,
  setNewCourseAssetId,
  type,
}: ImageLibraryProps) {
  const [selectedAsset, setSelectedAsset] = useState<FileAsset | null>(null);
  return (
    <Dialog open={isAssetLibraryOpen} onOpenChange={setIsAssetLibraryOpen}>
      <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0 overflow-hidden gap-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle>
            {type === "video" ? "Select Video from Asset Library" : type === "document" ? "Select Document from Asset Library" : type === "audio" ? "Select Audio from Asset Library" : "Select Image from Asset Library"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Browse and select assets from your library to use in your course content.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-hidden px-6">
          <AssetLibrarySelector
            onSelectImage={(image) => {
              setNewCourseAssetURL(image?.url || "");
              setNewCourseAssetId(image?.id || "");
              setIsAssetLibraryOpen(false);
            }}
            type={type}
            onSelectionChange={setSelectedAsset}
          />
        </div>
        <DialogFooter className="p-6 pt-2 border-t mt-auto">
          <div className="flex items-center gap-2">
            <Button
              onClick={() => {
                if (!selectedAsset) return;
                setNewCourseAssetURL(selectedAsset.url || "");
                setNewCourseAssetId(selectedAsset.id || "");
                setIsAssetLibraryOpen(false);
              }}
              disabled={!selectedAsset}
            >
              {type === "image" ? "Insert Image" : type === "video" ? "Insert Video" : type === "audio" ? "Insert Audio" : "Insert Document"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import { AssetLibrarySelector } from "@/components/course-forge/asset-library-selector";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ImageLibraryProps {
  isAssetLibraryOpen: boolean;
  setIsAssetLibraryOpen: (open: boolean) => void;
  setNewCourseAssetURL: (url: string) => void;
  setNewCourseAssetId: (id: string) => void;
  type?: "image" | "video" | "document";
}

export default function ImageLibrary({
  isAssetLibraryOpen,
  setIsAssetLibraryOpen,
  setNewCourseAssetURL,
  setNewCourseAssetId,
  type,
}: ImageLibraryProps) {
  return (
    <Dialog open={isAssetLibraryOpen} onOpenChange={setIsAssetLibraryOpen}>
      <DialogContent className="max-w-6xl h-[90vh]">
        <DialogHeader>
          <DialogTitle>Select Image from Asset Library</DialogTitle>
        </DialogHeader>
        <div className="h-full overflow-hidden">
          <AssetLibrarySelector
            onSelectImage={(image) => {
              setNewCourseAssetURL(image?.url || "");
              setNewCourseAssetId(image?.id || "");
              setIsAssetLibraryOpen(false);
            }}
            type={type}
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

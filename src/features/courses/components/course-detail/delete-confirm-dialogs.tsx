import { AlertTriangle } from "lucide-react";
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
import { Lesson } from "@/types/course";
import { PopulatedModule } from "../../hooks/use-course-detail";

interface DeleteConfirmDialogsProps {
  lessonToDelete: Lesson | null;
  moduleToDelete: PopulatedModule | null;
  isDeleting: boolean;
  onCancelLesson: () => void;
  onConfirmLesson: () => void;
  onCancelModule: () => void;
  onConfirmModule: () => void;
}

export const DeleteConfirmDialogs = ({
  lessonToDelete,
  moduleToDelete,
  isDeleting,
  onCancelLesson,
  onConfirmLesson,
  onCancelModule,
  onConfirmModule,
}: DeleteConfirmDialogsProps) => {
  return (
    <>
      {/* Lesson Delete Dialog */}
      <AlertDialog
        open={!!lessonToDelete}
        onOpenChange={(open) => !open && onCancelLesson()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the lesson "{lessonToDelete?.title}".
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={onConfirmLesson}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting ..." : "Delete Forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Module Delete Dialog */}
      <AlertDialog
        open={!!moduleToDelete}
        onOpenChange={(open) => !open && onCancelModule()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="text-destructive" /> Are you sure?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the module "{moduleToDelete?.title}".
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={onConfirmModule}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting ..." : "Delete Forever"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

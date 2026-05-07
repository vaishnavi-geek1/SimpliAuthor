import React from "react";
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

export interface EditorDialogsProps {
    blockToDelete: { id: string; serverId?: string } | null;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    showExitDialog: boolean;
    onCancelExit: () => void;
    onConfirmExit: () => void;
}

export const EditorDialogs = React.memo(({
    blockToDelete,
    onCancelDelete,
    onConfirmDelete,
    showExitDialog,
    onCancelExit,
    onConfirmExit,
}: EditorDialogsProps) => {
    return (
        <>
            <AlertDialog
                open={!!blockToDelete}
                onOpenChange={(open) => !open && onCancelDelete()}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive" /> Confirm Delete
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the
                            block
                            {blockToDelete?.serverId
                                ? " from the server"
                                : " from the editor"}
                            .
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={onCancelDelete}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={onConfirmDelete}
                        >
                            Delete Forever
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <AlertDialog open={showExitDialog} onOpenChange={(open) => !open && onCancelExit()}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive" /> Unsaved Changes
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            You have unsaved changes. Are you sure you want to leave this
                            page? All unsaved changes will be lost.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={onCancelExit}>Stay</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={onConfirmExit}
                        >
                            Leave Anyway
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
});

EditorDialogs.displayName = "EditorDialogs";

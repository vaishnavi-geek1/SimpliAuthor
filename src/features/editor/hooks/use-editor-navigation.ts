import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export const useEditorNavigation = (isDirty: boolean, backUrl: string) => {
    const router = useRouter();
    const [showExitDialog, setShowExitDialog] = useState(false);

    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = "";
                return "";
            }
        };
        if (isDirty) {
            window.addEventListener("beforeunload", handleBeforeUnload);
        } else {
            window.removeEventListener("beforeunload", handleBeforeUnload);
        }
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    const handleBack = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
        e.preventDefault();
        if (isDirty) {
            setShowExitDialog(true);
        } else {
            router.push(backUrl);
        }
    };

    const confirmExit = () => {
        setShowExitDialog(false);
        router.push(backUrl);
    };

    const cancelExit = () => {
        setShowExitDialog(false);
    };

    return {
        showExitDialog,
        handleBack,
        confirmExit,
        cancelExit,
    };
};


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
import { AlertTriangle, Ban } from "lucide-react";

interface LowCreditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    type: "warn" | "block";
    balance: number;
}

export function LowCreditModal({
    isOpen,
    onClose,
    onConfirm,
    type,
    balance,
}: LowCreditModalProps) {
    const isWarn = type === "warn";

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        {isWarn ? (
                            <>
                                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                                Low Credits Warning
                            </>
                        ) : (
                            <>
                                <Ban className="h-5 w-5 text-red-500" />
                                Insufficient Credits
                            </>
                        )}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="pt-2">
                        {isWarn ? (
                            <span>
                                You’re almost out of AI credits. Only <strong>${balance > 1 ? balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : (Math.floor(balance * 1000000) / 1000000).toFixed(6)}</strong> left. Top up now to keep creating without limits.
                            </span>
                        ) : (
                            <span>
                                Your AI balance has reached $0.00. Add additional credits to restore AI access. Need help? Contact <a href="mailto:support@simpliauthor.com" className="text-primary hover:underline">support@simpliauthor.com</a>.
                            </span>
                        )}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    {isWarn ? (
                        <>
                            <AlertDialogCancel onClick={onClose}>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={onConfirm}>Continue</AlertDialogAction>
                        </>
                    ) : (
                        <AlertDialogAction onClick={onClose}>Close</AlertDialogAction>
                    )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

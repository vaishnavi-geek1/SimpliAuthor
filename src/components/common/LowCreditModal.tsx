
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
                                Your AI credits are low (<strong>${(Math.floor(balance * 1000000) / 1000000).toFixed(6)}</strong> left). You can continue using AI features for now, but they may stop once credits run out.
                                Top up anytime to keep things running smoothly.
                            </span>
                        ) : (
                            <span>
                                You{`’`}ve used all your AI credits. You can top up AI credits to continue using AI features, or contact support at <a href="mailto:customerservice@mundrisoft.com" className="text-primary hover:underline">customerservice@mundrisoft.com</a> for assistance.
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

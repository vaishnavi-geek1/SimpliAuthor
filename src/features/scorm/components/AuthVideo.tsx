"use client";

import { getAuthTokenCookie } from "@/lib/auth";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

/** Fetches authenticated video blob (same pattern as AuthImage / AuthAudio). */
export default function AuthVideo({
    src,
    className,
    onSizeLoaded,
    compact = true,
}: {
    src: string;
    className?: string;
    onSizeLoaded?: (size: number) => void;
    /** Table row preview vs. larger panel preview */
    compact?: boolean;
}) {
    const [blobUrl, setBlobUrl] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!src) return;
        let revoked = false;
        setFailed(false);
        const token = getAuthTokenCookie();
        fetch(src, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
            .then((res) => (res.ok ? res.blob() : null))
            .then((blob) => {
                if (blob && !revoked) {
                    onSizeLoaded?.(blob.size);
                    setBlobUrl(URL.createObjectURL(blob));
                } else if (!revoked) {
                    setFailed(true);
                }
            })
            .catch(() => {
                if (!revoked) setFailed(true);
            });
        return () => {
            revoked = true;
            setBlobUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return null;
            });
        };
    }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

    const box = compact
        ? "flex h-[68px] w-[120px] items-center justify-center rounded-md border bg-muted"
        : "relative aspect-video w-full overflow-hidden rounded-md border bg-slate-50";

    if (!src || failed) {
        return (
            <div className={`${box} text-[10px] text-muted-foreground ${className ?? ""}`} aria-label="Video unavailable">
                —
            </div>
        );
    }

    if (!blobUrl) {
        return (
            <div className={`${box} ${className ?? ""}`}>
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden />
            </div>
        );
    }

    if (compact) {
        return (
            <video
                src={blobUrl}
                controls
                className={`h-[68px] w-[120px] rounded-md border bg-black object-contain ${className ?? ""}`}
                preload="metadata"
            />
        );
    }

    return (
        <div className={`${box} ${className ?? ""}`}>
            <video src={blobUrl} controls className="h-full w-full object-contain" preload="metadata" />
        </div>
    );
}

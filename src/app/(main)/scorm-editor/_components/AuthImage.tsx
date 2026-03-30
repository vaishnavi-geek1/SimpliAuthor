import { getAuthTokenCookie } from "@/lib/auth";
import { useEffect, useState } from "react";

export default function AuthImage({ src, alt, width, height, className, onSizeLoaded }: { src: string; alt: string; width: number; height: number; className?: string; onSizeLoaded?: (size: number) => void }) {
    const [blobUrl, setBlobUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!src) return;
        let revoked = false;
        const token = getAuthTokenCookie();
        fetch(src, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
            .then(res => res.ok ? res.blob() : null)
            .then(blob => {
                if (blob && !revoked) {
                    setBlobUrl(URL.createObjectURL(blob));
                    onSizeLoaded?.(blob.size);
                }
            })
            .catch(() => { /* silently fail */ });
        return () => {
            revoked = true;
            setBlobUrl(prev => { if (prev) URL.revokeObjectURL(prev); return null; });
        };
    }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!blobUrl) {
        return <div style={{ width, height }} className={`rounded-md bg-muted animate-pulse ${className ?? ''}`} />;
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={blobUrl} alt={alt} width={width} height={height} className={className} />;
}
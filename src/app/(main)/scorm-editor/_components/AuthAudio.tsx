import { getAuthTokenCookie } from "@/lib/auth";
import { Play, Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export default function AuthAudio({
  src,
  onSizeLoaded,
  onDurationLoaded,
  className,
}: {
  src: string;
  onSizeLoaded?: (size: number) => void;
  onDurationLoaded?: (duration: string) => void;
  className?: string;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!src) return;
    let revoked = false;
    const token = getAuthTokenCookie();
    fetch(src, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob && !revoked) {
          const url = URL.createObjectURL(blob);
          setBlobUrl(url);
          onSizeLoaded?.(blob.size);

          // Get duration
          const tempAudio = new Audio(url);
          tempAudio.onloadedmetadata = () => {
            const minutes = Math.floor(tempAudio.duration / 60);
            const seconds = Math.floor(tempAudio.duration % 60);
            onDurationLoaded?.(`${minutes}:${seconds.toString().padStart(2, "0")}`);
          };
        }
      })
      .catch(() => {
        /* silently fail */
      });
    return () => {
      revoked = true;
      setBlobUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  if (!blobUrl) {
    return <div className={`h-8 w-8 rounded-full bg-muted animate-pulse ${className ?? ""}`} />;
  }

  return (
    <div className={className}>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full"
        onClick={togglePlay}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <audio
        ref={audioRef}
        onEnded={() => setIsPlaying(false)}
        className="hidden"
      >
        <source src={blobUrl} />
      </audio>
    </div>
  );
}

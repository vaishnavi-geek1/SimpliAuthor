"use client";

import Image from "next/image";
import {
  BlockType,
} from "@/types/course";
import {

  Type,
  Image as ImageIcon,
  Video,
  HelpCircle,
  FileText,
  Pilcrow,
  Quote,
  Columns,
  Baseline,
  ChevronRight,
  PictureInPicture,
  PictureInPicture2,
  GalleryVertical,
  GalleryHorizontal,
  ChevronsUpDown,
  ChevronsDownUp,
  CreditCard,
  List,
  ListOrdered,
  CheckSquare2,
  Sparkles,
  LayoutGrid,
  BarChart3,
  Megaphone,
  Info,
  SeparatorHorizontal,
  Milestone,
  MoveVertical,
  Flag,
  Target,
  MousePointer2,
  Code,
  Terminal,
  Headphones,
  Play,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import { setLastTrigger } from "@/lib/focus-tracker";

const chartPreviewSeed = [
  { label: "Item 1", value: 42 },
  { label: "Item 2", value: 81 },
  { label: "Item 3", value: 17 },
  { label: "Item 4", value: 64 },
  { label: "Item 5", value: 82 },
];

const chartPalette = ["#f97316", "#fb923c", "#fdba74", "#f59e0b", "#fcd34d"];

function ChartMiniPreview({ type }: { type: "bar-chart" | "line-chart" | "pie-chart" | "BAR_CHART" | "TREND_CHAT" | "DISTRIBUTION_CHAT" | "LINE_CHART" | "PIE_CHART" }) {
  const data = chartPreviewSeed;
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  if (type === "bar-chart" || type === "BAR_CHART") {
    return (
      <div className="h-12 flex items-end gap-1">
        {data.map((d, idx) => (
          <div
            key={d.label}
            className="flex-1 rounded-sm"
            style={{
              height: `${Math.max(10, Math.round((d.value / maxValue) * 100))}%`,
              backgroundColor: chartPalette[idx % chartPalette.length],
            }}
          />
        ))}
      </div>
    );
  }

  if (type === "line-chart" || type === "TREND_CHAT" || type === "LINE_CHART") {
    const points = data
      .map((d, idx) => {
        const x = (idx / (data.length - 1)) * 100;
        const y = 100 - (d.value / maxValue) * 100;
        return `${x},${y}`;
      })
      .join(" ");

    return (
      <svg viewBox="0 0 100 100" className="h-12 w-full overflow-visible">
        <polyline
          fill="none"
          stroke="#f97316"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        {data.map((d, idx) => {
          const cx = (idx / (data.length - 1)) * 100;
          const cy = 100 - (d.value / maxValue) * 100;
          return <circle key={d.label} cx={cx} cy={cy} r="4" fill="#f97316" />;
        })}
      </svg>
    );
  }

  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  let cumulative = 0;
  const segments = data.map((d, idx) => {
    const start = (cumulative / total) * 360;
    cumulative += d.value;
    const end = (cumulative / total) * 360;
    return `${chartPalette[idx % chartPalette.length]} ${start}deg ${end}deg`;
  });

  return (
    <div className="flex items-center justify-center">
      <div
        className="h-12 w-12 rounded-full"
        style={{ background: `conic-gradient(${segments.join(", ")})` }}
      />
    </div>
  );
}

export default function AddBlockMenu({
  onAddBlock,
  trigger,
}: {
  onAddBlock: (type: BlockType) => void;
  trigger: React.ReactNode;
}) {
  const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
  const defaultVideoAsset = "/283431_tiny.mp4";

  const handleTriggerClick = (e: React.MouseEvent) => {
    setLastTrigger(e.currentTarget as HTMLElement);
  };

  const ChartMenuPreview = ({ kind }: { kind: "bar-chart" | "line-chart" | "pie-chart" | "BAR_CHART" | "TREND_CHAT" | "DISTRIBUTION_CHAT" | "LINE_CHART" | "PIE_CHART" }) => {
    if (kind === "bar-chart" || kind === "BAR_CHART") {
      return (
        <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200">
          <div className="h-10 flex items-end gap-1">
            <div className="w-2 bg-amber-300 rounded-sm h-4" />
            <div className="w-2 bg-amber-400 rounded-sm h-7" />
            <div className="w-2 bg-amber-500 rounded-sm h-3" />
            <div className="w-2 bg-amber-400 rounded-sm h-6" />
            <div className="w-2 bg-amber-300 rounded-sm h-8" />
          </div>
        </div>
      );
    }
    if (kind === "line-chart" || kind === "TREND_CHAT" || kind === "LINE_CHART") {
      return (
        <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200">
          <svg viewBox="0 0 100 36" className="w-full h-10">
            <path d="M2 30 L24 20 L45 25 L68 10 L98 14" fill="none" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="24" cy="20" r="1.8" fill="#f59e0b" />
            <circle cx="45" cy="25" r="1.8" fill="#f59e0b" />
            <circle cx="68" cy="10" r="1.8" fill="#f59e0b" />
          </svg>
        </div>
      );
    }
    return (
      <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200 flex items-center justify-center">
        <div className="h-10 w-10 rounded-full" style={{ background: "conic-gradient(#fbbf24 0 35%, #f59e0b 35% 70%, #fde68a 70% 100%)" }} />
      </div>
    );
  };

  const ListMenuPreview = ({ kind }: { kind: "BULLETED_LIST" | "CHECKBOX_LIST" | "NUMBERED_LIST" | "bulleted-list" | "checkbox-list" | "number-list" }) => {
    if (kind === "checkbox-list" || kind === "CHECKBOX_LIST") {
      return (
        <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200 space-y-1.5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-gray-400 bg-white" />
              <span className="h-2 w-full bg-gray-300 rounded" />
            </div>
          ))}
        </div>
      );
    }
    if (kind === "number-list" || kind === "NUMBERED_LIST") {
      return (
        <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200 space-y-1.5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex items-center gap-2">
              <span className="text-[10px] font-semibold text-gray-500 w-3">{n}.</span>
              <span className="h-2 w-full bg-gray-300 rounded" />
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200 space-y-1.5">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-500" />
            <span className="h-2 w-full bg-gray-300 rounded" />
          </div>
        ))}
      </div>
    );
  };

  const InteractiveImageMiniPreview = () => {
    return (
      <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200 relative h-12 overflow-hidden">
        <div className="absolute inset-0 bg-gray-300 flex items-center justify-center">
          <ImageIcon className="h-4 w-4 text-gray-400" />
        </div>
        <div className="absolute top-2 left-6 h-2 w-2 rounded-full bg-white border border-[#F15A24] flex items-center justify-center">
          <div className="h-1 w-1 bg-[#F15A24] rounded-full" />
        </div>
        <div className="absolute bottom-3 right-8 h-2 w-2 rounded-full bg-white border border-[#F15A24] flex items-center justify-center">
          <div className="h-1 w-1 bg-[#F15A24] rounded-full" />
        </div>
      </div>
    );
  };
  const SortAndLearnMiniPreview = () => {
    return (
      <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 border border-gray-200 flex flex-col gap-1 h-12 overflow-hidden">
        <div className="flex gap-1">
          <div className="bg-white border rounded h-4 w-10 text-[6px] flex items-center justify-center">Group 1</div>
          <div className="bg-white border rounded h-4 w-10 text-[6px] flex items-center justify-center">Group 2</div>
        </div>
        <div className="flex justify-center">
          <div className="bg-[#F15A24] text-white rounded h-4 w-12 text-[6px] flex items-center justify-center shadow-sm">Card</div>
        </div>
      </div>
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={handleTriggerClick}>
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="right"
        align="start"
        sideOffset={8}
        avoidCollisions
        collisionPadding={12}
        className="w-72 p-2 rounded-lg shadow-lg border bg-white max-h-[60vh] overflow-y-auto"
      >
        {/* Text Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <Type className="h-4 w-4" />
              </div>
              Text
            </div>

          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[60vh] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("TEXT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Type className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Text</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 italic">
                    "Paragraph of text"
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("HEADING_ONLY")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Pilcrow className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Heading Only</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                    <div className="font-bold">Heading</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("SUBHEADING_ONLY")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Baseline className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Subheading only</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                    <div className="font-bold text-gray-600">Subheading</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("HEADING_TEXT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Pilcrow className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Heading with Text</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                    <div className="font-bold">Heading</div>
                    <div className="text-gray-400">Paragraph</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TEXT_WITH_SUBHEADING")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Baseline className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Subheading with Text</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                    <div className="font-bold text-gray-600">Subheading</div>
                    <div className="text-gray-400">Paragraph ...</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TWO_COLUMN_TEXT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Columns className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Two Column Text</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 grid grid-cols-2 gap-1">
                    <div className="bg-gray-200 h-8 rounded text-center flex items-center justify-center">Paragraph</div>
                    <div className="bg-gray-200 h-8 rounded text-center flex items-center justify-center">Paragraph</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("THREE_COLUMN_TEXT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Baseline className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Three Column Text</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 grid grid-cols-3 gap-1">
                    <div className="bg-gray-200 h-8 rounded text-center flex items-center justify-center">Para</div>
                    <div className="bg-gray-200 h-8 rounded text-center flex items-center justify-center">Para</div>
                    <div className="bg-gray-200 h-8 rounded text-center flex items-center justify-center">Para</div>
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Announcement Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <Megaphone className="h-4 w-4" />
              </div>
              Announcement
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[60vh] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("ANNOUNCEMENT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Megaphone className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Announcement</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 text-center border-y border-gray-300">
                    <span className="font-bold">Important Message</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("ANNOUNCEMENT_NOTE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Info className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Announcement Note</div>
                  <div className="text-xs text-gray-500 mt-1 bg-orange-50 border border-orange-200 rounded p-1 flex items-center gap-1">
                    <Info className="h-2 w-2 text-orange-500" />
                    <span className="text-[8px]">Important note content</span>
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Image Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <ImageIcon className="h-4 w-4" />
              </div>
              Image
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[60vh] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("IMAGE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Image</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-10 object-cover rounded" width={40} height={24} unoptimized />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("BANNER_IMAGE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Banner Image</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center border-t-4 border-t-emerald-600 shadow-sm">
                    <span className="text-[8px] font-bold">WIDE BANNER</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TWO_COLUMN_IMAGE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryHorizontal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Two Column Image</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1">
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-8 object-cover rounded" width={32} height={24} unoptimized />
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-8 object-cover rounded" width={32} height={24} unoptimized />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("THREE_COLUMN_IMAGE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryVertical className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Three Column Image</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1">
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-8 object-cover rounded" width={32} height={24} unoptimized />
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-8 object-cover rounded" width={32} height={24} unoptimized />
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-8 object-cover rounded" width={32} height={24} unoptimized />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("IMAGE_GRID")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <LayoutGrid className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Image Grid</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1">
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-6 object-cover rounded" width={24} height={24} unoptimized />
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-6 object-cover rounded" width={24} height={24} unoptimized />
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-6 object-cover rounded" width={24} height={24} unoptimized />
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-6 object-cover rounded" width={24} height={24} unoptimized />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("IMAGE_CAROUSEL")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryHorizontal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Image Carousel</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1 items-center justify-center">
                    <ImageIcon className="h-4 w-4 opacity-50" />
                    <span>Carousel</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("IMAGE_TEXT_BOTTOM")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <ChevronsDownUp className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Image Text Bottom</div>
                  <div className="text-xs flex-col text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-10 object-cover rounded" width={40} height={24} unoptimized />
                    <span className="text-xs text-gray-500">Supporting text for the image above.</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TEXT_IMAGE_BOTTOM")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <ChevronsUpDown className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Text Image Bottom</div>
                  <div className="text-xs flex-col text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Introductory text for the image below.</span>
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-10 object-cover rounded" width={40} height={24} unoptimized />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("IMAGE_TEXT_RIGHT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <PictureInPicture className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Image Text Right</div>
                  <div className="text-xs gap-2 text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-10 object-cover rounded" width={40} height={24} unoptimized />
                    <span className="text-xs text-gray-500">Text accompanying the image on the left.</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TEXT_IMAGE_LEFT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <PictureInPicture2 className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Text Image Left</div>
                  <div className="text-xs gap-2 text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Text accompanying the image on the right.</span>
                    <Image src={defaultImageAsset} alt="preview" className="h-6 w-10 object-cover rounded" width={40} height={24} unoptimized />
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Video Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <Video className="h-4 w-4" />
              </div>
              Video
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[60vh] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("VIDEO")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Video className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Video</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <video src={defaultVideoAsset} className="h-8 w-12 rounded object-cover" muted />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TWO_COLUMN_VIDEO")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryHorizontal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Two Column Video</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1">
                    <video src={defaultVideoAsset} className="h-8 w-10 rounded object-cover" muted />
                    <video src={defaultVideoAsset} className="h-8 w-10 rounded object-cover" muted />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("THREE_COLUMN_VIDEO")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryVertical className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Three Column Video</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1">
                    <video src={defaultVideoAsset} className="h-8 w-10 rounded object-cover" muted />
                    <video src={defaultVideoAsset} className="h-8 w-10 rounded object-cover" muted />
                    <video src={defaultVideoAsset} className="h-8 w-10 rounded object-cover" muted />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("VIDEO_TEXT_BOTTOM")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <ChevronsDownUp className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Video Text Bottom</div>
                  <div className="text-xs flex-col text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <video src={defaultVideoAsset} className="h-8 w-12 rounded object-cover" muted />
                    <span className="text-xs text-gray-500">Supporting text for the video above.</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TEXT_VIDEO_BOTTOM")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <ChevronsUpDown className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Text Video Bottom</div>
                  <div className="text-xs flex-col text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Introductory text for the video below.</span>
                    <video src={defaultVideoAsset} className="h-8 w-12 rounded object-cover" muted />

                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("VIDEO_TEXT_RIGHT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <PictureInPicture className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Video Text Right</div>
                  <div className="text-xs gap-2 text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <video src={defaultVideoAsset} className="h-8 w-12 rounded object-cover" muted />
                    <span className="text-xs text-gray-500">Text accompanying the video on the left.</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TEXT_VIDEO_LEFT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <PictureInPicture2 className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Text Video Left</div>
                  <div className="text-xs gap-2 text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Text accompanying the video on the right.</span>
                    <video src={defaultVideoAsset} className="h-8 w-12 rounded object-cover" muted />

                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        {/* Media Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <Code className="h-4 w-4" />
              </div>
              Media
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[400px] overflow-y-auto">
              <DropdownMenuItem onSelect={() => onAddBlock("CODE_EXAMPLE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Terminal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Code Example</div>
                  <div className="text-xs text-gray-500 mt-1 bg-slate-900 rounded p-2 font-mono text-[10px] text-emerald-400">
                    <div>console.log("Hello World");</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onAddBlock("RESOURCE_FILE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Resource File</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-50 border border-slate-200 rounded p-2 flex items-center gap-2">
                    <FileText className="h-3 w-3 text-slate-400" />
                    <span className="truncate">Downloadable resource</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onAddBlock("AUDIO_PLAYER")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Headphones className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Audio Player</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center gap-2">
                    <Play className="h-3 w-3 fill-current" />
                    <div className="h-1 flex-1 bg-slate-300 rounded-full" />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onAddBlock("EMBED")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <PictureInPicture className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Embed</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center gap-2 border border-dashed border-gray-400">
                    <span className="text-[8px]">Paste URL / iframe</span>
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Quote Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <Quote className="h-4 w-4" />
              </div>
              Quote
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[400px] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("QUOTE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Quote className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Quote</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 italic">
                    "A quote"
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUOTE_LARGE_TEXT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Quote className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Quote Large Text</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 italic text-base">
                    "Large Quote"
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUOTE_BOXED")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Quote className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Quote Boxed</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 italic border-2 border-gray-300">
                    "Boxed"
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUOTE_CAROUSEL")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryHorizontal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Quote Carousel</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1 items-center">
                    <Quote className="h-3 w-3 opacity-50" />
                    <span className="italic">Multiple Quotes</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUOTE_WITH_IMAGE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Quote className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Quote with Background</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 relative overflow-hidden h-12 flex items-center justify-center">
                    <div className="absolute inset-0 bg-gray-300 opacity-50" />
                    <div className="relative font-serif italic text-center z-10 text-[10px]">"Inspiring quote over image"</div>
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Quiz Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <HelpCircle className="h-4 w-4" />
              </div>
              Quiz
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[400px] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("QUIZ")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Single Choice</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Quiz</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUIZ")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Multiple Choice</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Quiz</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUIZ")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">True/False</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Quiz</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUIZ")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Fill In The Blanks</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Quiz</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("QUIZ")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Drag And Drop</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <span className="text-xs text-gray-500">Quiz</span>
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Interactive Elements — interactive / branching blocks */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <Sparkles className="h-4 w-4" />
              </div>
              Interactive Elements
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[400px] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("FLASH_CARDS_GRID")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Flash Cards Grid</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1">
                    <div className="bg-blue-500 text-white h-8 flex-1 rounded text-center flex items-center justify-center text-xs">Veggie</div>
                    <div className="bg-white border h-8 flex-1 rounded text-center flex items-center justify-center text-xs">Apple</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("FLASH_CARDS_STACK")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Flash Cards Stack</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex gap-1 justify-center relative h-12">
                    <div className="bg-white border h-10 w-16 rounded absolute translate-x-2 translate-y-1 z-0 opacity-40 shadow-sm"></div>
                    <div className="bg-white border-t-[#F15A24] border-t-2 border h-10 w-16 rounded absolute z-10 shadow-md flex items-center justify-center text-[10px]">Title</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("ACCORDION")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <List className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Accordion</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 space-y-1">
                    <div className="flex items-center gap-1">
                      <ChevronRight className="h-3 w-3" />
                      <span>Item 1</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <ChevronRight className="h-3 w-3" />
                      <span>Item 2</span>
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TAB")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryHorizontal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Tab</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex flex-col gap-1">
                    <div className="flex gap-1 border-b pb-1">
                      <div className="bg-white border text-[8px] px-1 rounded-t">Tab 1</div>
                      <div className="text-[8px] px-1 text-gray-400">Tab 2</div>
                    </div>
                    <div className="h-4 bg-white rounded border"></div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("INTERACTIVE_IMAGE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Target className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Interactive Image</div>
                  <InteractiveImageMiniPreview />
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TIMELINE_VIEW")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryVertical className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Timeline View</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-8 bg-gray-300 rounded-full"></div>
                      <div className="flex-1 space-y-1">
                        <div className="h-2 w-12 bg-gray-200 rounded"></div>
                        <div className="h-3 w-full bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("STEP_FLOW")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <GalleryHorizontal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Step Flow</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex flex-col gap-1">
                    <div className="h-4 bg-white rounded border flex items-center justify-center text-[10px] text-gray-400">Step 1   Step 2</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("TABLE")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <LayoutGrid className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Table</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 grid grid-cols-3 gap-0.5 border border-gray-200">
                    <div className="bg-gray-300 h-3 border border-gray-200" />
                    <div className="bg-gray-300 h-3 border border-gray-200" />
                    <div className="bg-gray-300 h-3 border border-gray-200" />
                    <div className="bg-white h-3 border border-gray-200" />
                    <div className="bg-white h-3 border border-gray-200" />
                    <div className="bg-white h-3 border border-gray-200" />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("ACTION_BUTTON")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <MousePointer2 className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Action Button</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 flex items-center justify-center">
                    <div className="bg-primary text-white px-3 py-1 rounded text-[10px] font-bold shadow-sm">Button</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("ACTION_BUTTON_GROUP")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <List className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Action Button Stack</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 space-y-1">
                    <div className="bg-primary/80 text-white px-2 py-0.5 rounded text-[8px] text-center">Button 1</div>
                    <div className="bg-primary/80 text-white px-2 py-0.5 rounded text-[8px] text-center">Button 2</div>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("SORT_AND_LEARN")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <LayoutGrid className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Sort &amp; Learn</div>
                  <SortAndLearnMiniPreview />
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("SCENARIO")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Scenario</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                    Branching scenario with scenes and responses
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>

        </DropdownMenuSub>

        {/* Charts Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <BarChart3 className="h-4 w-4" />
              </div>
              Charts
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[400px] overflow-y-auto">
              {([
                { type: "BAR_CHART", label: "Bar Chart" },
                { type: "TREND_CHAT", label: "Trend Chart" },
                { type: "DISTRIBUTION_CHAT", label: "Distribution Chart" },
              ] as const).map((opt) => (
                <DropdownMenuItem
                  key={opt.type}
                  onClick={() => onAddBlock(opt.type)}
                  className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
                >
                  <div className="w-5 h-5 flex items-center justify-center">
                    <BarChart3 className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{opt.label}</div>
                    <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                      <ChartMiniPreview type={opt.type} />
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <List className="h-4 w-4" />
              </div>
              Lists
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[400px] overflow-y-auto">
              {([
                { type: "BULLETED_LIST", label: "Bulleted List", icon: List },
                { type: "CHECKBOX_LIST", label: "Checkbox List", icon: CheckSquare2 },
                { type: "NUMBERED_LIST", label: "Number List", icon: ListOrdered },
              ] as const).map((opt) => {
                const Icon = opt.icon;
                return (
                  <DropdownMenuItem
                    key={opt.type}
                    onClick={() => onAddBlock(opt.type)}
                    className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
                  >
                    <div className="w-5 h-5 flex items-center justify-center">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="font-medium">{opt.label}</div>
                      <ListMenuPreview kind={opt.type} />
                    </div>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Layout & Flow Category */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 flex items-center justify-center">
                <SeparatorHorizontal className="h-4 w-4" />
              </div>
              Layout & Flow
            </div>
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent className="w-64 p-2 rounded-lg shadow-lg border bg-white max-h-[400px] overflow-y-auto">
              <DropdownMenuItem onClick={() => onAddBlock("SECTION_BREAK")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <SeparatorHorizontal className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Section Break</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                    <div className="h-px bg-gray-400 w-full" />
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("STEP_MARKER")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Milestone className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Step Marker</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 font-medium">Step 1</div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("SPACING")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <MoveVertical className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Spacing</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2 h-7" />
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAddBlock("CHECKPOINT")} className="flex items-center gap-3 px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
                <div className="w-5 h-5 flex items-center justify-center">
                  <Flag className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">Checkpoint</div>
                  <div className="text-xs text-gray-500 mt-1 bg-gray-100 rounded p-2">
                    Continue after completion
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>

        {/* Summary Category */}
        <DropdownMenuItem
          onClick={() => onAddBlock("SUMMARY")}
          className="flex items-center justify-between px-3 py-2 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
        >
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 flex items-center justify-center">
              <FileText className="h-4 w-4" />
            </div>
            Summary
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent >
    </DropdownMenu >
    //   <DropdownMenu>
    //   <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
    //   <DropdownMenuContent className="w-60 p-1 rounded-md shadow-lg">
    //     <DropdownMenuSub>
    //       <DropdownMenuSubTrigger className="text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //         <Type className="mr-2 h-4 w-4" />
    //         Text
    //       </DropdownMenuSubTrigger>
    //       <DropdownMenuPortal>
    //         <DropdownMenuSubContent className="w-56 p-1 rounded-md shadow-lg">
    //           <DropdownMenuItem onClick={() => onAddBlock("text")} className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //             <Type className="mr-2 h-4 w-4" />
    //             Text
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("heading-text")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <Pilcrow className="mr-2 h-4 w-4" />
    //             Heading + Text
    //           </DropdownMenuItem>
    //           <DropdownMenuItem disabled onClick={() => onAddBlock("quote")} className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //             <Quote className="mr-2 h-4 w-4" />
    //             Quote
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("two-column-text")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <Columns className="mr-2 h-4 w-4" />
    //             Two Column Text
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("three-column-text")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <Baseline className="mr-2 h-4 w-4" />
    //             Three Column Text
    //           </DropdownMenuItem>
    //         </DropdownMenuSubContent>
    //       </DropdownMenuPortal>
    //     </DropdownMenuSub>
    //     <DropdownMenuSub>
    //       <DropdownMenuSubTrigger className="flex items-center gap-2 px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //         <ImageIcon className="mr-2 h-4 w-4" />
    //         Image
    //       </DropdownMenuSubTrigger>
    //       <DropdownMenuPortal>
    //         <DropdownMenuSubContent className="w-56 p-1 rounded-md shadow-lg">
    //           <DropdownMenuItem onClick={() => onAddBlock("image")} className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //             <ImageIcon className="mr-2 h-4 w-4" />
    //             Single Image
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("two-column-image")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <GalleryHorizontal className="mr-2 h-4 w-4" />
    //             Two Column Image
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("three-column-image")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <GalleryVertical className="mr-2 h-4 w-4" />
    //             Three Column Image
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("image-text-bottom")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <ChevronsDownUp className="mr-2 h-4 w-4" />
    //             Image on top, text on bottom
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("text-image-bottom")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <ChevronsUpDown className="mr-2 h-4 w-4" />
    //             Text on top, image on bottom
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("image-text-right")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <PictureInPicture className="mr-2 h-4 w-4" />
    //             Image on left, text on right
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("text-image-left")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <PictureInPicture2 className="mr-2 h-4 w-4" />
    //             Text on left, image on right
    //           </DropdownMenuItem>
    //         </DropdownMenuSubContent>
    //       </DropdownMenuPortal>
    //     </DropdownMenuSub>
    //     <DropdownMenuSub>
    //       <DropdownMenuSubTrigger className="flex items-center gap-2 px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //         <Video className="mr-2 h-4 w-4" />
    //         Video
    //       </DropdownMenuSubTrigger>
    //       <DropdownMenuPortal>
    //         <DropdownMenuSubContent className="w-56 p-1 rounded-md shadow-lg">
    //           <DropdownMenuItem onClick={() => onAddBlock("video")} className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //             <Video className="mr-2 h-4 w-4" />
    //             Single Video
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("two-column-video")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <GalleryHorizontal className="mr-2 h-4 w-4" />
    //             Two Column Video
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("three-column-video")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <GalleryVertical className="mr-2 h-4 w-4" />
    //             Three Column Video
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("video-text-bottom")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <ChevronsDownUp className="mr-2 h-4 w-4" />
    //             Video on top, text on bottom
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("text-video-bottom")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <ChevronsUpDown className="mr-2 h-4 w-4" />
    //             Text on top, video on bottom
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("video-text-right")}
    //             className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10"
    //           >
    //             <PictureInPicture className="mr-2 h-4 w-4" />
    //             Video on left, text on right
    //           </DropdownMenuItem>
    //           <DropdownMenuItem
    //             disabled
    //             onClick={() => onAddBlock("text-video-left")}
    //             className="px-2 py-1.5 rounded-sm hover:bg-muted focus:bg-muted"
    //           >
    //             <PictureInPicture2 className="mr-2 h-4 w-4" />
    //             Video on right, text on left
    //           </DropdownMenuItem>
    //         </DropdownMenuSubContent>
    //       </DropdownMenuPortal>
    //     </DropdownMenuSub>
    //     <DropdownMenuItem onClick={() => onAddBlock("quiz")} className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //       <HelpCircle className="mr-2 h-4 w-4" />
    //       Quiz
    //     </DropdownMenuItem>
    //     <DropdownMenuItem onClick={() => onAddBlock("summary")} className="px-2 py-1.5 text-black hover:text-black focus:text-black hover:bg-black/10 focus:bg-black/10 data-[state=open]:text-black data-[state=open]:bg-black/10">
    //       <FileText className="mr-2 h-4 w-4" />
    //       Summary
    //     </DropdownMenuItem>
    //   </DropdownMenuContent>
    // </DropdownMenu>
  );
}
"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface DateRangePickerValue {
  from?: Date;
  to?: Date;
}

interface DateRangePickerProps {
  value: DateRangePickerValue | null;
  onChange: (range: DateRangePickerValue | null) => void;
  placeholder?: string;
  className?: string;
  align?: "start" | "center" | "end";
  numberOfMonths?: number;
  showApplyButton?: boolean;
  /** When true, shows a "Show all" button to clear the date range */
  showClearOption?: boolean;
}

export function DateRangePicker({
  value,
  onChange,
  placeholder = "Select date range",
  className,
  align = "start",
  numberOfMonths = 2,
  showApplyButton = true,
  showClearOption = false,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [tempRange, setTempRange] = React.useState<DateRange | undefined>(
    value ? { from: value.from, to: value.to } : undefined
  );

  React.useEffect(() => {
    if (open) {
      setTempRange(value ? { from: value.from, to: value.to } : undefined);
    }
  }, [open, value]);

  const handleSelect = (range: DateRange | undefined) => {
    setTempRange(range);
    if (!showApplyButton && range) {
      onChange(range?.from || range?.to ? { from: range.from, to: range.to } : null);
    }
  };

  const handleApply = () => {
    if (tempRange?.from || tempRange?.to) {
      onChange({
        from: tempRange.from,
        to: tempRange.to,
      });
    }
    setOpen(false);
  };

  const handleShowAll = () => {
    onChange(null);
    setTempRange(undefined);
    setOpen(false);
  };

  const displayText =
    value?.from && value?.to
      ? `${format(value.from, "MMM d, yyyy")} - ${format(value.to, "MMM d, yyyy")}`
      : value?.from
        ? `From ${format(value.from, "MMM d, yyyy")}`
        : placeholder;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "min-w-[200px] justify-start text-left font-normal",
            !value && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {displayText}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <Calendar
          mode="range"
          defaultMonth={tempRange?.from ?? value?.from ?? new Date()}
          selected={(tempRange ?? value ?? undefined) as DateRange | undefined}
          onSelect={handleSelect}
          numberOfMonths={numberOfMonths}
        />
        {(showApplyButton || showClearOption) && (
          <div className="border-t p-2 flex flex-col gap-1.5">
            {showApplyButton && (
              <Button size="sm" className="w-full" onClick={handleApply}>
                Apply
              </Button>
            )}
            {showClearOption && (
              <Button
                size="sm"
                variant="ghost"
                className="w-full text-muted-foreground"
                onClick={handleShowAll}
              >
                Show all
              </Button>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

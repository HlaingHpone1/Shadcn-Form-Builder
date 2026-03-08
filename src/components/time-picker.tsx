"use client";

import { useState, useEffect, forwardRef, InputHTMLAttributes } from "react";
import { ClockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/utils";

// Helper functions
function formatTime24(date: Date | undefined): string {
  if (!date) return "";
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatTime12(date: Date | undefined): string {
  if (!date) return "";
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const minutesStr = minutes.toString().padStart(2, "0");
  return `${hours}:${minutesStr} ${ampm}`;
}

function parseTime24(timeString: string): Date | undefined {
  if (!timeString) return undefined;
  const match = timeString.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return undefined;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return undefined;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function parseTime12(timeString: string): Date | undefined {
  if (!timeString) return undefined;
  const match = timeString.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return undefined;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const ampm = match[3].toUpperCase();
  if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return undefined;
  if (ampm === "PM" && hours !== 12) hours += 12;
  if (ampm === "AM" && hours === 12) hours = 0;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

function isValidTime(date: Date | undefined): boolean {
  if (!date) return false;
  return !isNaN(date.getTime());
}

// Generate time options for select mode
function generateTimeOptions(format24: boolean, interval: number = 15): string[] {
  const options: string[] = [];
  const totalMinutes = 24 * 60;
  
  for (let minutes = 0; minutes < totalMinutes; minutes += interval) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const date = new Date();
    date.setHours(hours, mins, 0, 0);
    
    if (format24) {
      options.push(formatTime24(date));
    } else {
      options.push(formatTime12(date));
    }
  }
  
  return options;
}

interface TimePickerBaseProps {
  value?: Date;
  onChange: (date: Date | undefined) => void;
  disabled?: boolean;
  format24?: boolean; // true for 24hr, false for 12hr
  interval?: number; // minutes interval for select mode (default: 15)
  className?: string;
  onFormatChange?: (format24: boolean) => void; // Callback for format toggle
}

interface TimePickerInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "className">,
    TimePickerBaseProps {
  mode?: "input";
}

interface TimePickerSelectProps extends TimePickerBaseProps {
  mode: "select";
}

type TimePickerProps = TimePickerInputProps | TimePickerSelectProps;

export const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(
  (
    {
      value,
      onChange,
      className,
      disabled,
      format24: format24Prop = false,
      interval = 15,
      mode = "input",
      onFormatChange,
      ...props
    },
    ref
  ) => {
    const [inputValue, setInputValue] = useState("");
    const [internalFormat24, setInternalFormat24] = useState(format24Prop);
    
    // Use controlled format24 if onFormatChange is provided, otherwise use internal state
    const format24 = onFormatChange !== undefined ? format24Prop : internalFormat24;

    useEffect(() => {
      if (value) {
        setInputValue(format24 ? formatTime24(value) : formatTime12(value));
      } else {
        setInputValue("");
      }
    }, [value, format24]);
    
    // Sync with prop changes
    useEffect(() => {
      if (onFormatChange === undefined) {
        setInternalFormat24(format24Prop);
      }
    }, [format24Prop, onFormatChange]);

    if (mode === "select") {
      const timeOptions = generateTimeOptions(format24, interval);
      const currentValue = value
        ? format24
          ? formatTime24(value)
          : formatTime12(value)
        : "";

      // Check if currentValue exists in options, if not, use empty string
      const validValue = timeOptions.includes(currentValue) ? currentValue : "";

      return (
        <div className={cn("relative flex items-center gap-2 w-full", className)}>
          <Select
            key={`time-select-${format24 ? "24" : "12"}`}
            value={validValue || undefined}
            onValueChange={(selectedTime) => {
              if (!selectedTime) {
                onChange(undefined);
                return;
              }
              const parsedDate = format24
                ? parseTime24(selectedTime)
                : parseTime12(selectedTime);
              if (parsedDate && isValidTime(parsedDate)) {
                onChange(parsedDate);
              }
            }}
            disabled={disabled}
          >
            <SelectTrigger className="w-full" ref={ref as any}>
              <SelectValue placeholder="Select time" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {timeOptions.map((time) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-muted-foreground shrink-0"
            disabled={disabled}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const newFormat24 = !format24;
              if (onFormatChange) {
                onFormatChange(newFormat24);
              } else {
                setInternalFormat24(newFormat24);
              }
              // When format changes, we need to update the value to match new format
              // The Select will reset because the value won't match the new options
              // This is expected behavior - user will need to reselect
            }}
            title={format24 ? "Switch to 12hr" : "Switch to 24hr"}
          >
            <ClockIcon className="size-4" />
          </Button>
        </div>
      );
    }

    // Input mode
    const [popoverOpen, setPopoverOpen] = useState(false);
    const timeOptions = generateTimeOptions(format24, interval);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newText = e.target.value;
      setInputValue(newText);

      const parsedDate = format24
        ? parseTime24(newText)
        : parseTime12(newText);

      if (parsedDate && isValidTime(parsedDate)) {
        onChange(parsedDate);
      } else if (newText === "") {
        onChange(undefined);
      }
    };

    const handleTimeSelect = (selectedTime: string) => {
      const parsedDate = format24
        ? parseTime24(selectedTime)
        : parseTime12(selectedTime);
      if (parsedDate && isValidTime(parsedDate)) {
        // Update input value immediately
        setInputValue(selectedTime);
        onChange(parsedDate);
        setPopoverOpen(false);
      }
    };

    const placeholder = format24 ? "HH:MM" : "HH:MM AM/PM";

    return (
      <div className={cn("relative flex items-center gap-2 w-full", className)}>
        <Popover open={popoverOpen} onOpenChange={(open) => {
          // Only allow opening on focus, prevent closing on input click
          if (open) {
            setPopoverOpen(true);
          } else {
            // Allow closing when clicking outside or selecting a time
            setPopoverOpen(false);
          }
        }}>
          <PopoverTrigger asChild>
            <div className="w-full relative">
              <Input
                ref={ref}
                type="text"
                value={inputValue}
                className="pr-20 w-full"
                onChange={handleInputChange}
                onFocus={() => setPopoverOpen(true)}
                onClick={(e) => {
                  // Prevent PopoverTrigger from toggling on click
                  e.stopPropagation();
                  if (!popoverOpen) {
                    setPopoverOpen(true);
                  }
                }}
                disabled={disabled}
                autoComplete="off"
                placeholder={placeholder}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setPopoverOpen(true);
                  } else if (e.key === "Escape") {
                    setPopoverOpen(false);
                  }
                }}
                {...(props as InputHTMLAttributes<HTMLInputElement>)}
              />
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
            <div className="max-h-[300px] overflow-y-auto p-1">
              {timeOptions.map((time) => (
                <button
                  key={time}
                  type="button"
                  className={cn(
                    "w-full text-left px-2 py-1.5 text-sm rounded-sm hover:bg-accent hover:text-accent-foreground transition-colors",
                    inputValue === time && "bg-accent text-accent-foreground"
                  )}
                  onClick={() => handleTimeSelect(time)}
                >
                  {time}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground shrink-0 z-10"
          disabled={disabled}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            // Close popover if open
            if (popoverOpen) {
              setPopoverOpen(false);
            }
            // Toggle format
            const newFormat24 = !format24;
            if (onFormatChange) {
              onFormatChange(newFormat24);
            } else {
              setInternalFormat24(newFormat24);
            }
            // Update input value if we have a value
            if (value) {
              const newValue = newFormat24
                ? formatTime24(value)
                : formatTime12(value);
              setInputValue(newValue);
            }
          }}
          title={format24 ? "Switch to 12hr" : "Switch to 24hr"}
        >
          <ClockIcon className="size-4" />
        </Button>
      </div>
    );
  }
);

TimePicker.displayName = "TimePicker";

// Separate components for convenience
export const TimePickerInput = forwardRef<
  HTMLInputElement,
  TimePickerInputProps
>((props, ref) => {
  return <TimePicker {...props} mode="input" ref={ref} />;
});

TimePickerInput.displayName = "TimePickerInput";

export const TimePickerSelect = forwardRef<
  HTMLInputElement,
  TimePickerSelectProps
>((props, ref) => {
  return <TimePicker {...props} mode="select" ref={ref} />;
});

TimePickerSelect.displayName = "TimePickerSelect";

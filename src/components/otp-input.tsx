"use client";

import { forwardRef, InputHTMLAttributes } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { cn } from "@/utils";

interface OTPInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value?: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
}

export const OTPInputField = forwardRef<HTMLInputElement, OTPInputProps>(
  ({ value = "", onChange, length = 6, disabled, className, ...props }, ref) => {
    // Ensure value is always a string
    const stringValue = typeof value === "string" ? value : "";
    
    return (
      <InputOTP
        maxLength={length}
        value={stringValue}
        onChange={(value: string) => {
          onChange(value);
        }}
        disabled={disabled}
        className={cn("w-full", className)}
        {...props}
      >
        <InputOTPGroup>
          {Array.from({ length }).map((_, index) => (
            <InputOTPSlot 
              key={index} 
              index={index}
              className="h-12 w-12 text-base"
            />
          ))}
        </InputOTPGroup>
      </InputOTP>
    );
  }
);

OTPInputField.displayName = "OTPInputField";

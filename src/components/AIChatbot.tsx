"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useFormStore } from "@/store/formStore";
import { FieldTypeEnum } from "@/constants";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hi! I can help you build forms. Just describe the fields you need, and I'll create them for you. For example: 'Create a contact form with name, email, and message fields'",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addField = useFormStore((state) => state.addField);
  const setFields = useFormStore((state) => state.setFields);
  const fields = useFormStore((state) => state.fields);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: userMessage.content }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();

      // Check if query is not related to form building
      if (data.error === "not_related") {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message || "I can only help you with form building. Please ask me about creating forms, form fields, or form design.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
        return;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      // Generate form fields from AI response
      if (data.fields && Array.isArray(data.fields) && data.fields.length > 0) {
        // Check if we should replace existing fields
        const shouldReplace = data.shouldReplace || detectShouldReplace(userMessage.content);
        
        // Determine shared rowId for one-row layout
        const sharedRowId = data.layout === "one-row" ? crypto.randomUUID() : null;
        
        const newFields = data.fields.map((field: any, index: number) => {
          const fieldId = crypto.randomUUID();
          
          // Map field type
          let fieldType: typeof FieldTypeEnum[keyof typeof FieldTypeEnum] = FieldTypeEnum.TEXT;
          if (field.type && Object.values(FieldTypeEnum).includes(field.type)) {
            fieldType = field.type;
          }

          // Generate options if needed
          let options = undefined;
          if (
            (fieldType === FieldTypeEnum.SELECT ||
              fieldType === FieldTypeEnum.RADIO ||
              fieldType === FieldTypeEnum.CHECKBOX ||
              fieldType === FieldTypeEnum.COMBOBOX) &&
            field.options &&
            Array.isArray(field.options)
          ) {
            options = field.options.map((opt: any) => ({
              id: crypto.randomUUID(),
              label: opt.label || opt.value,
              value: opt.value || opt.label?.toLowerCase().replace(/\s+/g, "_") || "option",
            }));
          }

          // Handle rowId - use provided rowId or generate based on layout
          let rowId = field.rowId;
          if (!rowId) {
            if (data.layout === "one-row" && sharedRowId) {
              // All fields share the same rowId for one-row layout
              rowId = sharedRowId;
            } else if (data.layout === "one-column") {
              // Each field gets its own rowId for one-column layout
              rowId = crypto.randomUUID();
            } else {
              // Default: use provided rowId or generate unique one
              rowId = field.rowId || crypto.randomUUID();
            }
          }

          return {
            id: fieldId,
            name: field.name || `field_${Date.now()}_${index}`,
            label: field.label || "New Field",
            type: fieldType,
            required: field.required || false,
            formType: field.formType || "text",
            placeholder: field.placeholder,
            helpText: field.helpText,
            options: options,
            validation: field.validation,
            styleType: fieldType === FieldTypeEnum.COMBOBOX ? "base-ui" : "radix-ui",
            rowId: rowId,
          };
        });

        // Replace or add fields based on shouldReplace flag
        if (shouldReplace || fields.length === 0) {
          // Replace all fields
          setFields(newFields);
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: `I've updated your form with ${newFields.length} field${newFields.length > 1 ? "s" : ""}: ${newFields.map((f: any) => f.label).join(", ")}.`,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          toast.success(`Updated form with ${newFields.length} field${newFields.length > 1 ? "s" : ""}`);
        } else {
          // Add new fields
          newFields.forEach((field: any) => addField(field));
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: `I've added ${newFields.length} field${newFields.length > 1 ? "s" : ""} to your form: ${newFields.map((f: any) => f.label).join(", ")}.`,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          toast.success(`Added ${newFields.length} field${newFields.length > 1 ? "s" : ""} to your form`);
        }
      } else {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "I couldn't generate any fields from your request. Could you be more specific? For example: 'Create a form with name, email, and message fields'",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again or describe your form fields more clearly.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      toast.error("Failed to process your request");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Helper function to detect if user wants to replace fields
  const detectShouldReplace = (message: string): boolean => {
    const lowerMessage = message.toLowerCase();
    const replaceKeywords = [
      "don't",
      "dont",
      "remove",
      "replace",
      "change",
      "update",
      "instead",
      "not",
      "delete",
      "clear",
      "redo",
      "remake",
      "recreate",
    ];
    return replaceKeywords.some((keyword) => lowerMessage.includes(keyword));
  };

  return (
    <>
      {/* Floating Chat Button */}
      <Button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
        title="AI Chatbot"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {/* Chat Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl h-[600px] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              AI Form Builder
            </DialogTitle>
          </DialogHeader>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <Card
                  className={`max-w-[80%] p-3 ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {message.content}
                  </p>
                </Card>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <Card className="bg-muted p-3">
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Thinking...</span>
                  </div>
                </Card>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-6 pb-6 pt-4 border-t">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Describe the form fields you need..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                size="icon"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

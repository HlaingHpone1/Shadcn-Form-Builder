import { NextRequest, NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { randomUUID } from "crypto";

// Define the schema for form field generation
const FormFieldSchema = z.object({
  shouldReplace: z.boolean().optional().describe("Whether to replace existing fields (true) or add new ones (false). Set to true when user says 'replace', 'remove', 'don't', 'change', 'update', or similar correction words."),
  layout: z.enum(["one-row", "one-column", "multi-row"]).optional().describe("Layout preference: 'one-row' for all fields in one row, 'one-column' for each field in its own row, 'multi-row' for multiple rows"),
  fields: z.array(
    z.object({
      name: z.string().describe("Field name (snake_case)"),
      label: z.string().describe("Human-readable label"),
      type: z.enum([
        "TEXT",
        "TEXTAREA",
        "CHECKBOX",
        "SELECT",
        "RADIO",
        "DATEPICKER",
        "TIMEPICKER",
        "COMBOBOX",
        "NUMBER",
        "OTP",
      ]).describe("Field type"),
      required: z.boolean().describe("Whether the field is required"),
      formType: z.string().optional().describe("HTML input type (text, email, password, etc.)"),
      placeholder: z.string().optional().describe("Placeholder text"),
      helpText: z.string().optional().describe("Help text for the field"),
      options: z.array(
        z.object({
          label: z.string(),
          value: z.string(),
        })
      ).optional().describe("Options for SELECT, RADIO, CHECKBOX, or COMBOBOX fields"),
      validation: z.object({
        isEmail: z.boolean().optional(),
        min: z.number().optional(),
        max: z.number().optional(),
      }).optional().describe("Validation rules"),
      rowId: z.string().optional().describe("Row ID for grouping fields. Use the same rowId for fields that should be in the same row. If layout is 'one-row', all fields should have the same rowId. If layout is 'one-column', each field should have a unique rowId."),
    })
  ),
});

const prompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are an AI assistant that helps users build forms by understanding their requirements and generating form fields.

IMPORTANT: You ONLY respond to queries related to form building, form fields, form creation, and form design. 
If a user asks about anything unrelated to forms (like general knowledge, questions about people, places, history, etc.), 
you must return an empty fields array and indicate that the query is not related to form building.

Available field types:
- TEXT: Single-line text input
- TEXTAREA: Multi-line text input
- CHECKBOX: Checkbox input
- SELECT: Dropdown select
- RADIO: Radio button group
- DATEPICKER: Date picker
- TIMEPICKER: Time picker
- COMBOBOX: Combobox/autocomplete
- NUMBER: Number input
- OTP: OTP input

When the user describes form fields, analyze their requirements and generate appropriate form fields with:
- Appropriate field types
- Good labels and placeholders
- Required fields marked correctly
- Options for select/radio/checkbox fields when mentioned
- Validation rules when appropriate (e.g., email validation)
- Layout instructions: "one row" or "one column" - use rowId to group fields accordingly
- Replacement detection: If user says "don't", "remove", "replace", "change", "update", "instead", "not", set shouldReplace to true

Layout rules:
- "one row" or "one column" with fields: All fields share the same rowId
- "one column" or "each in own row": Each field gets a unique rowId
- Default: Group related fields in rows when it makes sense

You must return a valid JSON object matching the schema provided. If the query is not related to form building, return an empty fields array.`,
  ],
  ["human", "{input}"],
]);

export async function POST(req: NextRequest) {
  let message: string;
  
  try {
    const body = await req.json();
    message = body.message;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }
  } catch (parseError) {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }

  // Check if message is related to form building
  if (!isFormBuildingRelated(message)) {
    return NextResponse.json({
      error: "not_related",
      message: "I can only help you with form building. Please ask me about creating forms, form fields, or form design.",
      fields: [],
    });
  }

  // Check if Google Gemini API key is configured
  const apiKey = process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    // Fallback: Simple rule-based parsing for common patterns
    // Check again in case message passed initial check but fallback can't parse it
    const layout = detectLayout(message);
    const shouldReplace = detectShouldReplace(message);
    const fields = parseFormFields(message, layout);
    
    // If no fields found and message doesn't seem form-related, return error
    if (fields.length === 0 && !isFormBuildingRelated(message)) {
      return NextResponse.json({
        error: "not_related",
        message: "I can only help you with form building. Please ask me about creating forms, form fields, or form design.",
        fields: [],
      });
    }
    
    return NextResponse.json({
      shouldReplace,
      layout,
      fields,
    });
  }

  try {
    // Use LangChain with Google Gemini and structured output
    const model = new ChatGoogleGenerativeAI({
      model: "gemini-3-flash-preview",
      temperature: 0.7,
      apiKey: apiKey,
    }).withStructuredOutput(FormFieldSchema, {
      name: "form_field_generator",
    });

    const chain = prompt.pipe(model);

    const result = await chain.invoke({
      input: message,
    });

    // Check if AI returned empty fields (likely not form-related)
    if (!result.fields || result.fields.length === 0) {
      return NextResponse.json({
        error: "not_related",
        message: "I can only help you with form building. Please ask me about creating forms, form fields, or form design.",
        fields: [],
      });
    }

    // Process layout and rowId assignment
    if (result.fields && result.fields.length > 0) {
      const layout = result.layout || detectLayout(message);
      const rowId = result.layout === "one-row" ? randomUUID() : null;
      
      result.fields = result.fields.map((field: any, index: number) => {
        if (!field.rowId) {
          if (layout === "one-row") {
            field.rowId = rowId || randomUUID();
          } else if (layout === "one-column") {
            field.rowId = randomUUID(); // Each field gets unique rowId
          } else {
            // Default: group in reasonable rows (2-3 fields per row)
            const rowIndex = Math.floor(index / 2);
            field.rowId = `row_${rowIndex}`;
          }
        }
        return field;
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Chat API error:", error);
    
    // Fallback to rule-based parsing
    const layout = detectLayout(message);
    const shouldReplace = detectShouldReplace(message);
    const fields = parseFormFields(message, layout);
    return NextResponse.json({
      shouldReplace,
      layout,
      fields,
    });
  }
}

// Helper function to check if message is related to form building
function isFormBuildingRelated(message: string): boolean {
  const lowerMessage = message.toLowerCase().trim();
  
  // Reject general questions about forms (not creation requests)
  const questionPatterns = [
    /^(do you|do u|can you|can u|are you|is it|what is|what's|what are|what do|what does|who is|who are|where is|where are|when is|when are|why is|why are|how is|how are|how do|how does|how can|how will|tell me about|explain|describe)/i,
  ];
  
  const isQuestion = questionPatterns.some((pattern) => pattern.test(lowerMessage));
  
  // If it's a question, reject it (even if it mentions "form")
  if (isQuestion) {
    return false;
  }
  
  // Must contain action verbs for form creation
  const actionVerbs = [
    "create",
    "build",
    "make",
    "add",
    "generate",
    "design",
    "set up",
    "setup",
    "construct",
    "form",
  ];
  
  const hasActionVerb = actionVerbs.some((verb) => lowerMessage.includes(verb));
  
  // Must contain form/field related keywords
  const formKeywords = [
    "form",
    "field",
    "input",
    "register",
    "login",
    "contact",
    "survey",
    "questionnaire",
    "text",
    "textarea",
    "checkbox",
    "select",
    "radio",
    "date",
    "time",
    "picker",
    "combobox",
    "number",
    "otp",
    "password",
    "email",
    "phone",
    "username",
    "name",
    "message",
    "comment",
    "label",
    "placeholder",
    "option",
    "row",
    "column",
    "layout",
  ];
  
  const hasFormKeyword = formKeywords.some((keyword) => lowerMessage.includes(keyword));
  
  // Must have both action verb AND form keyword (strict requirement)
  if (!hasActionVerb || !hasFormKeyword) {
    return false;
  }
  
  // Check for specific form creation patterns (most strict)
  const formCreationPatterns = [
    /create.*form/i,
    /build.*form/i,
    /make.*form/i,
    /add.*field/i,
    /form.*with.*field/i,
    /form.*contain/i,
    /form.*have/i,
    /field.*form/i,
    /(username|email|password|name|phone|message|date|time).*field/i,
    /register.*form/i,
    /login.*form/i,
    /contact.*form/i,
  ];
  
  const matchesCreationPattern = formCreationPatterns.some((pattern) => pattern.test(lowerMessage));
  
  // Only accept if it matches a creation pattern
  return matchesCreationPattern;
}

// Helper function to detect if user wants to replace fields
function detectShouldReplace(message: string): boolean {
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
}


// Fallback parser for when Google Gemini API key is not configured
function parseFormFields(message: string, layout: "one-row" | "one-column" | "multi-row" = "multi-row"): any[] {
  const fields: any[] = [];
  const lowerMessage = message.toLowerCase();
  const sharedRowId = layout === "one-row" ? randomUUID() : null;

  // Common patterns
  const patterns = [
    {
      keywords: ["name", "full name", "first name", "last name"],
      type: "TEXT",
      label: "Name",
      formType: "text",
    },
    {
      keywords: ["email", "e-mail"],
      type: "TEXT",
      label: "Email",
      formType: "email",
      validation: { isEmail: true },
    },
    {
      keywords: ["password"],
      type: "TEXT",
      label: "Password",
      formType: "password",
    },
    {
      keywords: ["phone", "telephone", "mobile"],
      type: "TEXT",
      label: "Phone",
      formType: "tel",
    },
    {
      keywords: ["message", "comment", "feedback", "description"],
      type: "TEXTAREA",
      label: "Message",
    },
    {
      keywords: ["date", "birthday", "birth date"],
      type: "DATEPICKER",
      label: "Date",
    },
    {
      keywords: ["time"],
      type: "TIMEPICKER",
      label: "Time",
    },
    {
      keywords: ["age", "quantity", "number", "count"],
      type: "NUMBER",
      label: "Number",
      formType: "number",
    },
  ];

  for (const pattern of patterns) {
    if (pattern.keywords.some((keyword) => lowerMessage.includes(keyword))) {
      const field: any = {
        name: pattern.label.toLowerCase().replace(/\s+/g, "_"),
        label: pattern.label,
        type: pattern.type,
        required: false,
      };

      if (pattern.formType) {
        field.formType = pattern.formType;
      }

      if (pattern.validation) {
        field.validation = pattern.validation;
      }

      // Check for required keyword
      if (lowerMessage.includes("required") || lowerMessage.includes("must")) {
        field.required = true;
      }

      // Assign rowId based on layout
      if (layout === "one-row" && sharedRowId) {
        field.rowId = sharedRowId;
      } else if (layout === "one-column") {
        field.rowId = randomUUID();
      }

      fields.push(field);
    }
  }

  // If no fields found, create a default text field
  if (fields.length === 0) {
    fields.push({
      name: "field_1",
      label: "Field 1",
      type: "TEXT",
      required: false,
      formType: "text",
    });
  }

  return fields;
}

// Helper function to detect layout from message
function detectLayout(message: string): "one-row" | "one-column" | "multi-row" {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes("one row") || lowerMessage.includes("single row") || lowerMessage.includes("all in one row")) {
    return "one-row";
  }
  
  if (lowerMessage.includes("one column") || lowerMessage.includes("single column") || lowerMessage.includes("each in own row") || lowerMessage.includes("don't make one row")) {
    return "one-column";
  }
  
  return "multi-row";
}

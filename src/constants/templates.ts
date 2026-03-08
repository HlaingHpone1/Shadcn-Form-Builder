import { FieldTypeEnum } from "./index";

export interface FormTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  fields: Omit<FormField, "id">[];
}

// Helper function to generate field with unique IDs
const createTemplateField = (
  field: Omit<FormField, "id">,
  index: number,
): FormField => ({
  ...field,
  id: crypto.randomUUID(),
  name: field.name || `field_${index + 1}`,
});

export const formTemplates: FormTemplate[] = [
  {
    id: "contact",
    name: "Contact Form",
    description: "Standard contact form with name, email, and message fields",
    icon: "📧",
    fields: [
      {
        name: "name",
        label: "Full Name",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "text",
        placeholder: "Enter your full name",
        helpText: "Please enter your first and last name",
      },
      {
        name: "email",
        label: "Email Address",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "email",
        placeholder: "your.email@example.com",
        helpText: "We'll never share your email with anyone else",
        validation: {
          isEmail: true,
        },
      },
      {
        name: "subject",
        label: "Subject",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "text",
        placeholder: "What is this regarding?",
      },
      {
        name: "message",
        label: "Message",
        type: FieldTypeEnum.TEXTAREA,
        required: true,
        placeholder: "Enter your message here...",
        helpText: "Please provide as much detail as possible",
      },
    ],
  },
  {
    id: "login",
    name: "Login Form",
    description: "Simple login form with email and password",
    icon: "🔐",
    fields: [
      {
        name: "email",
        label: "Email Address",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "email",
        placeholder: "your.email@example.com",
        helpText: "Enter your registered email address",
        validation: {
          isEmail: true,
        },
      },
      {
        name: "password",
        label: "Password",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "password",
        placeholder: "Enter your password",
        helpText: "Enter your account password",
      },
    ],
  },
  {
    id: "registration",
    name: "Registration Form",
    description: "User registration form with name, email, password, and terms",
    icon: "👤",
    fields: [
      {
        name: "name",
        label: "Full Name",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "text",
        placeholder: "Enter your full name",
        helpText: "Enter your first and last name",
      },
      {
        name: "email",
        label: "Email Address",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "email",
        placeholder: "your.email@example.com",
        validation: {
          isEmail: true,
        },
      },
      {
        name: "password",
        label: "Password",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "password",
        placeholder: "Create a strong password",
        helpText: "Must be at least 8 characters with uppercase, number, and special character",
        validation: {
          min: 8,
          patterns: ["uppercase", "number", "special"],
        },
      },
      {
        name: "confirmPassword",
        label: "Confirm Password",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "password",
        placeholder: "Re-enter your password",
        helpText: "Please confirm your password",
      },
    ],
  },
  {
    id: "survey",
    name: "Survey Form",
    description: "Customer feedback survey with ratings and comments",
    icon: "📊",
    fields: [
      {
        name: "satisfaction",
        label: "How satisfied are you?",
        type: FieldTypeEnum.RADIO,
        required: true,
      },
      {
        name: "features",
        label: "Which features do you use?",
        type: FieldTypeEnum.CHECKBOX,
        required: false,
        helpText: "Select all that apply",
      },
      {
        name: "recommend",
        label: "Would you recommend us?",
        type: FieldTypeEnum.SELECT,
        required: true,
        placeholder: "Select an option",
      },
      {
        name: "comments",
        label: "Additional Comments",
        type: FieldTypeEnum.TEXTAREA,
        required: false,
        placeholder: "Share your thoughts...",
        helpText: "Optional: Tell us more about your experience",
      },
    ],
  },
  {
    id: "feedback",
    name: "Feedback Form",
    description: "Product or service feedback collection",
    icon: "💬",
    fields: [
      {
        name: "name",
        label: "Your Name",
        type: FieldTypeEnum.TEXT,
        required: false,
        formType: "text",
        placeholder: "Optional",
      },
      {
        name: "email",
        label: "Email",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "email",
        placeholder: "your.email@example.com",
        validation: {
          isEmail: true,
        },
      },
      {
        name: "rating",
        label: "Rating",
        type: FieldTypeEnum.SELECT,
        required: true,
        placeholder: "Select a rating",
      },
      {
        name: "feedback",
        label: "Your Feedback",
        type: FieldTypeEnum.TEXTAREA,
        required: true,
        placeholder: "What did you think?",
        helpText: "Please share your honest feedback",
      },
    ],
  },
  {
    id: "event",
    name: "Event Registration",
    description: "Event signup form with date selection and preferences",
    icon: "🎉",
    fields: [
      {
        name: "fullName",
        label: "Full Name",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "text",
        placeholder: "Enter your full name",
      },
      {
        name: "email",
        label: "Email Address",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "email",
        placeholder: "your.email@example.com",
        validation: {
          isEmail: true,
        },
      },
      {
        name: "phone",
        label: "Phone Number",
        type: FieldTypeEnum.TEXT,
        required: false,
        formType: "text",
        placeholder: "+1 (555) 123-4567",
      },
      {
        name: "eventDate",
        label: "Preferred Event Date",
        type: FieldTypeEnum.DATEPICKER,
        required: true,
        placeholder: "Select a date",
      },
      {
        name: "dietary",
        label: "Dietary Requirements",
        type: FieldTypeEnum.COMBOBOX,
        required: false,
        styleType: "base-ui",
        placeholder: "Select dietary preferences",
        helpText: "Select any dietary restrictions or preferences",
      },
      {
        name: "specialRequests",
        label: "Special Requests",
        type: FieldTypeEnum.TEXTAREA,
        required: false,
        placeholder: "Any special accommodations needed?",
      },
    ],
  },
  {
    id: "job-application",
    name: "Job Application",
    description: "Job application form with resume upload and experience",
    icon: "💼",
    fields: [
      {
        name: "firstName",
        label: "First Name",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "text",
        placeholder: "John",
      },
      {
        name: "lastName",
        label: "Last Name",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "text",
        placeholder: "Doe",
      },
      {
        name: "email",
        label: "Email Address",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "email",
        placeholder: "john.doe@example.com",
        validation: {
          isEmail: true,
        },
      },
      {
        name: "phone",
        label: "Phone Number",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "text",
        placeholder: "+1 (555) 123-4567",
      },
      {
        name: "position",
        label: "Position Applied For",
        type: FieldTypeEnum.SELECT,
        required: true,
        placeholder: "Select a position",
      },
      {
        name: "experience",
        label: "Years of Experience",
        type: FieldTypeEnum.TEXT,
        required: true,
        formType: "number",
        placeholder: "0",
        validation: {
          min: 0,
        },
      },
      {
        name: "coverLetter",
        label: "Cover Letter",
        type: FieldTypeEnum.TEXTAREA,
        required: false,
        placeholder: "Tell us why you're interested in this position...",
        helpText: "Optional but recommended",
      },
    ],
  },
  {
    id: "otp-verification",
    name: "OTP Verification",
    description: "OTP verification form for two-factor authentication or email verification",
    icon: "🔢",
    fields: [
      {
        name: "otp",
        label: "Verification Code",
        type: FieldTypeEnum.OTP,
        required: true,
        otpLength: 6,
        helpText: "Enter the 6-digit code sent to your email",
      },
    ],
  },
];

// Helper function to apply a template
export const applyTemplate = (template: FormTemplate): FormField[] => {
  return template.fields.map((field, index) =>
    createTemplateField(field, index),
  );
};

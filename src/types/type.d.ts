type FieldType =
  | "TEXT"
  | "TEXTAREA"
  | "CHECKBOX"
  | "SELECT"
  | "RADIO"
  | "DATEPICKER"
  | "TIMEPICKER"
  | "COMBOBOX"
  | "NUMBER";

interface FormFieldOption {
  id: string;
  label: string;
  value: string;
}

interface FormField {
  id: string;
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
  formType?: HTMLInputTypeAttribute;
  validation?: ValidationRules;
  isMulti?: boolean;
  styleType?: "radix-ui" | "base-ui";
  helpText?: string;
  placeholder?: string;
  options?: FormFieldOption[];
  rowId?: string; // For grouping fields into rows (columns)
  timeFormat?: "12hr" | "24hr"; // For TIMEPICKER fields
}

type ValidationRules = {
  min?: number;
  max?: number;
  patterns?: string[];
  isEmail?: boolean;
};

interface ComponentItem {
  type: FieldType;
  label: string;
  formType: HTMLInputTypeAttribute;
}

interface ComponentInfo {
  functionName: string;
  schemaName: string;
  schemaType: string;
}

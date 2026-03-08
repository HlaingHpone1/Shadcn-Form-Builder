import { FieldTypeEnum } from "@/constants";

type PackageManager = "npm" | "pnpm";

/**
 * Gets the list of required shadcn/ui components from form fields
 * @param fields - Array of FormField objects
 * @returns Set of component names
 */
const getRequiredComponents = (fields: FormField[]): Set<string> => {
  const components = new Set<string>();

  // Always include form, label, and button if any fields exist
  components.add("form");
  components.add("label");
  components.add("button");

  fields.forEach((field) => {
    switch (field.type) {
      case FieldTypeEnum.TEXT:
        // Text, Password, Email, Number all use input
        components.add("input");
        break;

      case FieldTypeEnum.TEXTAREA:
        components.add("textarea");
        break;

      case FieldTypeEnum.SELECT:
        components.add("select");
        break;

      case FieldTypeEnum.CHECKBOX:
        components.add("checkbox");
        break;

      case FieldTypeEnum.RADIO:
        components.add("radio-group");
        break;

      case FieldTypeEnum.DATEPICKER:
        // Date Picker requires calendar, popover, and button
        components.add("calendar");
        components.add("popover");
        // button already added above
        break;

      case FieldTypeEnum.TIMEPICKER:
        // Time Picker requires select and button (for format toggle)
        components.add("select");
        // button already added above
        break;

      case FieldTypeEnum.OTP:
        // OTP requires input-otp component
        components.add("input-otp");
        break;

      case FieldTypeEnum.COMBOBOX:
        // Combobox requires command and popover
        components.add("command");
        components.add("popover");
        break;

      case FieldTypeEnum.NUMBER:
        // Number uses input
        components.add("input");
        break;

      default:
        break;
    }
  });

  return components;
};

/**
 * Analyzes form fields and generates a shadcn/ui installation command
 * @param fields - Array of FormField objects
 * @param packageManager - Package manager to use ("npm" or "pnpm")
 * @returns Raw terminal command string (no markdown formatting)
 */
export const generateShadcnInstallCommand = (
  fields: FormField[],
  packageManager: PackageManager = "npm",
): string => {
  const components = getRequiredComponents(fields);
  const componentList = Array.from(components).sort();

  if (packageManager === "pnpm") {
    return `pnpm dlx shadcn@latest add ${componentList.join(" ")}`;
  }

  return `npx shadcn@latest add ${componentList.join(" ")}`;
};

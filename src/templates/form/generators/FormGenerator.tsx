import { FieldTypeEnum } from "@/constants";
import defaultValuesGenerator from "@/templates/form/generators/DefaultValuesGenerator";
import fieldGenerator from "@/templates/form/generators/FieldGenerator";
import importGenerator from "@/templates/form/generators/import-generator";
import zodGenerator from "@/templates/form/generators/ZodGenerator";

export const generateCode = (
  fields: FormField[],
  componentInfo: ComponentInfo,
) => {
  const zodSchema = zodGenerator(fields);
  const jsxFields = fieldGenerator(fields);
  const header = importGenerator(fields);
  const defaultValues = defaultValuesGenerator(fields);

  // Check if any combobox field is multi-select (needs anchor ref)
  const hasMultiCombobox = fields.some(
    (field) => field.type === FieldTypeEnum.COMBOBOX && field.isMulti,
  );
  
  // Check if any combobox field uses Radix UI (needs React import for useState)
  const hasRadixCombobox = fields.some(
    (field) => field.type === FieldTypeEnum.COMBOBOX && field.styleType === "radix-ui"
  );

  // Check if any field has helpText (needs FormDescription)
  const hasHelpText = fields.some((field) => field.helpText);

  return `
"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
${hasRadixCombobox ? "import * as React from 'react'" : ""}
import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  ${hasHelpText ? "FormDescription," : ""}
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

${header}

const ${componentInfo.schemaName} = z.object({
${zodSchema}
})

export type ${componentInfo.schemaType} = z.infer<typeof ${componentInfo.schemaName}>

${fields
  .filter((f) => 
    (f.type === FieldTypeEnum.SELECT || 
     f.type === FieldTypeEnum.RADIO || 
     f.type === FieldTypeEnum.CHECKBOX) && 
    f.options && 
    f.options.length > 0
  )
  .map((f) => {
    const optionsArray = f.options!
      .map((opt) => `  { id: "${opt.id}", label: "${opt.label}", value: "${opt.value}" }`)
      .join(",\n");
    return `const ${f.name}Options = [\n${optionsArray}\n];`;
  })
  .join("\n\n")}

export default function ${componentInfo.functionName}() {
  const form = useForm<${componentInfo.schemaType}>({
    resolver: zodResolver(${componentInfo.schemaName}),
    defaultValues: {
      ${defaultValues}
    },
  })

  ${hasMultiCombobox ? "const anchorRef = useComboboxAnchor();" : ""}

  function onSubmit(values: ${componentInfo.schemaType}) {
    console.log(values)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
${jsxFields}
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  )
}
  `.trim();
};

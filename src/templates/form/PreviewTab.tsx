import { DatePickerInput } from "@/components/date-picker";
import { TimePicker } from "@/components/time-picker";
import { OTPInputField } from "@/components/otp-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FieldTypeEnum } from "@/constants";
import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/utils";

type Item = { id: number; name: string };

// Helper function to convert FormFieldOption[] to Item[]
const convertOptionsToItems = (options: FormFieldOption[] | undefined): Item[] => {
  if (!options || options.length === 0) return [];
  return options.map((opt, index) => ({
    id: index + 1,
    name: opt.label,
  }));
};

const RadixComboboxPreview = ({ field }: { field: FormField }) => {
  const [selectedValue, setSelectedValue] = useState<string | undefined>(
    undefined,
  );
  const comboboxData = convertOptionsToItems(field.options);

  return (
    <Popover modal>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          type="button"
          className={cn(
            "h-9 w-full justify-between truncate",
            !selectedValue && "text-muted-foreground",
          )}
        >
          {selectedValue
            ? comboboxData.find((item) => item.id.toString() === selectedValue)?.name
            : (field.placeholder || field.label)}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <Command>
          <CommandInput placeholder="Search..." />
          <CommandList>
            <CommandEmpty>No items found.</CommandEmpty>
            <CommandGroup>
              {comboboxData.length === 0 ? (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  No options configured
                </div>
              ) : (
                comboboxData.map((item) => (
                  <CommandItem
                    value={item.id.toString()}
                    key={item.id}
                    onSelect={(currentValue) => {
                      setSelectedValue(currentValue);
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        item.id.toString() === selectedValue
                          ? "opacity-100"
                          : "opacity-0",
                      )}
                    />
                    {item.name}
                  </CommandItem>
                ))
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

const MultiComboboxPreview = ({ field }: { field: FormField }) => {
  const anchorRef = useComboboxAnchor();
  const [selectedItems, setSelectedItems] = useState<Item[]>([]);
  const comboboxData = convertOptionsToItems(field.options);

  return (
    <div ref={anchorRef} className="w-full">
      {comboboxData.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No options configured
        </p>
      ) : (
        <Combobox
          items={comboboxData}
          multiple
          autoHighlight
          itemToStringLabel={(item) => item.name}
          onValueChange={(selectedObjects: Item[]) => {
            setSelectedItems(selectedObjects);
          }}
        >
          <ComboboxChips className="flex flex-wrap gap-2 p-2 w-full border rounded-md">
            <ComboboxValue>
              {selectedItems.map((item) => (
                <ComboboxChip key={item.id} className="max-w-fit">
                  {item.name}
                </ComboboxChip>
              ))}
            </ComboboxValue>
            <ComboboxChipsInput
              className="flex-1 min-w-30"
              placeholder={field.placeholder || `${field.label}...`}
            />
          </ComboboxChips>
          <ComboboxContent anchor={anchorRef} align="start">
            <ComboboxEmpty>No items found.</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item.id} value={item}>
                  {item.name}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      )}
    </div>
  );
};

// OTP Preview Component with state
const OTPPreview = ({ field }: { field: FormField }) => {
  const [otpValue, setOtpValue] = useState("");
  return (
    <div className="mt-1.5">
      <OTPInputField
        value={otpValue}
        onChange={setOtpValue}
        length={field.otpLength || 6}
        className="w-full"
      />
    </div>
  );
};

// Field Preview Component
const FieldPreview = ({ field }: { field: FormField }) => {
  return (
    <div className="flex-1 min-w-0">
      <Label htmlFor={field.name} className="text-sm">
        {field.label}{" "}
        {field.required && <span className="text-red-500">*</span>}
      </Label>
      {field.type === FieldTypeEnum.TEXT && field.formType !== "password" && (
        <Input 
          id={field.name} 
          placeholder={field.placeholder || `${field.label}...`} 
          className="h-9 mt-1.5" 
        />
      )}

      {field.type === FieldTypeEnum.TEXT && field.formType === "password" && (
        <PasswordInput
          id={field.name}
          placeholder={field.placeholder || `${field.label}...`}
          type="password"
          className="h-9 mt-1.5"
        />
      )}
      {field.type === FieldTypeEnum.TEXTAREA && (
        <Textarea
          id={field.name}
          placeholder={field.placeholder || `${field.label}...`}
          className="min-h-[80px] mt-1.5"
        />
      )}
      {field.type === FieldTypeEnum.CHECKBOX && (
        <div className="space-y-3 py-2 mt-1.5">
          {(field.options || []).length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No options configured
            </p>
          ) : (
            field.options!.map((option) => (
              <div key={option.id} className="flex items-center gap-2">
                <Checkbox
                  id={`checkbox-${field.id}-${option.id}`}
                  className="cursor-pointer"
                />
                <Label
                  htmlFor={`checkbox-${field.id}-${option.id}`}
                  className="cursor-pointer text-sm"
                >
                  {option.label}
                </Label>
              </div>
            ))
          )}
        </div>
      )}

      {field.type === FieldTypeEnum.RADIO && (
        <RadioGroup defaultValue="" className="mt-1.5">
          {(field.options || []).length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No options configured
            </p>
          ) : (
            field.options!.map((option) => (
              <div key={option.id} className="flex items-center gap-2">
                <RadioGroupItem
                  value={option.value}
                  id={`radio-${field.id}-${option.id}`}
                />
                <Label
                  htmlFor={`radio-${field.id}-${option.id}`}
                  className="cursor-pointer text-sm"
                >
                  {option.label}
                </Label>
              </div>
            ))
          )}
        </RadioGroup>
      )}

      {field.type === FieldTypeEnum.SELECT && (
        <Select>
          <SelectTrigger className="w-full h-9 mt-1.5">
            <SelectValue placeholder={field.placeholder || `${field.label}...`} />
          </SelectTrigger>
          <SelectContent align="start" position="popper">
            {(field.options || []).length === 0 ? (
              <div className="px-2 py-1.5 text-sm text-muted-foreground">
                No options configured
              </div>
            ) : (
              field.options!.map((option) => (
                <SelectItem value={option.value} key={option.id}>
                  {option.label}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
      )}

      {field.type === FieldTypeEnum.DATEPICKER && (
        <DatePickerInput
          value={new Date()}
          onChange={() => {}}
          placeholder={field.placeholder || `${field.label}...`}
          className="w-full h-9 mt-1.5"
        />
      )}

      {field.type === FieldTypeEnum.TIMEPICKER && (
        <TimePicker
          mode={field.formType === "select" ? "select" : "input"}
          value={new Date()}
          onChange={() => {}}
          format24={field.timeFormat === "24hr"}
          placeholder={field.placeholder || `${field.label}...`}
          className="w-full mt-1.5"
        />
      )}

      {field.type === FieldTypeEnum.OTP && <OTPPreview field={field} />}

      {field.type === FieldTypeEnum.COMBOBOX && !field.isMulti && (
        <>
          {field.styleType === "radix-ui" ? (
            <div className="mt-1.5">
              <RadixComboboxPreview field={field} />
            </div>
          ) : (
            <div className="mt-1.5">
              {(() => {
                const comboboxData = convertOptionsToItems(field.options);
                return comboboxData.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No options configured
                  </p>
                ) : (
                  <Combobox
                    items={comboboxData}
                    itemToStringValue={(item: Item) =>
                      item ? item.id.toString() : ""
                    }
                    itemToStringLabel={(item) => (item ? item.name : "")}
                  >
                    <ComboboxInput
                      placeholder={field.placeholder || field.label}
                      className="h-9"
                      showClear
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>No items found.</ComboboxEmpty>
                      <ComboboxList>
                        {(item) => (
                          <ComboboxItem key={item.id} value={item}>
                            {item.name}
                          </ComboboxItem>
                        )}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                );
              })()}
            </div>
          )}
        </>
      )}

      {field.type === FieldTypeEnum.COMBOBOX && field.isMulti && (
        <div className="mt-1.5">
          <MultiComboboxPreview field={field} />
        </div>
      )}
      {field.helpText && (
        <p className="text-muted-foreground text-xs mt-1">{field.helpText}</p>
      )}
    </div>
  );
};

const PreviewTab = ({ fields }: { fields: FormField[] }) => {
  // Group fields by rowId
  const groupedFields = fields.reduce((acc, field) => {
    const rowId = field.rowId || "default";
    if (!acc[rowId]) {
      acc[rowId] = [];
    }
    acc[rowId].push(field);
    return acc;
  }, {} as Record<string, FormField[]>);

  // Convert to array of rows, maintaining order
  const rows = Object.values(groupedFields);

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-4">
      <div className="sticky top-0 dark:bg-transparent bg-background z-10 pb-4 border-b mb-4">
        <h2 className="text-lg font-semibold">Form Preview</h2>
        <p className="text-xs text-muted-foreground mt-1">
          {fields.length} {fields.length === 1 ? "field" : "fields"}
        </p>
      </div>
      {fields.length === 0 ? (
        <div className="text-center text-muted-foreground py-12">
          <p className="text-sm">No fields to preview yet.</p>
          <p className="text-xs mt-1">Add fields from the builder panel.</p>
        </div>
      ) : (
        <>
          {/* Note: This is a visual simulation. In a real app, use React Hook Form here too */}
          {rows.map((rowFields, rowIndex) => (
            <div key={rowFields[0]?.rowId || rowIndex} className="flex flex-col gap-6 sm:flex-row">
              {rowFields.map((field) => (
                <FieldPreview key={field.id} field={field} />
              ))}
            </div>
          ))}
          <div className="pt-4 border-t mt-4">
            <Button className="w-full">Submit</Button>
          </div>
        </>
      )}
    </div>
  );
};

export default PreviewTab;

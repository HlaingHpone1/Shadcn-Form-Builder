import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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
import { componentList, FieldTypeEnum, PASSWORD_RULES } from "@/constants";
import { Plus, Trash2, X, Search, GripVertical, ArrowUp, ArrowDown } from "lucide-react";
import React, { HTMLInputTypeAttribute, useState, useRef, useEffect } from "react";
import { useFormStore } from "@/store/formStore";

interface BuilderPanelProps {
  selectedField: FormField | null;
}

// Component Selector Popover
const ComponentSelector = ({ afterFieldId }: { afterFieldId: string }) => {
  const quickAddFieldNextTo = useFormStore((state) => state.quickAddFieldNextTo);
  const [open, setOpen] = useState(false);

  const handleSelectComponent = (type: FieldType) => {
    quickAddFieldNextTo(type, afterFieldId);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="h-6 w-6 shrink-0"
          title="Add field next to this one"
          onClick={(e) => e.stopPropagation()}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-64 p-0" align="start">
        <Command>
          <CommandInput placeholder="Search components..." />
          <CommandList>
            <CommandEmpty>No components found.</CommandEmpty>
            <CommandGroup>
              {componentList.map((component) => (
                <CommandItem
                  key={component.type}
                  onSelect={() => handleSelectComponent(component.type)}
                >
                  {component.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

const BuilderPanel = ({ selectedField }: BuilderPanelProps) => {
  const fields = useFormStore((state) => state.fields);
  const addField = useFormStore((state) => state.addField);
  const removeField = useFormStore((state) => state.removeField);
  const updateField = useFormStore((state) => state.updateField);
  const setFields = useFormStore((state) => state.setFields);
  const setSelectedFieldId = useFormStore((state) => state.setSelectedFieldId);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleAddField = (type: FieldType) => {
    const id = crypto.randomUUID();
    
    // Find the next available field number by checking existing field names
    const getNextFieldNumber = () => {
      const fieldNumbers = fields
        .map((f) => {
          const match = f.name.match(/^field_(\d+)$/);
          return match ? parseInt(match[1], 10) : 0;
        })
        .filter((num) => num > 0);
      
      if (fieldNumbers.length === 0) {
        return 1;
      }
      
      const maxNumber = Math.max(...fieldNumbers);
      return maxNumber + 1;
    };
    
    const defaultOptions: FormFieldOption[] | undefined = 
      (type === FieldTypeEnum.SELECT || 
       type === FieldTypeEnum.RADIO || 
       type === FieldTypeEnum.CHECKBOX ||
       type === FieldTypeEnum.COMBOBOX)
        ? [
            { id: crypto.randomUUID(), label: "Option 1", value: "option_1" },
            { id: crypto.randomUUID(), label: "Option 2", value: "option_2" },
            { id: crypto.randomUUID(), label: "Option 3", value: "option_3" },
          ]
        : undefined;

    addField({
      id,
      name: `field_${getNextFieldNumber()}`,
      label: "New Label",
      type,
      isMulti: false,
      styleType: type === "COMBOBOX" ? "base-ui" : "radix-ui",
      required: false,
      formType: type === FieldTypeEnum.NUMBER ? "number" : "text",
      options: defaultOptions,
    });
    setSelectedFieldId(id);
  };

  const handleRemoveField = (id: string) => {
    removeField(id);
  };

  const handleClearAllFields = () => {
    if (fields.length === 0) return;
    if (confirm("Are you sure you want to clear all fields? This action cannot be undone.")) {
      setFields([]);
      setSelectedFieldId(null);
    }
  };

  const handleUpdateField = (id: string, updates: Partial<FormField>) => {
    updateField(id, updates);
  };

  const handleValidationChange = (key: string, value: unknown) => {
    if (!selectedField) return;
    handleUpdateField(selectedField.id, {
      validation: {
        ...selectedField.validation,
        [key]: value,
      },
    });
  };

  const handlePatternToggle = (ruleKey: string, checked: boolean) => {
    if (!selectedField) return;
    const currentPatterns = selectedField.validation?.patterns || [];
    let newPatterns;

    if (checked) {
      // Add key if not present
      newPatterns = [...currentPatterns, ruleKey];
    } else {
      // Remove key
      newPatterns = currentPatterns.filter((p) => p !== ruleKey);
    }

    handleUpdateField(selectedField.id, {
      validation: { ...selectedField.validation, patterns: newPatterns },
    });
  };

  const handleAddOption = () => {
    if (!selectedField) return;
    const currentOptions = selectedField.options || [];
    const newOption: FormFieldOption = {
      id: crypto.randomUUID(),
      label: `Option ${currentOptions.length + 1}`,
      value: `option_${currentOptions.length + 1}`,
    };
    handleUpdateField(selectedField.id, {
      options: [...currentOptions, newOption],
    });
  };

  const handleRemoveOption = (optionId: string) => {
    if (!selectedField) return;
    const currentOptions = selectedField.options || [];
    handleUpdateField(selectedField.id, {
      options: currentOptions.filter((opt) => opt.id !== optionId),
    });
  };

  const handleUpdateOption = (optionId: string, updates: Partial<FormFieldOption>) => {
    if (!selectedField) return;
    const currentOptions = selectedField.options || [];
    handleUpdateField(selectedField.id, {
      options: currentOptions.map((opt) =>
        opt.id === optionId ? { ...opt, ...updates } : opt,
      ),
    });
  };

  const handleMoveOption = (optionId: string, direction: "up" | "down") => {
    if (!selectedField) return;
    const currentOptions = selectedField.options || [];
    const index = currentOptions.findIndex((opt) => opt.id === optionId);
    if (index === -1) return;

    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= currentOptions.length) return;

    const newOptions = [...currentOptions];
    [newOptions[index], newOptions[newIndex]] = [
      newOptions[newIndex],
      newOptions[index],
    ];
    handleUpdateField(selectedField.id, { options: newOptions });
  };

  return (
    <div className="h-full flex flex-col space-y-5">
      {/* Add Components Section - Compact */}
      <Card className="gap-3">
        <CardHeader className="gap-0">
          <CardTitle className="text-base ">Add Field</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-1.5">
            {componentList.map((component) => (
              <Button
                key={component.type}
                size="sm"
                variant="outline"
                onClick={() => handleAddField(component.type)}
                className="h-8 text-xs justify-start"
                title={component.label}
              >
                <Plus className="w-3 h-3 mr-1.5" />
                {component.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Fields List and Settings - Side by Side Layout */}
      <div className="flex-1 flex gap-3 min-h-0 -mt-1 flex-row-reverse">
        {/* Fields List - Left Side */}
        <Card
          className={`flex flex-col min-h-0 gap-3 ${selectedField ? "w-1/2" : "w-full"}`}
        >
          <CardHeader className="pb-2 shrink-0 gap-0">
            <div className="flex items-center justify-between mb-2">
              <CardTitle className="text-base">
                Fields ({fields.length})
              </CardTitle>
              {fields.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={handleClearAllFields}
                  title="Clear all fields"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
            {fields.length > 0 && (
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  ref={searchInputRef}
                  data-field-search-input
                  placeholder="Search fields..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 h-8 text-sm"
                />
              </div>
            )}
          </CardHeader>
          <CardContent className="flex-1 overflow-auto space-y-1.5 pt-0">
            {fields.length === 0 ? (
              <div className="text-center text-sm text-muted-foreground py-8">
                No fields yet. Add a field to get started.
              </div>
            ) : (() => {
              // Group fields by rowId
              const filteredFields = fields.filter((field) => {
                if (!searchQuery) return true;
                const query = searchQuery.toLowerCase();
                return (
                  field.label?.toLowerCase().includes(query) ||
                  field.name?.toLowerCase().includes(query) ||
                  field.type?.toLowerCase().includes(query)
                );
              });

              const groupedFields = filteredFields.reduce((acc, field) => {
                const rowId = field.rowId || "default";
                if (!acc[rowId]) {
                  acc[rowId] = [];
                }
                acc[rowId].push(field);
                return acc;
              }, {} as Record<string, FormField[]>);

              const rows = Object.values(groupedFields);

              return rows.map((rowFields, rowIndex) => (
                <div
                  key={rowFields[0]?.rowId || rowIndex}
                  className="flex flex-col gap-1.5 sm:flex-row"
                >
                  {rowFields.map((field) => (
                    <div
                      key={field.id}
                      onClick={() => setSelectedFieldId(field.id)}
                      className={`flex-1 p-2.5 border rounded-md cursor-pointer transition-colors relative group ${
                        selectedField?.id === field.id
                          ? "bg-primary/5 border-primary shadow-sm"
                          : "bg-card hover:bg-accent"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium truncate">
                              {field.label || "Unnamed"}
                            </span>
                            {field.required && (
                              <span className="text-red-500 text-xs">*</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-muted-foreground capitalize">
                              {field.type.toLowerCase()} {field.styleType}
                            </span>
                            {field.formType && field.formType !== "text" && (
                              <>
                                <span className="text-muted-foreground">•</span>
                                <span className="text-xs text-muted-foreground">
                                  {field.formType}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveField(field.id);
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                          <ComponentSelector afterFieldId={field.id} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ));
            })()}
          </CardContent>
        </Card>

        {/* Selected Field Details - Right Side */}
        {selectedField && (
          <Card className="w-1/2 flex flex-col min-h-0 gap-3">
            <CardHeader className="pb-2 shrink-0 gap-0">
              <CardTitle className="text-base">Field Settings</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto space-y-4 pt-0">
              {/* Component Type Switcher */}
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">
                  Component Type
                </Label>
                <Select
                  value={selectedField.type}
                  onValueChange={(newType: FieldType) => {
                    // Handle type switching with appropriate defaults
                    const updates: Partial<FormField> = { type: newType };
                    
                    // When switching to TEXTAREA, remove formType
                    if (newType === FieldTypeEnum.TEXTAREA) {
                      updates.formType = undefined;
                    }
                    
                    // When switching to TEXT, set default formType if not set
                    if (newType === FieldTypeEnum.TEXT && !selectedField.formType) {
                      updates.formType = "text";
                    }
                    
                    // When switching to NUMBER, set formType to number
                    if (newType === FieldTypeEnum.NUMBER) {
                      updates.formType = "number";
                    }
                    
                    // When switching to components that need options (SELECT, CHECKBOX, RADIO, COMBOBOX)
                    if ([FieldTypeEnum.SELECT, FieldTypeEnum.CHECKBOX, FieldTypeEnum.RADIO, FieldTypeEnum.COMBOBOX].includes(newType as FieldTypeEnum)) {
                      // Keep options if they exist, otherwise create default ones
                      if (!selectedField.options || selectedField.options.length === 0) {
                        updates.options = [
                          { id: crypto.randomUUID(), label: "Option 1", value: "option_1" },
                          { id: crypto.randomUUID(), label: "Option 2", value: "option_2" },
                        ];
                      }
                    } else {
                      // Remove options for components that don't need them
                      updates.options = undefined;
                    }
                    
                    // When switching to COMBOBOX, set default styleType
                    if (newType === FieldTypeEnum.COMBOBOX) {
                      updates.styleType = updates.styleType || "base-ui";
                      updates.isMulti = updates.isMulti || false;
                    } else {
                      // Remove styleType and isMulti for non-combobox types
                      if (selectedField.type === FieldTypeEnum.COMBOBOX) {
                        updates.styleType = undefined;
                        updates.isMulti = undefined;
                      }
                    }
                    
                    handleUpdateField(selectedField.id, updates);
                  }}
                >
                  <SelectTrigger className="h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Show all component types */}
                    <SelectItem value={FieldTypeEnum.TEXT}>Text Input</SelectItem>
                    <SelectItem value={FieldTypeEnum.TEXTAREA}>Textarea</SelectItem>
                    <SelectItem value={FieldTypeEnum.SELECT}>Select</SelectItem>
                    <SelectItem value={FieldTypeEnum.CHECKBOX}>Checkbox</SelectItem>
                    <SelectItem value={FieldTypeEnum.RADIO}>Radio</SelectItem>
                    <SelectItem value={FieldTypeEnum.DATEPICKER}>Datepicker</SelectItem>
                    <SelectItem value={FieldTypeEnum.TIMEPICKER}>Time Picker</SelectItem>
                    <SelectItem value={FieldTypeEnum.OTP}>OTP Input</SelectItem>
                    <SelectItem value={FieldTypeEnum.COMBOBOX}>Combobox</SelectItem>
                    <SelectItem value={FieldTypeEnum.NUMBER}>Number</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">
                    Label
                  </Label>
                  <Input
                    value={selectedField.label}
                    onChange={(e) =>
                      handleUpdateField(selectedField.id, {
                        label: e.target.value,
                      })
                    }
                    className="h-8 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">
                    Database key
                  </Label>
                  <Input
                    value={selectedField.name}
                    onChange={(e) =>
                      handleUpdateField(selectedField.id, {
                        name: e.target.value,
                      })
                    }
                    className="h-8 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id={`req-${selectedField.id}`}
                  checked={selectedField.required}
                  onCheckedChange={(c) =>
                    handleUpdateField(selectedField.id, { required: c })
                  }
                />
                <Label htmlFor={`req-${selectedField.id}`} className="text-sm">
                  Required Field
                </Label>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">
                  Placeholder
                </Label>
                <Input
                  value={selectedField.placeholder || ""}
                  onChange={(e) =>
                    handleUpdateField(selectedField.id, {
                      placeholder: e.target.value,
                    })
                  }
                  placeholder="Enter placeholder text..."
                  className="h-8 text-sm"
                />
              </div>

              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">
                  Help Text
                </Label>
                <Input
                  value={selectedField.helpText || ""}
                  onChange={(e) =>
                    handleUpdateField(selectedField.id, {
                      helpText: e.target.value,
                    })
                  }
                  placeholder="Enter help text..."
                  className="h-8 text-sm"
                />
              </div>

              {selectedField.type === "COMBOBOX" && (
                <>
                  {selectedField.styleType === "base-ui" && (
                    <div className="flex items-center space-x-2">
                      <Switch
                        id={`multi-${selectedField.id}`}
                        checked={selectedField.isMulti}
                        onCheckedChange={(c) =>
                          handleUpdateField(selectedField.id, { isMulti: c })
                        }
                      />
                      <Label
                        htmlFor={`multi-${selectedField.id}`}
                        className="text-sm"
                      >
                        Multi
                      </Label>
                    </div>
                  )}

                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">
                      Combobox Type
                    </Label>
                    <Select
                      value={selectedField.styleType ?? "radix-ui"}
                      onValueChange={(value: "base-ui" | "radix-ui") =>
                        handleUpdateField(selectedField.id, {
                          styleType: value,
                        })
                      }
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="base-ui">Base UI</SelectItem>
                        <SelectItem value="radix-ui">Radix UI</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {selectedField.type === FieldTypeEnum.TEXT && (
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">
                    Input Type
                  </Label>
                  <Select
                    value={selectedField.formType}
                    onValueChange={(newType: string) =>
                      handleUpdateField(selectedField.id, {
                        formType: newType as HTMLInputTypeAttribute,
                        validation: {
                          ...selectedField.validation,
                          isEmail: newType === "email",
                        },
                      })
                    }
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="password">Password</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedField.type === FieldTypeEnum.TIMEPICKER && (
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">
                    Time Format
                  </Label>
                  <Select
                    value={selectedField.timeFormat || "12hr"}
                    onValueChange={(newFormat: "12hr" | "24hr") =>
                      handleUpdateField(selectedField.id, {
                        timeFormat: newFormat,
                      })
                    }
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12hr">12 Hour (AM/PM)</SelectItem>
                      <SelectItem value="24hr">24 Hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {selectedField.type === FieldTypeEnum.OTP && (
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">
                    OTP Length
                  </Label>
                  <Select
                    value={(selectedField.otpLength || 6).toString()}
                    onValueChange={(newLength: string) =>
                      handleUpdateField(selectedField.id, {
                        otpLength: parseInt(newLength, 10),
                      })
                    }
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="4">4 Digits</SelectItem>
                      <SelectItem value="5">5 Digits</SelectItem>
                      <SelectItem value="6">6 Digits</SelectItem>
                      <SelectItem value="8">8 Digits</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {(selectedField.type === FieldTypeEnum.SELECT ||
                selectedField.type === FieldTypeEnum.RADIO ||
                selectedField.type === FieldTypeEnum.CHECKBOX ||
                selectedField.type === FieldTypeEnum.COMBOBOX) && (
                <div className="space-y-3 border-t pt-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-muted-foreground">
                      Options
                    </h4>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleAddOption}
                      className="h-7 text-xs"
                    >
                      <Plus className="w-3 h-3 mr-1.5" />
                      Add Option
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {(selectedField.options || []).length === 0 ? (
                      <p className="text-xs text-muted-foreground py-2">
                        No options yet. Add options to configure this field.
                      </p>
                    ) : (
                      (selectedField.options || []).map((option, index) => (
                        <div
                          key={option.id}
                          className="flex items-center gap-2 p-2 border rounded-md bg-card"
                        >
                          <div className="flex items-center gap-1 shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 p-0"
                              onClick={() => handleMoveOption(option.id, "up")}
                              disabled={index === 0}
                            >
                              <ArrowUp className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 p-0"
                              onClick={() => handleMoveOption(option.id, "down")}
                              disabled={index === (selectedField.options || []).length - 1}
                            >
                              <ArrowDown className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="flex-1 grid grid-cols-2 gap-2">
                            <Input
                              value={option.label}
                              onChange={(e) =>
                                handleUpdateOption(option.id, {
                                  label: e.target.value,
                                })
                              }
                              placeholder="Option Label"
                              className="h-7 text-xs"
                            />
                            <Input
                              value={option.value}
                              onChange={(e) =>
                                handleUpdateOption(option.id, {
                                  value: e.target.value,
                                })
                              }
                              placeholder="Option Value"
                              className="h-7 text-xs font-mono"
                            />
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                            onClick={() => handleRemoveOption(option.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {(selectedField.formType === "number" ||
                selectedField.formType === "password") && (
                <div className="space-y-3 border-t pt-3">
                  <h4 className="text-sm font-semibold text-muted-foreground">
                    Validation Rules
                  </h4>

                  {/* Number Specific */}
                  {selectedField.formType === "number" && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs mb-1.5 block">
                          Min Value
                        </Label>
                        <Input
                          type="number"
                          className="h-8"
                          value={selectedField.validation?.min || ""}
                          placeholder="Min"
                          onChange={(e) =>
                            handleValidationChange(
                              "min",
                              e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label className="text-xs mb-1.5 block">
                          Max Value
                        </Label>
                        <Input
                          type="number"
                          className="h-8"
                          value={selectedField.validation?.max || ""}
                          placeholder="Max"
                          onChange={(e) =>
                            handleValidationChange(
                              "max",
                              e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            )
                          }
                        />
                      </div>
                    </div>
                  )}

                  {/* Password Specific */}
                  {selectedField.formType === "password" && (
                    <>
                      <div>
                        <Label className="text-xs mb-1.5 block">
                          Min Length
                        </Label>
                        <Input
                          type="number"
                          className="h-8"
                          value={selectedField.validation?.min || ""}
                          placeholder="e.g. 8"
                          onChange={(e) =>
                            handleValidationChange(
                              "min",
                              e.target.value
                                ? Number(e.target.value)
                                : undefined,
                            )
                          }
                        />
                      </div>

                      <div className="space-y-2 border rounded-md p-3">
                        <Label className="text-xs font-semibold">
                          Password Complexity
                        </Label>
                        <div className="flex flex-col gap-2">
                          {Object.values(PASSWORD_RULES).map((rule) => (
                            <div
                              key={rule.id}
                              className="flex items-center space-x-2"
                            >
                              <Checkbox
                                id={`${selectedField.id}-${rule.id}`}
                                checked={selectedField.validation?.patterns?.includes(
                                  rule.id,
                                )}
                                onCheckedChange={(checked) =>
                                  handlePatternToggle(
                                    rule.id,
                                    checked as boolean,
                                  )
                                }
                              />
                              <label
                                htmlFor={`${selectedField.id}-${rule.id}`}
                                className="text-xs font-medium leading-none cursor-pointer"
                              >
                                {rule.label}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default BuilderPanel;

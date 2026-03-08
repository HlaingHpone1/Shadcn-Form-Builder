import { FieldTypeEnum } from "@/constants";

const fieldGenerator = (fields: FormField[]): string => {
  return fields
    .map((f) => {
      switch (f.type) {
        case FieldTypeEnum.CHECKBOX:
          const checkboxOptions = f.options || [];
          const checkboxOptionsArray = checkboxOptions.length > 0 
            ? `[\n${checkboxOptions.map(opt => `    { id: "${opt.id}", label: "${opt.label}", value: "${opt.value}" }`).join(",\n")}\n  ]`
            : "[]";
          return `
              <FormField
                  control={form.control}
                  name="${f.name}"
                  render={({field}) => (
                    <FormItem>
                    <FormLabel>${f.label} ${
                      f.required
                        ? ` <span className="text-red-500">*</span>`
                        : ""
                    } </FormLabel>
                      {${checkboxOptions.length > 0 ? `${f.name}Options` : "[]"}
                        .map((option) =>
                          <div key={option.id} className="flex items-center gap-2">
                          <FormControl>
                            <Checkbox
                                id={\`checkbox-\${option.id}\`}
                              checked={field.value${
                                f.required ? "" : "?"
                              }.includes(option.value)}
                              onCheckedChange={(checked) =>
                                field.onChange(
                                  checked
                                    ? [${
                                      f.required
                                        ? "...field.value"
                                        : "...(field?.value ?? [])"
                                    }, option.value]
                                    : field.value${
                                      f.required ? "" : "?"
                                    }.filter((val: string) => val !== option.value)
                                )
                              } />
                          </FormControl>
                          <label
                            htmlFor={\`checkbox-\${option.id}\`}
                            className="cursor-pointer"
                          >
                            {option.label}
                          </label>
                        </div>
                        )}
                      ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                      <FormMessage />
                    </FormItem>
                )}
              />
            `;

        case FieldTypeEnum.RADIO:
          const radioOptions = f.options || [];
          return `
              <FormField
                  control={form.control}
                  name="${f.name}"
                  render={({field}) => (
                    <FormItem>
                    <FormLabel>${f.label} ${
                      f.required
                        ? ` <span className="text-red-500">*</span>`
                        : ""
                    } </FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          {${radioOptions.length > 0 ? `${f.name}Options` : "[]"}.map((option) => (
                            <div key={option.id} className="flex items-center gap-2">
                              <RadioGroupItem
                                value={option.value}
                                id={\`radio-\${option.id}\`}
                              />
                              <label
                                htmlFor={\`radio-\${option.id}\`}
                                className="cursor-pointer text-sm"
                              >
                                {option.label}
                              </label>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                      <FormMessage />
                    </FormItem>
                )}
              />
            `;

        case FieldTypeEnum.TEXTAREA:
          return `
              <FormField
                      control={form.control}
                      name="${f.name}"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>${f.label} ${
                            f.required
                              ? ` <span className="text-red-500">*</span>`
                              : ""
                          } </FormLabel>
                          <FormControl>
                            <Textarea placeholder="${
                              f.placeholder || `${f.label}...`
                            }"  className="resize-none" {...field} />
                          </FormControl>
                          ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
            `;

        case FieldTypeEnum.TEXT:
          switch (f.formType) {
            case "password":
              return `
                <FormField
                  control={form.control}
                  name="${f.name}"
                  render={({ field }) => (
                    <FormItem className="gap-3">
                      <FormLabel>
                        ${f.label}${
                          f.required
                            ? ` <span className="text-red-500">*</span>`
                            : ""
                        }
                      </FormLabel>
                      <FormControl>
                        <PasswordInput
                          autoComplete="off"
                          placeholder="${f.placeholder || `${f.label}...`}"
                          {...field}
                        />
                      </FormControl>
                      ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                      <FormMessage />
                    </FormItem>
                  )}
                />`;
          }

          return `
                <FormField
                  control={form.control}
                  name="${f.name}"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>${f.label} ${
                        f.required
                          ? ` <span className="text-red-500">*</span>`
                          : ""
                      } </FormLabel>
                      <FormControl>
                        <Input placeholder="${f.placeholder || `${f.label}...`}"
                          type="${f.formType ?? "text"}"
                        {...field} />
                      </FormControl>
                      ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                      <FormMessage />
                    </FormItem>
                  )}
                />`;

        case FieldTypeEnum.SELECT:
          const selectOptions = f.options || [];
          return `
            <FormField
              control={form.control}
              name="${f.name}"
              render={({ field }) => (
                <FormItem>
                    <FormLabel>${f.label} ${
                      f.required
                        ? ` <span className="text-red-500">*</span>`
                        : ""
                    } </FormLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(value ? value : undefined)
                    }
                    defaultValue={field.value?.toString()}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="${f.placeholder || `${f.label}...`}" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent align="start" position="popper">
                      {${selectOptions.length > 0 ? `${f.name}Options` : "[]"}.length === 0 ? (
                        <div className="px-2 py-1.5 text-sm text-muted-foreground">
                          No options configured
                        </div>
                      ) : (
                        ${selectOptions.length > 0 ? `${f.name}Options` : "[]"}.map((option) => (
                          <SelectItem
                            value={option.value}
                            key={option.id}
                          >
                            {option.label}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                  <FormMessage />
                </FormItem>
              )}
            />
          `;

        case FieldTypeEnum.DATEPICKER:
          return `
          <FormField
          control={form.control}
          name="${f.name}"
          render={({ field }) => {
            const { value, onChange, ...rest } = field;
            return (
              <FormItem className="flex flex-col">
                <FormLabel>${f.label} ${
                  f.required ? ` <span className="text-red-500">*</span>` : ""
                } </FormLabel>
                <FormControl>
                  <DatePickerInput
                    value={value ? new Date(value) : undefined}
                    onChange={(date) => onChange(date ? date.toISOString() : undefined)}
                    {...rest}
                    placeholder="${f.placeholder || `${f.label}...`}"
                  />
                </FormControl>
                ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                <FormMessage />
              </FormItem>
            );
          }}
        />
          `;

        case FieldTypeEnum.TIMEPICKER:
          const timeMode = f.formType === "select" ? "select" : "input";
          return `
          <FormField
          control={form.control}
          name="${f.name}"
          render={({ field }) => {
            const { value, onChange, ...rest } = field;
            return (
              <FormItem className="flex flex-col">
                <FormLabel>${f.label} ${
                  f.required ? ` <span className="text-red-500">*</span>` : ""
                } </FormLabel>
                <FormControl>
                  <TimePicker
                    mode="${timeMode}"
                    value={value ? new Date(value) : undefined}
                    onChange={(date) => onChange(date ? date.toISOString() : undefined)}
                    {...rest}
                    placeholder="${f.placeholder || `${f.label}...`}"
                  />
                </FormControl>
                ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                <FormMessage />
              </FormItem>
            );
          }}
        />
          `;

        case FieldTypeEnum.OTP:
          const otpLength = f.otpLength || 6;
          return `
          <FormField
          control={form.control}
          name="${f.name}"
          render={({ field }) => {
            return (
              <FormItem className="flex flex-col">
                <FormLabel>${f.label} ${
                  f.required ? ` <span className="text-red-500">*</span>` : ""
                } </FormLabel>
                <FormControl>
                  <OTPInputField
                    value={field.value || ""}
                    onChange={field.onChange}
                    length={${otpLength}}
                  />
                </FormControl>
                ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                <FormMessage />
              </FormItem>
            );
          }}
        />
          `;

        case FieldTypeEnum.COMBOBOX:
          const comboboxType = f.styleType ?? "base-ui";
          const isRadix = comboboxType === "radix-ui";

          if (f.isMulti) {
            return `
                    <FormField
          control={form.control}
          name="${f.name}"
          render={({ field }) => {
            const selectedItems = data.filter((item) =>
              field.value?.includes(item.id.toString()),
            );

            return (
              <FormItem className="flex flex-col">
               <FormLabel>${f.label}
      ${f.required ? ` <span className="text-red-500">*</span>` : ""}
      </FormLabel>
                <FormControl>
                  <div ref={anchorRef} className="w-full">
                    <Combobox
                      items={data}
                      multiple
                      autoHighlight
                      itemToStringLabel={(item) => item.name}
                      onValueChange={(selectedObjects: Item[]) => {
                        const ids = selectedObjects.map((obj) =>
                          obj.id.toString(),
                        );
                        field.onChange(ids);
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
                        <ComboboxChipsInput className="flex-1 min-w-30" placeholder="${f.placeholder || `${f.label}...`}" />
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
                  </div>
                </FormControl>
                ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
                <FormMessage />
              </FormItem>
            );
          }}
        />
            `;
          }
          if (isRadix) {
            return `
          <FormField
  control={form.control}
  name="${f.name}"
  render={({ field }) => {
    const selectedItem = data.find((item) => item.id.toString() === field.value);

    return (
      <FormItem className="flex flex-col">
        <FormLabel>${f.label}
        ${f.required ? ` <span className="text-red-500">*</span>` : ""}
        </FormLabel>
        <Popover modal>
          <PopoverTrigger asChild>
            <FormControl>
              <Button
                variant="outline"
                role="combobox"
                type="button"
                className={cn(
                  'h-9 w-full justify-between truncate',
                  !field.value && 'text-muted-foreground'
                )}
              >
                {field.value
                  ? selectedItem?.name
                  : "${f.placeholder || f.label}"}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </FormControl>
          </PopoverTrigger>
          <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
            <Command>
              <CommandInput
                placeholder="Search..."
              />
              <CommandList>
                <CommandEmpty>No items found.</CommandEmpty>
                <CommandGroup>
                  {data.map((item) => (
                    <CommandItem
                      value={item.name}
                      key={item.id}
                      onSelect={() => {
                        if (item.id.toString() === field.value) {
                          field.onChange(undefined);
                        } else {
                          field.onChange(item.id.toString());
                        }
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          item.id.toString() === field.value
                            ? 'opacity-100'
                            : 'opacity-0'
                        )}
                      />
                      {item.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
        <FormMessage />
      </FormItem>
    );
  }}
/>
          `;
          }

          return `
          <FormField
  control={form.control}
  name="${f.name}"
  render={({ field }) => (
    <FormItem className="flex flex-col">
      <FormLabel>${f.label}
      ${f.required ? ` <span className="text-red-500">*</span>` : ""}
      </FormLabel>
      
      <FormControl>
        <Combobox
          items={data}
          itemToStringValue={(data) => data.id.toString()}
          itemToStringLabel={(data: Item) => data.name}
          onValueChange={(value) =>
            field.onChange(value ? value.id.toString() : undefined)
          }>
              <ComboboxInput
                placeholder="${f.placeholder || f.label}"
                ref={field.ref}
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
      </FormControl>
      ${f.helpText ? `<FormDescription>${f.helpText}</FormDescription>` : ""}
      
      <FormMessage />
    </FormItem>
  )}
/>
          `;

        default:
          return "";
      }
    })
    .join("\n");
};

export default fieldGenerator;

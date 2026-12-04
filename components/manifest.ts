type ItemSeed = {
  title: string;
  type: "ui" | "lib" | "style";
  files: string[];
  dependencies?: string[];
  requires?: string[];
  assets?: string;
};

type VariantSeed = {
  id: string;
  name: string;
  example: string;
  item: string;
};

type ComponentSeed = {
  id: string;
  name: string;
  category: string;
  description: string;
  wide?: boolean;
  variants: VariantSeed[];
};

type GroupSeed = {
  id: string;
  name: string;
  description: string;
  components: ComponentSeed[];
};

export type FileRole = "example" | "component" | "shared";

function closure(items: Record<string, ItemSeed>, root: string) {
  const order: string[] = [];
  const visit = (name: string) => {
    if (order.includes(name)) return;
    const item = items[name];
    if (!item) throw new Error(`Unknown registry item: ${name}`);
    order.push(name);
    item.requires?.forEach(visit);
  };
  visit(root);
  return order;
}

const variant = (
  id: string,
  name: string,
  example: string,
  item: string,
): VariantSeed => ({ id, name, example, item });

function collection(
  id: string,
  name: string,
  description: string,
  items: Record<string, ItemSeed>,
  groups: GroupSeed[],
) {
  const root = `components/collections/${id}`;
  return {
    id,
    name,
    description,
    items: Object.entries(items).map(([itemName, item]) => ({
      name: itemName,
      title: item.title,
      type: item.type,
      files: item.files.map((file) => `${root}/${file}`),
      dependencies: item.dependencies ?? [],
      requires: item.requires ?? [],
      assets: item.assets ?? null,
    })),
    groups: groups.map((group) => ({
      id: group.id,
      name: group.name,
      description: group.description,
    })),
    components: groups.flatMap((group) =>
      group.components.map((component) => ({
        ...component,
        group: group.id,
        wide: component.wide ?? false,
        variants: component.variants.map((v) => {
          const chain = closure(items, v.item);
          const files = [
            {
              path: `${root}/examples/${v.example}.tsx`,
              role: "example" as FileRole,
              item: v.item,
            },
            ...chain.flatMap((itemName) =>
              items[itemName].files.map((file) => ({
                path: `${root}/${file}`,
                role: (itemName === v.item
                  ? "component"
                  : "shared") as FileRole,
                item: itemName,
              })),
            ),
          ];
          return {
            id: v.id,
            name: v.name,
            item: v.item,
            items: chain,
            assets: chain.map((n) => items[n].assets).find(Boolean) ?? null,
            dependencies: [
              ...new Set(chain.flatMap((n) => items[n].dependencies ?? [])),
            ].sort(),
            files,
          };
        }),
      })),
    ),
  };
}

const FIELD_KIT_ITEMS: Record<string, ItemSeed> = {
  theme: { title: "Theme", type: "style", files: ["theme.css"] },
  kit: {
    title: "Kit utilities",
    type: "lib",
    files: ["lib/kit.ts"],
    dependencies: ["motion"],
  },
  field: {
    title: "Field",
    type: "ui",
    files: ["ui/field.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["kit", "theme"],
  },
  "text-field": {
    title: "Text Field",
    type: "ui",
    files: ["ui/text-field.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["field"],
  },
  "textarea-field": {
    title: "Textarea Field",
    type: "ui",
    files: ["ui/textarea-field.tsx"],
    requires: ["field"],
  },
  "number-field": {
    title: "Number Field",
    type: "ui",
    files: ["ui/number-field.tsx"],
    dependencies: ["lucide-react"],
    requires: ["text-field"],
  },
  "password-field": {
    title: "Password Field",
    type: "ui",
    files: ["ui/password-field.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["text-field"],
  },
  "search-field": {
    title: "Search Field",
    type: "ui",
    files: ["ui/search-field.tsx"],
    dependencies: ["lucide-react"],
    requires: ["text-field"],
  },
  "search-combobox": {
    title: "Search Combobox",
    type: "ui",
    files: ["ui/search-combobox.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["field"],
  },
  "select-field": {
    title: "Select Field",
    type: "ui",
    files: ["ui/select-field.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["field"],
  },
  "multi-select-field": {
    title: "Multi Select Field",
    type: "ui",
    files: ["ui/multi-select-field.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["select-field"],
  },
  "state-field": {
    title: "State Field",
    type: "ui",
    files: ["ui/state-field.tsx"],
    requires: ["select-field"],
    assets: "flags/states",
  },
  "phone-field": {
    title: "Phone Field",
    type: "ui",
    files: ["ui/phone-field.tsx"],
    dependencies: ["country-flag-icons", "lucide-react", "motion"],
    requires: ["select-field", "text-field"],
  },
  calendar: {
    title: "Calendar",
    type: "ui",
    files: ["ui/calendar.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["kit", "theme"],
  },
  "date-field": {
    title: "Date Field",
    type: "ui",
    files: ["ui/date-field.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["calendar", "field"],
  },
  "date-time-field": {
    title: "Date Time Field",
    type: "ui",
    files: ["ui/date-time-field.tsx"],
    requires: ["date-field", "text-field"],
  },
  "month-year-field": {
    title: "Month Year Field",
    type: "ui",
    files: ["ui/month-year-field.tsx"],
    requires: ["calendar", "select-field"],
  },
  "file-field": {
    title: "File Field",
    type: "ui",
    files: ["ui/file-field.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["field"],
  },
  checkbox: {
    title: "Checkbox",
    type: "ui",
    files: ["ui/checkbox.tsx"],
    dependencies: ["lucide-react", "motion"],
    requires: ["kit", "theme"],
  },
  "address-fields": {
    title: "Address Fields",
    type: "ui",
    files: ["ui/address-fields.tsx"],
    requires: ["state-field", "text-field"],
  },
};

export const collectionManifest = [
  collection(
    "field-kit",
    "Field Kit",
    "Floating-label form fields with masks, live validation, and Brazilian presets.",
    FIELD_KIT_ITEMS,
    [
      {
        id: "inputs",
        name: "Inputs",
        description:
          "Every field in the kit, from plain text to masked documents, pickers, and a self-filling address.",
        components: [
          {
            id: "text-field",
            name: "Text Field",
            category: "Input",
            description:
              "The base field: floating label, icons, clear button, counter, tooltip, and live validation.",
            variants: [
              variant("basic", "Basic", "TextFieldBasic", "text-field"),
              variant("counter", "Counter", "TextFieldCounter", "text-field"),
              variant("email", "Email", "EmailField", "text-field"),
              variant("url", "URL", "UrlField", "text-field"),
            ],
          },
          {
            id: "masked-field",
            name: "Masked Field",
            category: "Masked input",
            description:
              "Masks as you type, with ready presets for Brazilian documents and a createMask helper for your own patterns.",
            variants: [
              variant("cpf", "CPF", "CpfField", "text-field"),
              variant("cnpj", "CNPJ", "CnpjField", "text-field"),
              variant("cep", "CEP", "CepField", "text-field"),
              variant("phone", "Phone", "PhoneMaskField", "text-field"),
              variant("time", "Time", "TimeField", "text-field"),
              variant("custom", "Custom", "CustomMaskField", "text-field"),
            ],
          },
          {
            id: "phone-field",
            name: "Phone Field",
            category: "Input",
            description:
              "International phone input with a searchable country picker, flags, and E.164 output.",
            variants: [
              variant("default", "Default", "PhoneFieldExample", "phone-field"),
            ],
          },
          {
            id: "select-field",
            name: "Select Field",
            category: "Selection",
            description:
              "Accessible listbox with keyboard navigation, typeahead, accent-insensitive search, and rich options.",
            variants: [
              variant("basic", "Basic", "SelectFieldBasic", "select-field"),
              variant(
                "searchable",
                "Searchable",
                "SelectFieldSearchable",
                "select-field",
              ),
              variant("icons", "Icons", "SelectFieldIcons", "select-field"),
              variant("states", "States", "StateFieldExample", "state-field"),
            ],
          },
          {
            id: "multi-select-field",
            name: "Multi Select",
            category: "Selection",
            description:
              "Pick several options as chips, with select all, clear, and Backspace to remove the last one.",
            variants: [
              variant(
                "basic",
                "Basic",
                "MultiSelectBasic",
                "multi-select-field",
              ),
              variant(
                "searchable",
                "Searchable",
                "MultiSelectSearchable",
                "multi-select-field",
              ),
            ],
          },
          {
            id: "date-field",
            name: "Date Field",
            category: "Date",
            description:
              "Type dd/mm/yyyy or pick from a keyboard-friendly calendar with month and year views.",
            variants: [
              variant("date", "Date", "DateFieldExample", "date-field"),
              variant(
                "date-time",
                "Date & time",
                "DateTimeExample",
                "date-time-field",
              ),
              variant(
                "month-year",
                "Month & year",
                "MonthYearExample",
                "month-year-field",
              ),
            ],
          },
          {
            id: "number-field",
            name: "Number Field",
            category: "Number",
            description:
              "Spin button with steppers, arrow keys, limits, and units, plus a currency field that fills from the cents up.",
            variants: [
              variant(
                "integer",
                "Integer",
                "NumberFieldInteger",
                "number-field",
              ),
              variant(
                "decimal",
                "Decimal",
                "NumberFieldDecimal",
                "number-field",
              ),
              variant(
                "currency",
                "Currency",
                "MoneyFieldExample",
                "number-field",
              ),
            ],
          },
          {
            id: "password-field",
            name: "Password Field",
            category: "Input",
            description:
              "Show and hide toggle, with an optional strength meter and live requirements.",
            variants: [
              variant("basic", "Basic", "PasswordFieldBasic", "password-field"),
              variant("rules", "Rules", "PasswordFieldRules", "password-field"),
            ],
          },
          {
            id: "textarea-field",
            name: "Textarea Field",
            category: "Input",
            description:
              "Multiline field that grows with its content, with a character counter.",
            variants: [
              variant(
                "default",
                "Default",
                "TextareaExample",
                "textarea-field",
              ),
            ],
          },
          {
            id: "search",
            name: "Search",
            category: "Search",
            description:
              "A clearable search field, and a command-style combobox with sections, shortcuts, and keyboard hints.",
            variants: [
              variant("field", "Field", "SearchFieldExample", "search-field"),
              variant(
                "combobox",
                "Combobox",
                "SearchComboboxExample",
                "search-combobox",
              ),
            ],
          },
          {
            id: "file-field",
            name: "File Field",
            category: "Upload",
            description:
              "Click or drag files in, with a size limit and an animated file list.",
            variants: [
              variant("inline", "Inline", "FileFieldInline", "file-field"),
              variant(
                "dropzone",
                "Dropzone",
                "FileFieldDropzone",
                "file-field",
              ),
            ],
          },
          {
            id: "checkbox",
            name: "Checkbox",
            category: "Toggle",
            description:
              "Checkbox with a springy check mark, description, and invalid state.",
            variants: [
              variant("default", "Default", "CheckboxExample", "checkbox"),
            ],
          },
          {
            id: "address-fields",
            name: "Address Fields",
            category: "Form",
            description:
              "A full Brazilian address that fills itself from the CEP through the ViaCEP API.",
            wide: true,
            variants: [
              variant(
                "default",
                "Default",
                "AddressFieldsExample",
                "address-fields",
              ),
            ],
          },
        ],
      },
    ],
  ),
];

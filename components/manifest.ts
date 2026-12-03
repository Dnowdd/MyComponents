type VariantSeed = {
  id: string;
  name: string;
  files: [string, ...string[]];
  dependencies?: string[];
};

type ComponentSeed = {
  id: string;
  name: string;
  category: string;
  description: string;
  variants: [VariantSeed, ...VariantSeed[]];
};

function single(
  id: string,
  name: string,
  category: string,
  description: string,
  files: [string, ...string[]],
  dependencies?: string[],
): ComponentSeed {
  return {
    id,
    name,
    category,
    description,
    variants: [{ id: "default", name: "Default", files, dependencies }],
  };
}

function collection(
  id: string,
  name: string,
  description: string,
  components: ComponentSeed[],
) {
  return {
    id,
    name,
    description,
    components: components.map((component) => ({
      ...component,
      variants: component.variants.map((variant) => ({
        id: variant.id,
        name: variant.name,
        dependencies: variant.dependencies ?? [],
        files: variant.files.map(
          (filename) => `components/collections/${id}/${filename}`,
        ),
      })),
    })),
  };
}

export const collectionManifest = [
  collection(
    "signal-studio",
    "Signal Studio",
    "Tactile controls, live signals, and precision instruments inspired by analog audio gear.",
    [
      single(
        "frequency-analyzer",
        "Frequency Analyzer",
        "Visualization",
        "A live spectrum display with peak bars across the audible range.",
        ["FrequencyAnalyzer.tsx", "FrequencyAnalyzer.css"],
      ),
      single(
        "gain-control",
        "Gain Control",
        "Input",
        "A rotary knob backed by a native range input, from -24 to +12 dB.",
        ["GainControl.tsx", "GainControl.css"],
      ),
      single(
        "channel-mixer",
        "Channel Mixer",
        "Input",
        "Three linked channel faders with percentage readouts.",
        ["ChannelMixer.tsx", "ChannelMixer.css"],
      ),
      single(
        "transport",
        "Transport",
        "Playback",
        "Play, pause, rewind, and stop with a running timecode.",
        ["Transport.tsx", "Transport.css"],
      ),
      single(
        "signal-switches",
        "Signal Switches",
        "Toggle",
        "Labeled effect switches with clear on and off states.",
        ["SignalSwitches.tsx", "SignalSwitches.css"],
      ),
      single(
        "step-sequencer",
        "Step Sequencer",
        "Input",
        "An eight-step pattern grid for two drum voices.",
        ["StepSequencer.tsx", "StepSequencer.css"],
      ),
    ],
  ),
  collection(
    "soft-forms",
    "Soft Forms",
    "Soft colors and rounded shapes for everyday decisions.",
    [
      {
        id: "soft-field",
        name: "Soft Field",
        category: "Input",
        description:
          "Masked text fields that format and validate as you type. Each variant is standalone.",
        variants: [
          { id: "phone", name: "Phone", files: ["PhoneField.tsx", "SoftField.css"] },
          { id: "cpf", name: "CPF", files: ["CpfField.tsx", "SoftField.css"] },
          { id: "date", name: "Date", files: ["DateField.tsx", "SoftField.css"] },
        ],
      },
      single(
        "pill-tabs",
        "Pill Tabs",
        "Navigation",
        "Tabs with a springy pill that glides to the selected option.",
        ["PillTabs.tsx", "PillTabs.css"],
        ["motion"],
      ),
      single(
        "mood-selector",
        "Mood Selector",
        "Selection",
        "Three friendly faces for a quick check-in.",
        ["MoodSelector.tsx", "MoodSelector.css"],
      ),
      single(
        "quantity-stepper",
        "Quantity Stepper",
        "Input",
        "A rounded counter that never drops below one.",
        ["QuantityStepper.tsx"],
      ),
      single(
        "color-palette",
        "Color Palette",
        "Selection",
        "Pastel swatches with a named selection.",
        ["ColorPalette.tsx", "ColorPalette.css"],
      ),
    ],
  ),
  collection(
    "paper-works",
    "Paper Works",
    "Ink, paper, and editorial details for a quieter interface.",
    [
      {
        id: "ink-button",
        name: "Ink Button",
        category: "Action",
        description: "Print-shop buttons in two finishes. Copy only the one you need.",
        variants: [
          { id: "stamp", name: "Stamp", files: ["StampButton.tsx", "InkButton.css"] },
          { id: "underline", name: "Underline", files: ["UnderlineButton.tsx", "InkButton.css"] },
        ],
      },
      single(
        "page-turner",
        "Page Turner",
        "Navigation",
        "A field journal you can leaf through, one entry at a time.",
        ["PageTurner.tsx", "PageTurner.css"],
      ),
      single(
        "index-tabs",
        "Index Tabs",
        "Navigation",
        "Folder tabs for switching between sections of a notebook.",
        ["IndexTabs.tsx", "IndexTabs.css"],
      ),
      single(
        "reading-list",
        "Reading List",
        "Checklist",
        "A ruled checklist that strikes through finished titles.",
        ["ReadingList.tsx", "ReadingList.css"],
      ),
    ],
  ),
];

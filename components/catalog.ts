import type { ComponentType } from "react";
import FrequencyAnalyzer from "./collections/signal-studio/FrequencyAnalyzer";
import GainControl from "./collections/signal-studio/GainControl";
import ChannelMixer from "./collections/signal-studio/ChannelMixer";
import Transport from "./collections/signal-studio/Transport";
import SignalSwitches from "./collections/signal-studio/SignalSwitches";
import StepSequencer from "./collections/signal-studio/StepSequencer";
import PhoneField from "./collections/soft-forms/PhoneField";
import CpfField from "./collections/soft-forms/CpfField";
import DateField from "./collections/soft-forms/DateField";
import PillTabs from "./collections/soft-forms/PillTabs";
import MoodSelector from "./collections/soft-forms/MoodSelector";
import QuantityStepper from "./collections/soft-forms/QuantityStepper";
import ColorPalette from "./collections/soft-forms/ColorPalette";
import StampButton from "./collections/paper-works/StampButton";
import UnderlineButton from "./collections/paper-works/UnderlineButton";
import PageTurner from "./collections/paper-works/PageTurner";
import IndexTabs from "./collections/paper-works/IndexTabs";
import ReadingList from "./collections/paper-works/ReadingList";

export const previews: Record<string, ComponentType> = {
  "frequency-analyzer/default": FrequencyAnalyzer,
  "gain-control/default": GainControl,
  "channel-mixer/default": ChannelMixer,
  "transport/default": Transport,
  "signal-switches/default": SignalSwitches,
  "step-sequencer/default": StepSequencer,
  "soft-field/phone": PhoneField,
  "soft-field/cpf": CpfField,
  "soft-field/date": DateField,
  "pill-tabs/default": PillTabs,
  "mood-selector/default": MoodSelector,
  "quantity-stepper/default": QuantityStepper,
  "color-palette/default": ColorPalette,
  "ink-button/stamp": StampButton,
  "ink-button/underline": UnderlineButton,
  "page-turner/default": PageTurner,
  "index-tabs/default": IndexTabs,
  "reading-list/default": ReadingList,
};

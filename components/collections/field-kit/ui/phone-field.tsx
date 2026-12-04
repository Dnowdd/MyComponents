"use client";

import { useId, useRef, useSyncExternalStore } from "react";
import { ChevronDownIcon } from "lucide-react";
import { motion } from "motion/react";

import { TRANSITION, cn, useDismiss } from "../lib/kit";
import { validatePhone } from "./field";
import {
  SelectPopover,
  type SelectFieldOption,
  useSelectNavigation,
} from "./select-field";
import {
  TextField,
  maskInternationalPhone,
  maskPhoneInput,
  type TextFieldProps,
} from "./text-field";

const DIAL_CODES =
  "AD:376,AE:971,AF:93,AG:1,AI:1,AL:355,AM:374,AO:244,AR:54,AS:1,AT:43,AU:61,AW:297,AX:358,AZ:994," +
  "BA:387,BB:1,BD:880,BE:32,BF:226,BG:359,BH:973,BI:257,BJ:229,BL:590,BM:1,BN:673,BO:591,BQ:599,BR:55,BS:1,BT:975,BW:267,BY:375,BZ:501," +
  "CA:1,CC:61,CD:243,CF:236,CG:242,CH:41,CI:225,CK:682,CL:56,CM:237,CN:86,CO:57,CR:506,CU:53,CV:238,CW:599,CX:61,CY:357,CZ:420," +
  "DE:49,DJ:253,DK:45,DM:1,DO:1,DZ:213,EC:593,EE:372,EG:20,EH:212,ER:291,ES:34,ET:251," +
  "FI:358,FJ:679,FK:500,FM:691,FO:298,FR:33,GA:241,GB:44,GD:1,GE:995,GF:594,GG:44,GH:233,GI:350,GL:299,GM:220,GN:224,GP:590,GQ:240,GR:30,GT:502,GU:1,GW:245,GY:592," +
  "HK:852,HN:504,HR:385,HT:509,HU:36,ID:62,IE:353,IL:972,IM:44,IN:91,IO:246,IQ:964,IR:98,IS:354,IT:39," +
  "JE:44,JM:1,JO:962,JP:81,KE:254,KG:996,KH:855,KI:686,KM:269,KN:1,KP:850,KR:82,KW:965,KY:1,KZ:7," +
  "LA:856,LB:961,LC:1,LI:423,LK:94,LR:231,LS:266,LT:370,LU:352,LV:371,LY:218," +
  "MA:212,MC:377,MD:373,ME:382,MF:590,MG:261,MH:692,MK:389,ML:223,MM:95,MN:976,MO:853,MP:1,MQ:596,MR:222,MS:1,MT:356,MU:230,MV:960,MW:265,MX:52,MY:60,MZ:258," +
  "NA:264,NC:687,NE:227,NF:672,NG:234,NI:505,NL:31,NO:47,NP:977,NR:674,NU:683,NZ:64,OM:968," +
  "PA:507,PE:51,PF:689,PG:675,PH:63,PK:92,PL:48,PM:508,PR:1,PS:970,PT:351,PW:680,PY:595,QA:974," +
  "RE:262,RO:40,RS:381,RU:7,RW:250,SA:966,SB:677,SC:248,SD:249,SE:46,SG:65,SH:290,SI:386,SJ:47,SK:421,SL:232,SM:378,SN:221,SO:252,SR:597,SS:211,ST:239,SV:503,SX:1,SY:963,SZ:268," +
  "TC:1,TD:235,TG:228,TH:66,TJ:992,TK:690,TL:670,TM:993,TN:216,TO:676,TR:90,TT:1,TV:688,TW:886,TZ:255," +
  "UA:380,UG:256,US:1,UY:598,UZ:998,VA:39,VC:1,VE:58,VG:1,VI:1,VN:84,VU:678,WF:681,WS:685,XK:383,YE:967,YT:262,ZA:27,ZM:260,ZW:263";

export interface Country {
  code: string;
  name: string;
  dial: string;
}

export const DEFAULT_COUNTRY = "BR";

const names = new Intl.DisplayNames(["en-US"], { type: "region" });

export const COUNTRIES: Country[] = DIAL_CODES.split(",")
  .map((entry) => {
    const [code, dial] = entry.split(":");
    return { code, dial, name: names.of(code) ?? code };
  })
  .sort((a, b) =>
    a.code === DEFAULT_COUNTRY
      ? -1
      : b.code === DEFAULT_COUNTRY
        ? 1
        : a.name.localeCompare(b.name, "en-US"),
  );

export const findCountry = (code: string): Country =>
  COUNTRIES.find((country) => country.code === code) ?? COUNTRIES[0];

export interface PhoneValue {
  country: string;
  number: string;
}

export const EMPTY_PHONE: PhoneValue = { country: DEFAULT_COUNTRY, number: "" };

const KEEP_TRUNK_ZERO = new Set(["IT", "SM", "VA"]);

export const toE164 = ({ country, number }: PhoneValue): string => {
  const raw = number.replace(/\D/g, "");
  const national = KEEP_TRUNK_ZERO.has(country) ? raw : raw.replace(/^0/, "");
  return national ? `+${findCountry(country).dial}${national}` : "";
};

const PRIMARY_COUNTRY: Record<string, string> = {
  "1": "US",
  "7": "RU",
  "39": "IT",
  "44": "GB",
  "47": "NO",
  "61": "AU",
  "212": "MA",
  "262": "RE",
  "358": "FI",
  "590": "GP",
  "599": "CW",
};

const onlyDigits = (value: string): string => value.replace(/\D/g, "");

const maskNanp = (value: string): string => {
  const raw = onlyDigits(value).slice(0, 10);
  if (raw.length <= 3) return raw;
  if (raw.length <= 6) return `(${raw.slice(0, 3)}) ${raw.slice(3)}`;
  return `(${raw.slice(0, 3)}) ${raw.slice(3, 6)}-${raw.slice(6)}`;
};

const maskFor = (code: string): ((value: string) => string) =>
  code === DEFAULT_COUNTRY
    ? maskPhoneInput
    : findCountry(code).dial === "1"
      ? maskNanp
      : maskInternationalPhone;

const placeholderFor = (code: string): string =>
  code === DEFAULT_COUNTRY
    ? "(00) 0 0000-0000"
    : findCountry(code).dial === "1"
      ? "(000) 000-0000"
      : "000 000 000";

const reformat = (code: string, number: string): string => {
  const raw = onlyDigits(number);
  const masked = maskFor(code)(raw);
  return onlyDigits(masked).length === raw.length
    ? masked
    : maskInternationalPhone(raw);
};

const detectCountry = (
  digits: string,
  current: Country,
): { country: Country; rest: string } | null => {
  for (let length = 3; length >= 1; length -= 1) {
    const dial = digits.slice(0, length);
    const candidates = COUNTRIES.filter((country) => country.dial === dial);
    if (candidates.length === 0) continue;
    const country =
      current.dial === dial
        ? current
        : (candidates.find((item) => item.code === PRIMARY_COUNTRY[dial]) ??
          candidates[0]);
    return { country, rest: digits.slice(length) };
  }
  return null;
};

type FlagModule = Record<string, string | undefined>;

let cache: FlagModule | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

const loadFlags = () => {
  loading ??= import("country-flag-icons/string/3x2")
    .then((module) => {
      cache = module as unknown as FlagModule;
      listeners.forEach((listener) => listener());
    })
    .catch(() => {
      loading = null;
    });
};

const subscribeFlags = (listener: () => void) => {
  listeners.add(listener);
  if (!cache) loadFlags();
  return () => {
    listeners.delete(listener);
  };
};

const readFlags = () => cache;
const readServerFlags = () => null;

const subscribeNothing = () => () => undefined;
const useMounted = () =>
  useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

const flagSource = (flags: FlagModule | null, code: string): string | null => {
  const svg = flags?.[code];
  return svg
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    : null;
};

interface CountryFlagProps {
  code: string;
  className?: string;
}

const CountryFlag = ({ code, className }: CountryFlagProps) => {
  const flags = useSyncExternalStore(
    subscribeFlags,
    readFlags,
    readServerFlags,
  );
  const src = flagSource(flags, code);

  return (
    <span
      className={cn(
        "inline-flex h-3.5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-surface-hover text-2xs font-semibold text-muted ring ring-strong/10",
        className,
      )}
      aria-hidden="true"
    >
      {src ? (
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          loading="lazy"
        />
      ) : (
        code
      )}
    </span>
  );
};

interface PhoneFieldProps extends Omit<
  TextFieldProps,
  "value" | "onValueChange" | "mask" | "preset" | "prefix" | "type" | "popover"
> {
  value: PhoneValue;
  onValueChange: (value: PhoneValue) => void;
}

export const phoneRule =
  (country: string) =>
  (value: string): string | null => {
    const digits = value.replace(/\D/g, "");
    if (country === DEFAULT_COUNTRY)
      return validatePhone(digits) ? null : "Incomplete phone number.";
    return digits.length >= 4 && digits.length <= 14
      ? null
      : "Invalid phone number.";
  };

const OPTIONS: SelectFieldOption[] = COUNTRIES.map((country) => ({
  value: country.code,
  label: country.name,
  meta: `+${country.dial}`,
  keywords: [country.dial, `+${country.dial}`, country.code],
  icon: <CountryFlag code={country.code} />,
}));

const PhoneField = ({
  value,
  onValueChange,
  label,
  rules,
  disabled,
  readOnly,
  ...props
}: PhoneFieldProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusInput = useRef(false);
  const country = findCountry(value.country);
  const legacy = !value.country && !!value.number;
  const editable = !disabled && !readOnly;
  const baseId = useId();
  const listId = `${baseId}-countries`;
  const mounted = useMounted();
  const optionId = (index: number) => `${listId}-${index}`;

  const nav = useSelectNavigation({
    options: OPTIONS,
    selected: country.code,
    searchable: true,
    onSelect: (option) => {
      focusInput.current = true;
      onValueChange({
        country: option.value,
        number: reformat(option.value, value.number),
      });
    },
    onClose: (focus) => {
      if (focusInput.current) inputRef.current?.focus();
      else if (focus) buttonRef.current?.focus();
      focusInput.current = false;
    },
  });

  useDismiss(rootRef, nav.open, () => nav.hide(false));

  return (
    <div ref={rootRef} className={props.className} onBlur={nav.handleBlur}>
      <TextField
        {...props}
        ref={inputRef}
        className={undefined}
        label={label}
        disabled={disabled}
        readOnly={readOnly}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={placeholderFor(country.code)}
        value={value.number}
        mask={(raw) =>
          raw.trimStart().startsWith("+")
            ? `+${onlyDigits(raw).slice(0, 18)}`
            : maskFor(country.code)(raw)
        }
        onValueChange={(number) => {
          const international = number.startsWith("+")
            ? detectCountry(number.slice(1), country)
            : null;
          if (international)
            onValueChange({
              country: international.country.code,
              number: reformat(international.country.code, international.rest),
            });
          else onValueChange({ country: country.code, number });
        }}
        rules={[
          ...(legacy ? [] : [phoneRule(country.code)]),
          ...(rules ? [rules].flat() : []),
        ]}
        prefix={
          <button
            ref={buttonRef}
            type="button"
            className="-mx-3 flex h-full cursor-pointer items-center gap-1.5 self-stretch rounded-l-[inherit] px-3 text-sm font-medium text-strong transition-colors duration-fast outline-none hover:enabled:bg-surface-hover focus-visible:shadow-focus-inset disabled:cursor-not-allowed"
            aria-label={`Country: ${mounted ? country.name : country.code} (+${country.dial})`}
            aria-haspopup="listbox"
            aria-expanded={nav.open}
            disabled={!editable}
            onClick={() => (nav.open ? nav.hide(true) : nav.show())}
            onKeyDown={nav.handleKey}
          >
            <CountryFlag code={country.code} />
            <span className="tabular-nums">+{country.dial}</span>
            <motion.span
              animate={{ rotate: nav.open ? 180 : 0 }}
              transition={TRANSITION.base}
              className="inline-flex text-muted"
            >
              <ChevronDownIcon size={14} aria-hidden="true" />
            </motion.span>
          </button>
        }
        popover={
          <SelectPopover
            open={nav.open}
            listId={listId}
            label="Countries"
            searchable
            query={nav.query}
            onSearch={nav.search}
            onKeyDown={nav.handleKey}
            activeDescendant={
              nav.activeIndex >= 0 ? optionId(nav.activeIndex) : undefined
            }
            options={nav.visible}
            isSelected={(code) => code === country.code}
            activeIndex={nav.activeIndex}
            optionId={optionId}
            emptyMessage="No country found"
            onActivate={nav.setActiveIndex}
            onPick={nav.pick}
          />
        }
      />
    </div>
  );
};

export { CountryFlag, PhoneField };

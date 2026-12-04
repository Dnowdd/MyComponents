import type { ComponentType } from "react";
import TextFieldBasic from "./collections/field-kit/examples/TextFieldBasic";
import TextFieldCounter from "./collections/field-kit/examples/TextFieldCounter";
import CpfField from "./collections/field-kit/examples/CpfField";
import CnpjField from "./collections/field-kit/examples/CnpjField";
import CepField from "./collections/field-kit/examples/CepField";
import PhoneMaskField from "./collections/field-kit/examples/PhoneMaskField";
import TimeField from "./collections/field-kit/examples/TimeField";
import EmailField from "./collections/field-kit/examples/EmailField";
import UrlField from "./collections/field-kit/examples/UrlField";
import CustomMaskField from "./collections/field-kit/examples/CustomMaskField";
import PhoneFieldExample from "./collections/field-kit/examples/PhoneFieldExample";
import StateFieldExample from "./collections/field-kit/examples/StateFieldExample";
import SelectFieldBasic from "./collections/field-kit/examples/SelectFieldBasic";
import SelectFieldSearchable from "./collections/field-kit/examples/SelectFieldSearchable";
import SelectFieldIcons from "./collections/field-kit/examples/SelectFieldIcons";
import MultiSelectBasic from "./collections/field-kit/examples/MultiSelectBasic";
import MultiSelectSearchable from "./collections/field-kit/examples/MultiSelectSearchable";
import DateFieldExample from "./collections/field-kit/examples/DateFieldExample";
import DateTimeExample from "./collections/field-kit/examples/DateTimeExample";
import MonthYearExample from "./collections/field-kit/examples/MonthYearExample";
import MoneyFieldExample from "./collections/field-kit/examples/MoneyFieldExample";
import NumberFieldInteger from "./collections/field-kit/examples/NumberFieldInteger";
import NumberFieldDecimal from "./collections/field-kit/examples/NumberFieldDecimal";
import PasswordFieldBasic from "./collections/field-kit/examples/PasswordFieldBasic";
import PasswordFieldRules from "./collections/field-kit/examples/PasswordFieldRules";
import TextareaExample from "./collections/field-kit/examples/TextareaExample";
import SearchFieldExample from "./collections/field-kit/examples/SearchFieldExample";
import SearchComboboxExample from "./collections/field-kit/examples/SearchComboboxExample";
import FileFieldInline from "./collections/field-kit/examples/FileFieldInline";
import FileFieldDropzone from "./collections/field-kit/examples/FileFieldDropzone";
import CheckboxExample from "./collections/field-kit/examples/CheckboxExample";
import AddressFieldsExample from "./collections/field-kit/examples/AddressFieldsExample";

export const previews: Record<string, ComponentType> = {
  "text-field/basic": TextFieldBasic,
  "text-field/counter": TextFieldCounter,
  "text-field/email": EmailField,
  "text-field/url": UrlField,
  "masked-field/cpf": CpfField,
  "masked-field/cnpj": CnpjField,
  "masked-field/cep": CepField,
  "masked-field/phone": PhoneMaskField,
  "masked-field/time": TimeField,
  "masked-field/custom": CustomMaskField,
  "phone-field/default": PhoneFieldExample,
  "select-field/basic": SelectFieldBasic,
  "select-field/searchable": SelectFieldSearchable,
  "select-field/icons": SelectFieldIcons,
  "select-field/states": StateFieldExample,
  "multi-select-field/basic": MultiSelectBasic,
  "multi-select-field/searchable": MultiSelectSearchable,
  "date-field/date": DateFieldExample,
  "date-field/date-time": DateTimeExample,
  "date-field/month-year": MonthYearExample,
  "number-field/integer": NumberFieldInteger,
  "number-field/decimal": NumberFieldDecimal,
  "number-field/currency": MoneyFieldExample,
  "password-field/basic": PasswordFieldBasic,
  "password-field/rules": PasswordFieldRules,
  "textarea-field/default": TextareaExample,
  "search/field": SearchFieldExample,
  "search/combobox": SearchComboboxExample,
  "file-field/inline": FileFieldInline,
  "file-field/dropzone": FileFieldDropzone,
  "checkbox/default": CheckboxExample,
  "address-fields/default": AddressFieldsExample,
};

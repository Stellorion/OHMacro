// A number box with its unit (ms, X, Y) inside it, built on the shadcn InputGroup.
import { InputGroup, InputGroupAddon, InputGroupInput } from "./common/InputGroup";

type Props = {
  value: number; label: string; prefix?: string; suffix?: string;
  disabled?: boolean; min?: number; onChange: (value: number) => void;
};

export function UnitInput({ value, label, prefix, suffix, disabled, min, onChange }: Props) {
  return (
    <InputGroup className="w-28 bg-app-bg">
      {prefix && <InputGroupAddon>{prefix}</InputGroupAddon>}
      <InputGroupInput type="number" aria-label={label} className="text-right" min={min} disabled={disabled}
        value={value} onChange={(e) => {
          if (/^0\d/.test(e.target.value)) e.target.value = String(Number(e.target.value));
          onChange(Math.max(min ?? -100000, Math.round(+e.target.value)));
        }} />
      {suffix && <InputGroupAddon align="inline-end">{suffix}</InputGroupAddon>}
    </InputGroup>
  );
}

// Every dropdown in the app: the chosen item shows on the box and is ticked in the list.
import { ReactNode } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./common/Select";

type Props = {
  label: string; value: string; options: string[]; disabled?: boolean;
  icon?: (option: string) => ReactNode; onChange: (value: string) => void;
};

export function Dropdown({ label, value, options, disabled, icon, onChange }: Props) {
  return (
    <Select value={value} disabled={disabled} onValueChange={(next) => next && onChange(String(next))}>
      <SelectTrigger aria-label={label} className="w-52">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {options.map((option) => (
          <SelectItem key={option} value={option} className="py-2">
            {icon?.(option)} {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// Every dropdown in the app: the chosen item shows on the box, titles the list and is ticked.
import { ReactNode } from "react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from "./common/Select";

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
        <SelectGroup>
          <SelectLabel className="px-2 py-2 text-sm font-bold text-app-text-primary">{value}</SelectLabel>
          <SelectSeparator />
          {options.map((option) => (
            <SelectItem key={option} value={option} className="py-2">
              {icon?.(option)} {option}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

// Every dropdown in the app: the chosen item shows on the box, titles the list and is ticked.
import { ReactNode } from "react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "./common/Select";

type Props = {
  label: string; value: string; options: string[]; disabled?: boolean;
  icon?: (option: string) => ReactNode; onChange: (value: string) => void;
};

export function Dropdown({ label, value, options, disabled, icon, onChange }: Props) {
  return (
    <Select value={value} disabled={disabled} onValueChange={(next) => next && onChange(String(next))}>
      <SelectTrigger aria-label={label} className="w-52 cursor-pointer">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} className="border-0.5 border-app-red bg-app-bg">
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option} value={option} className="py-2 cursor-pointer">
              {icon?.(option)} {option}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

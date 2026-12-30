import { DynamicIcon } from "@/lib/icons";
import { cn } from "@/lib/utils";

interface IconPickerProps {
  icons: string[];
  selected: string;
  onSelect: (iconName: string) => void;
}

export function IconPicker({ icons, selected, onSelect }: IconPickerProps) {
  return (
    <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5 max-h-44 overflow-y-auto p-2 rounded-xl border border-border bg-background/50 dark:bg-[#080D1A]/60">
      {icons.map((iconName) => {
        const active = selected === iconName;
        return (
          <button
            key={iconName}
            type="button"
            title={iconName}
            onClick={() => onSelect(iconName)}
            className={cn(
              "h-9 w-9 flex items-center justify-center rounded-lg border transition-all",
              active
                ? "border-cyan bg-cyan/20 text-cyan shadow-sm shadow-cyan/30 scale-105"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/70"
            )}
            aria-label={`Select ${iconName} icon`}
          >
            <DynamicIcon name={iconName} className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}

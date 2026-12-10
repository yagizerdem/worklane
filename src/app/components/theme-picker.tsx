"use client";

import { MonitorIcon, MoonIcon, PaletteIcon, SunIcon } from "lucide-react";
import { Button } from "@components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import { cn } from "@lib/utils";
import { isThemePalette, themePalettes } from "@lib/theme-palettes";
import { useTheme } from "@providers/theme-provider";

const modes = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "System", Icon: MonitorIcon },
] as const;

type ThemePickerProps = {
  className?: string;
};

export function ThemePicker({ className }: ThemePickerProps) {
  const { theme, setTheme, palette, setPalette } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Change theme"
            className={cn("rounded-full", className)}
          />
        }
      >
        <PaletteIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Mode</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={theme}
            onValueChange={(value) => {
              const mode = modes.find((item) => item.value === value);
              if (mode) setTheme(mode.value);
            }}
          >
            {modes.map(({ value, label, Icon }) => (
              <DropdownMenuRadioItem
                key={value}
                value={value}
                className="min-h-11 sm:min-h-8"
              >
                <Icon />
                {label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={palette}
            onValueChange={(value) => {
              if (isThemePalette(value)) setPalette(value);
            }}
          >
            {themePalettes.map(({ id, label, description, swatch }) => (
              <DropdownMenuRadioItem
                key={id}
                value={id}
                className="min-h-11 sm:min-h-9"
              >
                <span
                  aria-hidden="true"
                  className="size-5 shrink-0 rounded-full ring-1 ring-border ring-inset"
                  style={{
                    background: `linear-gradient(135deg, ${swatch.light} 50%, ${swatch.dark} 50%)`,
                  }}
                />
                <span className="flex min-w-0 flex-col">
                  <span>{label}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {description}
                  </span>
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

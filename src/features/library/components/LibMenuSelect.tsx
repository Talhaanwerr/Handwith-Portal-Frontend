"use client";

import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { landingFonts } from "@/features/landing/fonts";

export type LibMenuOption = { value: string; label: string; lead?: React.ReactNode };

/**
 * The Library's dropdown, in place of the browser's own select list (Dec 17): a white
 * rounded panel with big rows, the chosen row in the soft orange with a tick, and an
 * optional action row under a divider (e.g. "Add a child"). Radix gives it keyboard,
 * touch and screen-reader behaviour. `children` is the trigger (one element).
 */
export function LibMenuSelect({
  label,
  value,
  options,
  onChange,
  action,
  align = "end",
  children,
}: {
  /** what the list picks, for screen readers ("Viewing child") */
  label: string;
  value: string;
  options: LibMenuOption[];
  onChange: (value: string) => void;
  action?: { label: string; onSelect: () => void };
  align?: "start" | "end";
  children: React.ReactElement;
}) {
  return (
    <Menu.Root modal={false}>
      {/* the trigger keeps its own visible words as its name ("Viewing Ayesha") */}
      <Menu.Trigger asChild>{children}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align={align}
          sideOffset={8}
          collisionPadding={12}
          className={cn(
            landingFonts,
            "lib-landing text-lib-ink border-lib-ink/10 z-[80] max-h-[min(60vh,360px)] min-w-[200px] overflow-y-auto rounded-2xl border bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(27,37,71,.35)]"
          )}
        >
          <Menu.Label className="sr-only">{label}</Menu.Label>
          <Menu.RadioGroup value={value} onValueChange={onChange}>
            {options.map((o) => (
              <Menu.RadioItem
                key={o.value}
                value={o.value}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-[600] outline-none select-none",
                  "data-[highlighted]:bg-lib-wash data-[state=checked]:bg-lib-violet-soft data-[state=checked]:font-[700]"
                )}
              >
                {o.lead}
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                <Menu.ItemIndicator>
                  <Check aria-hidden className="text-lib-orange-ink h-4 w-4" />
                </Menu.ItemIndicator>
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
          {action ? (
            <>
              <Menu.Separator className="bg-lib-ink/10 mx-2 my-1.5 h-px" />
              <Menu.Item
                onSelect={action.onSelect}
                className="text-lib-orange-ink data-[highlighted]:bg-lib-wash flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-[15px] font-[700] outline-none select-none"
              >
                <span
                  aria-hidden
                  className="bg-lib-violet-soft grid h-7 w-7 flex-none place-items-center rounded-full"
                >
                  <Plus className="h-4 w-4" />
                </span>
                {action.label}
              </Menu.Item>
            </>
          ) : null}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

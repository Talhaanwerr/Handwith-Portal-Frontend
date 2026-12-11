"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { libraryApi, INTEREST_OPTIONS } from "@/features/library/api";
import { ApiError } from "@/lib/api-error";
import { ROUTES } from "@/constants";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { libButton, libCard, libEyebrow, libFormLabels, libInput } from "@/features/library/theme";

export default function LibrarySetupChildPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const canContinueStep1 = useMemo(() => name.trim().length >= 1, [name]);

  function toggleInterest(label: string) {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label]
    );
  }

  async function handleFinish() {
    setIsSaving(true);
    setError(null);
    try {
      await libraryApi.createChild({
        name: name.trim(),
        dateOfBirth: dateOfBirth || undefined,
        primaryInterests: interests,
      });
      router.push(ROUTES.LIBRARY_DASHBOARD);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save child profile.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className={cn(libCard, "text-lib-ink mx-auto max-w-lg space-y-6 p-6 sm:p-8")}>
      <div className="space-y-2 text-center">
        <p className={libEyebrow}>Step {step} of 3</p>
        {/* three steps as dots: done and current in violet */}
        <div aria-hidden className="flex justify-center gap-1.5">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={cn(
                "h-2 rounded-full transition-all",
                n === step
                  ? "bg-lib-violet w-8"
                  : n < step
                    ? "bg-lib-violet w-2"
                    : "bg-lib-ink/15 w-2"
              )}
            />
          ))}
        </div>
        <h1 className="font-heading text-lib-ink text-2xl font-semibold">Set up a child profile</h1>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
        >
          {error}
        </div>
      )}

      {step === 1 && (
        <div className={cn("space-y-4", libFormLabels)}>
          <p className="text-lib-ink/65 text-sm">Child name and date of birth.</p>
          <FormField label="Child name" required>
            <Input
              className={libInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="off"
            />
          </FormField>
          <FormField label="Date of birth">
            <Input
              className={libInput}
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </FormField>
          <button
            type="button"
            className={libButton("primary", "md", "w-full")}
            disabled={!canContinueStep1}
            onClick={() => setStep(2)}
          >
            Continue
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="text-lib-ink/65 text-sm">Pick the areas that matter most (optional).</p>
          <div className="flex flex-wrap gap-2">
            {INTEREST_OPTIONS.map((label) => {
              const selected = interests.includes(label);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleInterest(label)}
                  aria-pressed={selected}
                  className={cn(
                    "rounded-full border-2 px-3.5 py-1.5 text-sm font-semibold transition-colors",
                    selected
                      ? "border-lib-violet bg-lib-violet text-white"
                      : "border-lib-ink/15 text-lib-ink hover:border-lib-ink/40 bg-white"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              className={libButton("secondary", "md", "flex-1")}
              onClick={() => setStep(1)}
            >
              Back
            </button>
            <button
              type="button"
              className={libButton("primary", "md", "flex-1")}
              onClick={() => setStep(3)}
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 text-center">
          <p className="text-lib-ink/65 text-sm">
            Ready to save <span className="text-lib-ink font-bold">{name.trim()}</span>
            {interests.length > 0 ? ` · ${interests.join(", ")}` : ""}.
          </p>
          <div className="flex gap-2.5">
            <button
              type="button"
              className={libButton("secondary", "md", "flex-1")}
              onClick={() => setStep(2)}
              disabled={isSaving}
            >
              Back
            </button>
            <button
              type="button"
              className={libButton("primary", "md", "flex-1")}
              onClick={handleFinish}
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                "Finish"
              )}
            </button>
          </div>
          <Link
            href={ROUTES.LIBRARY_DASHBOARD}
            className="text-lib-ink/60 hover:text-lib-violet block text-sm font-semibold"
          >
            Skip for now
          </Link>
        </div>
      )}
    </div>
  );
}

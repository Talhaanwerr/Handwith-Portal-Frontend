"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { libraryAuthApi } from "@/features/library/auth-api";
import { ApiError } from "@/lib/api-error";
import { ROUTES } from "@/constants";
import { Loader2, CheckCircle2, AlertCircle, Mail } from "lucide-react";
import { AuthPanelHead } from "@/features/library/components/AuthPanelHead";
import { cn } from "@/lib/utils";
import { libButton, libLink, libPanel } from "@/features/library/theme";

type Status = "pending" | "verifying" | "success" | "error";

/** One in-flight verify per token — survives Strict Mode remount. */
const verifyPromises = new Map<string, Promise<void>>();

async function clearLocalLibrarySession() {
  const { libraryTokenManager } = await import("@/lib/library-token");
  const { clearLibrarySessionCookie } = await import("@/lib/library-session-cookie");
  libraryTokenManager.clearAll();
  clearLibrarySessionCookie();
  try {
    const { useLibraryAuthStore } = await import("@/features/library/auth-store");
    useLibraryAuthStore.getState().clearSession();
  } catch {
    // Store may be unavailable outside provider; cookie/token clear is enough.
  }
}

function verifyEmailOnce(token: string): Promise<void> {
  const existing = verifyPromises.get(token);
  if (existing) return existing;

  const promise = libraryAuthApi
    .verifyEmail(token)
    .then(async () => {
      // Require a fresh login after verify — no auto session / setup-child shortcut.
      await clearLocalLibrarySession();
    })
    .catch((err) => {
      verifyPromises.delete(token);
      throw err;
    });

  verifyPromises.set(token, promise);
  return promise;
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const pending = searchParams.get("pending") === "1";
  const alreadyVerified = searchParams.get("verified") === "1";

  const [status, setStatus] = useState<Status>(
    alreadyVerified ? "success" : token ? "verifying" : pending ? "pending" : "error"
  );
  const [errorMessage, setErrorMessage] = useState("Invalid or expired verification link.");
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token || alreadyVerified) return;
    let cancelled = false;

    verifyEmailOnce(token)
      .then(() => {
        if (cancelled) return;
        // Full navigation so header drops unverified Log out / Verify chrome.
        window.location.replace(`${ROUTES.LIBRARY_VERIFY_EMAIL}?verified=1`);
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(
          err instanceof ApiError ? err.message : "Verification failed. Please try again."
        );
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [token, alreadyVerified]);

  async function handleResend() {
    setIsResending(true);
    setResendMessage(null);
    try {
      await libraryAuthApi.resendVerification();
      setResendMessage("Verification email sent. Check your inbox.");
    } catch (err) {
      setResendMessage(
        err instanceof ApiError ? err.message : "Could not resend. Please sign in and try again."
      );
    } finally {
      setIsResending(false);
    }
  }

  if (status === "verifying") {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
        <p className="text-lib-ink/60 text-sm font-semibold">Verifying your email…</p>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <AuthPanelHead
          as="h2"
          icon={<Mail className="h-6 w-6" />}
          tone="orange"
          title="Check your email"
          lead="We sent a verification link. Open it to activate your library account, then sign in to add a child profile."
        />
        {resendMessage && (
          <p className="bg-lib-cream text-lib-ink rounded-2xl px-4 py-2.5 text-sm font-semibold">
            {resendMessage}
          </p>
        )}
        <button
          type="button"
          className={libButton("secondary", "md")}
          disabled={isResending}
          onClick={handleResend}
        >
          {isResending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending…
            </>
          ) : (
            "Resend verification email"
          )}
        </button>
        <p className="text-lib-ink/65 text-sm">
          Already verified?{" "}
          <Link href={ROUTES.LIBRARY_LOGIN} className={libLink}>
            Log in
          </Link>
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <AuthPanelHead
          as="h2"
          icon={<CheckCircle2 className="h-6 w-6" />}
          tone="neon"
          title="Email verified!"
          lead="Sign in to continue, then you can add a child profile and start playing."
        />
        <Link href={ROUTES.LIBRARY_LOGIN} className={libButton("primary", "lg", "mt-1 px-8")}>
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <AuthPanelHead
        as="h2"
        icon={<AlertCircle className="h-6 w-6" />}
        tone="white"
        title="Verification failed"
        lead={errorMessage}
      />
      <Link href={ROUTES.LIBRARY_LOGIN} className={libButton("secondary", "md")}>
        Back to log in
      </Link>
    </div>
  );
}

export default function LibraryVerifyEmailPage() {
  return (
    <div className={cn(libPanel, "mx-auto max-w-md p-7 sm:p-8")}>
      <Suspense
        fallback={
          <div className="flex justify-center py-8">
            <Loader2 className="text-lib-violet h-8 w-8 animate-spin" />
          </div>
        }
      >
        <VerifyEmailContent />
      </Suspense>
    </div>
  );
}

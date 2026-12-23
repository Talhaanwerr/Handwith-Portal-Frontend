"use client";

import Link from "next/link";
import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import {
  loginSchema,
  libraryRegisterSchema,
  type LoginInput,
  type LibraryRegisterInput,
} from "@/schemas/auth";
import { useLibraryAuthStore } from "@/features/library/auth-store";
import { ApiError } from "@/lib/api-error";
import { ROUTES } from "@/constants";
import { AuthShell } from "@/features/landing/AuthShell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";

/**
 * Log in and sign up on ONE screen. /library/login and /library/register both
 * render it; the "Sign up" / "Log in" links swap the halves and the form in
 * place and only change the address (history.pushState), so the other form is
 * there the moment the halves land — it never waits for a page to load. The
 * address decides which form shows, so Back and Forward swap them too.
 */
export function LibraryAuthScreen() {
  const pathname = usePathname();
  const register = pathname?.startsWith(ROUTES.LIBRARY_REGISTER) ?? false;
  const onSwitch = useCallback((href: string) => {
    window.history.pushState(null, "", href);
  }, []);

  return register ? (
    <AuthShell
      flip
      title="Make an account"
      words={["Let's", "start", "playing!"]}
      sub="Introductory lessons free. Over 200 lessons made with therapists."
      onSwitch={onSwitch}
    >
      <RegisterForm />
    </AuthShell>
  ) : (
    <AuthShell
      title="Welcome back"
      words={["Welcome", "back,", "friend!"]}
      sub="Your child's games and progress are right where you left them."
      tone="#2B5FD9"
      onSwitch={onSwitch}
    >
      <LoginForm />
    </AuthShell>
  );
}

function RootError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
    >
      {message}
    </div>
  );
}

function LoginForm() {
  const { login, isLoading } = useLibraryAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginInput) {
    try {
      await login(data.email, data.password);
      // Soft navigate keeps the in-memory access token (hard reload forced refresh races).
      router.replace(redirect || ROUTES.LIBRARY_DASHBOARD);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      setError("root", { message });
    }
  }

  return (
    <div className="space-y-6">
      <p className="font-semibold opacity-70">Log in to see your children and what they played.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <RootError message={errors.root?.message} />

        <FormField label="Email" error={errors.email?.message} required>
          <Input
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </FormField>

        <FormField label="Password" error={errors.password?.message} required>
          <Input
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <div className="flex flex-col gap-2 text-center text-sm">
        <Link href={ROUTES.LIBRARY_REGISTER} className="text-stone-600 hover:text-stone-900">
          Need an account? Sign up
        </Link>
        <Link href={ROUTES.LIBRARY} className="text-stone-500 hover:text-stone-800">
          ← Back to library
        </Link>
      </div>
    </div>
  );
}

function RegisterForm() {
  const { register: registerAccount, isLoading } = useLibraryAuthStore();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LibraryRegisterInput>({
    resolver: zodResolver(libraryRegisterSchema),
  });

  async function onSubmit(data: LibraryRegisterInput) {
    try {
      await registerAccount({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
      });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
      setError("root", { message });
    }
  }

  return (
    <div className="space-y-6">
      <p className="font-semibold opacity-70">
        Verify your email, then add a child profile to start.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <RootError message={errors.root?.message} />

        <div className="grid grid-cols-2 gap-3">
          <FormField label="First name" error={errors.firstName?.message} required>
            <Input
              autoComplete="given-name"
              aria-invalid={!!errors.firstName}
              {...register("firstName")}
            />
          </FormField>
          <FormField label="Last name" error={errors.lastName?.message} required>
            <Input
              autoComplete="family-name"
              aria-invalid={!!errors.lastName}
              {...register("lastName")}
            />
          </FormField>
        </div>

        <FormField label="Email" error={errors.email?.message} required>
          <Input
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
        </FormField>

        <FormField label="Password" error={errors.password?.message} required>
          <Input
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>

        <FormField label="Confirm password" error={errors.confirmPassword?.message} required>
          <Input
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register("confirmPassword")}
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <div className="flex flex-col gap-2 text-center text-sm">
        <Link href={ROUTES.LIBRARY_LOGIN} className="text-stone-600 hover:text-stone-900">
          Already have an account? Log in
        </Link>
        <Link href={ROUTES.LIBRARY} className="text-stone-500 hover:text-stone-800">
          ← Back to library
        </Link>
      </div>
    </div>
  );
}

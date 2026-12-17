"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getClientPublicOrigin } from "@/lib/supabase/config";
import { SiteRakshaLogo } from "@/components/Navbar";

type AuthMode = "signin" | "signup" | "otp";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");
  const safeNext = nextParam && nextParam.startsWith("/") ? nextParam : "/dashboard";

  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    searchParams.get("error") ? "Authentication failed. Please try again." : null
  );
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const supabase = createClient();
      const redirectTo = `${getClientPublicOrigin()}/auth/callback?next=${encodeURIComponent(
        safeNext
      )}`;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo },
      });
      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      }
    } catch {
      setErrorMsg("Unable to start Google sign-in. Please try again.");
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        router.push(safeNext);
        router.refresh();
      } else if (mode === "signup") {
        if (password.length < 6) {
          setErrorMsg("Password must be at least 6 characters.");
          return;
        }
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${getClientPublicOrigin()}/auth/callback?next=${encodeURIComponent(
              safeNext
            )}`,
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (data.session) {
          router.push(safeNext);
          router.refresh();
        } else {
          setInfoMsg(
            "Verification link sent to your email. Please confirm your email to continue."
          );
        }
      } else if (mode === "otp") {
        if (!otpSent) {
          const { error } = await supabase.auth.signInWithOtp({
            email: trimmedEmail,
            options: {
              emailRedirectTo: `${getClientPublicOrigin()}/auth/callback?next=${encodeURIComponent(
                safeNext
              )}`,
            },
          });
          if (error) {
            setErrorMsg(error.message);
            return;
          }
          setOtpSent(true);
          setInfoMsg("We sent a 6-digit login code and magic link to your email.");
        } else {
          const { error } = await supabase.auth.verifyOtp({
            email: trimmedEmail,
            token: otpCode.trim(),
            type: "email",
          });
          if (error) {
            setErrorMsg(error.message);
            return;
          }
          router.push(safeNext);
          router.refresh();
        }
      }
    } catch {
      setErrorMsg("Authentication request failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-[#E4E4E7] bg-[#FDFCFB] p-7 sm:p-8">
      <div className="text-center">
        <Link href="/" className="inline-block">
          <SiteRakshaLogo />
        </Link>
        <h1 className="mt-5 font-heading text-2xl font-bold tracking-tight text-[#18181B]">
          Sign in to run your free website audit
        </h1>
        <p className="mt-1.5 text-sm text-[#52525B]">
          Includes 2 free website audits. No credit card required.
        </p>
      </div>

      {/* Continue with Google (Gmail) */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-4 py-3 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#F3F1EC] disabled:opacity-60 cursor-pointer"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
            fill="#4285F4"
          />
          <path
            d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
            fill="#34A853"
          />
          <path
            d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
            fill="#FBBC05"
          />
          <path
            d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
            fill="#EA4335"
          />
        </svg>
        <span>Continue with Google (Gmail)</span>
      </button>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E4E4E7]" />
        <span className="text-xs font-medium text-[#71717A]">or use email</span>
        <div className="h-px flex-1 bg-[#E4E4E7]" />
      </div>

      {/* Mode Tabs */}
      <div
        className="grid grid-cols-3 rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] p-1 text-xs font-semibold"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signin"}
          onClick={() => {
            setMode("signin");
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`rounded-md py-2 transition-colors cursor-pointer ${
            mode === "signin"
              ? "bg-[#FDFCFB] text-[#18181B] border border-[#E4E4E7]"
              : "text-[#52525B] hover:text-[#18181B]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => {
            setMode("signup");
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`rounded-md py-2 transition-colors cursor-pointer ${
            mode === "signup"
              ? "bg-[#FDFCFB] text-[#18181B] border border-[#E4E4E7]"
              : "text-[#52525B] hover:text-[#18181B]"
          }`}
        >
          Sign Up
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "otp"}
          onClick={() => {
            setMode("otp");
            setOtpSent(false);
            setErrorMsg(null);
            setInfoMsg(null);
          }}
          className={`rounded-md py-2 transition-colors cursor-pointer ${
            mode === "otp"
              ? "bg-[#FDFCFB] text-[#18181B] border border-[#E4E4E7]"
              : "text-[#52525B] hover:text-[#18181B]"
          }`}
        >
          Email OTP
        </button>
      </div>

      <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4">
        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold text-[#18181B]">
            Gmail or Business Email
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com"
            className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A8A] focus:outline-none"
          />
        </div>

        {mode !== "otp" && (
          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-[#18181B]">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
        )}

        {mode === "otp" && otpSent && (
          <div>
            <label htmlFor="auth-otp" className="block text-xs font-semibold text-[#18181B]">
              6-Digit Email OTP Code
            </label>
            <input
              id="auth-otp"
              type="text"
              inputMode="numeric"
              required
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="123456"
              className="mt-1.5 w-full rounded-lg border border-[#E4E4E7] bg-[#F8F7F4] px-3.5 py-2.5 text-sm text-[#18181B] placeholder:text-[#71717A] focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
        )}

        {errorMsg && (
          <p
            className="rounded-lg border border-[#EF4444]/30 bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]"
            role="alert"
          >
            {errorMsg}
          </p>
        )}

        {infoMsg && (
          <p
            className="rounded-lg border border-[#15803D]/30 bg-[#F0FDF4] px-3 py-2 text-xs font-medium text-[#14532D]"
            role="status"
          >
            {infoMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#15803D] px-4 py-3 text-sm font-semibold text-[#FDFCFB] transition-colors hover:bg-[#166534] disabled:opacity-60 cursor-pointer"
        >
          {loading
            ? "Please wait..."
            : mode === "signin"
            ? "Sign In"
            : mode === "signup"
            ? "Create Free Account"
            : otpSent
            ? "Verify OTP & Continue"
            : "Send Login Code"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#71717A]">
        <Link href="/" className="font-medium text-[#1E3A8A] hover:underline">
          Back to SiteRaksha Home
        </Link>
      </p>
    </div>
  );
}

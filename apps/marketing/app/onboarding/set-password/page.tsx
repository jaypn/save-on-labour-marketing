"use client";

import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);
const supabase = hasSupabaseConfig ? createClient(supabaseUrl!, supabaseAnonKey!) : null;

export default function SetPasswordPage() {
  const router = useRouter();
  
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [message, setMessage] = useState("");
  const [hasSession, setHasSession] = useState(false);
  const [userEmail, setUserEmail] = useState("");

  // Check if user has a valid session from the invitation link
  useEffect(() => {
    if (!supabase) {
      setMessage("Supabase is not configured for this environment.");
      return;
    }
    checkSession();
  }, []);

  async function checkSession() {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();

    if (data.session?.user?.email) {
      setHasSession(true);
      setUserEmail(data.session.user.email);
    } else {
      setMessage("Invalid or expired invitation link. Please request a new one from your admin.");
    }
  }

  function validatePassword(pwd: string) {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    return regex.test(pwd);
  }

  async function handleSetPassword(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!supabase) {
      setMessage("Supabase is not configured for this environment.");
      return;
    }

    if (!hasSession) {
      setMessage("No active session. Please use the invitation link from your email.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match");
      return;
    }

    if (!validatePassword(password)) {
      setMessage(
        "Password must be at least 8 characters and include an uppercase letter, a number, and a special character (@$!%*?&)."
      );
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Password set successfully! Redirecting...");
        
        // Redirect to onboarding success page after 1.5 seconds
        setTimeout(() => {
          router.push("/onboarding/success");
        }, 1500);
      }
    } catch (err: any) {
      setMessage(err?.message || "An error occurred while setting your password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSendResetLink(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!supabase) {
      setMessage("Supabase is not configured for this environment.");
      return;
    }

    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) {
      setMessage("Enter your account email first.");
      return;
    }

    setResetSending(true);

    const redirectTo = `${window.location.origin}/onboarding/set-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
      redirectTo,
    });

    setResetSending(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Password reset email sent. Open the link from your inbox.");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-lg p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Welcome!</h1>
          <p className="mt-2 text-sm text-slate-600">
            Set your password to activate your worker account
          </p>
        </div>

        {/* User Email Display */}
        {userEmail && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-sm text-slate-600">
              <strong>Account Email:</strong>
            </p>
            <p className="text-base text-slate-900 font-semibold">{userEmail}</p>
          </div>
        )}

        {/* Status Messages */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-xl border ${
              message.includes("successfully")
                ? "bg-green-50 border-green-200 text-green-700"
                : message.includes("error") || message.includes("must")
                ? "bg-red-50 border-red-200 text-red-700"
                : "bg-amber-50 border-amber-200 text-amber-700"
            }`}
          >
            <p className="text-sm font-medium">{message}</p>
          </div>
        )}

        {!hasSupabaseConfig ? (
          <div className="mb-6 p-4 rounded-xl border bg-amber-50 border-amber-200 text-amber-700">
            <p className="text-sm font-medium">
              This page requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
            </p>
          </div>
        ) : null}

        {/* Form */}
        {hasSession ? (
          <form onSubmit={handleSetPassword} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                New Password
              </label>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="mt-2 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {showPassword ? "Hide new password" : "Show new password"}
              </button>
              <p className="mt-2 text-xs text-slate-500">
                Must contain at least 8 characters, 1 uppercase letter, 1 number, and 1 special character
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-sm font-medium text-slate-700 mb-2"
              >
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="mt-2 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                {showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition duration-200"
            >
              {loading ? "Setting Password..." : "Set Password & Continue"}
            </button>
          </form>
        ) : (
          <div className="text-center py-6">
            <p className="text-sm text-slate-600 mb-4">
              Use your invitation link or request a fresh password reset email below.
            </p>
            <form onSubmit={handleSendResetLink} className="space-y-3">
              <input
                type="email"
                placeholder="you@company.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button
                type="submit"
                disabled={resetSending}
                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-500 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-xl transition duration-200"
              >
                {resetSending ? "Sending reset email..." : "Send Password Reset Email"}
              </button>
            </form>
          </div>
        )}

        {/* Password Requirements Info */}
        {hasSession && (
          <div className="mt-6 pt-6 border-t border-slate-200">
            <p className="text-xs text-slate-600 font-medium mb-3">Password Requirements:</p>
            <ul className="text-xs text-slate-500 space-y-1">
              <li>✓ At least 8 characters</li>
              <li>✓ One uppercase letter (A-Z)</li>
              <li>✓ One number (0-9)</li>
              <li>✓ One special character (@$!%*?&)</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

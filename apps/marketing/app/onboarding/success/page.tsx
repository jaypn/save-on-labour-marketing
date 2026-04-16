"use client";

import { createClient } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey);
const supabase = hasSupabaseConfig ? createClient(supabaseUrl!, supabaseAnonKey!) : null;

const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL || "https://apps.apple.com/app/save-on-labour";
const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL || "https://play.google.com/store/apps/details?id=com.saveonlabour";
const WORKFORCE_APP_SCHEME = process.env.NEXT_PUBLIC_WORKFORCE_APP_SCHEME || "saveonlabourmobile://";
const WORKFORCE_LOGIN_URL = `${WORKFORCE_APP_SCHEME.replace(/\/?$/, "")}/login`;

export default function OnboardingSuccessPage() {
  const [userEmail, setUserEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [launchAttempted, setLaunchAttempted] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    checkUser();
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const ua = navigator.userAgent.toLowerCase();
    const isClassicMobile = /iphone|ipad|ipod|android|mobile/.test(ua);
    // iPadOS can report a desktop-like UA (Macintosh) while still being touch/mobile.
    const isTouchMac = /macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    setIsMobileDevice(isClassicMobile || isTouchMac);
  }, []);

  function openWorkerAppLogin() {
    if (typeof window === "undefined") return;

    setLaunchAttempted(true);

    const anchor = document.createElement("a");
    anchor.href = WORKFORCE_LOGIN_URL;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    window.setTimeout(() => {
      window.location.href = WORKFORCE_LOGIN_URL;
    }, 180);
  }

  useEffect(() => {
    if (loading || !isMobileDevice || typeof window === "undefined") {
      return;
    }

    const launchTimer = window.setTimeout(() => {
      openWorkerAppLogin();
    }, 800);

    return () => {
      window.clearTimeout(launchTimer);
    };
  }, [isMobileDevice, loading]);

  async function checkUser() {
    if (!supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await supabase.auth.getSession();
      
      if (data.session?.user?.email) {
        setUserEmail(data.session.user.email);
      }
    } catch (err) {
      console.error("Error fetching user:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) {
      window.location.href = "/";
      return;
    }
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  function handleOpenWorkerApp() {
    openWorkerAppLogin();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Success Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden mb-6">
          {/* Success Header */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-slate-200 p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Account Activated!</h1>
            <p className="text-slate-600">
              Your password has been set successfully. Your account is ready to use.
            </p>
          </div>

          {/* Content */}
          <div className="p-8">
            {/* User Info */}
            <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm text-slate-600 mb-1">Logged in as:</p>
              <p className="text-base font-semibold text-slate-900">{userEmail || "No active session"}</p>
            </div>

            {!hasSupabaseConfig ? (
              <div className="mb-8 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-700 text-sm font-medium">
                This page requires NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.
              </div>
            ) : null}

            {/* Next Steps */}
            <div className="mb-8">
              <h2 className="text-xl font-bold text-slate-900 mb-6">What's Next?</h2>
              <p className="text-slate-600 mb-6">
                {isMobileDevice
                  ? "We are sending you to the Save On Labour worker app sign-in screen now. If nothing opens, use the button below."
                  : "Open the Save On Labour worker app on your phone and sign in with the password you just created. If the app is not installed yet, use the download links below."}
              </p>
              <button
                type="button"
                onClick={handleOpenWorkerApp}
                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition"
              >
                Open Worker App Sign In
              </button>
              {launchAttempted ? (
                <p className="mt-3 text-sm text-slate-500">
                  If the app did not open, install it below and then open it manually.
                </p>
              ) : null}
            </div>

            {/* App Download Options */}
            <div className="grid gap-4 md:grid-cols-2 mb-8">
              {/* iOS Download */}
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-6 border-2 border-slate-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition duration-200"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gray-900 text-white rounded-lg flex items-center justify-center group-hover:bg-blue-600 transition">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.05 13.5c-.91 0-1.64.46-2.09 1.35.64.32 1.05.99 1.05 1.82 0 1.1-.9 2-2 2s-2-.9-2-2c0-.83.41-1.5 1.05-1.82-.45-.89-1.18-1.35-2.09-1.35-1.66 0-3 1.34-3 3s1.34 3 3 3c.91 0 1.64-.46 2.09-1.35-.64-.32-1.05-.99-1.05-1.82 0-1.1.9-2 2-2s2 .9 2 2c0 .83-.41 1.5-1.05 1.82.45.89 1.18 1.35 2.09 1.35 1.66 0 3-1.34 3-3s-1.34-3-3-3z"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition">
                      Download for iOS
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">Get the app from Apple App Store</p>
                  </div>
                </div>
              </a>

              {/* Android Download */}
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group block p-6 border-2 border-slate-200 rounded-xl hover:border-green-500 hover:bg-green-50 transition duration-200"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-green-500 text-white rounded-lg flex items-center justify-center group-hover:bg-green-600 transition">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5S11.5 23.33 11.5 22.5V19h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zm12.5-6c.83 0 1.5-.67 1.5-1.5S19.33 9 18.5 9 17 9.67 17 10.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S12.33 9 11.5 9 10 9.67 10 10.5 10.67 12 11.5 12zm7-6H3.5c-.83 0-1.5.67-1.5 1.5v.5h19v-.5c0-.83-.67-1.5-1.5-1.5z"/>
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 group-hover:text-green-600 transition">
                      Download for Android
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">Get the app from Google Play Store</p>
                  </div>
                </div>
              </a>
            </div>

            {/* Or Already Downloaded */}
            <div className="border-t border-slate-200 pt-8">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Already Downloaded the App?</h3>
              <p className="text-slate-600 mb-4">
                Open the Save On Labour app and sign in with your email and the password you just set.
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600">
                <p>
                  <strong>Email:</strong> {userEmail}
                </p>
                <p className="mt-2">
                  You'll use the password you just created to sign in to the worker app.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="text-center">
          <button
            onClick={handleSignOut}
            className="text-slate-600 hover:text-slate-900 text-sm font-medium transition"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

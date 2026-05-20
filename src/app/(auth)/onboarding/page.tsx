"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Code2, AtSign, Briefcase, MapPin, Globe,
  FileText, CheckCircle, XCircle, Loader2,
  ChevronRight, ChevronLeft, Sparkles,
} from "lucide-react";

const STEPS = [
  { label: "Username", icon: AtSign },
  { label: "About you", icon: Briefcase },
  { label: "Details", icon: MapPin },
];

type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid";

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    username: "",
    headline: "",
    bio: "",
    location: "",
    website: "",
  });

  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [usernameMessage, setUsernameMessage] = useState("");

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  // Auto-fill username from GitHub
  useEffect(() => {
    if (session?.user?.name) {
      const suggested = session.user.name
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/[^a-z0-9_-]/g, "")
        .slice(0, 20);
      setForm((prev) => ({ ...prev, username: suggested }));
    }
  }, [session]);

  // Check username availability
  const checkUsername = useCallback(async (value: string) => {
    if (!value || value.length < 3) {
      setUsernameStatus("idle");
      return;
    }
    setUsernameStatus("checking");
    const res = await fetch(`/api/profile/onboarding?username=${value}`);
    const data = await res.json();

    if (data.error) {
      setUsernameStatus("invalid");
      setUsernameMessage(data.error);
    } else if (data.available) {
      setUsernameStatus("available");
      setUsernameMessage("Username is available!");
    } else {
      setUsernameStatus("taken");
      setUsernameMessage("Username is already taken");
    }
  }, []);

  // Debounce username check
  useEffect(() => {
    const timer = setTimeout(() => {
      if (form.username) checkUsername(form.username);
    }, 500);
    return () => clearTimeout(timer);
  }, [form.username, checkUsername]);

  const handleFinish = async () => {
    setSaving(true);
    const res = await fetch("/api/profile/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) router.push("/dashboard");
    else alert("Something went wrong. Please try again.");
  };

  const canProceedStep0 = form.username.length >= 3 && usernameStatus === "available";
  const canProceedStep1 = !!form.headline;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-violet-950 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">DevFolio</span>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="flex items-center gap-2 flex-1">
                <div className={`flex items-center gap-2 min-w-0 ${i <= step ? "text-violet-600 dark:text-violet-400" : "text-gray-400 dark:text-gray-600"}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                    i < step
                      ? "bg-violet-600 text-white"
                      : i === step
                      ? "bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400 ring-2 ring-violet-600 dark:ring-violet-400"
                      : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                  }`}>
                    {i < step
                      ? <CheckCircle className="w-4 h-4" />
                      : <Icon className="w-4 h-4" />
                    }
                  </div>
                  <span className="text-xs font-medium hidden sm:block truncate">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 rounded-full transition-colors ${i < step ? "bg-violet-600" : "bg-gray-200 dark:bg-gray-700"}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">

          {/* Card Header */}
          <div className="px-8 pt-8 pb-0">
            {step === 0 && (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Choose your username</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  This will be your public profile URL
                </p>
              </div>
            )}
            {step === 1 && (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tell us about yourself</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  This appears at the top of your profile
                </p>
              </div>
            )}
            {step === 2 && (
              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add your details</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Optional — you can always update these later
                </p>
              </div>
            )}
          </div>

          {/* Card Body */}
          <div className="px-8 pb-8 space-y-4">

            {/* Step 0 — Username */}
            {step === 0 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Username
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <AtSign className="w-4 h-4 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      value={form.username}
                      onChange={(e) => update("username", e.target.value.toLowerCase())}
                      placeholder="yourname"
                      maxLength={20}
                      className="w-full border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-10 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-gray-400"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                      {usernameStatus === "checking" && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
                      {usernameStatus === "available" && <CheckCircle className="w-4 h-4 text-green-500" />}
                      {(usernameStatus === "taken" || usernameStatus === "invalid") && <XCircle className="w-4 h-4 text-red-500" />}
                    </div>
                  </div>

                  {/* Status message */}
                  {usernameStatus !== "idle" && usernameStatus !== "checking" && (
                    <p className={`text-xs mt-1.5 flex items-center gap-1 ${
                      usernameStatus === "available" ? "text-green-600 dark:text-green-400" : "text-red-500"
                    }`}>
                      {usernameStatus === "available"
                        ? <CheckCircle className="w-3 h-3" />
                        : <XCircle className="w-3 h-3" />
                      }
                      {usernameMessage}
                    </p>
                  )}
                </div>

                {/* URL Preview */}
                {form.username && usernameStatus === "available" && (
                  <div className="flex items-center gap-2 bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800 rounded-xl px-4 py-3">
                    <Globe className="w-4 h-4 text-violet-600 dark:text-violet-400 flex-shrink-0" />
                    <p className="text-sm text-violet-700 dark:text-violet-300 font-medium">
                      {process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/{form.username}
                    </p>
                  </div>
                )}

                <p className="text-xs text-gray-400 dark:text-gray-500">
                  3-20 characters. Letters, numbers, underscores and hyphens only.
                </p>
              </div>
            )}

            {/* Step 1 — About */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Headline <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={form.headline}
                      onChange={(e) => update("headline", e.target.value)}
                      placeholder="Full Stack Developer · Open to work"
                      maxLength={80}
                      className="w-full border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-gray-400"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{form.headline.length}/80</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Bio
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <textarea
                      value={form.bio}
                      onChange={(e) => update("bio", e.target.value)}
                      placeholder="I build things for the web. Passionate about open source and developer tooling..."
                      maxLength={300}
                      rows={3}
                      className="w-full border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-gray-400 resize-none"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{form.bio.length}/300</p>
                </div>
              </div>
            )}

            {/* Step 2 — Details */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => update("location", e.target.value)}
                      placeholder="San Francisco, CA"
                      className="w-full border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-gray-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="url"
                      value={form.website}
                      onChange={(e) => update("website", e.target.value)}
                      placeholder="https://yourwebsite.com"
                      className="w-full border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 placeholder-gray-400"
                    />
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2.5 border border-gray-100 dark:border-gray-700">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3" />
                    Your profile summary
                  </p>
                  {[
                    { icon: AtSign, label: "Username", value: `@${form.username}` },
                    { icon: Briefcase, label: "Headline", value: form.headline },
                    { icon: MapPin, label: "Location", value: form.location || "—" },
                    { icon: Globe, label: "Website", value: form.website || "—" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center justify-between text-sm gap-3">
                      <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 flex-shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </div>
                      <span className="text-gray-900 dark:text-white font-medium truncate text-right">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 pt-2">
              {step > 0 && (
                <button
                  onClick={() => setStep((s) => s - 1)}
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition font-medium text-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </button>
              )}

              {step < STEPS.length - 1 ? (
                <button
                  onClick={() => setStep((s) => s + 1)}
                  disabled={
                    (step === 0 && !canProceedStep0) ||
                    (step === 1 && !canProceedStep1)
                  }
                  className="flex-1 flex items-center justify-center gap-2 bg-violet-600 text-white py-3 rounded-xl hover:bg-violet-700 transition font-semibold text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Continue
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleFinish}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-violet-600 text-white py-3 rounded-xl hover:bg-violet-700 transition font-semibold text-sm disabled:opacity-50"
                >
                  {saving
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Setting up...</>
                    : <><Sparkles className="w-4 h-4" /> Launch my DevFolio</>
                  }
                </button>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 dark:text-gray-600 mt-4">
          You can update everything later in your editor
        </p>
      </div>
    </div>
  );
}
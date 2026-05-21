"use client";

import { useEffect, useState } from "react";
import { User, MapPin, Globe, FileText, Briefcase, Save, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Profile = {
  name?: string; headline?: string; bio?: string;
  location?: string; website?: string; isPublic?: boolean;
};

export function ProfileEditor() {
  const [profile, setProfile] = useState<Profile>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => { setProfile(data); setLoading(false); });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const update = (key: string, value: string | boolean) =>
    setProfile((p) => ({ ...p, [key]: value }));

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
    </div>
  );

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Profile info</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Appears at the top of your public page</p>
      </div>

      <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
        <div className="relative">
          <User className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
          <Input
            label="Display name"
            placeholder="John Doe"
            value={profile.name ?? ""}
            onChange={(e) => update("name", e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="relative">
          <Briefcase className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
          <Input
            label="Headline"
            placeholder="Full Stack Developer · Open to work"
            value={profile.headline ?? ""}
            onChange={(e) => update("headline", e.target.value)}
            className="pl-10"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Bio</label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <textarea
              placeholder="Tell visitors about yourself..."
              value={profile.bio ?? ""}
              onChange={(e) => update("bio", e.target.value)}
              maxLength={300}
              rows={4}
              className="w-full border border-gray-200 dark:border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none placeholder-gray-400"
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">{(profile.bio ?? "").length}/300</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="relative">
            <MapPin className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
            <Input
              label="Location"
              placeholder="San Francisco, CA"
              value={profile.location ?? ""}
              onChange={(e) => update("location", e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="relative">
            <Globe className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
            <Input
              label="Website"
              type="url"
              placeholder="https://yoursite.com"
              value={profile.website ?? ""}
              onChange={(e) => update("website", e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Visibility Toggle */}
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            {profile.isPublic
              ? <Eye className="w-5 h-5 text-green-600 dark:text-green-400" />
              : <EyeOff className="w-5 h-5 text-gray-400" />
            }
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {profile.isPublic ? "Profile is public" : "Profile is private"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {profile.isPublic ? "Anyone with your link can view it" : "Only you can see your profile"}
              </p>
            </div>
          </div>
          <button
            onClick={() => update("isPublic", !profile.isPublic)}
            className={`w-11 h-6 rounded-full transition-colors ${profile.isPublic ? "bg-violet-600" : "bg-gray-200 dark:bg-gray-700"}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform mt-0.5 ml-0.5 ${profile.isPublic ? "translate-x-5" : "translate-x-0"}`} />
          </button>
        </div>
      </div>

      <Button size="lg" loading={saving} onClick={handleSave} className="w-full sm:w-auto">
        {saved ? <><span>✓</span> Saved!</> : <><Save className="w-4 h-4" /> Save changes</>}
      </Button>
    </div>
  );
}
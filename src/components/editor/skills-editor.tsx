"use client";

import { useEffect, useState } from "react";
import { Plus, X, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type Skill = { id: string; name: string; category: string };

const CATEGORIES = ["Frontend", "Backend", "DevOps", "Mobile", "Database", "Tools", "Other"];
const SUGGESTIONS = ["React", "Next.js", "TypeScript", "Node.js", "Python", "PostgreSQL", "Docker", "AWS", "Tailwind CSS", "GraphQL", "Redis", "MongoDB"];

export function SkillsEditor() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSkill, setNewSkill] = useState("");
  const [newCategory, setNewCategory] = useState("Frontend");
  const [saving, setSaving] = useState(false);

  const fetchSkills = async () => {
    const res = await fetch("/api/skills");
    const data = await res.json();
    setSkills(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchSkills(); }, []);

  const handleAdd = async (name?: string) => {
    const skillName = name ?? newSkill.trim().split(",");
    if (!skillName) return;
    setSaving(true);
    await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: skillName, category: newCategory }),
    });
    setNewSkill("");
    setSaving(false);
    fetchSkills();
  };

  const handleDelete = async (id: string) => {
    await fetch("/api/skills", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setSkills((prev) => prev.filter((s) => s.id !== id));
  };

  const groupedSkills = CATEGORIES.reduce((acc, cat) => {
    const catSkills = skills.filter((s) => s.category === cat);
    if (catSkills.length > 0) acc[cat] = catSkills;
    return acc;
  }, {} as Record<string, Skill[]>);

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Skills</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Show your tech stack</p>
      </div>

      {/* Add Skill */}
      <div className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Add a skill</h3>
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              placeholder="e.g. React, TypeScript..."
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            />
          </div>
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <Button loading={saving} disabled={!newSkill.trim()} onClick={() => handleAdd()}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Suggestions */}
        <div>
          <p className="text-xs text-gray-400 mb-2">Quick add:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.filter((s) => !skills.find((sk) => sk.name === s)).slice(0, 8).map((s) => (
              <button
                key={s}
                onClick={() => handleAdd(s)}
                className="text-xs px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/30 hover:text-violet-700 dark:hover:text-violet-300 transition-colors border border-transparent hover:border-violet-200 dark:hover:border-violet-800"
              >
                + {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Skills by Category */}
      {Object.keys(groupedSkills).length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-950 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <Cpu className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No skills yet</p>
          <p className="text-xs text-gray-400 mt-1">Use the form above to add your tech stack</p>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(groupedSkills).map(([category, catSkills]) => (
            <div key={category} className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">{category}</p>
              <div className="flex flex-wrap gap-2">
                {catSkills.map((skill) => (
                  <div key={skill.id} className="flex items-center gap-1.5 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-300 border border-violet-100 dark:border-violet-800 rounded-lg pl-3 pr-1.5 py-1">
                    <span className="text-xs font-medium">{skill.name}</span>
                    <button
                      onClick={() => handleDelete(skill.id)}
                      className="p-0.5 rounded hover:bg-violet-200 dark:hover:bg-violet-800 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
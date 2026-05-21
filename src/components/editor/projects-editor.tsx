"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Star, X, Check, FolderGit2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type Project = {
  id: string; title: string; description?: string;
  url?: string; repoUrl?: string;
  tags: string[]; featured: boolean;
};

function ProjectModal({
  project, onClose, onSave,
}: {
  project?: Project; onClose: () => void; onSave: () => void;
}) {
  const [form, setForm] = useState({
    title: project?.title ?? "",
    description: project?.description ?? "",
    url: project?.url ?? "",
    repoUrl: project?.repoUrl ?? "",
    tags: project?.tags?.join(", ") ?? "",
    featured: project?.featured ?? false,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
    };
    if (project) {
      await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }
    setSaving(false);
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {project ? "Edit project" : "Add project"}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <Input label="Project title *" placeholder="My Awesome App" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Description</label>
          <textarea
            placeholder="What does this project do?"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            rows={3}
            className="w-full border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none placeholder-gray-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Live URL" type="url" placeholder="https://..." value={form.url} onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))} />
          <Input label="Repo URL" type="url" placeholder="https://github.com/..." value={form.repoUrl} onChange={(e) => setForm((p) => ({ ...p, repoUrl: e.target.value }))} />
        </div>

        <Input
          label="Tags"
          placeholder="React, TypeScript, Node.js"
          value={form.tags}
          onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
          hint="Comma separated"
        />

        <label className="flex items-center gap-3 cursor-pointer">
          <div
            onClick={() => setForm((p) => ({ ...p, featured: !p.featured }))}
            className={`w-11 h-6 rounded-full transition-colors ${form.featured ? "bg-violet-600" : "bg-gray-200 dark:bg-gray-700"}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform mt-0.5 ml-0.5 ${form.featured ? "translate-x-5" : "translate-x-0"}`} />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured project</p>
            <p className="text-xs text-gray-400">Show at the top of your profile</p>
          </div>
        </label>

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            <X className="w-4 h-4" /> Cancel
          </Button>
          <Button className="flex-1" loading={saving} disabled={!form.title} onClick={handleSave}>
            <Check className="w-4 h-4" />
            {project ? "Save changes" : "Add project"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ProjectsEditor() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"new" | Project | null>(null);

  const fetchProjects = async () => {
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
    </div>
  );

  return (
    <div className="space-y-4">
      {modal && (
        <ProjectModal
          project={modal === "new" ? undefined : modal}
          onClose={() => setModal(null)}
          onSave={fetchProjects}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Projects</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Showcase your best work</p>
        </div>
        <Button onClick={() => setModal("new")}>
          <Plus className="w-4 h-4" /> Add project
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-950 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <FolderGit2 className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No projects yet</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">Add projects to showcase your work</p>
          <Button size="sm" onClick={() => setModal("new")}>
            <Plus className="w-4 h-4" /> Add project
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {projects.map((project) => (
            <div key={project.id} className="bg-white dark:bg-gray-950 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-3 hover:border-violet-200 dark:hover:border-violet-800 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-gray-900 dark:text-white truncate">{project.title}</p>
                    {project.featured && (
                      <span className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                        <Star className="w-3 h-3 fill-current" /> Featured
                      </span>
                    )}
                  </div>
                  {project.description && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{project.description}</p>
                  )}
                </div>
              </div>

              {project.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {project.tags.slice(0, 4).map((tag) => (
                    <Badge key={tag} variant="purple">{tag}</Badge>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 pt-1 border-t border-gray-100 dark:border-gray-800">
                {project.url && (
                  <a href={project.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-gray-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                    <ExternalLink className="w-3 h-3" /> Live
                  </a>
                )}
                <div className="flex-1" />
                <Button size="sm" variant="ghost" onClick={() => setModal(project)}>
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleDelete(project.id)}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
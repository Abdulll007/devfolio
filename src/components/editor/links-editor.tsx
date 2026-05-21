"use client";

import { useEffect, useState } from "react";
import {
  DndContext, closestCenter, KeyboardSensor,
  PointerSensor, useSensor, useSensors, DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical, Plus, Pencil, Trash2,
  Eye, EyeOff, Check, X, Link2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LinkItem = {
  id: string;
  title: string;
  url: string;
  icon: string;
  isActive: boolean;
  clicks: number;
  order: number;
};

const POPULAR_ICONS = ["🔗", "🐙", "🐦", "💼", "📸", "▶️", "💻", "📧", "🌐", "📝", "🎮", "🎵"];

function SortableLink({
  link,
  onEdit,
  onDelete,
  onToggle,
}: {
  link: LinkItem;
  onEdit: (link: LinkItem) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string, isActive: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 bg-white dark:bg-gray-950 border rounded-xl px-4 py-3.5 transition-colors ${
        isDragging
          ? "border-violet-300 dark:border-violet-700 shadow-lg"
          : "border-gray-200 dark:border-gray-800"
      } ${!link.isActive ? "opacity-60" : ""}`}
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="text-gray-300 dark:text-gray-600 hover:text-gray-500 dark:hover:text-gray-400 cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Icon */}
      <span className="text-xl flex-shrink-0">{link.icon}</span>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
          {link.title}
        </p>
        <p className="text-xs text-gray-400 truncate">{link.url}</p>
      </div>

      {/* Clicks */}
      <div className="hidden sm:flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
        <Link2 className="w-3 h-3" />
        {link.clicks}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={() => onToggle(link.id, !link.isActive)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={link.isActive ? "Hide link" : "Show link"}
        >
          {link.isActive
            ? <Eye className="w-4 h-4" />
            : <EyeOff className="w-4 h-4" />
          }
        </button>
        <button
          onClick={() => onEdit(link)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(link.id)}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function LinkModal({
  link,
  onClose,
  onSave,
}: {
  link?: LinkItem;
  onClose: () => void;
  onSave: () => void;
}) {
  const [form, setForm] = useState({
    title: link?.title ?? "",
    url: link?.url ?? "",
    icon: link?.icon ?? "🔗",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    if (link) {
      await fetch(`/api/links/${link.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } else {
      await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    }
    setSaving(false);
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {link ? "Edit link" : "Add new link"}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Icon Picker */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Icon</label>
          <div className="flex flex-wrap gap-2">
            {POPULAR_ICONS.map((icon) => (
              <button
                key={icon}
                onClick={() => setForm((p) => ({ ...p, icon }))}
                className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${
                  form.icon === icon
                    ? "bg-violet-100 dark:bg-violet-900/40 ring-2 ring-violet-500"
                    : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Title"
          placeholder="My GitHub"
          value={form.title}
          onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
        />
        <Input
          label="URL"
          type="url"
          placeholder="https://github.com/yourusername"
          value={form.url}
          onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
        />

        <div className="flex gap-3 pt-2">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            <X className="w-4 h-4" /> Cancel
          </Button>
          <Button
            className="flex-1"
            loading={saving}
            disabled={!form.title || !form.url}
            onClick={handleSave}
          >
            <Check className="w-4 h-4" />
            {link ? "Save changes" : "Add link"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function LinksEditor() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"new" | LinkItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchLinks = async () => {
    const res = await fetch("/api/links");
    const data = await res.json();
    setLinks(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchLinks(); }, []);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex((l) => l.id === active.id);
    const newIndex = links.findIndex((l) => l.id === over.id);
    const reordered = arrayMove(links, oldIndex, newIndex);

    setLinks(reordered);

    await fetch("/api/links", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((l) => l.id) }),
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this link?")) return;
    await fetch(`/api/links/${id}`, { method: "DELETE" });
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const handleToggle = async (id: string, isActive: boolean) => {
    await fetch(`/api/links/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    setLinks((prev) => prev.map((l) => l.id === id ? { ...l, isActive } : l));
  };

  if (loading) return (
    <div className="flex justify-center py-10">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600" />
    </div>
  );

  return (
    <div className="space-y-4">
      {modal && (
        <LinkModal
          link={modal === "new" ? undefined : modal}
          onClose={() => setModal(null)}
          onSave={fetchLinks}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Links</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Drag to reorder · click eye to hide</p>
        </div>
        <Button onClick={() => setModal("new")}>
          <Plus className="w-4 h-4" />
          Add link
        </Button>
      </div>

      {links.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-950 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
          <Link2 className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">No links yet</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 mb-4">Add your first link to get started</p>
          <Button size="sm" onClick={() => setModal("new")}>
            <Plus className="w-4 h-4" /> Add link
          </Button>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {links.map((link) => (
                <SortableLink
                  key={link.id}
                  link={link}
                  onEdit={(l) => setModal(l)}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
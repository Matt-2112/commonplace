"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc/client";
import { type EntryKind } from "@commonplace/validators/entry";

const KINDS: { value: EntryKind; label: string }[] = [
  { value: "QUOTE", label: "Quote" },
  { value: "PROVERB", label: "Proverb" },
  { value: "APHORISM", label: "Aphorism" },
  { value: "NOTE", label: "Note" },
  { value: "LINK", label: "Link" },
];

interface AddEntryModalProps {
  onClose: () => void;
}

export function AddEntryModal({ onClose }: AddEntryModalProps) {
  const utils = trpc.useUtils();
  const [content, setContent] = useState("");
  const [attribution, setAttribution] = useState("");
  const [kind, setKind] = useState<EntryKind>("QUOTE");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isPublic, setIsPublic] = useState(false);

  const createEntry = trpc.entries.create.useMutation({
    onSuccess() {
      void utils.entries.list.invalidate();
      onClose();
    },
  });

  function addTag(e: React.KeyboardEvent) {
    if ((e.key === "Enter" || e.key === ",") && tagInput.trim()) {
      e.preventDefault();
      const tag = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
      if (!tags.includes(tag)) setTags([...tags, tag]);
      setTagInput("");
    }
  }

  function removeTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    createEntry.mutate({ content, attribution: attribution || undefined, kind, tags, isPublic });
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">New entry</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex gap-2 flex-wrap">
            {KINDS.map((k) => (
              <button
                key={k.value}
                type="button"
                onClick={() => setKind(k.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  kind === k.value
                    ? "bg-brand-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Content</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={4}
              placeholder="Enter your quote, note, or wisdom…"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base resize-none focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent font-serif"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Attribution</label>
            <input
              type="text"
              value={attribution}
              onChange={(e) => setAttribution(e.target.value)}
              placeholder="Author, book, source…"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-700">Tags</label>
            <div className="border border-gray-300 rounded-xl px-4 py-3 flex flex-wrap gap-1.5 focus-within:ring-2 focus-within:ring-brand-500">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-brand-100 text-brand-800 px-2 py-0.5 rounded-full text-sm flex items-center gap-1"
                >
                  #{tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="text-brand-500 hover:text-brand-700 leading-none"
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={addTag}
                placeholder={tags.length === 0 ? "Add tags (press Enter)…" : ""}
                className="flex-1 min-w-24 outline-none text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
            />
            <span className="text-sm text-gray-700">Make this entry public</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createEntry.isPending || !content.trim()}
              className="flex-1 bg-brand-600 text-white py-2.5 rounded-xl font-semibold hover:bg-brand-700 transition-colors disabled:opacity-50"
            >
              {createEntry.isPending ? "Saving…" : "Save entry"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

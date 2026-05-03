"use client";
import { useEffect, useState, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProjectIcon } from "@/components/ui/ProjectIcon";
import { noteRepo } from "@/lib/data-layer";

/* ------------------------------------------------------------------ */
/*  Dynamic import for markdown editor (avoids SSR issues)              */
/* ------------------------------------------------------------------ */
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), {
  ssr: false,
  loading: () => (
    <div className="h-64 bg-[#111118] rounded-lg animate-pulse" />
  ),
});

/* ------------------------------------------------------------------ */
/*  Mood options (SVG icons instead of emoji)                          */
/* ------------------------------------------------------------------ */
const moodOptions = [
  {
    value: 1,
    label: "很差",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 15c1.5-2 4.5-2 8 0" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    value: 2,
    label: "一般",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14h8" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    value: 3,
    label: "还行",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14c.5.33 1.5 1 4 1s3.5-.67 4-1" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </svg>
    ),
  },
  {
    value: 4,
    label: "不错",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14c1.5 1.5 4.5 1.5 8 0" />
        <path d="M8 10c.5 0 1 .5 1.5 1.5" strokeWidth="1" />
        <path d="M14.5 11.5C15 10.5 15.5 10 16 10" strokeWidth="1" />
        <path d="M9 14v.01" />
        <path d="M15 14v.01" />
      </svg>
    ),
  },
  {
    value: 5,
    label: "很棒",
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14c1.5 2 4.5 2 8 0" />
        <path d="M8 9l1 1" />
        <path d="M15 9l1 1" />
      </svg>
    ),
  },
];

/* ------------------------------------------------------------------ */
/*  Inner content component (uses useSearchParams)                     */
/* ------------------------------------------------------------------ */
function NoteDetailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const date = searchParams.get("date") || "";

  const [content, setContent] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  /* ---- Load existing note ---- */
  useEffect(() => {
    if (!date) {
      setLoading(false);
      return;
    }
    (async () => {
      const note = await noteRepo.getByDate(date);
      if (note) {
        setContent(note.content || "");
        setMood(note.mood ?? null);
      }
      setLoading(false);
    })();
  }, [date]);

  /* ---- Save ---- */
  const handleSave = useCallback(async () => {
    if (!date) return;
    setSaving(true);
    await noteRepo.upsert(date, { content, mood });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [date, content, mood]);

  /* ---- Export markdown ---- */
  const handleExport = useCallback(() => {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MindNova_笔记_${date}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }, [content, date]);

  /* ---- Keyboard shortcut: Ctrl+S to save ---- */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave]);

  /* ---- Format display date ---- */
  const displayDate = date
    ? `${date.slice(0, 4)} 年 ${parseInt(date.slice(5, 7))} 月 ${parseInt(date.slice(8, 10))} 日`
    : "";

  /* ---- Loading ---- */
  if (loading) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-[#111118] rounded w-48" />
          <div className="h-64 bg-[#111118] rounded-xl" />
        </div>
      </div>
    );
  }

  /* ---- No date ---- */
  if (!date) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <Card>
          <div className="flex flex-col items-center py-12 text-center">
            <ProjectIcon name="book" color="#6B6880" size={48} />
            <p className="text-[#6B6880] mt-4">未指定日期</p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => router.push("/notes")}
            >
              <ProjectIcon name="compass" color="#6B6880" size={16} />
              返回日历
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-3xl mx-auto"
    >
      {/* ---- Header ---- */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/notes")}
            className="p-1.5 rounded-lg hover:bg-[#16161F] text-[#6B6880] hover:text-[#E8E6F0] transition-colors"
            aria-label="返回日历"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <h1 className="text-xl font-bold text-[#E8E6F0] flex items-center gap-2">
            <ProjectIcon name="book" color="#C5A059" size={22} />
            {displayDate}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {saved && (
            <span className="text-sm text-[#8B9E8B] flex items-center gap-1">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
              已保存
            </span>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExport}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            导出 Markdown
          </Button>
          <Button onClick={handleSave} loading={saving}>
            保存
          </Button>
        </div>
      </div>

      {/* ---- Mood selector ---- */}
      <Card hover={false}>
        <h2 className="text-sm font-medium text-[#E8E6F0] mb-3 flex items-center gap-2">
          <ProjectIcon name="heart" color="#C5A059" size={16} />
          今日心情
        </h2>
        <div className="flex gap-2">
          {moodOptions.map((m) => {
            const isActive = mood === m.value;
            return (
              <button
                key={m.value}
                onClick={() => setMood(mood === m.value ? null : m.value)}
                className={`flex flex-col items-center p-2 rounded-lg min-w-[56px] transition-all ${
                  isActive
                    ? "bg-[#C5A059]/10 ring-1 ring-[#C5A059]/50"
                    : "hover:bg-[#16161F] text-[#6B6880] hover:text-[#E8E6F0]"
                }`}
                aria-label={m.label}
                aria-pressed={isActive}
              >
                <span
                  style={{
                    color: isActive ? "#C5A059" : "currentColor",
                    transition: "color 0.2s",
                  }}
                >
                  {m.icon}
                </span>
                <span
                  className={`text-xs mt-1 ${
                    isActive ? "text-[#C5A059]" : "text-[#6B6880]"
                  }`}
                >
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* ---- Markdown Editor ---- */}
      <Card hover={false}>
        <h2 className="text-sm font-medium text-[#E8E6F0] mb-3 flex items-center gap-2">
          <ProjectIcon name="code" color="#C5A059" size={16} />
          复盘笔记
        </h2>

        {/* @uiw/react-md-editor */}
        <div data-color-mode="dark">
          <MDEditor
            value={content}
            onChange={(val) => setContent(val || "")}
            height={400}
            preview="live"
            visibleDragbar={false}
          />
        </div>

        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-[#6B6880]">
            支持 Markdown 格式 | Ctrl+S 保存
          </p>
          <span className="text-xs text-[#6B6880] tabular-nums">
            {content.length} 字
          </span>
        </div>
      </Card>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page export with Suspense boundary                                 */
/* ------------------------------------------------------------------ */
export default function NoteDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-4 md:p-6 max-w-3xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-[#111118] rounded w-48" />
            <div className="h-64 bg-[#111118] rounded-xl" />
          </div>
        </div>
      }
    >
      <NoteDetailContent />
    </Suspense>
  );
}

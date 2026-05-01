"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { noteRepo } from "@/lib/data-layer";

const moods = [
  { value: 1, emoji: "😫", label: "很差" },
  { value: 2, emoji: "😐", label: "一般" },
  { value: 3, emoji: "🙂", label: "还行" },
  { value: 4, emoji: "😊", label: "不错" },
  { value: 5, emoji: "🤩", label: "很棒" },
];

function NoteDetailContent() {
  const searchParams = useSearchParams();
  const date = searchParams.get("date") || "";
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!date) { setLoading(false); return; }
    (async () => {
      const note = await noteRepo.getByDate(date);
      if (note) {
        setContent(note.content);
        setMood(note.mood);
      }
      setLoading(false);
    })();
  }, [date]);

  const handleSave = async () => {
    if (!date) return;
    setSaving(true);
    await noteRepo.upsert(date, { content, mood, date });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const displayDate = date ? `${date.slice(0, 4)} 年 ${parseInt(date.slice(5, 7))} 月 ${parseInt(date.slice(8, 10))} 日` : "";

  if (loading) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-100 dark:bg-slate-800 rounded w-48" />
          <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!date) {
    return (
      <div className="p-4 md:p-6 max-w-3xl mx-auto">
        <p className="text-slate-500 dark:text-slate-400">未指定日期</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
      className="p-4 md:p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📝 {displayDate}</h1>
        <div className="flex items-center gap-2">
          {saved && <span className="text-sm text-emerald-600 dark:text-emerald-400">✅ 已保存</span>}
          <Button onClick={handleSave} loading={saving}>保存</Button>
        </div>
      </div>

      <Card>
        <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">今日心情</h2>
        <div className="flex gap-2">
          {moods.map(m => (
            <button key={m.value} onClick={() => setMood(mood === m.value ? null : m.value)}
              className={`flex flex-col items-center p-2 rounded-lg min-w-[56px] transition-all ${
                mood === m.value ? "bg-indigo-100 dark:bg-indigo-900 ring-2 ring-indigo-500" : "hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">{m.label}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">复盘笔记</h2>
        <textarea value={content} onChange={e => setContent(e.target.value)}
          placeholder="今天学了什么？有什么收获？明天如何改进？"
          className="w-full h-64 p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
        />
        <p className="text-xs text-slate-400 mt-1">支持 Markdown 格式书写</p>
      </Card>
    </motion.div>
  );
}

export default function NoteDetailPage() {
  return (
    <Suspense fallback={<div className="p-4 md:p-6 max-w-3xl mx-auto"><div className="animate-pulse space-y-4"><div className="h-8 bg-slate-100 dark:bg-slate-800 rounded w-48" /><div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-xl" /></div></div>}>
      <NoteDetailContent />
    </Suspense>
  );
}

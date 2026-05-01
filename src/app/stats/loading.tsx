export default function Loading() {
  return (
    <div className="p-4 md:p-6 space-y-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">📈 统计</h1>
      <div className="animate-pulse space-y-4">
        {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-100 dark:bg-slate-800 rounded-xl" />)}
      </div>
    </div>
  );
}

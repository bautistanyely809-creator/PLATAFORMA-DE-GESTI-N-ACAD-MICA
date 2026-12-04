import React from 'react';

export function BannerSkeleton() {
  return (
    <div className="edunova-card p-8 animate-pulse">
      <div className="space-y-4 max-w-xl">
        <div className="h-5 w-40 bg-slate-200 dark:bg-slate-700 rounded-full" />
        <div className="h-8 w-3/4 bg-slate-200 dark:bg-slate-700 rounded-lg" />
        <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded" />
        <div className="flex gap-3 pt-2">
          <div className="h-10 w-36 bg-blue-200 dark:bg-blue-900/50 rounded-xl" />
          <div className="h-10 w-40 bg-slate-200 dark:bg-slate-700 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="edunova-card p-5 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-3.5 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="w-8 h-8 bg-slate-100 dark:bg-slate-800 rounded-lg" />
      </div>
      <div className="space-y-2">
        <div className="h-8 w-20 bg-slate-200 dark:bg-slate-700 rounded-lg" />
        <div className="h-3 w-32 bg-slate-100 dark:bg-slate-800 rounded" />
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="edunova-card p-6 space-y-6 animate-pulse">
      <div className="flex justify-between items-center pb-4 border-b border-[var(--border-color)]">
        <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-6 w-24 bg-slate-100 dark:bg-slate-800 rounded" />
      </div>
      <div className="flex justify-center py-6">
        <div className="w-32 h-32 rounded-full border-4 border-[var(--border-color)] border-t-[#2563EB] animate-spin" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 3 }) {
  return (
    <div className="edunova-card p-6 space-y-4 animate-pulse">
      <div className="flex justify-between items-center pb-4 border-b border-[var(--border-color)]">
        <div className="h-4 w-44 bg-slate-200 dark:bg-slate-700 rounded" />
        <div className="h-8 w-48 bg-slate-100 dark:bg-slate-800 rounded-lg" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 bg-[var(--bg-surface-secondary)] border border-[var(--border-color)] rounded-xl flex items-center justify-between px-4">
            <div className="h-3 w-36 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

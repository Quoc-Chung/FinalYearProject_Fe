"use client";

import {
  Bookmark,
  Folder,
  Layers3,
  Plus,
} from "lucide-react";

const collections = [
  {
    id: 1,
    name: "Tất cả",
    count: 6,
    active: true,
    icon: Layers3,
  },
  {
    id: 2,
    name: "Đã lưu",
    count: 2,
    icon: Bookmark,
  },
  {
    id: 3,
    name: "Muốn mua",
    count: 2,
    icon: Folder,
  },
  {
    id: 4,
    name: "So sánh sau",
    count: 2,
    icon: Folder,
  },
];

export function CollectionSidebar() {
  return (
    <aside className="w-[300px] rounded-r-3xl border-r border-zinc-800 bg-[#151515] px-5 py-6 text-zinc-100 h-[700px]">
      {/* Title */}
      <div className="mb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">
          Collection của tôi
        </p>
      </div>

      {/* Collections */}
      <div className="space-y-2">
        {collections.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`group flex w-full items-center justify-between rounded-2xl border px-3 py-3 transition-all ${
                item.active
                  ? "border-zinc-600 bg-zinc-800/80"
                  : "border-transparent hover:bg-zinc-800/50"
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Icon */}
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    item.active
                      ? "bg-zinc-200 text-indigo-600"
                      : "bg-zinc-200 text-indigo-600"
                  }`}
                >
                  <Icon size={18} strokeWidth={2.2} />
                </div>

                {/* Text */}
                <span className="text-sm font-medium text-zinc-100">
                  {item.name}
                </span>
              </div>

              {/* Count */}
              <div className="flex h-6 min-w-6 items-center justify-center rounded-full border border-zinc-700 px-2 text-xs text-zinc-400">
                {item.count}
              </div>
            </button>
          );
        })}
      </div>

      {/* Create button */}
      <button className="mt-5 flex w-full items-center gap-2 rounded-2xl border border-dashed border-zinc-700 px-4 py-4 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-800/40">
        <Plus size={16} />
        Tạo collection mới
      </button>

      {/* Divider */}
      <div className="my-5 border-t border-zinc-800" />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-zinc-700 bg-zinc-800/60 p-4">
          <p className="text-3xl font-bold text-zinc-100">6</p>
          <p className="mt-1 text-xs text-zinc-400">
            Tổng đã lưu
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-700 bg-zinc-800/60 p-4">
          <p className="text-3xl font-bold text-zinc-100">1</p>
          <p className="mt-1 text-xs text-zinc-400">
            Mới (24h)
          </p>
        </div>
      </div>
    </aside>
  );
}
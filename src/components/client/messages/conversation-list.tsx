import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search } from "lucide-react";


export type Conversation = {
  id: string;
  username: string;
  avatar?: string;
  lastMessage: string;
  time: string;
  unread: number;
  isOnline: boolean;
  productTitle?: string;
  userId?: number;
};

interface ConversationListProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isLoading?: boolean;
}
function ConversationSkeleton({length = 5}: {length?: number}) {
  return (
    <>
      {[...Array(length)].map((_, i) => (
        <div
          key={i}
          className="flex shrink-0 flex-col items-center gap-1.5 px-3 py-2"
        >
          {/* Avatar skeleton */}
          <div className="relative">
            <div className="size-11 animate-pulse rounded-full bg-zinc-200 dark:bg-zinc-800" />

            {/* online dot */}
            <div className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-zinc-400 dark:border-zinc-950 dark:bg-zinc-700" />
          </div>

          {/* username skeleton */}
          <div className="h-2.5 w-12 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      ))}
    </>
  );
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  isLoading,
}: ConversationListProps) {
  return (
    <div className="border-b border-zinc-200 bg-zinc-50 px-4 dark:border-zinc-800 dark:bg-zinc-950">
      {/* Header row: title + search */}
      <div className="mb-3 flex items-center justify-between gap-3 pt-3">
        <h2 className="shrink-0 text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Tin nhắn
        </h2>
        <div className="relative flex flex-1 justify-center">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="w-full rounded-lg border border-zinc-300 bg-white py-1.5 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
      </div>

      {/* Horizontal scrollable conversation list */}
      <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
        {isLoading ? (
          <ConversationSkeleton length={conversations.length} />
        ) : conversations.length === 0 ? (
          <p className="py-2 text-xs text-zinc-500 dark:text-zinc-500">
            Chưa có cuộc trò chuyện nào
          </p>
        ) : (
          conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={`flex shrink-0 flex-col items-center gap-1.5 rounded-xl px-3 py-2 transition-colors ${selectedId === conv.id
                ? "text-pink-500/20"
                : "hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60"
                }`}
            >
              {/* Avatar with online dot + unread badge */}
              <div className="relative">
                <Avatar className="size-11 bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {conv.avatar && <AvatarImage src={conv.avatar} />}
                  <AvatarFallback className="text-xs">
                    {conv.username.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                {conv.isOnline && (
                  <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-zinc-50 bg-green-500 dark:border-zinc-950" />
                )}

                {conv.unread > 0 && (
                  <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-pink-500 text-[10px] font-bold text-black">
                    {conv.unread > 9 ? "9+" : conv.unread}
                  </span>
                )}
              </div>

              {/* Username truncated */}
              <span
                className={`max-w-[60px] truncate text-[11px] ${selectedId === conv.id
                  ? "font-semibold text-orange-600 dark:text-orange-400"
                  : conv.unread > 0
                    ? "font-semibold text-zinc-900 dark:text-zinc-100"
                    : "text-zinc-600 dark:text-zinc-400"
                  }`}
              >
                {conv.username.split(".")[0]}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}

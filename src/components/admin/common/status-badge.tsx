import { CheckCircle2, AlertTriangle, XCircle, Clock, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "../../../lib/utils";

const BADGE_VARIANTS = {
  ACTIVE:    { label: "Hoạt động",        icon: CheckCircle2, className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30" },
  INACTIVE:  { label: "Không hoạt động",  icon: AlertTriangle, className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30" },
  BANNED:    { label: "Đã khóa",          icon: XCircle,      className: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30" },


  PENDING:   { label: "Chờ duyệt",        icon: Clock,        className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30" },
  APPROVED:  { label: "Đã duyệt",         icon: CheckCircle2, className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30" },
  REJECTED:  { label: "Từ chối",          icon: XCircle,      className: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30" },
  SOLD:      { label: "Đã bán",           icon: ShoppingBag,  className: "bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700" },


  IS_ACTIVE:   { label: "Hoạt động",      icon: CheckCircle2, className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30" },
  IS_INACTIVE: { label: "Không hoạt động", icon: XCircle,     className: "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30" },
} as const;


export function StatusBadge({ status }: { status: string }) {
  const config = BADGE_VARIANTS[status as keyof typeof BADGE_VARIANTS];
  if (!config) return null;
  const Icon = config.icon;
  return (
    <Badge variant="outline" className={cn("gap-1 font-medium", config.className)}>
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
}
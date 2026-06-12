import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

import { savePreferences } from "@/utils/preferences/userPreferences";

interface WelcomeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: number;
}

export function WelcomeDialog({
  open,
  onOpenChange,
  userId,
}: WelcomeDialogProps) {
  const handleStart = () => {
    savePreferences(userId, {
      interests: [],
      location: null,
      notifications: { post: true, msg: true, promo: false },
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onOpenChange(false)}>
      <DialogContent
        className="max-w-lg border-zinc-200 bg-white p-0 dark:border-zinc-800 dark:bg-zinc-950"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">
          Chào mừng đến TechSell
        </DialogTitle>
        <DialogDescription className="sr-only">
          Nơi mua bán đồ công nghệ cũ uy tín nhất Việt Nam
        </DialogDescription>

        {/* Hero */}
        <div className="relative overflow-hidden rounded-t-xl border-b border-zinc-200 bg-zinc-950 p-6 pb-5 dark:border-zinc-800 dark:bg-black">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 top-4 size-28 rounded-full border border-white/8" />

          {/* Logo */}
          <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-white/15 dark:bg-white/10">
            <svg viewBox="0 0 26 26" fill="none" className="size-5">
              <rect
                x="2"
                y="2"
                width="10"
                height="10"
                rx="2.5"
                fill="white"
                fillOpacity="0.9"
              />
              <rect
                x="14"
                y="2"
                width="10"
                height="10"
                rx="2.5"
                fill="white"
                fillOpacity="0.6"
              />
              <rect
                x="2"
                y="14"
                width="10"
                height="10"
                rx="2.5"
                fill="white"
                fillOpacity="0.6"
              />
              <rect
                x="14"
                y="14"
                width="10"
                height="10"
                rx="2.5"
                fill="white"
                fillOpacity="0.35"
              />
            </svg>
          </div>

          <h1 className="text-xl font-semibold text-white">
            Chào mừng đến TechSell
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-white/70">
            Nơi mua bán đồ công nghệ cũ uy tín ở Việt Nam
            <br />
            Hàng ngàn sản phẩm đang chờ bạn khám phá.
          </p>
        </div>
        {/* Footer */}
        <div className="flex items-center justify-end rounded-b-xl border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <Button
            onClick={handleStart}
            className="bg-black text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            <Check className="mr-2 size-4" />
            Bắt đầu
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

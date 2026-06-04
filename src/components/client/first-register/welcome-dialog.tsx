import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Check, ArrowRight, Smartphone, Tag, Star, Users } from "lucide-react";

import { savePreferences } from "@/utils/preferences/userPreferences";

const steps = [
  {
    id: 1,
    heroTitle: "Chào mừng đến TechSell",
    heroSub:
      "Nơi mua bán đồ công nghệ cũ uy tín nhất Việt Nam. Hãy để chúng tôi cá nhân hoá trải nghiệm cho bạn.",
  },
  {
    id: 2,
    heroTitle: "Khu vực của bạn",
    heroSub: "Hiển thị bài đăng gần bạn nhất để giao dịch dễ dàng hơn.",
  },
  {
    id: 3,
    heroTitle: "Thông báo của bạn",
    heroSub: "Chọn cách bạn muốn được thông báo từ TechSell.",
  },
  {
    id: 4,
    heroTitle: "Tất cả đã xong!",
    heroSub: "Chào mừng bạn đến với cộng đồng TechSell.",
  },
];

const interests = [
  {
    key: "buy",
    name: "Mua đồ công nghệ",
    desc: "Tìm smartphone, laptop, tablet giá tốt",
    bg: "bg-emerald-500/10",
    borderOn: "border-emerald-500/50",
    borderOff: "border-zinc-800",
    icon: Smartphone,
    iconColor: "text-emerald-400",
  },
  {
    key: "sell",
    name: "Bán đồ cũ",
    desc: "Đăng bài nhanh, AI kiểm duyệt tự động",
    bg: "bg-blue-500/10",
    borderOn: "border-blue-500/50",
    borderOff: "border-zinc-800",
    icon: Tag,
    iconColor: "text-blue-400",
  },
  {
    key: "rating",
    name: "Đánh giá uy tín",
    desc: "Xem điểm người bán trước khi mua",
    bg: "bg-amber-500/10",
    borderOn: "border-amber-500/50",
    borderOff: "border-zinc-800",
    icon: Star,
    iconColor: "text-amber-400",
  },
  {
    key: "follow",
    name: "Theo dõi người bán",
    desc: "Nhận thông báo khi họ đăng bài mới",
    bg: "bg-violet-500/10",
    borderOn: "border-violet-500/50",
    borderOff: "border-zinc-800",
    icon: Users,
    iconColor: "text-violet-400",
  },
];

const locations = [
  { name: "Hà Nội", count: "2.4k bài" },
  { name: "TP.HCM", count: "3.8k bài" },
  { name: "Đà Nẵng", count: "890 bài" },
  { name: "Cần Thơ", count: "540 bài" },
  { name: "Hải Phòng", count: "410 bài" },
  { name: "Tỉnh khác", count: "1.2k bài" },
];

const notifs = [
  {
    key: "post",
    title: "Bài đăng mới",
    sub: "Theo danh mục yêu thích",
    defaultOn: true,
  },
  {
    key: "msg",
    title: "Tin nhắn mới",
    sub: "Người mua / bán liên hệ",
    defaultOn: true,
  },
  {
    key: "promo",
    title: "Khuyến mãi & ưu đãi",
    sub: "Giảm giá, flash sale",
    defaultOn: false,
  },
];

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
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [location, setLocation] = useState<string | null>(null);
  const [notifState, setNotifState] = useState(
    Object.fromEntries(notifs.map((n) => [n.key, n.defaultOn])),
  );

  const current = steps[step - 1];
  const total = steps.length;
  const isLast = step === total;

  const toggleInterest = (key: string) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const handleNext = () => {
    if (isLast) {
      handleFinish();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleSkip = () => {
    setStep(total);
  };

  const resetAndClose = () => {
    setStep(1);
    setSelected([]);
    setLocation(null);
    setNotifState(Object.fromEntries(notifs.map((n) => [n.key, n.defaultOn])));
    onOpenChange(false);
  };

  const handleFinish = () => {
    savePreferences(userId, {
      interests: selected,
      location,
      notifications: notifState,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={resetAndClose}>
      <DialogContent
        className="max-w-lg border-zinc-200 bg-white p-0 dark:border-zinc-800 dark:bg-zinc-950"
        showCloseButton={false}
      >
        <DialogTitle className="sr-only">
          Thiết lập tài khoản TechSell
        </DialogTitle>
        <DialogDescription className="sr-only">
          Hoàn thành các bước để cá nhân hoá trải nghiệm của bạn
        </DialogDescription>

        {/* Hero */}
        <div className="relative overflow-hidden rounded-t-xl border-b border-zinc-200 bg-zinc-950 p-5 pb-4 dark:border-zinc-800 dark:bg-black">
          {/* Decorative circles */}
          <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 top-4 size-28 rounded-full border border-white/8" />

          {/* Logo */}
          <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-white/15 dark:bg-white/10">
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

          <h1 className="text-lg font-semibold text-white">
            {current.heroTitle}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-white/70">
            {current.heroSub}
          </p>
        </div>

        {/* Progress bar */}
        <Progress
          value={(step / total) * 100}
          className="h-0.5 rounded-none [&>span]:bg-black dark:[&>span]:bg-white"
        />

        {/* Step content */}
        <div className="px-5">
          {/* Step 1 - Interests */}
          {step === 1 && (
            <div
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              key="s1"
            >
              <div className="flex items-center gap-2 py-3">
                <Badge
                  variant="outline"
                  className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  1
                </Badge>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Bạn quan tâm điều gì?
                </span>
                <span className="ml-auto text-xs text-zinc-500">
                  Chọn 1 hoặc nhiều
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 pb-4">
                {interests.map((item) => {
                  const isOn = selected.includes(item.key);
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      onClick={() => toggleInterest(item.key)}
                      className={cn(
                        "relative rounded-xl border p-3 text-left transition-all hover:scale-[1.02]",
                        isOn
                          ? `${item.bg} ${item.borderOn}`
                          : "border-zinc-200 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:bg-zinc-900",
                      )}
                    >
                      <div
                        className={cn(
                          "absolute right-2 top-2 flex size-5 items-center justify-center rounded-full border transition-all",
                          isOn
                            ? `${item.bg} ${item.borderOn} border-transparent`
                            : "border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-800",
                        )}
                      >
                        {isOn && <Check className="size-3 text-white" />}
                      </div>
                      <div
                        className={cn(
                          "mb-2 flex size-7 items-center justify-center rounded-lg",
                          isOn ? item.bg : "bg-zinc-200 dark:bg-zinc-800",
                        )}
                      >
                        <Icon className={cn("size-4", item.iconColor)} />
                      </div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
                        {item.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2 - Location */}
          {step === 2 && (
            <div
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              key="s2"
            >
              <div className="flex items-center gap-2 py-3">
                <Badge
                  variant="outline"
                  className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  2
                </Badge>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Bạn ở đâu?
                </span>
                <span className="ml-auto text-xs text-zinc-500">
                  Hiện bài đăng gần bạn
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pb-4">
                {locations.map((loc) => {
                  const isOn = location === loc.name;
                  return (
                    <button
                      key={loc.name}
                      onClick={() => setLocation(loc.name)}
                      className={cn(
                        "rounded-xl border p-2.5 text-center transition-all hover:scale-[1.02]",
                        isOn
                          ? "border-black bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-black"
                          : "border-zinc-200 bg-zinc-50 text-zinc-900 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-100 dark:hover:bg-zinc-900",
                      )}
                    >
                      <p
                        className={cn(
                          "text-sm font-medium",
                          isOn ? "text-white dark:text-black" : "",
                        )}
                      >
                        {loc.name}
                      </p>
                      <p
                        className={cn(
                          "mt-1 text-xs",
                          isOn ? "text-white/70 dark:text-black/70" : "text-zinc-500",
                        )}
                      >
                        {loc.count}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3 - Notifications */}
          {step === 3 && (
            <div
              className="animate-in fade-in slide-in-from-bottom-2 duration-300"
              key="s3"
            >
              <div className="flex items-center gap-2 py-3">
                <Badge
                  variant="outline"
                  className="border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                >
                  3
                </Badge>
                <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Thiết lập thông báo
                </span>
                <span className="ml-auto text-xs text-zinc-500">
                  Tuỳ chỉnh bất kỳ lúc nào
                </span>
              </div>
              <div className="flex flex-col gap-2 pb-4">
                {notifs.map((n) => (
                  <div
                    key={n.key}
                    className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {n.title}
                      </p>
                      <p className="text-xs text-zinc-500">{n.sub}</p>
                    </div>
                    <Switch
                      checked={notifState[n.key]}
                      onCheckedChange={(checked) =>
                        setNotifState((prev) => ({ ...prev, [n.key]: checked }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4 - Done */}
          {step === 4 && (
            <div
              className="animate-in fade-in slide-in-from-bottom-2 duration-300 py-4 text-center"
              key="s4"
            >
              <div className="relative mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900">
                <div className="absolute inset-0 rounded-full border-2 border-zinc-300 dark:border-zinc-700 animate-pulse" />
                <Check className="size-7 text-black dark:text-white" />
              </div>
              <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Bạn đã sẵn sàng!
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Hồ sơ của bạn đã được thiết lập.
                <br />
                Hàng ngàn sản phẩm đang chờ bạn khám phá.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  { val: "8.4k", lbl: "Bài đăng" },
                  { val: "4.8★", lbl: "Đánh giá TB" },
                  { val: "94%", lbl: "Giao thành công" },
                ].map((s) => (
                  <div
                    key={s.lbl}
                    className="rounded-xl border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-900/50"
                  >
                    <p className="text-base font-semibold text-black dark:text-white">
                      {s.val}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">{s.lbl}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between rounded-b-xl border-t border-zinc-200 px-5 py-3 dark:border-zinc-800">
          {/* Step dots */}
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  step === i + 1 ? "w-4 bg-black dark:bg-white" : "w-1.5 bg-zinc-300 dark:bg-zinc-700",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            {!isLast && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSkip}
                className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Bỏ qua
              </Button>
            )}
            <Button
              onClick={handleNext}
              className="bg-black text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              {isLast ? "Khám phá ngay" : "Tiếp theo"}
              {!isLast && <ArrowRight className="ml-1 size-4" />}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

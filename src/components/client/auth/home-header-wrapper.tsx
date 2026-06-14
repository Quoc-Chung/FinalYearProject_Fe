import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { HomeHeader } from "@/components/client/home/home-header";
import { WelcomeDialog } from "@/components/client/first-register";
import { useAppSelector } from "@/store/index";

export function HomeHeaderWrapper() {
  const user = useAppSelector((state) => state.auth.user);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (user?.userId && user?.isFirstLogin === true) {
      setShowWelcome(true);
    } else {
      setShowWelcome(false);
    }
  }, [user?.userId, user?.isFirstLogin]);

  return (
    <>
      <HomeHeader  />
      <Outlet />
      {user?.userId && (
        <WelcomeDialog
          open={showWelcome}
          onOpenChange={setShowWelcome}
          userId={user.userId}
        />
      )}
    </>
  );
}
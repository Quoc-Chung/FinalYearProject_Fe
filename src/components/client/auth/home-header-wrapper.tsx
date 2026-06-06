import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { HomeHeader } from "@/components/client/home/home-header";
import { WelcomeDialog } from "@/components/client/first-register";
import { loadPreferences } from "@/utils/preferences/userPreferences";
import { useAppSelector } from "@/store/index";

export function HomeHeaderWrapper() {
  const user = useAppSelector((state) => state.auth.user);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (user?.userId) {
      const prefs = loadPreferences(user.userId);
      if (!prefs) {
        setShowWelcome(true);
      }
    }
  }, [user?.userId]);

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
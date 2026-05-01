import { Outlet } from "react-router-dom";
import { HomeHeader } from "@/components/client/home/home-header";

export function HomeHeaderWrapper() {
  return (
    <>
      <HomeHeader />
      <Outlet />
    </>
  );
}
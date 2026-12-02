"use client";

import NavbarDesktop from "./NavbarDesktop";
import NavbarMobile from "./NavbarMobile";
import NavbarCapacitor from "./NavbarCapacitor";
import type { NavbarProps } from "./navbarTypes";
import type { AppDisplayMode } from "@/lib/useAppDisplayMode";

const Navbar = ({
  displayMode,
  openSearch,
  ...props
}: NavbarProps & {
  displayMode: Exclude<AppDisplayMode, "pending">;
  openSearch: () => void;
}) => {
  if (displayMode === "native") {
    return <NavbarCapacitor {...props} openSearch={openSearch} />;
  }

  if (displayMode === "mobile") {
    return <NavbarMobile {...props} openSearch={openSearch} />;
  }

  return <NavbarDesktop {...props} openSearch={openSearch} />;
};

export default Navbar;

const SELECTED_NAV_KEY = "sabeel.selectedNav";
const HOME_NAV = "home";

function getSessionNav() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.sessionStorage.getItem(SELECTED_NAV_KEY);
  } catch {
    return null;
  }
}

function setSessionNav(value: string) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(SELECTED_NAV_KEY, value);
  } catch {
    // Ignore storage errors on restricted environments.
  }
}

export function getStoredCatalogueNav(allowedIds: string[] = []) {
  const stored = getSessionNav()?.trim() || HOME_NAV;
  if (stored === HOME_NAV) {
    return HOME_NAV;
  }

  if (allowedIds.length > 0 && !allowedIds.includes(stored)) {
    return HOME_NAV;
  }

  return stored;
}

export function persistCatalogueNav(nav: string) {
  const next = nav.trim() || HOME_NAV;
  setSessionNav(next);
}

const AUTH_KEY = "dechasawat_admin_session";

export const ADMIN_PIN_LENGTH = 6;

export function getAdminPin() {
  return process.env.NEXT_PUBLIC_ADMIN_PIN || "501499";
}

export function isAdminAuthenticated() {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(AUTH_KEY) === "true";
}

export function loginAdmin(pin: string) {
  const isValid = pin.length === ADMIN_PIN_LENGTH && pin === getAdminPin();
  if (isValid && typeof window !== "undefined") {
    window.sessionStorage.setItem(AUTH_KEY, "true");
  }
  return isValid;
}

export function logoutAdmin() {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem(AUTH_KEY);
  }
}

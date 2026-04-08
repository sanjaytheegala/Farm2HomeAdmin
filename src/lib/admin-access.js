export const ADMIN_EMAIL = "eagletheegala@gmail.com";

export function isAllowedAdminEmail(email) {
  return typeof email === "string" && email.toLowerCase() === ADMIN_EMAIL;
}
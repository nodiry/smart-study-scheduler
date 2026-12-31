export type StatusCode = 401 | 403 | 404 | 429 | 500 | 503 | "offline";

export const STATUS_EVENT = "app:status";
export const STATUS_BACKGROUND = "#0d1117";

export const showStatus = (code: StatusCode) =>
  window.dispatchEvent(new CustomEvent<StatusCode>(STATUS_EVENT, { detail: code }));

// No status means the server could not be reached. Other codes belong next to the form that caused them.
export function pageFor(status?: number): StatusCode | null {
  if (!navigator.onLine) return "offline";
  if (!status || (status >= 502 && status <= 504)) return 503;
  if (status >= 500) return 500;
  return status === 401 || status === 403 || status === 429 ? status : null;
}

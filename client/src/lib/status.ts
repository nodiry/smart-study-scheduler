export type StatusCode = 401 | 403 | 404 | 429 | 500;

export const STATUS_EVENT = "app:status";

export const showStatus = (code: StatusCode) =>
  window.dispatchEvent(new CustomEvent<StatusCode>(STATUS_EVENT, { detail: code }));

// No status means the server could not be reached. Other codes belong next to the form that caused them.
export function pageFor(status?: number): StatusCode | null {
  if (!status || status >= 500) return 500;
  return status === 401 || status === 403 || status === 429 ? status : null;
}

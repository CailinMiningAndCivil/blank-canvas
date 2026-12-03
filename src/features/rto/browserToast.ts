// Sonner inserts CSS at module initialization, so load it only for browser notifications.
function notify(kind: "success" | "error", message: string) {
  if (import.meta.env.SSR || typeof document === "undefined") return;
  void import("sonner").then(({ toast }) => toast[kind](message));
}

export const toast = {
  success: (message: string) => notify("success", message),
  error: (message: string) => notify("error", message),
};
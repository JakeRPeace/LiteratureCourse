import { getSession } from "./session-store.js";

window.addEventListener("DOMContentLoaded", async () => {
  const session = await getSession();
  if (!session) {
    const params = new URLSearchParams(window.location.search);
    window.location.href = params.get("guest") === "1" ? "/login?guest=1" : "/login";
  }
});

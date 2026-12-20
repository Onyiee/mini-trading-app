import { startServer } from "./server";
import type { BreakMode } from "./dev/breakUi";

// `--break-ui=worst|one|many|empty` swaps in stress-test data for UI work (see README).
const mode = process.argv.find((a) => a.startsWith("--break-ui="))?.split("=")[1] as BreakMode | undefined;
const profiles = mode ? (await import("./dev/breakUi")).breakProfiles(mode) : undefined;

const { url } = await startServer({
  port: Number(process.env.PORT ?? 3001),
  seed: Date.now(),
  profiles,
  // Comma-separated browser origins allowed to call the API; unset means the Vite dev server.
  webOrigins: process.env.WEB_ORIGINS?.split(","),
});
console.log(`api listening on ${url}${mode ? ` (break-ui: ${mode})` : ""}`);

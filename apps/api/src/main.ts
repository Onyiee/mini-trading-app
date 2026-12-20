import { startServer } from "./server";

const { url } = await startServer({
  port: Number(process.env.PORT ?? 3001),
  seed: Date.now(),
  // Comma-separated browser origins allowed to call the API; unset means the Vite dev server.
  webOrigins: process.env.WEB_ORIGINS?.split(","),
});
console.log(`api listening on ${url}`);

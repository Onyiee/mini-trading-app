import { startServer } from "./server";

const { url } = await startServer({ port: Number(process.env.PORT ?? 3001), seed: Date.now() });
console.log(`api listening on ${url}`);

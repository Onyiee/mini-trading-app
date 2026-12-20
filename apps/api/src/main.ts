import { startServer } from "./server";

const { url } = await startServer({ port: Number(process.env.PORT ?? 3001) });
console.log(`api listening on ${url}`);

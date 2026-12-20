import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { createApp } from "./app";

export async function startServer({ port = 0 }: { port?: number } = {}) {
  const http = createServer(createApp());
  await new Promise<void>((resolve) => http.listen(port, "127.0.0.1", resolve));
  const { port: boundPort } = http.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${boundPort}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        http.close((err) => (err ? reject(err) : resolve()));
        http.closeAllConnections();
      }),
  };
}

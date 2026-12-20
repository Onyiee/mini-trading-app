import type { TestProject } from "vitest/node";
import { startServer } from "@sarwa/api";

// Real API on an ephemeral port: UI integration tests talk to it over HTTP, no mocks.
export default async function setup(project: TestProject) {
  const server = await startServer();
  project.provide("apiUrl", server.url);
  return () => server.close();
}

declare module "vitest" {
  export interface ProvidedContext {
    apiUrl: string;
  }
}

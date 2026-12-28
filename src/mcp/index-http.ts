#!/usr/bin/env node

import { createMcpExpressApp } from "@modelcontextprotocol/sdk/server/express.js";
import { hasEnvCredentials } from "../core/api/auth.js";
import { getPackageName, getPackageVersion } from "../core/version.js";
import {
  logTransportHelp,
  registerHttpRoutes,
  registerShutdownHandler,
} from "./http-routes.js";

const LOOPBACK_HOSTS = ["127.0.0.1", "localhost", "::1"];

console.error("Starting DataForSEO MCP Server...");
console.error(
  `Server name: ${getPackageName()}, version: ${getPackageVersion()}`
);

const host = process.env.HOST || "127.0.0.1";
const trustProxy = process.env.TRUST_PROXY === "true";
const allowedHosts = process.env.ALLOWED_HOSTS?.split(",")
  .map((h) => h.trim())
  .filter(Boolean);
const isNetworkExposed = !LOOPBACK_HOSTS.includes(host) || trustProxy;

// On loopback hosts (or with ALLOWED_HOSTS) this rejects requests whose Host
// header is not allowed, which blocks DNS rebinding from browsers.
const app = createMcpExpressApp({
  host,
  ...(allowedHosts?.length ? { allowedHosts } : {}),
});

if (trustProxy) {
  if (process.env.DEBUG === "true") {
    console.log("'trust proxy' enabled");
  }
  app.set("trust proxy", true);
}

registerHttpRoutes(app);

const port = process.env.PORT ? Number.parseInt(process.env.PORT, 10) : 3000;
const server = app.listen(port, host, () => {
  console.log(
    `MCP Stateless Streamable HTTP Server listening on ${host}:${port}`
  );
  logTransportHelp();

  if (hasEnvCredentials() && isNetworkExposed) {
    console.warn(
      "WARNING: the server is reachable from the network and requests without an " +
        "Authorization header are executed with DATAFORSEO_LOGIN/DATAFORSEO_PASSWORD " +
        "from the environment. Anyone who can reach this port can use your DataForSEO " +
        "account. Restrict access (firewall, ALLOWED_HOSTS) or remove env credentials."
    );
  }
});

registerShutdownHandler(server);

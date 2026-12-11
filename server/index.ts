import { createAppServer } from "./httpServer";
import { LobbyRegistry, loadServerEnv } from "./registry";

const env = loadServerEnv();
const registry = new LobbyRegistry({
  devEnv: env.devEnv,
  maxRooms: env.maxActiveRooms,
});

const server = createAppServer({
  registry,
  distDir: env.webDistDir,
  allowedOrigins: env.allowedOrigins,
});

server.listen(env.port, env.host, () => {
  console.log(
    `Tứ Linh Quy Nguyên server listening at http://${env.host}:${env.port} (devEnv=${env.devEnv}, dist=${env.webDistDir})`
  );
});

function shutdown(signal: string): void {
  console.log(`Received ${signal}, shutting down server...`);
  registry.shutdownAll();
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

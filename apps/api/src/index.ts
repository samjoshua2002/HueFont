import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { env, isAllowedOrigin } from "./env";
import { ScanError } from "./net/safe-fetch";
import { analyzeRoutes } from "./routes/analyze";
import { assetRoutes } from "./routes/assets";
import { photoRoutes } from "./routes/photos";
import { closeBrowser, scanQueue, warmBrowser } from "./scan/full";

const app = Fastify({
  logger: env.isProduction ? true : { transport: undefined, level: "info" },
  trustProxy: true, // Render sits behind a proxy; needed for per-IP rate limits.
});

await app.register(cors, {
  origin: (origin, cb) => cb(null, isAllowedOrigin(origin)),
  methods: ["GET", "POST", "OPTIONS"],
});

await app.register(rateLimit, {
  global: false,
  errorResponseBuilder: (_req, ctx) => ({
    statusCode: 429,
    code: "rate_limited",
    error: `Too many requests. Try again in ${Math.ceil(ctx.ttl / 1000)} seconds.`,
  }),
});

app.setErrorHandler((err, req, reply) => {
  if (err instanceof ScanError) return reply.status(err.status).send({ error: err.message, code: err.code });
  const status = (err as { statusCode?: number }).statusCode ?? 500;
  if (status === 429) return reply.status(429).send(err);
  if (status >= 500) req.log.error(err);
  return reply.status(status).send({ error: status >= 500 ? "Something went wrong. Try again." : (err as Error).message, code: "internal" });
});

app.get("/", async () => ({ name: "HueFont API", docs: "/health" }));
app.get("/health", async () => ({ ok: true, queue: { running: scanQueue.pending, waiting: scanQueue.size } }));

await app.register(analyzeRoutes);
await app.register(assetRoutes);
await app.register(photoRoutes);

warmBrowser();

const shutdown = async () => {
  await app.close();
  await closeBrowser();
  process.exit(0);
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

await app.listen({ port: env.port, host: env.host });

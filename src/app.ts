import { createApp } from "./factory.js";
import { Scalar } from "@scalar/hono-api-reference";
import { registerRevalidateInspirationRoute } from "./routes/revalidate-inspiration.js";
import { serve } from "@hono/node-server";
import { env } from "./env.js";

const app = createApp().basePath("/api");

registerRevalidateInspirationRoute(app);

app.get("/doc", Scalar({ url: "/doc" }));
app.get("/health", (c) => c.json({ message: "OK" }));

serve(
  {
    port: env.PORT,
    fetch: (req: Request) => {
      return app.fetch(req, env);
    },
  },
  (info) => {
    console.log(`Server is running on ${`http://localhost:${info.port}`}`);
  }
);

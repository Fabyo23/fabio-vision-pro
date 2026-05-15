import express from "express";
import cors from "cors";
import path from "path";
import transportRoutes from "./server/modules/transport/transport.controller.ts";
import iptvRoutes from "./server/modules/iptv/iptv.controller.ts";
import adminRoutes from "./server/modules/admin/admin.controller.ts";
import authRoutes from "./server/modules/auth/auth.controller.ts";
import agencyRoutes from "./server/modules/agency/agency.controller.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/transport", transportRoutes);
  app.use("/api/iptv", iptvRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/agencies", agencyRoutes);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("CRITICAL: Failed to start server:", error);
  process.exit(1);
});

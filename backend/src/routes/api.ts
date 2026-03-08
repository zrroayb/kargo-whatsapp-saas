import { Router } from "express";
import { tenantAuthMiddleware } from "../middleware/tenantAuth.js";
import { authRouter } from "./auth.js";
import { adminRouter } from "./admin.js";
import { billingRouter } from "./billing.js";
import { connectionsRouter } from "./connections.js";
import { usageRouter } from "./usage.js";
import { settingsRouter } from "./settings.js";
import { tenantsRouter } from "./tenants.js";

export const apiRouter = Router();

apiRouter.use((req, res, next) => {
  if (req.path.startsWith("/auth")) return next();
  if (req.path.startsWith("/admin")) return next();
  tenantAuthMiddleware(req, res, next);
});
apiRouter.use("/auth", authRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/billing", billingRouter);
apiRouter.use("/tenants", tenantsRouter);
apiRouter.use("/connections", connectionsRouter);
apiRouter.use("/usage", usageRouter);
apiRouter.use("/settings", settingsRouter);

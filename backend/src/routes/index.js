import { Router } from "express";
import healthRoutes from "./health.routes.js";
import referenceRoutes from "./reference.routes.js";
import authRoutes from "./auth.routes.js";
import usersRoutes, { onboardingRouter, billingRouter } from "./users.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import insightsRoutes, { marketRouter } from "./insights.routes.js";
import learnRoutes from "./learn.routes.js";
import gamificationRoutes from "./gamification.routes.js";
import { offlineRouter, voiceRouter, arVrRouter, certificationsRouter } from "./learningExtras.routes.js";
import sandboxRoutes, { healthScoreRouter } from "./sandbox.routes.js";
import toolsRoutes, { productsRouter } from "./tools.routes.js";
import dealsRoutes, { ddSimulatorRouter } from "./deals.routes.js";
import familyRouter, { vaultRouter, journeysRouter } from "./family.routes.js";
import aiRouter, { knowledgeGraphRouter, ocrRouter, negotiationRouter } from "./ai.routes.js";
import behaviourRoutes from "./behaviour.routes.js";
import communityRouter, {
  scamRouter,
  regulatoryRouter,
  caseStudiesRouter,
  mentorsRouter,
  webinarsRouter,
  notificationsRouter
} from "./community.routes.js";
import staffRoutes, { credentialsRouter } from "./staff.routes.js";

const api = Router();

api.use("/health", healthRoutes);
api.use("/reference", referenceRoutes);
api.use("/auth", authRoutes);
api.use("/users", usersRoutes);
api.use("/onboarding", onboardingRouter);
api.use("/billing", billingRouter);
api.use("/dashboard", dashboardRoutes);
api.use("/insights", insightsRoutes);
api.use("/market", marketRouter);
api.use("/learn", learnRoutes);
api.use("/gamification", gamificationRoutes);
api.use("/offline", offlineRouter);
api.use("/voice", voiceRouter);
api.use("/ar-vr", arVrRouter);
api.use("/certifications", certificationsRouter);
api.use("/credentials", credentialsRouter);
api.use("/sandbox", sandboxRoutes);
api.use("/health-score", healthScoreRouter);
api.use("/tools", toolsRoutes);
api.use("/products", productsRouter);
api.use("/deals", dealsRoutes);
api.use("/dd-simulator", ddSimulatorRouter);
api.use("/family", familyRouter);
api.use("/vault", vaultRouter);
api.use("/journeys", journeysRouter);
api.use("/ai", aiRouter);
api.use("/knowledge-graph", knowledgeGraphRouter);
api.use("/ocr", ocrRouter);
api.use("/negotiation", negotiationRouter);
api.use("/behaviour", behaviourRoutes);
api.use("/scam-radar", scamRouter);
api.use("/regulatory", regulatoryRouter);
api.use("/community", communityRouter);
api.use("/case-studies", caseStudiesRouter);
api.use("/mentors", mentorsRouter);
api.use("/webinars", webinarsRouter);
api.use("/notifications", notificationsRouter);
api.use("/staff", staffRoutes);

export default api;

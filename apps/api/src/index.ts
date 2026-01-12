import Fastify from "fastify";
import cors from "@fastify/cors";
import volunteersRoutes from "./routes/volunteers.js";
import sheltersRoutes from "./routes/shelters.js";
import animalsRoutes from "./routes/animals.js";
import errandsRoutes from "./routes/errands.js";
import activitiesRoutes from "./routes/activities.js";
import locationsRoutes from "./routes/locations.js";
import volunteerRequestsRoutes from "./routes/volunteer-requests.js";
import attestationsRoutes from "./routes/attestations.js";

const fastify = Fastify({
  logger: true,
});

// CORS configuration - restrict origins for security
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',')
  : ['http://localhost:3000'];

await fastify.register(cors, {
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) {
      cb(null, true);
      return;
    }

    if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,
});

// Root and health endpoints
fastify.get("/", async () => {
  return { message: "AniLink API", version: "1.0.0" };
});

fastify.get("/health", async () => {
  return { status: "ok", timestamp: new Date().toISOString() };
});

// Register API routes
await fastify.register(volunteersRoutes, { prefix: "/api/volunteers" });
await fastify.register(sheltersRoutes, { prefix: "/api/shelters" });
await fastify.register(animalsRoutes, { prefix: "/api/animals" });
await fastify.register(errandsRoutes, { prefix: "/api/errands" });
await fastify.register(activitiesRoutes, { prefix: "/api/activities" });
await fastify.register(locationsRoutes, { prefix: "/api/locations" });
await fastify.register(volunteerRequestsRoutes, { prefix: "/api/volunteer-requests" });
await fastify.register(attestationsRoutes, { prefix: "/api" });

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001', 10);
    const host = process.env.HOST || '0.0.0.0';

    await fastify.listen({ port, host });
    console.log(`Server running on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();

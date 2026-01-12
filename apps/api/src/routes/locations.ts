import { FastifyInstance } from "fastify";
import prisma from "../lib/prisma.js";
import { locationSearchSchema } from "@anilink/shared/schemas";
import { isSubsequence, scoreMatch } from "@anilink/shared";
import type { ApiResponse, Location } from "@anilink/shared";

export async function locationsRoutes(fastify: FastifyInstance) {
  // GET /api/locations - Search locations with subsequence matching
  fastify.get<{
    Querystring: { query?: string; limit?: string };
  }>("/", async (request, reply) => {
    try {
      const { query = "", limit = "10" } = request.query;
      const params = locationSearchSchema.parse({ query, limit });

      // Get all unique city/country combinations with shelter counts
      const locationGroups = await prisma.shelter.groupBy({
        by: ["city", "country"],
        _count: { id: true },
      });

      // Transform to Location objects
      const allLocations: Location[] = locationGroups.map((loc) => ({
        city: loc.city,
        country: loc.country,
        displayName: `${loc.city}, ${loc.country}`,
        shelterCount: loc._count.id,
      }));

      // Filter by subsequence matching if query provided
      let matchedLocations = allLocations;

      if (params.query.trim()) {
        matchedLocations = allLocations
          .filter((loc) => {
            // Match against city, country, or full displayName
            return (
              isSubsequence(params.query, loc.city) ||
              isSubsequence(params.query, loc.country) ||
              isSubsequence(params.query, loc.displayName)
            );
          })
          .sort((a, b) => {
            // Sort by match score (best matches first)
            const scoreA = Math.max(
              scoreMatch(params.query, a.city),
              scoreMatch(params.query, a.displayName)
            );
            const scoreB = Math.max(
              scoreMatch(params.query, b.city),
              scoreMatch(params.query, b.displayName)
            );
            return scoreB - scoreA;
          });
      } else {
        // No query - sort alphabetically by city
        matchedLocations.sort((a, b) => a.city.localeCompare(b.city));
      }

      // Apply limit
      const limitedLocations = matchedLocations.slice(0, params.limit);

      const response: ApiResponse<Location[]> = {
        success: true,
        data: limitedLocations,
      };

      return response;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      reply.status(500);
      return { success: false, error: message };
    }
  });
}

export default locationsRoutes;

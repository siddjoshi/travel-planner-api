import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import {
  createTripPlan,
  validateTripPlanRequest,
  type RecommendationServiceResponse
} from "./tripPlanner.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT ?? 3000);
const allowedOrigin = process.env.ALLOWED_ORIGIN ?? "http://localhost:5173";
const recommendationApiBaseUrl = process.env.RECOMMENDATION_API_BASE_URL ?? "http://localhost:4000";

app.use(cors({ origin: allowedOrigin }));
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({
    status: "ok",
    service: "travel-planner-api",
    recommendationApiBaseUrl
  });
});

app.post("/api/trips/plan", async (request, response) => {
  const validation = validateTripPlanRequest(request.body);

  if (!validation.valid) {
    response.status(400).json({
      error: "invalid_trip_plan_request",
      details: validation.errors
    });
    return;
  }

  try {
    const recommendationResponse = await fetch(`${recommendationApiBaseUrl}/api/recommendations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        destination: validation.value.destination,
        interests: validation.value.interests,
        budget: validation.value.budget
      })
    });

    if (!recommendationResponse.ok) {
      throw new Error(`Recommendation Engine returned ${recommendationResponse.status}`);
    }

    const recommendations = (await recommendationResponse.json()) as RecommendationServiceResponse;
    response.json(createTripPlan(validation.value, recommendations));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown recommendation service error";
    response.status(502).json({
      error: "recommendation_engine_unavailable",
      message,
      hint: "Start Repo 3 with npm run dev in travel-planner-recommendations before planning a trip."
    });
  }
});

app.listen(port, () => {
  console.log(`Travel Planner API running at http://localhost:${port}`);
});

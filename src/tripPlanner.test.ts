import assert from "node:assert/strict";
import test from "node:test";
import {
  createRecommendationRequest,
  createTripPlan,
  validateTripPlanRequest,
  type RecommendationServiceResponse,
  type TripPlanRequest
} from "./tripPlanner.js";

const validRequestBody = {
  origin: "Seattle",
  destination: "Tokyo",
  startDate: "2026-09-10",
  endDate: "2026-09-11",
  budget: 2500,
  interests: ["food", "culture"]
};

const recommendationResponse: RecommendationServiceResponse = {
  destination: "Tokyo",
  normalizedDestination: "tokyo",
  source: "static-demo-data",
  disclaimer: "Static demo recommendations.",
  recommendations: {
    hotels: [],
    routes: [],
    restaurants: [],
    attractions: []
  }
};

function assertValid(body: unknown): TripPlanRequest {
  const validation = validateTripPlanRequest(body);
  assert.equal(validation.valid, true);
  return validation.value;
}

test("defaults omitted tripStyle to balanced", () => {
  const request = assertValid(validRequestBody);

  assert.equal(request.tripStyle, "balanced");
  assert.deepEqual(createRecommendationRequest(request), {
    destination: "Tokyo",
    interests: ["food", "culture"],
    budget: 2500,
    tripStyle: "balanced"
  });

  const plan = createTripPlan(request, recommendationResponse);
  assert.equal(plan.tripStyle, "balanced");
  assert.equal(plan.summary, "A 2-day static demo itinerary from Seattle to Tokyo with a focus on food, culture.");
  assert.deepEqual(plan.itinerary[0]?.activities, [
    "Arrive from Seattle",
    "Check in near the main transit corridor",
    "Take a low-key evening walk and casual dinner"
  ]);
});

test("accepts relaxed tripStyle and creates gentler copy", () => {
  const request = assertValid({ ...validRequestBody, tripStyle: "relaxed" });

  assert.equal(request.tripStyle, "relaxed");
  assert.equal(createRecommendationRequest(request).tripStyle, "relaxed");

  const plan = createTripPlan(request, recommendationResponse);
  assert.equal(plan.tripStyle, "relaxed");
  assert.equal(
    plan.summary,
    "A 2-day static demo itinerary from Seattle to Tokyo with a focus on food, culture. Relaxed style keeps the pace gentle and easygoing."
  );
  assert.equal(plan.itinerary.length, 2);
  assert.equal(plan.itinerary[0]?.activities[0], "Keep the day at a gentle, easygoing pace");
  assert.equal(plan.itinerary[1]?.activities[0], "Keep the day at a gentle, easygoing pace");
});

test("accepts packed tripStyle and creates full high-energy copy", () => {
  const request = assertValid({ ...validRequestBody, tripStyle: "packed" });

  assert.equal(request.tripStyle, "packed");
  assert.equal(createRecommendationRequest(request).tripStyle, "packed");

  const plan = createTripPlan(request, recommendationResponse);
  assert.equal(plan.tripStyle, "packed");
  assert.equal(
    plan.summary,
    "A 2-day static demo itinerary from Seattle to Tokyo with a focus on food, culture. Packed style keeps the itinerary full and high-energy."
  );
  assert.equal(plan.itinerary.length, 2);
  assert.equal(plan.itinerary[0]?.activities[0], "Keep momentum with a full, high-energy schedule");
  assert.equal(plan.itinerary[1]?.activities[0], "Keep momentum with a full, high-energy schedule");
});

test("rejects invalid tripStyle with the existing validation error shape", () => {
  const validation = validateTripPlanRequest({ ...validRequestBody, tripStyle: "chaotic" });

  assert.deepEqual(validation, {
    valid: false,
    errors: ["tripStyle must be one of relaxed, balanced, packed"]
  });
});

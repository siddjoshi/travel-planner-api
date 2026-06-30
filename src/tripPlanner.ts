export interface TripPlanRequest {
  origin: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  interests: string[];
}

export interface ItineraryDay {
  day: number;
  date: string;
  title: string;
  activities: string[];
}

export interface EstimatedBudget {
  currency: "USD";
  total: number;
  lodging: number;
  food: number;
  activities: number;
  transit: number;
}

export interface RecommendationItem {
  id: string;
  title: string;
  description: string;
  reason: string;
  tags: string[];
  priceLevel: "$" | "$$" | "$$$";
}

export interface RecommendationGroups {
  hotels: RecommendationItem[];
  routes: RecommendationItem[];
  restaurants: RecommendationItem[];
  attractions: RecommendationItem[];
}

export interface RecommendationServiceResponse {
  destination: string;
  normalizedDestination: string;
  source: "static-demo-data";
  disclaimer: string;
  recommendations: RecommendationGroups;
}

export interface TripPlanResponse {
  tripId: string;
  origin: string;
  destination: string;
  durationDays: number;
  summary: string;
  estimatedBudget: EstimatedBudget;
  itinerary: ItineraryDay[];
  recommendations: RecommendationGroups;
  recommendationSource: "static-demo-data";
  disclaimer: string;
}

const itineraryTemplates = [
  {
    title: "Arrival and neighborhood orientation",
    activities: ["Arrive from {origin}", "Check in near the main transit corridor", "Take a low-key evening walk and casual dinner"]
  },
  {
    title: "Culture and landmark day",
    activities: ["Visit a signature cultural site", "Pause for a local lunch", "Explore a historic district on foot"]
  },
  {
    title: "Food and market route",
    activities: ["Start with a market or cafe stop", "Try a recommended lunch spot", "Book a relaxed dinner in a walkable neighborhood"]
  },
  {
    title: "Scenic route and slow afternoon",
    activities: ["Follow the suggested scenic route", "Leave flexible time for photos", "End at a viewpoint or waterfront walk"]
  },
  {
    title: "Flexible favorites and departure prep",
    activities: ["Revisit the top neighborhood from the trip", "Pick up local gifts or snacks", "Pack and confirm onward transportation"]
  }
];

function parseDate(value: string): Date | null {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function validateTripPlanRequest(body: unknown): { valid: true; value: TripPlanRequest } | { valid: false; errors: string[] } {
  const errors: string[] = [];
  const candidate = body as Partial<TripPlanRequest>;

  if (!candidate.origin || typeof candidate.origin !== "string") {
    errors.push("origin is required");
  }

  if (!candidate.destination || typeof candidate.destination !== "string") {
    errors.push("destination is required");
  }

  const startDate = typeof candidate.startDate === "string" ? parseDate(candidate.startDate) : null;
  const endDate = typeof candidate.endDate === "string" ? parseDate(candidate.endDate) : null;

  if (!startDate) {
    errors.push("startDate must be a valid date string");
  }

  if (!endDate) {
    errors.push("endDate must be a valid date string");
  }

  if (startDate && endDate && endDate < startDate) {
    errors.push("endDate must be on or after startDate");
  }

  if (typeof candidate.budget !== "number" || candidate.budget <= 0) {
    errors.push("budget must be a positive number");
  }

  if (!Array.isArray(candidate.interests)) {
    errors.push("interests must be an array");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    value: {
      origin: candidate.origin!.trim(),
      destination: candidate.destination!.trim(),
      startDate: candidate.startDate!,
      endDate: candidate.endDate!,
      budget: candidate.budget!,
      interests: candidate.interests!.filter((interest): interest is string => typeof interest === "string").map((interest) => interest.trim()).filter(Boolean)
    }
  };
}

export function calculateDurationDays(startDate: string, endDate: string): number {
  const start = parseDate(startDate)!;
  const end = parseDate(endDate)!;
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  return Math.max(1, Math.round((end.getTime() - start.getTime()) / millisecondsPerDay) + 1);
}

export function createEstimatedBudget(totalBudget: number): EstimatedBudget {
  return {
    currency: "USD",
    total: Math.round(totalBudget),
    lodging: Math.round(totalBudget * 0.42),
    food: Math.round(totalBudget * 0.24),
    activities: Math.round(totalBudget * 0.2),
    transit: Math.round(totalBudget * 0.14)
  };
}

export function createItinerary(request: TripPlanRequest): ItineraryDay[] {
  const durationDays = calculateDurationDays(request.startDate, request.endDate);
  const start = parseDate(request.startDate)!;
  const daysToShow = Math.min(durationDays, 5);

  return Array.from({ length: daysToShow }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const template = itineraryTemplates[index % itineraryTemplates.length];

    return {
      day: index + 1,
      date: formatDateInput(date),
      title: template.title,
      activities: template.activities.map((activity) => activity.replace("{origin}", request.origin))
    };
  });
}

export function createTripPlan(request: TripPlanRequest, recommendationResponse: RecommendationServiceResponse): TripPlanResponse {
  const durationDays = calculateDurationDays(request.startDate, request.endDate);
  const interestSummary = request.interests.length > 0 ? ` with a focus on ${request.interests.join(", ")}` : "";

  return {
    tripId: `demo-${request.destination.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now().toString(36)}`,
    origin: request.origin,
    destination: request.destination,
    durationDays,
    summary: `A ${durationDays}-day static demo itinerary from ${request.origin} to ${request.destination}${interestSummary}.`,
    estimatedBudget: createEstimatedBudget(request.budget),
    itinerary: createItinerary(request),
    recommendations: recommendationResponse.recommendations,
    recommendationSource: recommendationResponse.source,
    disclaimer: "Trip plan and recommendations are static demo outputs. No real AI integration is used."
  };
}

import "server-only";

import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { insightAssetClasses, type LocalInsightsResult } from "./local-insights-types";

export const localInsightsCollectionMap = {
  cities: "cities",
  metrics: "local_insight_metrics",
  timeseries: "local_insight_timeseries",
  marketSnapshots: "market_feed_snapshots",
  fxRates: "fx_rates",
  sources: "data_sources",
} as const;

const dataTypeSchema = z.enum(["actual", "estimate", "sample"]);
const freshnessSchema = z.enum(["fresh", "delayed", "stale", "error", "unavailable"]);
const optionalUrl = z.string().url().refine((value) => new URL(value).protocol === "https:").optional();
const microMarketSchema = z.object({ id: z.string().min(1).max(100), slug: z.string().regex(/^[a-z0-9-]+$/), name: z.string().min(1).max(160), pinCode: z.string().max(12).optional(), lat: z.number().finite().min(-90).max(90).optional(), lng: z.number().finite().min(-180).max(180).optional(), priceSqftMinInr: z.number().finite().nonnegative().optional(), priceSqftMaxInr: z.number().finite().nonnegative().optional(), grossYieldMinPct: z.number().finite().min(-100).max(100).optional(), grossYieldMaxPct: z.number().finite().min(-100).max(100).optional(), trustScore: z.number().int().min(0).max(100).optional(), dataType: dataTypeSchema, sourceName: z.string().max(180).optional(), sourceUrl: optionalUrl, freshness: freshnessSchema, updatedAt: z.string().datetime() });
const citySchema = z.object({ id: z.string().min(1).max(100), code: z.string().regex(/^[a-z0-9_-]+$/), name: z.string().min(1).max(120), stateName: z.string().max(120), countryCode: z.string().length(2), isCurated: z.boolean(), isActive: z.boolean(), updatedAt: z.string().datetime(), microMarkets: z.array(microMarketSchema).max(1000) });
const metricSchema = z.object({ id: z.string().min(1).max(100), cityCode: z.string().regex(/^[a-z0-9_-]+$/), cityName: z.string().min(1).max(120), microMarketId: z.string().max(100).optional(), microMarketName: z.string().max(160).optional(), assetClass: z.enum(insightAssetClasses), metricKey: z.string().min(1).max(100), metricLabel: z.string().min(1).max(160), valueMin: z.number().finite().optional(), valueMax: z.number().finite().optional(), value: z.number().finite().optional(), currency: z.string().max(8), unit: z.string().min(1).max(60), dataType: dataTypeSchema, effectiveDate: z.string().datetime(), sourceName: z.string().max(180).optional(), sourceUrl: optionalUrl, freshness: freshnessSchema, fetchedAt: z.string().datetime().optional(), isFallbackValue: z.boolean(), trustScore: z.number().int().min(0).max(100).optional() });
const pointSchema = z.object({ periodDate: z.string().datetime(), cityCode: z.string().regex(/^[a-z0-9_-]+$/), microMarketId: z.string().max(100).optional(), assetClass: z.enum(insightAssetClasses), metricKey: z.string().min(1).max(100), value: z.number().finite(), unit: z.string().max(60).optional(), currency: z.string().max(8).optional(), periodLabel: z.string().max(80).optional(), dataType: dataTypeSchema, sourceName: z.string().max(180).optional(), sourceUrl: optionalUrl });
const snapshotSchema = z.object({ id: z.string().max(100), feedKey: z.string().min(1).max(100), displayName: z.string().min(1).max(160), assetClass: z.enum(insightAssetClasses).optional(), value: z.number().finite().optional(), previousValue: z.number().finite().optional(), currency: z.string().max(8).optional(), unit: z.string().max(60).optional(), dataType: dataTypeSchema, observedAt: z.string().datetime(), fetchedAt: z.string().datetime(), freshness: freshnessSchema, isFallbackValue: z.boolean(), sourceName: z.string().max(180).optional(), sourceUrl: optionalUrl });
const fxSchema = z.object({ observedAt: z.string().datetime(), baseCurrency: z.string().length(3), quoteCurrency: z.string().length(3), provider: z.string().max(80), rate: z.number().finite().positive(), fetchedAt: z.string().datetime(), sourceName: z.string().max(180).optional(), sourceUrl: optionalUrl });
const datasetSchema = z.object({ cities: z.array(citySchema).max(1000), metrics: z.array(metricSchema).max(20000), timeseries: z.array(pointSchema).max(100000), snapshots: z.array(snapshotSchema).max(10000), fxRates: z.array(fxSchema).max(10000) });

export async function getLocalInsightsData(): Promise<LocalInsightsResult> {
  if (process.env.NODE_ENV !== "development" || serverEnvironment.AUTH_ADAPTER !== "mock") return { status: "unavailable", data: null };
  const session = await getAuthenticatedSession();
  if (!session || !serverEnvironment.LOCAL_INSIGHTS_API_URL) return { status: "unavailable", data: null };
  try {
    const response = await fetch(serverEnvironment.LOCAL_INSIGHTS_API_URL, { method: "GET", cache: "no-store", headers: { accept: "application/json", "x-assetify-user-id": session.user.id, ...(serverEnvironment.LOCAL_INSIGHTS_API_SECRET ? { authorization: `Bearer ${serverEnvironment.LOCAL_INSIGHTS_API_SECRET}` } : {}) }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) return { status: "error", data: null, message: "The local insights service could not load authorised market context." };
    const parsed = datasetSchema.safeParse(await response.json());
    if (!parsed.success) return { status: "error", data: null, message: "The local insights service returned invalid or incomplete provenance data." };
    const cityCodes = new Set<string>();
    for (const city of parsed.data.cities) { if (cityCodes.has(city.code)) return { status: "error", data: null, message: "Duplicate city codes were returned." }; cityCodes.add(city.code); }
    if (parsed.data.metrics.some((metric) => !cityCodes.has(metric.cityCode)) || parsed.data.timeseries.some((point) => !cityCodes.has(point.cityCode))) return { status: "error", data: null, message: "A metric references an unavailable city." };
    const activeCities = parsed.data.cities.filter((city) => city.isActive);
    const activeCityCodes = new Set(activeCities.map((city) => city.code));
    return { status: "ready", data: { ...parsed.data, cities: activeCities, metrics: parsed.data.metrics.filter((metric) => activeCityCodes.has(metric.cityCode)), timeseries: parsed.data.timeseries.filter((point) => activeCityCodes.has(point.cityCode)) } };
  } catch {
    return { status: "error", data: null, message: "The local insights service is unavailable. Try again later." };
  }
}

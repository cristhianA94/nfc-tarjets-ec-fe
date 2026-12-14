import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Report, SalesReport } from "./types";
import { nextDay } from "./validation";
import { HttpError } from "./auth";
export type Period = { from?: string; to?: string };
export function activationQuery(
  client: SupabaseClient,
  period: Period,
  includeCount = false,
) {
  let q = client
    .from("cards")
    .select(
      "public_code,business_name,label,activated_at,status,product_type,sale_price,unit_cost",
      includeCount ? { count: "exact" } : {},
    )
    .not("activated_at", "is", null);
  if (period.from) q = q.gte("activated_at", period.from + "T00:00:00.000Z");
  if (period.to) q = q.lt("activated_at", nextDay(period.to));
  return q.order("activated_at", { ascending: false }).order("public_code");
}
export async function getReport(
  client: SupabaseClient,
  period: Period,
  page = 1,
): Promise<Report> {
  const { data, error } = await client.rpc("get_card_report", {
    p_from: period.from ?? null,
    p_to: period.to ?? null,
    p_page: page,
  });
  if (error || !data)
    throw new HttpError(503, "No se pudieron cargar los reportes.");
  return data as Report;
}

const amount = (v: unknown) => Math.round(Number(v ?? 0) * 100) / 100;
// Postgres numeric arrives as JSON numbers or strings; normalize to numbers.
export async function getSalesReport(
  client: SupabaseClient,
  period: Period,
): Promise<SalesReport> {
  const { data, error } = await client.rpc("get_sales_report", {
    p_from: period.from ?? null,
    p_to: period.to ?? null,
  });
  if (error || !data)
    throw new HttpError(
      503,
      "No se pudieron cargar las ventas. Comprueba que el script de productos esté aplicado en Supabase.",
    );
  const r = data as Record<string, unknown> & {
    products?: Record<string, unknown>[];
    pending?: Record<string, unknown>;
  };
  return {
    products: (r.products ?? []).map((p) => ({
      product_type:
        p.product_type as SalesReport["products"][number]["product_type"],
      units: Number(p.units ?? 0),
      revenue: amount(p.revenue),
      cost: amount(p.cost),
      profit: amount(p.profit),
    })),
    units: Number(r.units ?? 0),
    revenue: amount(r.revenue),
    cost: amount(r.cost),
    profit: amount(r.profit),
    pending: {
      units: Number(r.pending?.units ?? 0),
      revenue: amount(r.pending?.revenue),
      profit: amount(r.pending?.profit),
    },
    without_product: Number(r.without_product ?? 0),
  };
}

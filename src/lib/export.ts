import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { HttpError } from "./auth";
import { activationQuery, type Period } from "./reports";
import { products, statusLabels, type Card, type SalesReport } from "./types";
import { workbook, type Cell } from "./xlsx";
// Count once; advance by actual rows so a lower server row cap cannot skip data.
export async function allActivations(
  client: SupabaseClient,
  period: Period,
): Promise<Card[]> {
  const cards: Card[] = [];
  let total: number | undefined;
  for (let start = 0; ; ) {
    const { data, error, count } = await activationQuery(
      client,
      period,
      start === 0,
    ).range(start, start + 499);
    if (error) throw new HttpError(503, "No se pudo exportar el reporte.");
    if (start === 0) {
      if (count === null || count === undefined)
        throw new HttpError(503, "No se pudo contar el reporte.");
      total = count;
      if (total > 100000)
        throw new HttpError(
          400,
          "Selecciona un periodo más corto para exportar.",
        );
    }
    cards.push(...((data ?? []) as Card[]));
    if (cards.length >= total!) break;
    if (!data?.length)
      throw new HttpError(
        503,
        "El reporte cambió durante la exportación. Vuelve a intentarlo.",
      );
    start += data.length;
  }
  return cards;
}
const money = (value: number | null | undefined): Cell => ({
  value: value === null || value === undefined ? null : Number(value),
  style: "money",
});
const header = (...titles: string[]): Cell[] =>
  titles.map((value) => ({ value, style: "header" }));
const date = (value: string | null) =>
  value ? value.slice(0, 16).replace("T", " ") : "";
const productName = (card: Pick<Card, "product_type">) =>
  card.product_type ? products[card.product_type].label : "Sin producto";
export function reportWorkbook(
  cards: Card[],
  sales: SalesReport,
  period: Period,
): Uint8Array {
  const range =
    period.from || period.to
      ? `${period.from ?? "inicio"} a ${period.to ?? "hoy"}`
      : "Todo el periodo";
  const sold = cards.filter((c) => c.product_type);
  const margin = (profit: number, revenue: number): Cell => ({
    value: revenue > 0 ? Math.round((profit / revenue) * 1000) / 1000 : null,
    style: "percent",
  });
  const ventas: Cell[][] = [
    [{ value: "Ventas y ganancias", style: "bold" }],
    [`Periodo: ${range} (UTC). Una venta cuenta en su primera activación.`],
    [],
    header("Producto", "Unidades", "Ingresos", "Costos", "Ganancia", "Margen"),
    ...sales.products.map((p) => [
      products[p.product_type]?.label ?? p.product_type,
      p.units,
      money(p.revenue),
      money(p.cost),
      money(p.profit),
      margin(p.profit, p.revenue),
    ]),
    [
      { value: "Total", style: "bold" },
      { value: sales.units, style: "bold" },
      { value: sales.revenue, style: "moneyBold" },
      { value: sales.cost, style: "moneyBold" },
      { value: sales.profit, style: "moneyBold" },
      margin(sales.profit, sales.revenue),
    ],
    [],
    header("Pendientes de activar", "Unidades", "Por cobrar", "", "Ganancia"),
    [
      "Todas las fechas",
      sales.pending.units,
      money(sales.pending.revenue),
      null,
      money(sales.pending.profit),
    ],
    ["Tarjetas sin producto registrado", sales.without_product],
    [],
    [{ value: "Detalle de ventas", style: "bold" }],
    header(
      "Código",
      "Cliente",
      "Identificación",
      "Producto",
      "Activación (UTC)",
      "Precio cobrado",
      "Costo",
      "Ganancia",
    ),
    ...sold.map((c) => [
      c.public_code,
      c.business_name,
      c.label,
      productName(c),
      date(c.activated_at),
      money(c.sale_price),
      money(c.unit_cost),
      money(
        c.sale_price === null || c.unit_cost === null
          ? null
          : Math.round((Number(c.sale_price) - Number(c.unit_cost)) * 100) /
              100,
      ),
    ]),
  ];
  const activaciones: Cell[][] = [
    header(
      "Código",
      "Cliente",
      "Identificación",
      "Producto",
      "Fecha de activación (UTC)",
      "Estado",
    ),
    ...cards.map((c) => [
      c.public_code,
      c.business_name,
      c.label,
      productName(c),
      date(c.activated_at),
      statusLabels[c.status],
    ]),
  ];
  return workbook([
    { name: "Ventas", columns: [34, 22, 18, 26, 20, 16, 12, 12], rows: ventas },
    {
      name: "Activaciones",
      columns: [14, 30, 18, 26, 24, 14],
      rows: activaciones,
    },
  ]);
}

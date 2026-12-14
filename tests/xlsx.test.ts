import { describe, expect, it } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { writeFileSync } from "node:fs";
import { reportWorkbook } from "@/lib/export";
import type { Card, SalesReport } from "@/lib/types";
const card = (over: Partial<Card>): Card => ({
  id: "1",
  public_code: "ABC123",
  client_id: null,
  label: "Mesa 1",
  business_name: "Café <Sol> & Co",
  google_review_url: null,
  status: "ACTIVE",
  notes: null,
  product_type: "TARJETA",
  sale_price: 13,
  unit_cost: 2.56,
  created_at: "2026-12-01T10:00:00Z",
  activated_at: "2026-12-02T15:30:00Z",
  updated_at: "2026-12-02T15:30:00Z",
  ...over,
});
const sales: SalesReport = {
  products: [
    {
      product_type: "TARJETA",
      units: 1,
      revenue: 13,
      cost: 2.56,
      profit: 10.44,
    },
  ],
  units: 1,
  revenue: 13,
  cost: 2.56,
  profit: 10.44,
  pending: { units: 2, revenue: 40, profit: 30.38 },
  without_product: 1,
};
describe("excel report", () => {
  it("has a sales sheet with profit and an activations sheet", () => {
    const file = reportWorkbook(
      [
        card({}),
        card({
          public_code: "OLD001",
          product_type: null,
          sale_price: null,
          unit_cost: null,
        }),
      ],
      sales,
      { from: "2026-12-01" },
    );
    if (process.env.XLSX_OUT) writeFileSync(process.env.XLSX_OUT, file);
    const zip = unzipSync(file);
    const book = strFromU8(zip["xl/workbook.xml"]);
    expect(book).toContain('name="Ventas"');
    expect(book).toContain('name="Activaciones"');
    const ventas = strFromU8(zip["xl/worksheets/sheet1.xml"]);
    expect(ventas).toContain("<v>10.44</v>");
    expect(ventas).toContain("Café &lt;Sol&gt; &amp; Co");
    expect(ventas).not.toContain("OLD001");
    const act = strFromU8(zip["xl/worksheets/sheet2.xml"]);
    expect(act).toContain("OLD001");
    expect(act).toContain("Sin producto");
  });
});

import { requireAdmin } from "@/lib/auth";
import { failure, noStore } from "@/lib/http";
import { getSalesReport } from "@/lib/reports";
import { allActivations, reportWorkbook } from "@/lib/export";
import { periodFromParams } from "@/lib/validation";
export async function GET(request: Request) {
  try {
    const { client } = await requireAdmin();
    const period = periodFromParams(new URL(request.url).searchParams);
    const [cards, sales] = await Promise.all([
      allActivations(client, period),
      getSalesReport(client, period),
    ]);
    const file = reportWorkbook(cards, sales, period);
    return new Response(file.buffer as ArrayBuffer, {
      headers: {
        ...noStore,
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="reporte-nextap.xlsx"',
      },
    });
  } catch (error) {
    return failure(error);
  }
}

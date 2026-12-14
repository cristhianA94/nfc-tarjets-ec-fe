import { requireAdmin } from "@/lib/auth";
import { failure, noStore } from "@/lib/http";
import { allActivations } from "@/lib/export";
import { periodFromParams } from "@/lib/validation";
import { activationCsv } from "@/lib/csv";
export async function GET(request: Request) {
  try {
    const { client } = await requireAdmin();
    const period = periodFromParams(new URL(request.url).searchParams);
    return new Response(activationCsv(await allActivations(client, period)), {
      headers: {
        ...noStore,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="activaciones-nfc.csv"',
      },
    });
  } catch (error) {
    return failure(error);
  }
}

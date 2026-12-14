import { requireAdmin } from "@/lib/auth";
import { failure, json } from "@/lib/http";
import { getSalesReport } from "@/lib/reports";
import { periodFromParams } from "@/lib/validation";
export async function GET(request: Request) {
  try {
    const { client } = await requireAdmin();
    const p = new URL(request.url).searchParams;
    return json(await getSalesReport(client, periodFromParams(p)));
  } catch (error) {
    return failure(error);
  }
}

import { requireAdmin } from "@/lib/admin";
import { listRequests } from "@/lib/requests";
import { isIdea } from "@/lib/types";
import { changeStatus } from "./requests/[id]/actions";
import { RequestsBoard, type BoardRequest } from "./RequestsBoard";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  await requireAdmin();
  const requests = await listRequests();

  const rows: BoardRequest[] = requests.map((r) => ({
    id: r.id,
    createdAt: new Date(r.created_at).toISOString(),
    productName: r.product_name ?? "Custom idea",
    customerName: r.customer_name,
    phone: r.phone,
    summary: isIdea(r.config) ? r.config.idea : r.config.text || (r.config.imageUrl ? "(photo only)" : "-"),
    status: r.status,
  }));

  return <RequestsBoard requests={rows} changeStatus={changeStatus} />;
}

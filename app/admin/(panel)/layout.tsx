import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/admin";
import { countProducts } from "@/lib/products";
import { countNewRequests } from "@/lib/requests";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [newRequests, productCount] = await Promise.all([countNewRequests(), countProducts()]);

  return (
    <AdminShell newRequests={newRequests} productCount={productCount}>
      {children}
    </AdminShell>
  );
}

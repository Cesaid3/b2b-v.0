import { AdminShell } from "@/src/components/admin/AdminShell";
import { AdminProductsClient } from "@/src/components/admin/AdminProductsClient";

export default function AdminProductsPage() {
  return (
    <AdminShell>
      <AdminProductsClient />
    </AdminShell>
  );
}

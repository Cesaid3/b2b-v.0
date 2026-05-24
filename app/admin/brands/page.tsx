import { AdminShell } from "@/src/components/admin/AdminShell";
import { AdminBrandsClient } from "@/src/components/admin/AdminBrandsClient";

export default function AdminBrandsPage() {
  return (
    <AdminShell>
      <AdminBrandsClient />
    </AdminShell>
  );
}

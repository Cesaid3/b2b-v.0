import { AdminShell } from "@/src/components/admin/AdminShell";
import { AdminLeadsClient } from "@/src/components/admin/AdminLeadsClient";

export default function AdminLeadsPage() {
  return (
    <AdminShell>
      <AdminLeadsClient />
    </AdminShell>
  );
}

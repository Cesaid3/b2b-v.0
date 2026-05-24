import { AdminShell } from "@/src/components/admin/AdminShell";
import { AdminCategoriesClient } from "@/src/components/admin/AdminCategoriesClient";

export default function AdminCategoriesPage() {
  return (
    <AdminShell>
      <AdminCategoriesClient />
    </AdminShell>
  );
}

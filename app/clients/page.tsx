import { ClientsTable } from "@/components/ClientsTable";

export default function ClientsPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff2d1,_#f8fafc_48%,_#e2e8f0)] pb-16">
      <main className="container space-y-6 pt-10">
        <ClientsTable />
      </main>
    </div>
  );
}

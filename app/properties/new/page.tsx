import { PropertyForm } from "@/components/PropertyForm";

export default function NewPropertyPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff2d1,_#f8fafc_48%,_#e2e8f0)] pb-16">
      <main className="container space-y-6 pt-10">
        <PropertyForm cloudName={process.env.CLOUDINARY_CLOUD_NAME} />
      </main>
    </div>
  );
}

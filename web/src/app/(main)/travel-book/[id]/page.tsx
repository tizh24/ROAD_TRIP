import TravelBookView from "@/features/billing/components/TravelBookView";

export default async function TravelBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TravelBookView tripId={id} />;
}

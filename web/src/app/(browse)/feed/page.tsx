import CommunityFeedView from "@/features/community/components/CommunityFeedView";
import { getViewer } from "@/lib/api/gateway-server";

export const metadata = { title: "Cộng đồng" };

/** Public to read. Liking, saving, commenting, posting and reporting need a signed-in viewer. */
export default async function CommunityFeedPage() {
  const viewer = await getViewer();
  return <CommunityFeedView signedIn={viewer.status === "signed-in"} />;
}

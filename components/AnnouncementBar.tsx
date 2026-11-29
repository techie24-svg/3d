import { getStorefront } from "@/lib/settings";
import { AnnouncementView } from "./AnnouncementView";

export async function AnnouncementBar() {
  const { announcement } = await getStorefront();
  return <AnnouncementView announcement={announcement} />;
}

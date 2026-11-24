import { requireActiveMember } from "../../lib/auth/access";
import { presentationMenuItems, presentationShell } from "../../src/presentation-data";
import PresentationLoader from "../PresentationLoader";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PlaybookPage() {
  await requireActiveMember();

  // Lesson text and chart data are not part of this response; they load per lesson.
  return <PresentationLoader shell={presentationShell} menuItems={presentationMenuItems} />;
}

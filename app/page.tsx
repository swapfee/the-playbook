import { requireActiveMember } from "../lib/auth/access";
import { presentationChartData, presentationMenuItems } from "../src/presentation-data";
import { presentationCopy } from "../src/presentation-copy";
import PresentationLoader from "./PresentationLoader";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const { user } = await requireActiveMember();

  return (
    <PresentationLoader
      email={user.email ?? ""}
      copy={presentationCopy}
      menuItems={presentationMenuItems}
      chartData={presentationChartData}
    />
  );
}

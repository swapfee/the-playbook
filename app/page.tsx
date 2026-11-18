import { requireActiveMember } from "../lib/auth/access";
import { presentationChartData, presentationMenuItems } from "../src/presentation-data";
import { presentationCopy } from "../src/presentation-copy";
import PresentationLoader from "./PresentationLoader";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  await requireActiveMember();

  return (
    <PresentationLoader
      copy={presentationCopy}
      menuItems={presentationMenuItems}
      chartData={presentationChartData}
    />
  );
}

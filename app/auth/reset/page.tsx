import type { Metadata } from "next";
import LinkConfirmation from "../link-confirmation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { referrer: "no-referrer" };

export default async function ResetLinkPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  return <LinkConfirmation purpose="reset" token={t} />;
}

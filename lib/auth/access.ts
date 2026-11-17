import { redirect } from "next/navigation";
import { createClient } from "../supabase/server";

export async function requireActiveMember() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) redirect("/auth/login");

  const { data: membership, error: membershipError } = await supabase
    .from("app_memberships")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError || membership?.status !== "active") {
    redirect("/auth/access-pending");
  }

  return { user };
}

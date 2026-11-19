import PasswordScreen from "../password-screen";

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <PasswordScreen purpose="reset" error={error} />;
}

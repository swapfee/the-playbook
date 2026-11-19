import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@descope/nextjs-sdk";
import "../src/index.css";

export const metadata: Metadata = {
  title: "The Playbook",
  description:
    "A trading presentation introduces core foundations, analysis, and execution, sharing practical lessons for learners looking to apply trading knowledge.",
  robots: {
    index: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050505",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthProvider
      projectId={process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID ?? ""}
      baseUrl={process.env.NEXT_PUBLIC_DESCOPE_BASE_URL || undefined}
      sessionTokenViaCookie
    >
      <html lang="en" className="bg-background">
        <body>{children}</body>
      </html>
    </AuthProvider>
  );
}

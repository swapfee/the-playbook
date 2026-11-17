"use client";

import dynamic from "next/dynamic";

const Presentation = dynamic(() => import("../src/App"), { ssr: false });

export default function HomePage() {
  return <Presentation />;
}

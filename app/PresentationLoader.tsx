"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type App from "../src/App";

const Presentation = dynamic(() => import("../src/App"), { ssr: false });

type Props = ComponentProps<typeof App>;

export default function PresentationLoader(props: Props) {
  return <Presentation {...props} />;
}

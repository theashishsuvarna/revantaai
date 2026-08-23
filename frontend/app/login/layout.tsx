import type { Metadata } from "next";

import { buildPrivateMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPrivateMetadata({
  title: "Login",
  description: "Secure login for REVANTA AI workspaces and subscription access."
});

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}

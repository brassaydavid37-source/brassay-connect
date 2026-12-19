import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BRASSAY CONNECT | Local roots. Global reach.",
  description: "Discover businesses, services and skilled professionals around the world.",
  applicationName: "BRASSAY CONNECT",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

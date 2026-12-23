import type { Metadata } from "next";
import "./globals.css";
import RegisterServiceWorker from "./register-service-worker";

export const metadata: Metadata = {
  title: "BRASSAY CONNECT | Local roots. Global reach.",
  description: "Discover businesses, services and skilled professionals around the world.",
  applicationName: "BRASSAY CONNECT",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "BRASSAY CONNECT",
    statusBarStyle: "default",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><RegisterServiceWorker />{children}</body></html>;
}

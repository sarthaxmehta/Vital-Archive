import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { GoogleOAuthProvider } from "@react-oauth/google";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vital Archive - AI Health Analyzer",
  description: "Futuristic health report analysis using AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "8532418030-sh9c6tt89rfccv35bog9gcikpo6ind76.apps.googleusercontent.com"}>
          {children}
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}

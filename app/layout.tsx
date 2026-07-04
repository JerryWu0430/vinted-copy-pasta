import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Shirt } from "lucide-react";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vinted Listing Assistant",
  description: "Batch-upload clothing photos and generate ready-to-paste Vinted listings with AI.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-muted/30">
        <TooltipProvider>
          <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
            <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4">
              <Shirt className="size-5 text-primary" />
              <span className="font-heading text-sm font-semibold tracking-tight">
                Vinted Listing Assistant
              </span>
              <span className="ml-auto text-xs text-muted-foreground">Copy-paste your listings, faster</span>
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
          <Toaster position="bottom-right" />
        </TooltipProvider>
      </body>
    </html>
  );
}

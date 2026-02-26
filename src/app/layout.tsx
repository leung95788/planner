import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import NavBar from "@/components/NavBar";
import FirestoreProvider from "@/components/FirestoreProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LWL Class Scheduling Tool",
  description: "Tool for scheduling classes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <TooltipProvider>
          <FirestoreProvider>
            <div className="flex flex-col h-screen">
              <NavBar />
              <div className="flex-1 overflow-auto">
                {children}
              </div>
            </div>
          </FirestoreProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}

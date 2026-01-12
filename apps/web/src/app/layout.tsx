import type { Metadata } from "next";
import "./globals.css";
import { Navigation } from "@/components/layout/Navigation";
import { ShelterProvider } from "@/contexts/ShelterContext";
import { VolunteerProvider } from "@/contexts/VolunteerContext";

export const metadata: Metadata = {
  title: "AniLink Volunteer Portal",
  description: "Volunteer portal for animal shelters",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ShelterProvider>
          <VolunteerProvider>
            <Navigation />
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
          </VolunteerProvider>
        </ShelterProvider>
      </body>
    </html>
  );
}

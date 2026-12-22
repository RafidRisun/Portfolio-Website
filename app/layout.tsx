import type { Metadata } from "next";
import "./globals.css";
import { textFont } from "./font/localFonts";

export const metadata: Metadata = {
  title: "Rafid Risun — Developer & Designer",
  description: "Explore Rafid Risun’s bedroom workspace in 3D and see his development and design work.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${textFont.className} text-white antialiased`}>
        <div className="flex flex-col h-screen w-full">{children}</div>
      </body>
    </html>
  );
}

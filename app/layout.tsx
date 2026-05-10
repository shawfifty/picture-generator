import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Forest Projector Image Switcher",
  description: "Upload an image and switch between original and warm hand-painted fantasy film versions."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}

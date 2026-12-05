import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kambaz",
  description: "Kambaz learning management and course discussions.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

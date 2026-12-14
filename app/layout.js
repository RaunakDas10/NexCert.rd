import "./globals.css";

export const metadata = {
  title: "NexCert.rd – Smart Certificate Generation & Management",
  description:
    "Design once, certify everyone in seconds. Generate personalized bulk PDF certificates right in your browser with zero login and zero database.",
  openGraph: {
    title: "NexCert.rd – Smart Certificate Generation & Management",
    description:
      "Design once, certify everyone in seconds. 100% browser-based bulk PDF certificate generator.",
    type: "website",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

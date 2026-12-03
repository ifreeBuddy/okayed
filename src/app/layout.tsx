import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
    variable: "--font-jetbrains-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Okayed — One Link, Clear Sign-Off",
    description:
        "Stop chasing client sign-off across scattered emails and chat threads. Upload your deliverable, share a magic link, and let clients leave pinned feedback or click Approve.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
        >
            <body className="min-h-screen flex flex-col bg-canvas text-on-canvas font-body antialiased">
                {children}
            </body>
        </html>
    );
}

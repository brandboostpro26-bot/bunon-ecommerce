import type { Metadata } from "next";
import { Geist_Mono, Hind_Siliguri } from "next/font/google";
import { CartProvider } from "@/components/providers/cart-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bunon (বুনন) — Every Thread Holds a Story",
  description:
    "বাংলাদেশের ঐতিহ্যবাহী ও প্রিমিয়াম শাড়ির অনলাইন স্টোর — বুনন (Bunon)।",
  icons: {
    icon: "/images/bunon-logos1.jpg",
    apple: "/images/bunon-logos1.jpg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="bn"
      className={`${hindSiliguri.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#faf7f2] text-[#1a1615]">
        <CartProvider>
          {children}
          <Toaster position="top-right" richColors />
        </CartProvider>
      </body>
    </html>
  );
}

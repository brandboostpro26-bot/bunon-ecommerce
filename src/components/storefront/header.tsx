"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toBengaliDigits } from "@/lib/format";
import type { StoreSettings } from "@/types/database";

const NAV_LINKS = [
  { href: "/", label: "হোম" },
  { href: "/shop", label: "সকল শাড়ি" },
  { href: "/shop?collection=new", label: "নতুন কালেকশন" },
  { href: "/#about", label: "আমাদের সম্পর্কে" },
  { href: "/#contact", label: "যোগাযোগ" },
];

export function StorefrontHeader({ settings }: { settings: StoreSettings }) {
  const { itemCount, isHydrated } = useCart();
  const [open, setOpen] = useState(false);

  const logoSrc = settings.logo_url || "/images/bunon-logo.png";

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6dcd0] bg-[#faf7f2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Mobile Menu Trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="মেনু খুলুন"
                  className="text-neutral-900"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-[#faf7f2]">
              <SheetHeader className="border-b border-[#e6dcd0] pb-4">
                <SheetTitle className="flex items-center gap-3 text-left">
                  <Image
                    src={logoSrc}
                    alt={settings.store_name_bn}
                    width={40}
                    height={40}
                    className="h-10 w-auto rounded object-contain"
                  />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1 px-2">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-base font-medium text-neutral-800 transition-colors hover:bg-[#f0e7db] hover:text-[#6b1d2f]"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-lg bg-[#6b1d2f] px-3 py-2.5 text-center text-base font-medium text-white"
                >
                  কার্ট দেখুন ({toBengaliDigits(isHydrated ? itemCount : 0)})
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>

        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src={logoSrc}
            alt={settings.store_name_bn}
            width={120}
            height={48}
            priority
            className="h-11 w-auto rounded-sm object-contain sm:h-12"
          />
          <div className="hidden sm:block">
            <p className="text-lg font-bold leading-none text-[#1a1615]">
              {settings.store_name_bn}
            </p>
            <p className="mt-0.5 text-[11px] tracking-wide text-[#6b1d2f]">
              {settings.tagline_en}
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[15px] font-medium text-neutral-800 transition-colors hover:text-[#6b1d2f]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Cart Button */}
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-full border border-[#dfd2c3] bg-white px-3.5 py-2 text-sm font-medium text-neutral-900 shadow-xs transition-colors hover:border-[#6b1d2f] hover:text-[#6b1d2f]"
            aria-label="শপিং কার্ট"
          >
            <ShoppingBag className="size-4 text-[#6b1d2f]" />
            <span className="hidden sm:inline">কার্ট</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#6b1d2f] px-1.5 text-xs font-semibold text-white">
              {toBengaliDigits(isHydrated ? itemCount : 0)}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}


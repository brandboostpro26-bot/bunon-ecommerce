"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import type { StoreSettings } from "@/types/database";

export function StorefrontFooter({ settings }: { settings: StoreSettings }) {
  const logoSrc = settings.logo_url || "/images/logo.jpg";

  return (
    <footer
      id="contact"
      className="border-t border-[#e6dcd0] bg-[#1a1615] text-[#f4ede2]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          {/* Brand Summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Image
                src={logoSrc}
                alt={settings.store_name_bn}
                width={56}
                height={56}
                className="h-12 w-auto rounded bg-[#faf7f2] p-1 object-contain"
              />
              <div>
                <h3 className="text-xl font-bold text-white">
                  {settings.store_name_bn} ({settings.store_name_en})
                </h3>
                <p className="text-xs tracking-wide text-[#e8b4be]">
                  {settings.tagline_en}
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#d6cabd]">
              {settings.footer_text_bn}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-base font-semibold text-white">প্রয়োজনীয় লিংক</h4>
            <ul className="space-y-2.5 text-sm text-[#d6cabd]">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  হোম
                </Link>
              </li>
              <li>
                <Link
                  href="/shop"
                  className="transition-colors hover:text-white"
                >
                  সকল শাড়ি
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?collection=new"
                  className="transition-colors hover:text-white"
                >
                  নতুন কালেকশন
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="transition-colors hover:text-white"
                >
                  শপিং কার্ট
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="transition-colors hover:text-white"
                >
                  আমাদের গল্প
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-base font-semibold text-white">যোগাযোগ করুন</h4>
            <ul className="space-y-3 text-sm text-[#d6cabd]">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#e8b4be]" />
                <span>{settings.contact_phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#e8b4be]" />
                <span>{settings.contact_email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#e8b4be]" />
                <span>{settings.contact_address_bn}</span>
              </li>
              {settings.facebook_url ? (
                <li className="pt-1">
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#4a3e3a] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#6b1d2f] hover:bg-[#6b1d2f]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="size-4"
                      aria-hidden="true"
                    >
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                    </svg>
                    ফেসবুক পেজ ভিজিট করুন
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#322b29] pt-6 text-xs text-[#b5a798] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.store_name_bn} (bunonnbd.com) —
            সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p>পণ্য হাতে পেয়ে মূল্য পরিশোধ (ক্যাশ অন ডেলিভারি)</p>
        </div>
      </div>
    </footer>
  );
}


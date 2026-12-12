import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/data/storefront";
import {
  isValidBangladeshPhone,
  normalizeBangladeshPhone,
} from "@/lib/format";

interface OrderRequestBody {
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  division?: string;
  district?: string;
  upazila?: string;
  fullAddress?: string;
  customerNote?: string;
  deliveryZone?: string;
  items?: Array<{ productId?: string; quantity?: number }>;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      {
        error:
          "ডাটাবেজ সংযোগ (.env.local ও SUPABASE_SERVICE_ROLE_KEY) এখনো কনফিগার করা হয়নি। Supabase সেটআপ সম্পন্ন করে আবার চেষ্টা করুন।",
      },
      { status: 503 }
    );
  }

  let body: OrderRequestBody;
  try {
    body = (await request.json()) as OrderRequestBody;
  } catch {
    return NextResponse.json(
      { error: "অবৈধ অনুরোধ। অনুগ্রহ করে আবার চেষ্টা করুন।" },
      { status: 400 }
    );
  }

  const customerName = (body.customerName ?? "").trim();
  const customerPhone = (body.customerPhone ?? "").trim();
  const fullAddress = (body.fullAddress ?? "").trim();
  const items = Array.isArray(body.items) ? body.items : [];

  if (!customerName) {
    return NextResponse.json(
      { error: "গ্রাহকের নাম দেওয়া আবশ্যক।" },
      { status: 400 }
    );
  }

  if (!isValidBangladeshPhone(customerPhone)) {
    return NextResponse.json(
      {
        error:
          "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX বা +88017XXXXXXXX)।",
      },
      { status: 400 }
    );
  }

  if (fullAddress.length < 6) {
    return NextResponse.json(
      { error: "অনুগ্রহ করে সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।" },
      { status: 400 }
    );
  }

  if (items.length === 0) {
    return NextResponse.json(
      { error: "অর্ডার করার জন্য কার্টে অন্তত একটি শাড়ি থাকতে হবে।" },
      { status: 400 }
    );
  }

  const sanitizedItems = items.map((item) => ({
    productId: String(item.productId ?? ""),
    quantity: Math.floor(Number(item.quantity ?? 0)),
  }));

  if (
    sanitizedItems.some(
      (i) =>
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          i.productId
        ) || i.quantity <= 0
    )
  ) {
    return NextResponse.json(
      { error: "অবৈধ পণ্য বা পরিমাণ পাওয়া গেছে।" },
      { status: 400 }
    );
  }

  try {
    const adminDb = createAdminClient();
    const { data, error } = await adminDb.rpc("create_cod_order", {
      p_customer_name: customerName,
      p_customer_phone: normalizeBangladeshPhone(customerPhone),
      p_customer_email: body.customerEmail?.trim() || null,
      p_division: body.division?.trim() || null,
      p_district: body.district?.trim() || null,
      p_upazila: body.upazila?.trim() || null,
      p_full_address: fullAddress,
      p_customer_note: body.customerNote?.trim() || null,
      p_delivery_zone:
        body.deliveryZone === "inside_dhaka" ? "inside_dhaka" : "outside_dhaka",
      p_items: sanitizedItems,
    });

    if (error) {
      const msg = error.message || "";
      if (msg.includes("INSUFFICIENT_STOCK:")) {
        const productName = msg.split("INSUFFICIENT_STOCK:")[1]?.trim();
        return NextResponse.json(
          {
            error: `দুঃখিত, "${productName || "নির্বাচিত শাড়ি"}"-এর পর্যাপ্ত স্টক নেই।`,
          },
          { status: 409 }
        );
      }
      if (msg.includes("PRODUCT_UNAVAILABLE:")) {
        return NextResponse.json(
          { error: "নির্বাচিত একটি পণ্য বর্তমানে পাওয়া যাচ্ছে না।" },
          { status: 404 }
        );
      }
      console.error("create_cod_order error:", error);
      return NextResponse.json(
        { error: "অর্ডার সংরক্ষণ করা যায়নি। অনুগ্রহ করে পরে চেষ্টা করুন।", details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "সার্ভারে অপ্রত্যাশিত ত্রুটি হয়েছে।" },
      { status: 500 }
    );
  }
}


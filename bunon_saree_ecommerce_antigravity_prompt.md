# Bunon --- Bengali Saree E-commerce MVP

## Development Brief & Antigravity Master Prompt

**Website:** https://bunonnbd.com\
**Brand:** Bunon (বুনন)\
**Tagline:** *Every Thread Holds a Story.*

Act as a senior full-stack developer, UI/UX designer, and software
architect. Build a complete, functional MVP e-commerce website for
selling sarees in Bangladesh. The project must include a premium Bengali
storefront and a simple, secure admin dashboard.

This is a single-store saree business. It is **not** a multi-vendor
marketplace.

------------------------------------------------------------------------

# 1. Brand Identity and Reference Material

The website name is **Bunon** and the domain is **bunonnbd.com**.

Use the supplied Bunon logo and brand-cover/banner image as the primary
brand assets. Inspect the supplied assets before designing. Use the logo
consistently in the header, footer, admin login, and other appropriate
brand placements. Do not recreate, distort, recolor, crop, or change the
logo unless explicitly required. Preserve its aspect ratio and use a
suitable transparent or clean background version where available.

Brand tagline:

> Bunon - Every Thread Holds a Story.

Brand personality: - Elegant, authentic, warm, and premium. - Inspired
by Bangladeshi saree culture, craftsmanship, and tradition. - Modern
presentation without losing the cultural character of the products.

Suggested visual direction: - Warm ivory, cream, soft beige, muted
blush, deep maroon, and restrained black. - Use the brand logo's maroon
and black tones as accents. - Use elegant Bengali typography, such as
Hind Siliguri or Noto Sans Bengali. - Keep layouts spacious, editorial,
and image-led. - Avoid overly decorative UI, loud gradients, excessive
animations, and generic marketplace styling.

Reference websites: - https://www.khacha.com.bd/ - https://khut.shop/

Study their homepage composition, product presentation, banners,
collection sections, and shopping experience. Use them as inspiration
only. Do not copy their branding, text, code, or assets.

The result should look like a distinctive premium Bangladeshi saree
brand.

------------------------------------------------------------------------

# 2. Project Goals and Scope

Build a simple MVP with these priorities:

1.  A beautiful, responsive Bengali storefront.
2.  Easy product, category, banner, and content management.
3.  Guest checkout without customer registration or login.
4.  Cash on Delivery (COD) orders only.
5.  Basic vendor records managed by the admin.
6.  A simple and secure admin dashboard.

Keep the backend and business logic lightweight. Do not add features
that are not required for this MVP.

## Explicitly out of scope

Do not build: - Customer registration or login. - Vendor login or a
vendor dashboard. - Online payment gateways or card payments. -
Multi-vendor marketplace functionality. - Vendor commission calculations
or automated settlements. - Advanced accounting or ERP. - Courier API
integrations. - Loyalty points, rewards, or subscriptions. - Complex
analytics or business intelligence. - Microservices or unnecessarily
complex infrastructure.

Only the admin needs authentication. Customers must be able to browse
and order without an account.

------------------------------------------------------------------------

# 3. Required Technology Stack

Use this technology stack for the project:

-   Frontend framework: React with Next.js (App Router)
-   Language: TypeScript
-   Styling: Tailwind CSS
-   UI components: shadcn/ui where appropriate
-   Backend services and database: Supabase (PostgreSQL)
-   Authentication: Supabase Auth (admin only)
-   File and image storage: Supabase Storage
-   Server-side application logic: Next.js Route Handlers and/or Server Actions

Use Next.js as the React framework. Do not create a separate Express server for this MVP unless a concrete technical requirement makes it necessary.

Use Supabase for the database, admin authentication, and file storage. Do not use Firebase, Cloudinary, AWS S3, or another external file-storage provider.

Before starting, inspect the existing project and preserve any useful established setup. Do not replace a working stack without a good reason.

Never expose the Supabase service-role key or other secrets in browser/client-side code. Use the publishable/anon key only where appropriate and enforce access with database and Storage Row Level Security (RLS) policies.

## 3.1 Supabase Storage and File Uploads

Create one Supabase Storage bucket named `bunon-media`.

Use this folder structure inside the bucket:

-   `products/` — saree product images
-   `banners/` — homepage hero and promotional banners
-   `categories/` — category images
-   `branding/` — store logo and other brand assets

Use a **public bucket** for images intended to appear on the public storefront. Public visitors may view these images, but only authenticated and authorized admins may upload, replace, or delete them. Configure Storage RLS policies to enforce this distinction. A public bucket does not mean public write access.

Implement image upload controls in the admin dashboard with:

-   Image preview before upload
-   Multiple image uploads for a product
-   Upload progress or a clear uploading state
-   Remove and replace image actions
-   File type validation (allow common image formats such as JPG, PNG, and WebP)
-   Configurable file-size limits
-   Unique, safe file names to avoid accidental overwrites
-   Clear Bengali success and error messages

Store the image storage path and/or public URL in the relevant Supabase database record. Store file references in PostgreSQL, not image binary data.

When a product, banner, or category image is replaced or removed, handle the old Storage object safely so unused files do not accumulate. Do not delete an image that is still referenced by another record.

Optimize large images before upload where practical. Prefer WebP for optimized product imagery when supported, while retaining compatibility with common image formats. Use Next.js `Image` for displaying images and configure the Supabase image hostname in `next.config` as required. Use responsive image sizes and avoid unnecessarily large downloads on mobile.

For public image display, use the public URL generated by Supabase Storage. Never expose privileged Storage operations or service-role credentials in client-side code.

------------------------------------------------------------------------

# 4. Storefront Pages and Features

All customer-facing text must be in Bengali. Prices must use Bangladeshi
Taka (৳).

## 4.1 Homepage --- `/`

Create a premium editorial-style homepage.

### Header

-   Bunon logo
-   হোম
-   সকল শাড়ি
-   নতুন কালেকশন
-   আমাদের সম্পর্কে
-   যোগাযোগ
-   Cart icon with item count

The header should be responsive and easy to use on mobile.

### Hero section

-   Use a high-quality saree/lifestyle image.
-   Show an elegant Bengali headline and short description.
-   Primary CTA: **শাড়ি দেখুন**
-   Use the Bunon brand colors and visual identity.

### Homepage content sections

-   নতুন কালেকশন
-   জনপ্রিয় শাড়ি
-   বিশেষ অফার
-   উৎসব কালেকশন
-   Featured sarees
-   Brand story / আমাদের গল্প
-   Promotional banner
-   Footer

The admin must be able to update the hero content, banners, featured
products, and relevant homepage content without editing code.

## 4.2 Shop page --- `/shop`

Display all active and available sarees.

Features: - Product search - Category filter - Price filter - Sort by
newest - Sort by price: low to high - Sort by price: high to low -
Responsive product grid - Pagination or a simple Load More option

Each product card should show: - Product image - Bengali product name -
Regular price - Discounted price, when applicable - Discount badge, when
applicable - Availability - **বিস্তারিত দেখুন** action

## 4.3 Product details --- `/product/[slug]`

Each product should have a dedicated details page.

Show: - Main product image - Additional product images/gallery - Product
name - Regular and discounted prices - Bengali description -
Fabric/material information, if provided - Length and other
specifications, if provided - Stock availability - Quantity selector -
**কার্টে যোগ করুন** - **এখনই অর্ডার করুন** - Related sarees

Do not show empty product attributes.

## 4.4 Cart --- `/cart`

Allow customers to add more than one saree.

Features: - View cart items - Increase/decrease quantity - Remove
items - Subtotal - Delivery charge - Final payable total - Continue
shopping - Proceed to checkout

A browser-based guest cart using Local Storage is sufficient for this
MVP. Revalidate product prices and stock on the server before accepting
an order.

## 4.5 Checkout --- `/checkout`

No customer account or login is required.

Create a simple Bengali checkout form.

### Required fields

-   গ্রাহকের নাম
-   মোবাইল নম্বর
-   সম্পূর্ণ ঠিকানা

### Optional fields

-   ইমেইল
-   বিভাগ
-   জেলা
-   থানা / উপজেলা
-   অর্ডার সংক্রান্ত নোট

Show an order summary: - Product names - Quantities - Unit prices -
Subtotal - Delivery charge - Total payable amount

### Payment

Only support **Cash on Delivery (COD)**.

Show this message:

> পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।

Primary button:

> অর্ডার নিশ্চিত করুন

### Order submission behavior

-   Validate required fields and Bangladeshi phone number format.
-   Recalculate prices and totals on the server.
-   Verify stock availability on the server.
-   Generate a unique order number.
-   Save customer details, delivery address, order items, and totals.
-   Save the payment method as COD.
-   Set the initial order status to **নতুন অর্ডার**.
-   Show a successful order confirmation page.
-   Display the order number and order summary.
-   Clear the cart after successful order creation.

Do not trust prices or totals submitted by the browser.

## 4.6 Order confirmation --- `/order-success`

Show: - Success message in Bengali - Unique order number - Purchased
products - Total amount - COD payment information - Customer delivery
details

Do not expose other customers' order information. Use a secure,
non-guessable confirmation reference or an appropriate server-controlled
mechanism to display the confirmation.

------------------------------------------------------------------------

# 5. Admin Dashboard

Admin functionality is a core requirement. Make it simple, clear, and
practical for a non-technical store operator.

Admin routes can use `/admin`.

Only authorized admin users can access the dashboard. Protect admin
pages and server actions.

## 5.1 Admin login

-   Secure admin login using Supabase Auth.
-   No public admin registration.
-   Admin accounts should be created through a documented setup process.
-   Redirect unauthorized users to the login page.

## 5.2 Dashboard overview

Show simple summary cards: - মোট প্রোডাক্ট - মোট স্টক - মোট অর্ডার - নতুন
অর্ডার - প্রসেসিং অর্ডার - ডেলিভারি সম্পন্ন - মোট বিক্রয়

Also show a recent orders table.

Keep analytics basic. Do not build complex reporting.

## 5.3 Product management

Admin can: - Add a saree - Edit a saree - Delete or archive a saree -
Upload multiple product images - Set Bengali product name - Set product
slug - Add Bengali description - Set regular price - Set discounted
price - Select category - Set stock quantity - Set optional SKU - Assign
a vendor - Mark as featured - Mark as new arrival - Enable or disable
product visibility

Use Supabase Storage for product images.

Validate prices, stock quantities, and image uploads.

## 5.4 Category management

Admin can: - Create categories - Edit categories - Delete categories
when safe to do so - Set category name in Bengali - Set category image -
Enable or disable a category

Initial examples: - জামদানি শাড়ি - সুতি শাড়ি - সিল্ক শাড়ি - হ্যান্ডলুম শাড়ি -
ব্লক প্রিন্ট শাড়ি - নতুন কালেকশন

Categories must be dynamic and managed from the dashboard, not hardcoded
into the storefront.

## 5.5 Order management

Show an order list with: - Order ID - Customer name - Phone number -
Order date - Total amount - Payment method - Order status

Order statuses: 1. নতুন অর্ডার 2. নিশ্চিত করা হয়েছে 3. প্রসেসিং 4. পাঠানো
হয়েছে 5. ডেলিভারি সম্পন্ন 6. বাতিল

Admin can: - View full order details - Update order status - View
customer contact details - View delivery address - View purchased
products and quantities - View item prices and order totals - Add
internal notes - Cancel an order

Persist all changes in the database.

Avoid accidental stock changes or duplicate stock deductions when an
order status changes. Define and implement a simple, consistent
stock-handling rule.

## 5.6 Vendor management

This is a basic internal vendor directory, not a marketplace.

Admin can: - Add vendor - Edit vendor - Deactivate vendor - View vendor
details - Assign a vendor to a product - Filter products by vendor - See
the vendor associated with each order item

Vendor fields: - Vendor name - Phone number - Optional email - Address -
Internal notes - Active/inactive status

Vendors do not need accounts, login, or dashboards.

### Vendor relationship and order records

A product may be assigned to one vendor. The admin selects the vendor
while creating or editing the product.

When an order is placed, preserve the vendor ID and relevant
vendor/product details on the order item as a snapshot where
appropriate. This allows the admin to identify the supplier associated
with each purchased saree later.

Do not implement vendor commissions, vendor payouts, or automated vendor
notifications.

## 5.7 Homepage and content management

Admin should be able to update the public website without editing code.

Manage: - Hero banner image - Hero headline - Hero description - Hero
button text and link - Promotional banners - Featured
products/collections - About/brand story text - Contact information -
Footer text - Facebook page URL

Allow practical enable/disable controls for homepage sections.

## 5.8 Store settings

Admin can manage: - Store name - Logo - Contact phone - Contact email -
Facebook URL - Default delivery charge - Inside Dhaka delivery charge -
Outside Dhaka delivery charge

Use configurable delivery charges. The checkout must clearly show the
applicable delivery charge before order confirmation.

------------------------------------------------------------------------

# 6. Suggested Database Structure

Design a normalized but MVP-friendly Supabase schema.

Suggested tables: - `admins` (only if needed for admin profile/role
mapping; Supabase Auth remains the authentication source) - `products` -
`product_images` - `categories` - `vendors` - `orders` - `order_items` -
`banners` - `homepage_sections` - `store_settings`

Use: - Primary keys - Foreign keys - Created/updated timestamps -
Appropriate indexes - Constraints and validation - Clear deletion
behavior

Important relationships: - One category can have many products. - One
vendor can be assigned to many products. - One order can have many order
items. - Each order item references a product where possible.

Important historical-data rule:

An order item must preserve the product name, unit price, quantity, and
vendor association at the time of purchase. Editing a product later must
not change historical order information.

Use transactions or safe server-side database operations for order
creation and stock updates where appropriate.

------------------------------------------------------------------------

# 7. Security and Data Access

Implement Supabase Row Level Security (RLS) correctly.

Requirements: - Admin dashboard requires authentication. - Customers do
not require authentication. - Public visitors can read only active
public products, categories, banners, and content. - Public users must
never read admin records or other customers' orders. - Public users must
not be able to update products, prices, stock, vendors, or order
status. - Order creation must happen through a secure server-side
endpoint or equivalent protected server operation. - Validate all
submitted fields and recalculate totals on the server. - Prevent
ordering more than available stock. - Protect admin operations and image
uploads. - Never expose service-role keys in client-side code.

Do not rely only on hiding admin buttons in the UI. Enforce permissions
on the server/database side.

------------------------------------------------------------------------

# 8. Bengali Localization

All public website and admin dashboard interface text must be Bengali.

Examples: - হোম - সকল শাড়ি - নতুন কালেকশন - জনপ্রিয় শাড়ি - অর্ডার করুন -
কার্ট - অর্ডার নিশ্চিত করুন - পণ্যের নাম - বিক্রয় মূল্য - স্টক - অর্ডার
ম্যানেজমেন্ট - ভেন্ডর ম্যানেজমেন্ট - ড্যাশবোর্ড - সেটিংস

Use Bangladeshi Taka (৳).

Use a suitable Bengali font such as Hind Siliguri or Noto Sans Bengali.

Bengali numerals may be used for prices and display labels where
appropriate. Keep phone numbers and order IDs easy to read and copy.

Do not leave accidental English UI labels in the finished Bengali
interface. Technical identifiers and code may remain in English.

------------------------------------------------------------------------

# 9. Responsive Design and UX

The website must work well on: - Mobile phones - Tablets - Desktop
screens

Prioritize mobile shopping because many customers will browse from
phones.

Include: - Responsive navigation - Consistent product image ratios -
Optimized images - Loading states - Empty states - Bengali success/error
messages - Form validation - Confirmation dialogs for destructive admin
actions - Clear focus and hover states - Accessible controls

Keep animations subtle and performance-friendly.

------------------------------------------------------------------------

# 10. Development Workflow

Before implementation:

1.  Inspect the project files and existing setup.
2.  Review the supplied Bunon logo and banner assets.
3.  Plan the application architecture.
4.  Design the database schema and RLS policies.
5.  List the storefront pages and admin modules.
6.  Confirm the design system and reusable components.

Then build the application in manageable phases.

### Phase 1 --- Brand UI and storefront

-   Set up Bunon brand styles and typography.
-   Build responsive homepage.
-   Build shop and product details pages.
-   Build cart and checkout UI.

### Phase 2 --- Database and authentication

-   Configure Supabase.
-   Create schema and migrations.
-   Configure Storage.
-   Implement admin authentication and RLS.

### Phase 3 --- Admin dashboard

-   Dashboard overview
-   Product management
-   Category management
-   Vendor management
-   Order management
-   Homepage content management
-   Store settings

### Phase 4 --- Functional integration

-   Connect storefront to real database data.
-   Implement guest cart.
-   Implement secure COD order creation.
-   Implement order confirmation.
-   Implement stock validation and updates.

### Phase 5 --- Testing and refinement

-   Test all core workflows.
-   Test responsive layouts.
-   Check permissions and security.
-   Fix errors and polish the UI.

Do not stop after producing static screens or a frontend-only prototype.
Core features must work and persist in the database.

If Supabase credentials are unavailable, build the integration
structure, document the required environment variables, and clearly
state which setup steps still require credentials. Do not pretend that
external services have been configured.

------------------------------------------------------------------------

# 11. Required Testing Checklist

Test these workflows:

1.  Admin can log in securely.
2.  Admin can add, edit, and delete/archive a saree.
3.  Admin can upload multiple product images.
4.  Admin can create and manage categories.
5.  Admin can create and manage vendors.
6.  Admin can assign a vendor to a product.
7.  Guest can browse active products without logging in.
8.  Guest can search and filter sarees.
9.  Guest can add multiple products to cart.
10. Guest can update quantities and remove cart items.
11. Guest can place a COD order without registration.
12. Server validates phone, address, stock, prices, and totals.
13. Admin can view and update orders.
14. Historical order item prices remain unchanged after product edits.
15. Admin can update homepage banners and content.
16. Unauthorized users cannot access admin data or operations.
17. The website works properly on mobile, tablet, and desktop.

------------------------------------------------------------------------

# 12. Documentation and Delivery

Create a useful `README.md` containing:

- Project overview and technology stack
- Local setup instructions and required environment variables
- Supabase project setup and database migration instructions
- Storage bucket creation (`bunon-media`)
- Storage folder conventions (`products/`, `banners/`, `categories/`, `branding/`)
- Storage upload/read/delete RLS policy setup
- Next.js image hostname configuration for Supabase Storage
- Database RLS policy setup
- Admin account creation
- Development command
- Production build and deployment instructions

Use realistic sample saree data for initial development. Clearly
identify demo content so it can be replaced by the admin.

------------------------------------------------------------------------

# Final Acceptance Criteria

The finished project must be a working MVP for **Bunon (bunonnbd.com)**.

The most important outcomes are:

1.  A premium, elegant Bengali saree storefront that reflects Bunon's
    brand identity.
2.  A simple admin dashboard that can manage products, images,
    categories, vendors, orders, banners, and content.
3.  Guest checkout without customer login or registration.
4.  Reliable Cash on Delivery order placement.
5.  Secure admin access and appropriate database permissions.
6.  Simple, maintainable implementation without unnecessary complexity.

Make good design decisions independently where details are not
specified. Prioritize quality and completeness of the requested MVP over
adding extra features.

# NATPAVI BOUTIQUE — Luxury Women's Fashion E-Commerce Website

Full-stack e-commerce storefront and protected admin dashboard built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Firebase Cloud Firestore & Storage** (with local JSON fallback), **Razorpay server-verified checkout**, and **configurable WhatsApp ordering**.

## Official Logo Placement

Place the **exact original uploaded Natpavi Boutique logo file** (no recreation, cropping, recolouring, or distortion) at:

```
public/images/natpavi-logo.png
```

The `<BrandLogo />` component renders `/images/natpavi-logo.png` directly in both the header and footer using `object-contain` and `w-auto`, preserving its exact original aspect ratio. Until the file is added, a clean typographic wordmark displays gracefully as a temporary fallback.

## Brand Palette

- Emerald Green: `#064E3B`
- Deep Green: `#022C22`
- Metallic Gold: `#D4AF37`
- Champagne Gold: `#E8D5A3`
- Ivory: `#FFFDF7`
- White: `#FFFFFF`

## Getting Started Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Demo Data & Security Notes

- The catalog starts with **7 clearly marked demo products** (`isDemo: true`) across **7 categories** (`Sarees`, `Kurtis`, `Salwar Suits`, `Western Wear`, `Tops`, `Co-ord Sets`, `Accessories`).
- No real customer data, phone numbers, store address, or payment credentials are invented.
- Local demo storage persists cleanly to `data/store.json`. When connected to Firebase (via Firebase App Hosting or `FIREBASE_SERVICE_ACCOUNT_KEY`), catalog data, orders, customers, settings, and uploaded images persist automatically in **Cloud Firestore** and **Firebase Storage**.

## Environment Variables (`.env.example`)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for `sitemap.xml`, `robots.txt`, and OpenGraph metadata |
| `FIREBASE_PROJECT_ID` | Optional local Firebase project ID (auto-detected on App Hosting) |
| `FIREBASE_STORAGE_BUCKET` | Optional Firebase Storage bucket (defaults to `<project-id>.firebasestorage.app`) |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Service account JSON (or base64) for connecting locally to Firestore/Storage |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay key ID (`rzp_test_*` for test mode) |
| `RAZORPAY_KEY_SECRET` | Razorpay secret used for server-side HMAC-SHA256 verification |
| `ADMIN_SESSION_SECRET` | Secret string (32+ chars) for signing HttpOnly session cookies |
| `ADMIN_EMAIL` | Authorized admin email (default local demo: `admin@natpaviboutique.example`) |
| `ADMIN_PASSWORD` | Authorized admin password (set a strong password before deployment) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional default WhatsApp digits with country code (editable in Admin) |
| `NEXT_PUBLIC_BOUTIQUE_MAPS_EMBED_URL` | Optional Google Maps embed URL (editable in Admin) |

## Deployment (Firebase App Hosting & Custom Domain)

1. Push the project to a GitHub repository.
2. In the [Firebase Console](https://console.firebase.google.com), create/select your Firebase project (enable **Blaze** plan, **Cloud Firestore**, and **Firebase Storage**).
3. Deploy Firestore and Storage security rules (`firebase deploy --only firestore:rules,storage`).
4. In **App Hosting**, connect your GitHub repository (`apphosting.yaml` configures runtime scaling and env vars).
5. Set production secrets (`ADMIN_SESSION_SECRET`, `ADMIN_PASSWORD`, `RAZORPAY_KEY_SECRET`) via `firebase apphosting:secrets:set` and reference them in `apphosting.yaml`.
6. Under **App Hosting → Custom domains**, connect your domain, add the provided DNS `A` / `TXT` records at your domain registrar, and update `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com`.
7. Place the official logo at `public/images/natpavi-logo.png` and verify checkout, WhatsApp links, image uploads, and `/admin`.

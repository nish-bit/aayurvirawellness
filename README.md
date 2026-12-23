# Aayurvira Wellness — Website

A one-page, responsive landing site built with **HTML5, CSS3 and vanilla JavaScript**. Customer enquiries (full name, mobile number and complete address) are saved to **Google Sheets** through **Google Apps Script**. There are no frameworks, packages or build step.

The **layout follows the reference landing page** (neurokidplus.online) section by section, using Aayurvira's own branding and content. It copies none of their logo, product, photos, testimonials, doctor or medical claims.

```
aayuwelnnes/
├── index.html                  ← all sections, in the reference order
├── style.css                   ← reference-style design system + responsive rules
├── script.js                   ← interactions + CONFIG (Apps Script URL)
├── README.md
├── IMAGE-USAGE-REPORT.md       ← every image file audited: used / not used and why
├── screenshots/                ← full-page captures: desktop-1440.png, mobile-390.png
├── assets/  logo/ products/ ingredients/ banners/ testimonials/ icons/ other/
├── google-apps-script/Code.gs  ← enquiry backend (doPost)
└── WhatsApp Image … .jpeg      ← your 18 original files, untouched
```

---

## 1. Layout: how it maps to the reference

| # | Reference section | Aayurvira section | Visual treatment carried over |
|---|---|---|---|
| — | Nav: logo text + "AYURVEDIC WELLNESS" + orange ORDER NOW pill | Same | Serif wordmark with underline, orange pill CTA with cart icon |
| 1 | Full-width hero banner + offer strip | Hero banner + green strip with pill and CTA | Banner shown uncropped |
| 2 | "Problem" image cards (badge, title over image, icon row) | **Why Aayurvira** (4 brand reasons) | Green overlay, white "#1" badges, orange left border, icon row |
| 3 | "Solution": green pill, centred title, framed product, focus card | **Removed** (23 Dec 2026, at your request): product photo, "Product at a glance", Product 1 / Product 2 cards | — |
| 4 | "Journey": 4 support cards | **How it works** (order → ID → confirmation → delivery) | Round green icons, numbered cards |
| 5 | Ingredients on dark green, round photos | **What's inside Aayurvira?** | Orange top border, round photo, orange underline; swipe on mobile |
| 6 | "Doctor says" expert block | **Expert's view**: labelled placeholder | Only for a real, consenting practitioner |
| 7 | 4-step timeline | **Your Aayurvira routine** | Orange numbered dots on a dashed line |
| 8 | "Daily routine change" 6-photo grid | **Product gallery** (6 photos) | Same grid; before/after outcome claims dropped |
| 9 | How to use | **How to use** (morning / night cards) | Dosage from the label only |
| 10 | Urgency / offer | Removed (23 Dec 2026) | — |
| 11 | Dark-green order section, 3 tiles, orange-bordered form | Same section, now an **enquiry form** (Full name + Mobile number + Complete address → Submit) | Tiles marked Edit until you confirm delivery/payment/support |
| 12 | Certificates | **Quality & trust**: 4 document slots | Only real documents |
| 13 | Parent testimonials | **Customer reviews**: placeholder | Only genuine, consented reviews |
| 14 | FAQ on light green | Same | Orange +/− accordion |
| — | Footer on light green, fixed dark-green order bar | Footer kept; **order bar removed** along with every Order Now / Order This button | — |

Sections the reference uses that were **not** recreated: CP/DMD symptom checklists, the milestone "check", disease comparisons and before/after outcome photos. These are medical claims, and your brief rules them out.

---

## 1b. Images

See **[IMAGE-USAGE-REPORT.md](IMAGE-USAGE-REPORT.md)**.

**Update 23 Dec 2026:** the 4 photos in `assets/ingredients/` (`1.jpg`, `2.jpeg`, `3.jpg`, `images.jpg`) are now live in the Ingredients section. Their cards say "Ingredient 1–4" with a **Confirm** tag until you confirm the real ingredient names from your label. No hero folder exists yet, so the hero still shows its placeholder (see the report).

Earlier audit: all 18 supplied WhatsApp images are screenshots of the reference site showing another company's product (NeuroKid+/NeuroCure by Essenseveda Life), its customers and its medical claims. **None is used.** Every image slot shows a labelled placeholder naming the exact file it needs (for example `assets/banners/hero-banner.jpg`). Save your photo under that name and it appears automatically, with no code changes. Compress photos to under 300 KB each.

---

## 2. What you need to edit (missing information)

Nothing below was invented. Anything not supplied is marked with an orange **EDITABLE** tag on the page.

**Brand & legal**
- [ ] Logo file `assets/logo/aayurvira-logo.png` (and all photos listed in IMAGE-USAGE-REPORT.md)
- [ ] Brand story: founders, location, what guides you ("Why Aayurvira" lead text)
- [ ] Contact phone/WhatsApp, email, registered business address (footer)
- [ ] Legal business name for Terms; full Privacy, Terms, and Shipping & Returns text (the dialogs at the bottom of `index.html`)
- [ ] Your real domain: replace every `https://www.example.com` in the `<head>` of `index.html` (canonical + Open Graph)

**Product** (from the official label only)
- [ ] Product name(s), variants, pack size, MRP and selling price
- [ ] Short factual description
- [ ] The How-it-works confirmation and delivery steps (section 4)
- [ ] Confirm the ingredient name for each of the 4 ingredient photos, plus botanical names (section 5)
- [ ] Exact directions and dosage (sections 7 and 9)
- [ ] Payment methods and delivery timelines (FAQ 5–6, and the 3 tiles above the enquiry form)

**Trust & reviews**
- [ ] Only documents you actually hold: manufacturing licence, certifications, test reports, manufacturer name/address (section 12). If you have none, delete those cards; don't leave empty slots live.
- [ ] Genuine customer reviews, with each customer's permission (section 13). Until then, either keep the labelled placeholder or hide the section by adding `hidden` to `<section … id="reviews">`.

**Expert (section 6)**
- [ ] Only a real, qualified practitioner who has agreed in writing to be featured, or hide the section (add `hidden` to it).

**Offer**

---

## 3. Google Sheets setup

1. Go to **sheets.google.com** → create a blank spreadsheet → name it e.g. *Aayurvira Enquiries*.
2. Copy the spreadsheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/`**`1AbC…xyz`**`/edit`
3. You don't need to add headers; the script creates an **Enquiries** sheet with exactly these columns the first time it runs:

   `Full Name | Mobile Number | Complete Address | Submission Date`

   Mobile numbers are stored as text, so they keep all 10 digits.

   Dates are in IST (`yyyy-MM-dd HH:mm:ss`).

## 4. Apps Script deployment

1. In the spreadsheet: **Extensions → Apps Script**.
2. Delete the sample code, paste in all of `google-apps-script/Code.gs`, and save.
3. At the top of the file set `SPREADSHEET_ID` = the ID from step 3.2.
4. In the function dropdown choose **`setupSheet`** → **Run**. Google asks for permission: approve it with the Google account that owns the sheet. This creates the Enquiries tab with headers.
5. *(Optional)* Run **`testSubmission`** to write one TEST row, check it appears, then delete that row.
6. **Deploy → New deployment** → gear icon → **Web app**:
   - Description: `Aayurvira enquiries v1`
   - Execute as: **Me**
   - Who has access: **Anyone**. This is required so visitors' browsers can submit without signing in.
7. Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
8. In `script.js`, replace:
   ```js
   const GOOGLE_SCRIPT_URL = "PASTE_YOUR_DEPLOYED_APPS_SCRIPT_URL_HERE";
   ```
   with your URL. The site only sends the form once this looks like a real `https://script.google.com/macros/s/…/exec` URL.
9. Open the `/exec` URL in a browser. You should see `{"success":true,"service":"Aayurvira Wellness enquiries","status":"ok"}`.
10. **Submit a real test enquiry from the website** and confirm the row appears in the sheet. Until you've seen that row, treat the integration as not yet working.

**If you already deployed an earlier version** (the order form, or the name + address enquiry form): delete the old header row or start a fresh tab first, because the column order has changed. Then: paste the new `Code.gs` over it, then **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** (the URL stays the same). Run `setupSheet` once to create the new Enquiries tab; the old Orders tab is left untouched.

### How the frontend talks to Apps Script
The form `POST`s JSON (`name`, `mobile`, `address`, plus the hidden spam-check fields) with `Content-Type: text/plain`. That avoids a CORS preflight, which Apps Script can't answer. The browser shows success **only** when the server replies `{"success": true}`.

---

## 5. Spam protection & limitations

**Included:**
- **Honeypot field** (`website`), hidden from people. Bots that fill it are rejected.
- **Time-on-page check:** forms submitted within 3 seconds of page load are rejected.
- **Server-side validation:** name 2–80 characters (letters, spaces, `. ' -`), Indian mobile `^[6-9]\d{9}$` (`+91` or a leading `0` is stripped), address 10–300 characters, 3 KB max request. Any extra fields sent to the server are ignored; only name, mobile, address and date are stored.
- **Per-number limit:** at most 3 enquiries per mobile number per 10 minutes.
- **Duplicate guard:** the same name + mobile + address within 10 minutes isn't saved twice (server), and can't be re-sent after success (browser). The button is disabled while sending.
- **Flood cap:** at most 30 submissions per minute overall.
- **LockService** serialises writes so simultaneous submissions don't collide.
- **Formula-injection guard:** values starting with `= + - @` are stored as plain text.

**Limitations of a public Apps Script endpoint** (be aware before running ads or getting serious traffic):
- The `/exec` URL is public and visible in `script.js`. Anyone can POST to it directly, so the honeypot and timer stop simple bots, not a determined attacker.
- Mobile numbers aren't verified (no OTP), so fake or mistyped numbers are possible.
- Apps Script has daily quotas and is fairly slow (often 1–3 seconds per request). It's fine for small to moderate volumes.
- There's no real per-IP rate limiting (Apps Script can't see the client IP).

**Recommended before significant traffic:** add Google reCAPTCHA v3 or Cloudflare Turnstile (verify the token inside `doPost`), put a small proxy (e.g. a Cloudflare Worker) in front of the endpoint to rate-limit by IP, and set up an email notification or a daily review of new enquiries.

---

## 6. Running it locally

Double-clicking `index.html` works in most browsers. To test it the way it will run online, serve the folder:

```powershell
python -m http.server 5510
```
Then open http://localhost:5510. A launch config for Claude's preview pane is also included at `.claude/launch.json`.

**Hosting:** this is a static site. Upload the folder to Netlify, Vercel, GitHub Pages, Cloudflare Pages or any web host. Leave the WhatsApp screenshots out of the upload.

---

## 7. Testing report

### Mobile number added to the form (23 Dec 2026)

| Area | Test | Result |
|---|---|---|
| Form fields | Full name, Mobile number (with +91 prefix), Complete address; button "Submit" | ✅ Pass |
| Mobile input | `+91 98765-43210` and `098765 43210` both become `9876543210`; `5123456789` rejected with a clear message; empty submit flags all 3 fields | ✅ Pass |
| Submission (mocked endpoint) | Payload = `name`, `mobile`, `address` + spam-check fields; 2 rapid clicks → 1 request; success message, form clears | ✅ Pass |
| `Code.gs` (mocked Google services) | Row = Full Name, Mobile Number (as text), Complete Address, Submission Date; rejects missing/invalid mobile; accepts +91 format; 4th enquiry from the same number in 10 min refused | ✅ Pass |
| Layout | No horizontal overflow at 390 and 1440 px | ✅ Pass |

### Product sections removed (23 Dec 2026)

| Area | Test | Result |
|---|---|---|
| Removed | "Meet Aayurvira" section (main product photo, Product at a glance, Product 1, Product 2), header Order Now, hero-strip Order Now, footer "Order Now" link, fixed bottom order bar | ✅ Gone |
| Page text | No "Order Now" or "Order This" anywhere; 0 product cards | ✅ Pass |
| Links | Nav and footer "Products" links removed; 0 broken `#` links; the only `#order` link left is the offer card's "Yes, I want it" | ✅ Pass |
| Spacing | "How it works" now has the mint background so sections still alternate with no empty gap; hero strip text centred | ✅ Pass |
| Kept | Hero (placeholder), Ingredients with your 4 photos, all other sections, 2-field enquiry form, Google Sheets backend (unchanged) | ✅ Pass |
| Responsive | No horizontal overflow at 360, 390, 768, 1024, 1440 px; mobile menu works | ✅ Pass |
| Console | No JavaScript errors | ✅ Pass |

### Image + form update (23 Dec 2026)

| Area | Test | Result |
|---|---|---|
| Ingredient images | `1.jpg`, `2.jpeg`, `3.jpg`, `images.jpg` all load (no 404); shown round with `object-fit: cover` (cropped to a circle, never stretched); descriptive alt text; hover lifts the card and gently zooms the photo | ✅ Pass |
| Old references | The old `ingredient-1…4.jpg` placeholders are fully replaced; no other old ingredient or hero path remains | ✅ Pass |
| Hero | No hero folder was supplied; the hero keeps its labelled placeholder (`assets/banners/hero-banner.jpg`) | ⚠️ Waiting for your photo |
| Enquiry form | Only **Full name** + **Complete address**; button reads **Submit**; empty submit flags both fields | ✅ Pass |
| Submission (mocked endpoint) | "Submitting…" state; 3 rapid clicks → 1 request; network error and server error keep the typed details; success message, then the form clears; identical re-send blocked; payload = `name`, `address`, `website`, `elapsedMs` only | ✅ Pass |
| `Code.gs` (mocked Google services) | Writes exactly `Full Name, Complete Address, Submission Date`; rejects short address, invalid name, honeypot, too-fast; duplicate not re-saved; `=HYPERLINK(…)` stored as text; extra fields like mobile/price ignored | ✅ Pass |
| Navigation / FAQ / menu | All anchors resolve; mobile menu opens and closes; FAQ answer updated for the new form | ✅ Pass |
| Responsive | No horizontal overflow at 360, 390, 768, 1024, 1440 px; ingredient photos stay perfectly round; 4 columns on desktop, 2×2 on tablet, swipe on mobile | ✅ Pass |
| Console | No JavaScript errors; only 404s for photo slots not yet supplied (each shows a labelled placeholder) | ✅ Expected |
| **Google Sheets (live)** | **Not tested: needs your spreadsheet ID and deployed Web App URL (§3–4) and a real test submission** | ⏳ Pending you |

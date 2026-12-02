# E-Loyalty Card — Frontend Plan

## 1. Routes & Pages (Next.js App Router)
1. `/` — Luxury Landing & Quick Demo / Portal Selector (Customer, Cashier PWA, Owner Dashboard)
2. `/c/[slug]` — **Customer Loyalty Card** (No login required):
   - WhatsApp number entry & validation (`08xx` / `+628xx`)
   - Digital Loyalty Card (Glassmorphism / Metallic Navy + Soft Gold gradient)
   - Stamp Tracker Grid (1–10+ animated stamps with pop/shimmer on realtime update)
   - Circular Progress Ring toward next reward
   - Unique Customer QR Code (`qrcode.react`)
   - Tiered Rewards list + Transaction History
   - Realtime updates via Supabase Realtime (with polling fallback)
3. `/cashier` — **Cashier PWA** (Mobile-first, installable):
   - Business slug + Branch selector + 6-digit PIN pad login
   - Bottom Navigation: `Scan QR`, `Tukar Hadiah`, `Riwayat`
   - Live Camera QR Scanner (`html5-qrcode`) with Auto-Stamp (default menu) + Menu override dropdown
   - Fallback: Upload/Photo QR & Manual WhatsApp input
   - Anti-double-stamp cooldown alert + 5-minute **Undo** button on recent transactions
   - Redeem tab: scan customer QR -> show eligible/locked rewards -> confirm redeem
4. `/owner` — **Owner Dashboard**:
   - Login / Register + Onboarding wizard with **8 Business Templates**
   - Overview Analytics (Total Customers, Stamps/Redeems chart, Top Menus, Busiest Branches)
   - **Perlu Disapa** (>30 days inactive list + one-click `wa.me` greeting)
   - **Kustomisasi Kartu** (Logo upload, Navy/Beige/Gold or custom colors, layout, stamp icon)
   - **Hadiah & Menu** (Tiered rewards CRUD, default menu toggle)
   - **Cabang & Kasir** (Multi-branch CRUD, Cashier 6-digit PIN management)
   - **Export & Arsip** (Download `.xlsx` report + Archive transactions > 12 months)
   - Light / Dark Mode toggle

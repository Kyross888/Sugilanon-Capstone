# Luna's POS — PWA Setup Guide
## "Ilonggo Legacy Since 1967" 🍜

---

## ✅ What's New — PWA Features

Your POS is now a **Progressive Web App** installable on any device:

| Feature | Detail |
|---|---|
| 📱 Install on phone/tablet | Works like a native app — no App Store needed |
| 🔌 Offline support | Shows offline page + queues orders when disconnected |
| ⚡ Fast loading | Shell assets cached locally after first visit |
| 🔔 Push notifications | Low-stock alerts (after setup) |
| 🔄 Background sync | Offline orders auto-submit when reconnected |
| 🏠 Home screen icon | Luna's logo as the app icon |

---

## ⚙️ Step-by-Step Setup

### 1. Database — freesqldatabase.com

Your `db.php` is already configured with:
- **Host:** `sql12.freesqldatabase.com`
- **Database:** `sql12823569`
- **User:** `sql12823569`
- **Password:** `ht66dlsm4h`
- **Port:** `3306`

**Create the tables:**
1. Go to https://www.phpmyadmin.co/
2. Log in with the credentials above
3. Click the **SQL** tab
4. Open `schema.sql`, copy everything, paste and click **Go**

---

### 2. Web Hosting — Upload your files

Since you're using a free remote DB, you need a PHP web host. Options:

#### Option A: InfinityFree (free, recommended)
1. Sign up at https://infinityfree.com
2. Create a new account → go to **File Manager** or use FTP
3. Upload the entire `lunas_pwa/` folder contents to `htdocs/`
4. Your app will be at: `https://yourdomain.epizy.com/login.html`

#### Option B: 000webhost (free)
1. Sign up at https://www.000webhost.com
2. Upload via File Manager to `public_html/`

#### Option C: Localhost (XAMPP/Laragon for testing)
1. Copy to `C:\xampp\htdocs\lunas_pwa\`
2. Visit: `http://localhost/lunas_pwa/login.html`
3. **Note:** PWA install only works on HTTPS in production

---

### 3. HTTPS Required for PWA Install

For the "Install App" button to appear, the site **must be served over HTTPS**.
- InfinityFree and 000webhost both provide free SSL
- On localhost, PWA install is simulated — use Chrome DevTools > Application > Manifest to test

---

### 4. Install the App (Android / iPhone)

**Android (Chrome):**
1. Open your site in Chrome
2. A banner will appear at the bottom → tap **Install**
3. Or tap the ⋮ menu → **Add to Home Screen**

**iPhone (Safari):**
1. Open your site in Safari
2. Tap the **Share** button (box with arrow)
3. Scroll down → **Add to Home Screen**
4. Tap **Add**

**Desktop (Chrome/Edge):**
1. Click the install icon (➕) in the address bar
2. Or go to ⋮ menu → **Install Luna's POS**

---

## 🔐 Default Login

| Field | Value |
|---|---|
| Email | `admin@lunas.com` |
| Password | `admin123` |
| Role | **Admin** |

⚠️ **Change this password immediately after first login!**

---

## 📁 File Structure

```
lunas_pwa/
├── 📄 manifest.json        ← PWA manifest (name, icons, colors)
├── 📄 sw.js                ← Service Worker (offline + sync)
├── 📄 offline.html         ← Shown when no connection + no cache
├── 📄 favicon.ico          ← Browser tab icon
├── 📄 db.php               ← DB connection (already configured)
├── 📄 schema.sql           ← Run once in phpMyAdmin
├── 📄 .htaccess            ← Apache security rules
│
├── 📄 login.html           ← Entry point
├── 📄 register.html
├── 📄 forgot_password.html
├── 📄 dashboard.html
├── 📄 admin.html
├── 📄 pos_terminal.html    ← Cashier screen
├── 📄 inventory.html
├── 📄 salesreport.html
├── 📄 customer.html
├── 📄 analytics.html
├── 📄 settings.html
│
├── api/
│   ├── auth.php
│   ├── products.php
│   ├── orders.php
│   ├── dashboard.php
│   ├── sales_report.php
│   ├── customers.php
│   ├── admin_stats.php
│   └── forgot_password.php
│
├── js/
│   ├── api.js              ← API helper
│   └── pwa.js              ← PWA registration + install banner
│
└── icons/
    ├── icon-72x72.png
    ├── icon-96x96.png
    ├── icon-128x128.png
    ├── icon-144x144.png
    ├── icon-152x152.png
    ├── icon-192x192.png
    ├── icon-384x384.png
    ├── icon-512x512.png
    └── apple-touch-icon.png
```

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| "Database connection failed" | freesqldatabase.com has a daily connection limit. Wait and retry. |
| Install button not showing | Site must be on HTTPS. Check Chrome DevTools > Application. |
| Offline page appears | Normal — means service worker is running. Go online and reload. |
| API 403 error | Ensure `.htaccess` is uploaded and Apache `mod_rewrite` is enabled |
| Images not showing | Upload your `img/` folder to the host's file manager |
| Session not persisting | Enable PHP sessions; check `php.ini` on your host |

---

## 📌 Important Notes

1. **freesqldatabase.com** has a **5MB storage limit** and **max 20 connections**.
   For production with many branches, consider upgrading to a paid DB.

2. The **Semaphore SMS** key in `api/forgot_password.php` still needs to be configured
   for password reset via SMS to work. Sign up at https://semaphore.co

3. Product **images** — the seeded products use icon fallbacks (Font Awesome).
   Upload actual images via the Inventory page and they'll save to `img/`.

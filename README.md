# Timetable Management System — Live Online

This is a school timetable management app (teachers, subjects, classes, timetable generator) hosted on **GitHub Pages**, with data persistence via **localStorage** and optional **Google Sheets** integration via **Google Apps Script**.

## 🌐 Live Site

Your app is live at: **https://kandenuwaratamil-sys.github.io/timetable-app/**

## What you get

| File | Purpose |
|------|---------|
| `index.html` | Admin login page (entry point) |
| `dashboard.html` | Timetable management dashboard (login-protected) |
| `app.js` | Timetable logic; saves data to localStorage + optional Google Sheets |
| `styles.css` | Styling |
| `login.js` | Admin login validation |
| `Code.gs` | Google Apps Script backend (optional, for Google Sheets storage) |
| `timetable-backup-2026-09-10.json` | Sample backup file |

## Step 1: Access the Live Site

1. Open: **https://kandenuwaratamil-sys.github.io/timetable-app/**
2. You'll see the Admin Login page

## Step 2: Admin Login

Default credentials (change them in `login.js`):
- **Username:** `admin`
- **Password:** `admin123`

After signing in, you're redirected to the dashboard (`dashboard.html`). Use the **Logout** button to return to the login screen.

## Step 3: Data Storage (How it works)

### Option A: localStorage (Default — Works Immediately ✅)
- Every change (teachers, subjects, classes, timetable, settings) is saved to your browser's **localStorage**
- Data persists across browser sessions on the same device
- Tested and working on the live site

### Option B: Google Sheets (Optional — Manual Setup Required)
For true online data storage that syncs across all devices, set up Google Sheets + Google Apps Script:

1. **Create a Google Sheet** — copy its ID from the URL (`.../d/<SHEET_ID>/edit`)
2. **Open Apps Script** — go to https://script.google.com/ → New project
3. **Paste Code.gs** — replace `YOUR_SPREADSHEET_ID` with your actual Sheet ID
4. **Deploy as Web App** — Deploy → New deployment → Web App:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. **Copy the deployment URL** (ends in `/exec`)
6. **Update `app.js`** — set `CONFIG.API_URL` and `CONFIG.USE_API = true`
7. **Push to GitHub** — GitHub Pages will auto-deploy

Your data will appear in sheets: `Classes`, `Subjects`, `Teachers`, `Timetables`, `Settings`, `ActivityLog`.

> ⚠️ **Note:** Google Apps Script web apps may have CORS restrictions when called from GitHub Pages. If the API doesn't work, data still saves to localStorage and the app remains fully functional. You can also use **Export All Data** / **Import Data** from Settings to manually backup/restore JSON files.

## Step 4: Admin Credentials Security

⚠️ The login credentials are stored in `login.js` (client-side). Change them in `login.js`:
```js
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'admin123'
};
```

For sensitive data, consider using proper server-side authentication.

## Features

- ✅ Admin login with session protection
- ✅ Teacher management (add, edit, delete)
- ✅ Subject management with colors and teacher assignments
- ✅ Class management with sections and rooms
- ✅ Timetable creation (by class or by teacher)
- ✅ Auto-generate timetable
- ✅ Period limits configuration
- ✅ School settings (name, academic year, time slots)
- ✅ Export/Import data (JSON backup)
- ✅ Activity log
- ✅ Print timetable
- ✅ Data persists in localStorage
- 🔄 Optional Google Sheets integration (see Step 3)

## GitHub Repository

https://github.com/kandenuwaratamil-sys/timetable-app

All changes pushed to GitHub are automatically deployed via GitHub Pages.
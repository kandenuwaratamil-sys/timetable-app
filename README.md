# Timetable Management System — Live Online with Google Sheets

This is a school timetable management app (teachers, subjects, classes, timetable generator) hosted on **GitHub Pages**, with all data stored live in a **Google Sheet** via **Google Apps Script**.

## What you get
- `index.html` — Admin login page (entry point)
- `dashboard.html` — Timetable management dashboard (protected by login)
- `app.js` — App logic; saves every change to Google Sheets (and keeps a localStorage backup)
- `styles.css` — Styles
- `login.js` — Admin login logic
- `Code.gs` — Google Apps Script backend (deploy this as a web app)
- `timetable-backup-2026-09-10.json` — Sample backup file

## Step 1: Publish the website on GitHub Pages

1. Create a new repository on GitHub (e.g. `timetable-app`), set it to **Public**.
2. Upload all files from this folder to the repository (`index.html`, `dashboard.html`, `app.js`, `styles.css`, `login.js`, `README.md`, etc.).
3. In GitHub, go to **Settings → Pages**.
4. Under "Build and deployment", set **Source** to **Deploy from a branch**, branch `main` (or `master`), folder `/ (root)`.
5. Click **Save**. Your site will be live at:
   `https://<your-username>.github.io/timetable-app/`

> **Note:** GitHub Pages hosts the *code* (static files). It cannot receive data writes from the browser. That's why live data is stored in Google Sheets (Step 2).

## Step 2: Set up live data storage (Google Sheets + Apps Script)

1. Create a new Google Sheet (any name). Copy its ID from the URL:
   `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit` → the `<SHEET_ID>` part.
2. Go to https://script.google.com/ → **New project**.
3. Delete the default code and paste the contents of `Code.gs`.
4. Replace `YOUR_SPREADSHEET_ID` with your actual Sheet ID.
5. **Deploy:** Click **Deploy → New deployment** → Select type **Web App**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Click **Deploy**. Copy the **Deployment URL** (ends in `/exec`).
7. Open `app.js` and update the `CONFIG` block:

```js
const CONFIG = {
    API_URL: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
    USE_API: true,
    LOCAL_KEY: 'timetableApp'
};
```

8. Save and push `app.js` to GitHub. Now every change you make in the timetable app is saved live to your Google Sheet, and loads automatically when you open the site.

Your data will appear in separate sheets: `Classes`, `Subjects`, `Teachers`, `Timetables`, `Settings`, `ActivityLog`.

## Step 3: Admin login

Open your GitHub Pages URL. You land on `index.html` (login).

Default credentials (change them in `login.js`):
- **Username:** `admin`
- **Password:** `admin123`

After signing in you are redirected to `dashboard.html` (the timetable app). Use the **Logout** button in the top bar to return to the login screen.

> ⚠️ Security note: The login credentials are currently stored in `login.js` (client-side). This is fine for a small school admin tool, but for sensitive data use proper server-side authentication.

## How data stays "live"
- Every `saveData()` call in `app.js` POSTs the full state to the Apps Script web app, which writes it to Google Sheets.
- On load, `loadData()` fetches from Google Sheets; if the API isn't configured, it falls back to `localStorage` so the app still works offline.
- You can also **Export All Data** (downloads JSON) and **Import Data** (uploads JSON) from the Settings page.

## Files at a glance
| File | Purpose |
|------|---------|
| `index.html` | Admin login page (site entry) |
| `dashboard.html` | Timetable dashboard (login-protected) |
| `app.js` | Timetable logic + online save/load |
| `styles.css` | Styling |
| `login.js` | Login validation |
| `Code.gs` | Google Apps Script backend (deploy to web app) |

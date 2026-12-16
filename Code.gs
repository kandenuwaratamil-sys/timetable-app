// ============================================================================
// GOOGLE APPS SCRIPT BACKEND — Timetable Management System
// ============================================================================
// Sheet (data storage, target):
//   https://docs.google.com/spreadsheets/d/1oR9XzAe4OUxKR-VPkP_BKYIfG2cHuGabEx_V19gGcAc/edit?usp=sharing
// Recommended: sign in to Apps Script / deploy as the Google account that owns this Sheet
// (e.g. kandenuwaratamil@gmail.com). Deploy as Web App: Execute as Me, Who has access: Anyone.
//
// HOW TO DEPLOY:
// 1. Go to https://script.google.com/ → New project (under the correct Google account)
// 2. Paste this code (SPREADSHEET_ID already set below)
// 3. Deploy → New deployment → Web app (Execute as: Me, Access: Anyone)
// 4. Copy the deployment URL (.../macros/s/.../exec)
// 5. Put it in app.js → CONFIG.API_URL and set CONFIG.USE_API = true
// ============================================================================

const SPREADSHEET_ID = '1oR9XzAe4OUxKR-VPkP_BKYIfG2cHuGabEx_V19gGcAc'; // kandenuwaratamil@gmail.com sheet

const SHEET = {
    CLASSES: 'Classes',
    SUBJECTS: 'Subjects',
    TEACHERS: 'Teachers',
    TIMETABLES: 'Timetables',
    SETTINGS: 'Settings',
    ACTIVITY: 'ActivityLog'
};

function doGet(e) {
    try {
        checkConfig();
        const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
        const data = {
            classes: readSheet(ss, SHEET.CLASSES, ['id', 'name', 'section', 'capacity', 'room']),
            subjects: readSheet(ss, SHEET.SUBJECTS, ['id', 'code', 'name', 'duration', 'color']),
            teachers: readSheet(ss, SHEET.TEACHERS, ['id', 'name', 'email', 'phone', 'subjects', 'assignedClass'], ['subjects']),
            timetables: readTimetables(ss),
            settings: readSettings(ss),
            activityLog: readSheet(ss, SHEET.ACTIVITY, ['time', 'message'])
        };
        return jsonResponse(data);
    } catch (err) {
        return jsonResponse({ error: err.toString() }, 500);
    }
}

function doPost(e) {
    try {
        checkConfig();
        const data = JSON.parse(e.postData.contents);
        const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
        writeSheet(ss, SHEET.CLASSES, data.classes || [], ['id', 'name', 'section', 'capacity', 'room']);
        writeSheet(ss, SHEET.SUBJECTS, data.subjects || [], ['id', 'code', 'name', 'duration', 'color']);
        writeSheet(ss, SHEET.TEACHERS, data.teachers || [], ['id', 'name', 'email', 'phone', 'subjects', 'assignedClass'], ['subjects']);
        writeTimetables(ss, data.timetables || {});
        writeSettings(ss, data.settings || {});
        writeSheet(ss, SHEET.ACTIVITY, data.activityLog || [], ['time', 'message']);
        return jsonResponse({ success: true, savedAt: new Date().toISOString() });
    } catch (err) {
        return jsonResponse({ error: err.toString() }, 500);
    }
}

function doOptions() {
    return jsonResponse({});
}

function checkConfig() {
    if (!SPREADSHEET_ID || SPREADSHEET_ID === 'YOUR_SPREADSHEET_ID') {
        throw new Error('Set SPREADSHEET_ID in Code.gs and create the Google Sheet first.');
    }
}

function jsonResponse(obj, code) {
    const output = ContentService.createTextOutput(JSON.stringify(obj))
        .setMimeType(ContentService.MimeType.JSON);
    if (code) output.setStatusCode(code);
    return output.setHeaders({
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
}

/* ---------- generic sheet read/write ---------- */

function readSheet(ss, name, columns, arrayColumns = []) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) return [];
    const range = sheet.getDataRange();
    if (range.getNumRows() <= 1) return [];
    const values = range.getValues();
    const rows = [];
    for (let i = 1; i < values.length; i++) {
        const row = {};
        columns.forEach((col, c) => {
            let val = values[i][c];
            if (arrayColumns.includes(col) && typeof val === 'string') {
                try { val = JSON.parse(val); } catch { val = []; }
            }
            row[col] = val;
        });
        rows.push(row);
    }
    return rows;
}

function writeSheet(ss, name, rows, columns, arrayColumns = []) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) sheet = ss.insertSheet(name);
    sheet.clear();
    sheet.appendRow(columns);
    if (rows && rows.length) {
        const data = rows.map(r => columns.map(c => {
            const v = r[c];
            if (v === undefined || v === null) return '';
            if (arrayColumns.includes(c)) return JSON.stringify(v);
            if (typeof v === 'object') return JSON.stringify(v);
            return v;
        }));
        sheet.getRange(2, 1, data.length, columns.length).setValues(data);
    }
}

/* ---------- timetables (nested object → flat sheet rows) ---------- */

function readTimetables(ss) {
    let sheet = ss.getSheetByName(SHEET.TIMETABLES);
    if (!sheet) return {};
    const range = sheet.getDataRange();
    if (range.getNumRows() <= 1) return {};
    const values = range.getValues();
    const tt = {};
    for (let i = 1; i < values.length; i++) {
        const classId = String(values[i][0]);
        const day = String(values[i][1]);
        const period = String(values[i][2]);
        if (!tt[classId]) tt[classId] = {};
        if (!tt[classId][day]) tt[classId][day] = {};
        tt[classId][day][period] = {
            subjectId: String(values[i][3] || ''),
            teacherId: String(values[i][4] || '')
        };
    }
    return tt;
}

function writeTimetables(ss, timetables) {
    let sheet = ss.getSheetByName(SHEET.TIMETABLES);
    if (!sheet) sheet = ss.insertSheet(SHEET.TIMETABLES);
    sheet.clear();
    sheet.appendRow(['classId', 'day', 'period', 'subjectId', 'teacherId']);
    const rows = [];
    for (const classId of Object.keys(timetables || {})) {
        const days = timetables[classId] || {};
        for (const day of Object.keys(days)) {
            const periods = days[day] || {};
            for (const period of Object.keys(periods)) {
                const slot = periods[period];
                if (slot && slot.subjectId) {
                    rows.push([classId, day, period, slot.subjectId || '', slot.teacherId || '']);
                }
            }
        }
    }
    if (rows.length) {
        sheet.getRange(2, 1, rows.length, 5).setValues(rows);
    }
}

/* ---------- settings (key/value, types preserved via JSON) ---------- */

function readSettings(ss) {
    const rows = readSheet(ss, SHEET.SETTINGS, ['key', 'value']);
    const settings = {};
    rows.forEach(r => {
        try { settings[r.key] = JSON.parse(r.value); } catch { settings[r.key] = r.value; }
    });
    return settings;
}

function writeSettings(ss, settings) {
    let sheet = ss.getSheetByName(SHEET.SETTINGS);
    if (!sheet) sheet = ss.insertSheet(SHEET.SETTINGS);
    sheet.clear();
    sheet.appendRow(['key', 'value']);
    const rows = Object.entries(settings || {}).map(([k, v]) => [k, JSON.stringify(v)]);
    if (rows.length) {
        sheet.getRange(2, 1, rows.length, 2).setValues(rows);
    }
}

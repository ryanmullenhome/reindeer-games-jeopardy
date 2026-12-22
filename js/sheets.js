/**
 * Google Sheets Performance Logger & CSV Exporter
 *
 * Sends student answers & accuracy rows directly to a Google Sheet via a free
 * Google Apps Script Web App webhook (works seamlessly from GitHub Pages!).
 * Also provides a 1-click CSV download backup ready to import into Google Sheets.
 */
window.ReindeerSheets = (function () {
  const URL_STORAGE_KEY = "reindeer_games_gsheets_url";
  const AUTO_LOG_KEY = "reindeer_games_gsheets_autolog";

  function getWebhookUrl() {
    try {
      const saved = localStorage.getItem(URL_STORAGE_KEY);
      if (saved !== null) return saved.trim();
    } catch (_) {}
    return ((window.REINDEER_CONFIG && window.REINDEER_CONFIG.googleSheetsWebhookUrl) || "").trim();
  }

  function saveWebhookUrl(url) {
    const cleaned = String(url || "").trim();
    try {
      localStorage.setItem(URL_STORAGE_KEY, cleaned);
    } catch (_) {}
    return cleaned;
  }

  function isAutoLogEnabled() {
    try {
      const saved = localStorage.getItem(AUTO_LOG_KEY);
      if (saved === "false") return false;
    } catch (_) {}
    return true;
  }

  function setAutoLogEnabled(val) {
    try {
      localStorage.setItem(AUTO_LOG_KEY, val ? "true" : "false");
    } catch (_) {}
  }

  /**
   * Sends an array of response records (and/or summary rows) to the Google Apps Script webhook.
   * Uses text/plain + no-cors to avoid Google Apps Script 302 CORS preflight blocks on GitHub Pages.
   */
  async function sendPayload(payload) {
    const url = getWebhookUrl();
    if (!url) {
      return { ok: false, reason: "no-url" };
    }
    try {
      await fetch(url, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, reason: err && err.message ? err.message : "network-error" };
    }
  }

  async function logQuestionResponses(roomCode, questionMeta, rows) {
    if (!rows || !rows.length) return { ok: true, count: 0 };
    const formatted = rows.map((r) => ({
      timestamp: new Date(r.submittedAt || Date.now()).toISOString(),
      roomCode: roomCode,
      category: questionMeta.category.title,
      points: questionMeta.question.points,
      questionId: questionMeta.question.id,
      studentName: r.studentName || "Student",
      teamName: r.teamName || "No Team",
      studentAnswer: r.answer || "",
      officialAnswer: questionMeta.question.plainAnswer || questionMeta.question.answer,
      status: r.grade === "correct" ? "Correct" : (r.grade === "incorrect" ? "Incorrect" : "Unreviewed"),
      score: r.grade === "correct" ? 1 : 0
    }));
    const res = await sendPayload({ type: "responses", rows: formatted });
    return Object.assign(res, { count: formatted.length });
  }

  async function logSessionSummary(roomCode, summaryRows) {
    if (!summaryRows || !summaryRows.length) return { ok: true, count: 0 };
    const res = await sendPayload({
      type: "summary",
      roomCode: roomCode,
      timestamp: new Date().toISOString(),
      rows: summaryRows
    });
    return Object.assign(res, { count: summaryRows.length });
  }

  async function sendTestRow(roomCode) {
    return sendPayload({
      type: "responses",
      rows: [{
        timestamp: new Date().toISOString(),
        roomCode: roomCode || "TEST",
        category: "Connection Test",
        points: 0,
        questionId: "test",
        studentName: "Teacher Test",
        teamName: "North Pole",
        studentAnswer: "Connected!",
        officialAnswer: "Connected!",
        status: "Correct",
        score: 1
      }]
    });
  }

  /**
   * Downloads a clean Google-Sheets-ready CSV file of all recorded responses in this session.
   */
  function downloadCsv(roomCode, allRecords) {
    const headers = [
      "Timestamp",
      "Room Code",
      "Category",
      "Points",
      "Question ID",
      "Student Name",
      "Team",
      "Student Answer",
      "Official Answer",
      "Result",
      "Score (1/0)"
    ];

    const esc = (v) => {
      const s = String(v == null ? "" : v);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };

    const lines = [headers.map(esc).join(",")];
    for (const r of allRecords) {
      lines.push([
        new Date(r.submittedAt || Date.now()).toLocaleString(),
        roomCode,
        r.categoryTitle,
        r.points,
        r.questionId,
        r.studentName,
        r.teamName,
        r.answer,
        r.officialAnswer,
        r.grade === "correct" ? "Correct" : (r.grade === "incorrect" ? "Incorrect" : "Unreviewed"),
        r.grade === "correct" ? 1 : 0
      ].map(esc).join(","));
    }

    const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reindeer-games-${(roomCode || "session").toLowerCase()}-results.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const APPS_SCRIPT_CODE = `// Paste into Code.gs (Google Sheets -> Extensions -> Apps Script)
// Deploy -> New deployment -> Web app -> Execute as: Me | Who has access: Anyone
function doGet() {
  return ContentService.createTextOutput("Reindeer Games Google Sheets Logger is LIVE!")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var data = JSON.parse(e.postData.contents);

  if (data.type === "summary") {
    var sumSheet = ss.getSheetByName("Session Summary") || ss.insertSheet("Session Summary");
    if (sumSheet.getLastRow() === 0) {
      sumSheet.appendRow(["Timestamp", "Room Code", "Student Name", "Team", "Attempted", "Correct", "Accuracy (%)", "Team Score"]);
      sumSheet.getRange(1, 1, 1, 8).setFontWeight("bold");
    }
    (data.rows || []).forEach(function(r) {
      sumSheet.appendRow([
        data.timestamp || new Date().toISOString(),
        data.roomCode || "",
        r.studentName || "",
        r.teamName || "",
        r.attempted || 0,
        r.correct || 0,
        r.accuracy || 0,
        r.teamScore || 0
      ]);
    });
  } else {
    var sheet = ss.getSheetByName("Responses") || ss.insertSheet("Responses");
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Room Code", "Category", "Points", "Question ID", "Student Name", "Team", "Student Answer", "Official Answer", "Result", "Score"]);
      sheet.getRange(1, 1, 1, 11).setFontWeight("bold");
    }
    (data.rows || []).forEach(function(r) {
      sheet.appendRow([
        r.timestamp || new Date().toISOString(),
        r.roomCode || "",
        r.category || "",
        r.points || 0,
        r.questionId || "",
        r.studentName || "",
        r.teamName || "",
        r.studentAnswer || "",
        r.officialAnswer || "",
        r.status || "Unreviewed",
        r.score || 0
      ]);
    });
  }

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

  return {
    getWebhookUrl,
    saveWebhookUrl,
    isAutoLogEnabled,
    setAutoLogEnabled,
    logQuestionResponses,
    logSessionSummary,
    sendTestRow,
    downloadCsv,
    APPS_SCRIPT_CODE
  };
})();

// Google Apps Script اختياري لربط المنصة بـ Google Sheets
// 1) أنشئ Google Sheet جديدًا
// 2) Extensions > Apps Script
// 3) الصق هذا الكود وضع SHEET_ID
// 4) Deploy > New deployment > Web app
// 5) Who has access: Anyone
// 6) انسخ الرابط وضعه في APPS_SCRIPT_URL داخل script.js

const SHEET_ID = 'PUT_YOUR_GOOGLE_SHEET_ID_HERE';
const SHEET_NAME = 'Requests';

function doPost(e) {
  const data = JSON.parse(e.postData.contents || '{}');
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(['رقم الوصل','تاريخ الإرسال','اللقب','الاسم','تاريخ الميلاد','رقم التسجيل','رقم التعريف','الهاتف','البريد','القسم','التخصص','المستوى','آخر سنة','نوع الطلب','استفاد سابقا','سنة الاستفادة','الأسباب','المبررات','رابط الوثائق']);
  }
  sh.appendRow([data.receipt,data.createdAt,data.lastName,data.firstName,data.birthDate,data.matricule,data.nin,data.phone,data.email,data.department,data.speciality,data.level,data.lastYear,data.requestType,data.previousReintegration,data.previousYear,data.reasons,data.justification,data.docsLink]);
  return ContentService.createTextOutput(JSON.stringify({ok:true})).setMimeType(ContentService.MimeType.JSON);
}

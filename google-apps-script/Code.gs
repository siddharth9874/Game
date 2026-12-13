const SPREADSHEET_ID = '1bJFr1dv3YkRwiNHe4JbBLqsT_81_sXiYcnn15wjCkG4';

function doPost(event) {
  const properties = PropertiesService.getScriptProperties();

  const payload = JSON.parse(event.postData.contents);
  const workspace = typeof payload.workspace === 'string' ? payload.workspace.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim() : '';

  if (
    workspace.length === 0 ||
    workspace.length > 120 ||
    email.length === 0 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new Error('Invalid submission.');
  }

  const sheetName = properties.getProperty('SHEET_NAME') || 'Sheet1';
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Workspace', 'Email']);
  } else {
    const headers = sheet.getRange(1, 1, 1, 2).getValues()[0];
    if (headers[0] !== 'Workspace' || headers[1] !== 'Email') {
      throw new Error('The configured tab must have Workspace and Email in its first two header cells.');
    }
  }

  sheet.appendRow([asPlainText(workspace), asPlainText(email)]);

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}

function asPlainText(value) {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}

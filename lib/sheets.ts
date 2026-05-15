import { google } from 'googleapis'

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets']

function getAuth() {
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
  return new google.auth.JWT(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    undefined,
    privateKey,
    SCOPES
  )
}

export async function appendTicketToSheet(ticket: {
  name: string
  email: string
  phone: string
  type: string
  id: string
  date: string
}) {
  const auth = getAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  const sheetId = process.env.GOOGLE_SHEET_ID!

  // Ensure header row exists
  const header = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: 'Sheet1!A1:F1',
  })

  if (!header.data.values || header.data.values.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: 'Sheet1!A1:F1',
      valueInputOption: 'RAW',
      requestBody: {
        values: [['Name', 'Email', 'Phone', 'Ticket Type', 'Ticket ID', 'Date Registered']],
      },
    })
  }

  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: 'Sheet1!A:F',
    valueInputOption: 'RAW',
    requestBody: {
      values: [[ticket.name, ticket.email, ticket.phone, ticket.type, ticket.id, ticket.date]],
    },
  })
}

export async function getAllTickets() {
  const auth = getAuth()
  const sheets = google.sheets({ version: 'v4', auth })
  const sheetId = process.env.GOOGLE_SHEET_ID!

  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: 'Sheet1!A:F',
  })

  const rows = res.data.values || []
  if (rows.length <= 1) return []

  const [, ...data] = rows
  return data.map((row) => ({
    name: row[0] || '',
    email: row[1] || '',
    phone: row[2] || '',
    type: row[3] || '',
    id: row[4] || '',
    date: row[5] || '',
  }))
}

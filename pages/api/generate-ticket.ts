import type { NextApiRequest, NextApiResponse } from 'next'
import { v4 as uuidv4 } from 'uuid'
import QRCode from 'qrcode'
import { appendTicketToSheet } from '../../lib/sheets'
import { sendTicketEmail } from '../../lib/email'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { name, email, phone, type } = req.body

  if (!name || !email || !type) {
    return res.status(400).json({ error: 'Name, email, and ticket type are required.' })
  }

  const id = 'TKT-' + uuidv4().split('-')[0].toUpperCase()
  const date = new Date().toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric'
  })

  const qrPayload = JSON.stringify({ id, name, type, email })
  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 200,
    margin: 1,
    color: { dark: '#0D1B2A', light: '#ffffff' },
  })

  const ticket = { name, email, phone: phone || '', type, id, date, qrDataUrl }

  try {
    await appendTicketToSheet(ticket)
  } catch (err) {
    console.error('Sheets error:', err)
    return res.status(500).json({ error: 'Failed to save ticket to Google Sheets.' })
  }

  try {
    await sendTicketEmail(ticket)
  } catch (err) {
    console.error('Email error:', err)
    return res.status(500).json({ error: 'Ticket saved but email failed to send.' })
  }

  return res.status(200).json({ success: true, ticket: { id, name, email, phone, type, date, qrDataUrl } })
}

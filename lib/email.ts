import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendTicketEmail(ticket: {
  name: string
  email: string
  phone: string
  type: string
  id: string
  date: string
  qrDataUrl: string
}) {
  const typeColors: Record<string, string> = {
    Regular: '#4A5568',
    VIP: '#C9A84C',
    'Table for 10': '#2B6CB0',
    'All Star': '#6B21A8',
  }
  const accentColor = typeColors[ticket.type] || '#C9A84C'

  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'tickets@resend.dev',
    to: ticket.email,
    subject: `Your Ticket – ESUMSA Dinner & Awards Night 2025`,
    html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F4F1EB;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EB;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:#0D1B2A;padding:32px 40px;text-align:center;">
            <p style="margin:0 0 4px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#8B6E2E;font-weight:500;">ESUMSA Faculty of Clinical Medicine</p>
            <h1 style="margin:0;font-size:28px;color:#E8C97A;font-weight:700;letter-spacing:0.02em;">Dinner &amp; Awards Night</h1>
            <p style="margin:8px 0 0;font-size:14px;color:rgba(255,255,255,0.45);">2025 &nbsp;·&nbsp; Parklane Hotel, Enugu</p>
          </td>
        </tr>

        <!-- Greeting -->
        <tr>
          <td style="padding:32px 40px 0;">
            <p style="margin:0;font-size:16px;color:#1A202C;">Dear <strong>${ticket.name}</strong>,</p>
            <p style="margin:12px 0 0;font-size:15px;color:#4A5568;line-height:1.7;">
              Your registration is confirmed! Please find your event ticket below. Present the QR code at the entrance on the night of the event.
            </p>
          </td>
        </tr>

        <!-- Ticket block -->
        <tr>
          <td style="padding:24px 40px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="border:1.5px solid ${accentColor};border-radius:12px;overflow:hidden;">
              <!-- Ticket top -->
              <tr>
                <td style="background:#0D1B2A;padding:20px 24px;">
                  <p style="margin:0 0 6px;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:#8B6E2E;">Event Ticket</p>
                  <p style="margin:0;font-size:22px;color:#E8C97A;font-weight:700;">${ticket.name}</p>
                </td>
                <td style="background:#0D1B2A;padding:20px 24px;text-align:right;vertical-align:top;">
                  <span style="display:inline-block;padding:4px 14px;border-radius:20px;border:1px solid rgba(201,168,76,0.4);font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#E8C97A;">${ticket.type}</span>
                </td>
              </tr>
              <!-- Divider -->
              <tr><td colspan="2" style="padding:0 24px;"><hr style="border:none;border-top:1px dashed rgba(201,168,76,0.3);margin:0;"></td></tr>
              <!-- Ticket bottom -->
              <tr>
                <td style="padding:20px 24px;vertical-align:middle;">
                  <table cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="padding-right:24px;">
                        <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#A0AEC0;">Email</p>
                        <p style="margin:4px 0 0;font-size:13px;color:#1A202C;font-weight:500;">${ticket.email}</p>
                      </td>
                      ${ticket.phone ? `<td>
                        <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#A0AEC0;">Phone</p>
                        <p style="margin:4px 0 0;font-size:13px;color:#1A202C;font-weight:500;">${ticket.phone}</p>
                      </td>` : ''}
                    </tr>
                    <tr>
                      <td colspan="2" style="padding-top:12px;">
                        <p style="margin:0;font-size:11px;color:#A0AEC0;font-family:monospace;letter-spacing:0.04em;">${ticket.id} &nbsp;·&nbsp; ${ticket.date}</p>
                      </td>
                    </tr>
                  </table>
                </td>
                <td style="padding:20px 24px;text-align:right;vertical-align:middle;">
                  <img src="${ticket.qrDataUrl}" width="90" height="90" alt="QR Code" style="display:block;border-radius:6px;margin-left:auto;">
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Details -->
        <tr>
          <td style="padding:0 40px 24px;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F5EF;border-radius:10px;padding:20px;">
              <tr>
                <td width="33%" style="text-align:center;">
                  <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#A0AEC0;">Venue</p>
                  <p style="margin:4px 0 0;font-size:13px;font-weight:600;color:#1A202C;">Parklane Hotel</p>
                  <p style="margin:2px 0 0;font-size:12px;color:#718096;">Enugu, Nigeria</p>
                </td>
                <td width="33%" style="text-align:center;border-left:1px solid #E2D9C8;border-right:1px solid #E2D9C8;">
                  <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#A0AEC0;">Dress Code</p>
                  <p style="margin:4px 0 0;font-size:13px;font-weight:600;color:#1A202C;">Black Tie</p>
                  <p style="margin:2px 0 0;font-size:12px;color:#718096;">Formal Attire</p>
                </td>
                <td width="33%" style="text-align:center;">
                  <p style="margin:0;font-size:10px;text-transform:uppercase;letter-spacing:0.06em;color:#A0AEC0;">Organiser</p>
                  <p style="margin:4px 0 0;font-size:13px;font-weight:600;color:#1A202C;">ESUMSA</p>
                  <p style="margin:2px 0 0;font-size:12px;color:#718096;">2027 Class</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Note -->
        <tr>
          <td style="padding:0 40px 32px;">
            <p style="margin:0;font-size:13px;color:#718096;line-height:1.7;text-align:center;">
              Please keep this email safe and present the QR code at the entrance.<br>
              For enquiries, contact the ESUMSA LOC team.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#0D1B2A;padding:20px 40px;text-align:center;">
            <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.3);">ESUMSA Dinner &amp; Awards Night 2025 &nbsp;·&nbsp; Enugu State University of Medical Sciences</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`,
  })
}

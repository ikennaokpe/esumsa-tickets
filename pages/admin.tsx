import { useState } from 'react'
import Head from 'next/head'
import Nav from '../components/Nav'
import styles from '../styles/Admin.module.css'

type Ticket = {
  id: string
  name: string
  email: string
  phone: string
  type: string
  date: string
  qrDataUrl: string
}

export default function AdminPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [type, setType] = useState('Regular')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [ticketCount, setTicketCount] = useState(0)

  async function handleGenerate() {
    if (!name.trim() || !email.trim()) {
      setError('Please enter at least a name and email address.')
      return
    }
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const res = await fetch('/api/generate-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, type }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong.')
      setTicket(data.ticket)
      setTicketCount(c => c + 1)
      setSuccess(`Ticket generated and sent to ${email}.`)
      setName(''); setEmail(''); setPhone('')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to generate ticket.')
    } finally {
      setLoading(false)
    }
  }

  const typeColor: Record<string, string> = {
    Regular: '#4A5568',
    VIP: '#C9A84C',
    'Table for 10': '#2B6CB0',
    'All Star': '#6B21A8',
  }

  return (
    <>
      <Head>
        <title>Admin Portal – ESUMSA Dinner &amp; Awards Night</title>
      </Head>
      <Nav />

      <div className={styles.hero}>
        <h1>Ticket Registration Portal</h1>
        <p>Generate branded tickets, email guests instantly, and keep entry records organized in one place.</p>
        <div className={styles.badges}>
          <span className={styles.badge}>Event Access</span>
          <span className={styles.badge}>Admin Control</span>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Form card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="6" width="20" height="12" rx="2"/>
                <path d="M2 10h20M6 14h.01M10 14h4"/>
              </svg>
            </div>
            <div>
              <h2>Generate Ticket</h2>
              <p>Fill in the guest details below and issue a ticket instantly.</p>
            </div>
          </div>
          <div className={styles.cardBody}>
            {error && <div className={styles.errorBar}>{error}</div>}
            {success && <div className={styles.successBar}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
              {success}
            </div>}

            <div className={styles.field}>
              <label>Full Name</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Chisom Okonkwo" />
            </div>
            <div className={styles.field}>
              <label>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="guest@example.com" />
            </div>
            <div className={styles.field}>
              <label>Phone Number</label>
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+234 801 234 5678" />
            </div>
            <div className={styles.field}>
              <label>Ticket Type</label>
              <select value={type} onChange={e => setType(e.target.value)}>
                <option>Regular</option>
                <option>VIP</option>
                <option>Table for 10</option>
                <option>All Star</option>
              </select>
            </div>

            <button className={styles.btnGenerate} onClick={handleGenerate} disabled={loading}>
              {loading ? (
                <><span className={styles.spinner} /> Generating...</>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.06 6.06l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  Generate &amp; Send Ticket
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preview card */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="5" height="5"/><rect x="16" y="3" width="5" height="5"/>
                <rect x="3" y="16" width="5" height="5"/><path d="M21 16h-3v3M21 21v.01M16 16v.01M16 21h3"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <h2>Ticket Preview</h2>
              <p>Generated ticket details and QR code appear here.</p>
            </div>
            {ticketCount > 0 && (
              <span className={styles.countBadge}>{ticketCount} ticket{ticketCount !== 1 ? 's' : ''}</span>
            )}
          </div>
          <div className={styles.cardBody}>
            {!ticket ? (
              <div className={styles.previewEmpty}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity={0.25}>
                  <rect x="2" y="6" width="20" height="12" rx="2"/><path d="M2 10h20"/>
                </svg>
                <p>Submit a guest record to preview the generated QR code and ticket details.</p>
              </div>
            ) : (
              <div className={styles.ticketPreview}>
                <div className={styles.ticketTop}>
                  <div>
                    <div className={styles.ticketEvent}>ESUMSA Dinner &amp; Awards Night 2025</div>
                    <div className={styles.ticketName}>{ticket.name}</div>
                  </div>
                  <span className={styles.typeBadge} style={{ borderColor: typeColor[ticket.type] + '60', color: typeColor[ticket.type] }}>
                    {ticket.type}
                  </span>
                </div>
                <div className={styles.ticketDivider} />
                <div className={styles.ticketBottom}>
                  <div className={styles.ticketMeta}>
                    <div className={styles.metaRow}>
                      <div className={styles.metaItem}><label>Email</label><p>{ticket.email}</p></div>
                      {ticket.phone && <div className={styles.metaItem}><label>Phone</label><p>{ticket.phone}</p></div>}
                    </div>
                    <div className={styles.ticketId}>{ticket.id} · Parklane Hotel, Enugu · {ticket.date}</div>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ticket.qrDataUrl} alt="QR Code" width={80} height={80} style={{ borderRadius: 4, flexShrink: 0 }} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

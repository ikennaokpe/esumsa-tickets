import { useState, useEffect, useRef } from 'react'
import Head from 'next/head'
import Nav from '../components/Nav'
import styles from '../styles/Scan.module.css'

type Ticket = {
  id: string
  name: string
  email: string
  phone: string
  type: string
  date: string
}

type LogEntry = {
  name: string
  type: string
  status: 'valid' | 'invalid'
  time: string
  reason?: string
}

type ScanResult =
  | { status: 'valid'; ticket: Ticket }
  | { status: 'invalid'; reason: string }
  | null

export default function ScanPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [usedIds, setUsedIds] = useState<Set<string>>(new Set())
  const [log, setLog] = useState<LogEntry[]>([])
  const [result, setResult] = useState<ScanResult>(null)
  const [manualInput, setManualInput] = useState('')
  const [cameraOn, setCameraOn] = useState(false)
  const [loadingTickets, setLoadingTickets] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const validCount = log.filter(l => l.status === 'valid').length
  const invalidCount = log.filter(l => l.status === 'invalid').length

  useEffect(() => {
    fetchTickets()
  }, [])

  async function fetchTickets() {
    try {
      const res = await fetch('/api/get-tickets')
      const data = await res.json()
      setTickets(data.tickets || [])
    } catch {
      console.error('Failed to fetch tickets')
    } finally {
      setLoadingTickets(false)
    }
  }

  function processResult(ticket: Ticket | null, reason?: string) {
    const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    if (ticket) {
      setUsedIds(prev => new Set([...prev, ticket.id]))
      setResult({ status: 'valid', ticket })
      setLog(prev => [{ name: ticket.name, type: ticket.type, status: 'valid', time: now }, ...prev])
    } else {
      setResult({ status: 'invalid', reason: reason || 'Ticket not recognised.' })
      setLog(prev => [{ name: 'Unknown', type: '—', status: 'invalid', time: now, reason }, ...prev])
    }
  }

  function handleManualLookup() {
    const val = manualInput.trim().toUpperCase()
    if (!val) return

    const found = tickets.find(
      t => t.id.toUpperCase() === val || t.name.toUpperCase().includes(val)
    )

    if (!found) {
      processResult(null, `No ticket found matching "${manualInput}".`)
    } else if (usedIds.has(found.id)) {
      processResult(null, `Ticket ${found.id} has already been used for entry.`)
    } else {
      processResult(found)
    }
    setManualInput('')
  }

  async function toggleCamera() {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach(t => t.stop())
      streamRef.current = null
      if (videoRef.current) videoRef.current.srcObject = null
      setCameraOn(false)
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
        setCameraOn(true)
      } catch {
        alert('Camera access was denied. Use the manual lookup or simulate a scan instead.')
      }
    }
  }

  function simulateScan() {
    if (tickets.length === 0) {
      processResult(null, 'No tickets registered yet. Generate tickets in the Admin Portal first.')
      return
    }
    const unused = tickets.filter(t => !usedIds.has(t.id))
    if (unused.length === 0) {
      processResult(null, 'All registered tickets have already been scanned.')
      return
    }
    const pick = unused[Math.floor(Math.random() * unused.length)]
    processResult(pick)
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
        <title>Entry Scanner – ESUMSA Dinner &amp; Awards Night</title>
      </Head>
      <Nav />

      <div className={styles.hero}>
        <div>
          <h1>Scan Guest Ticket</h1>
          <p>Verify tickets instantly at the venue entrance using the QR code on each guest ticket.</p>
        </div>
        <div className={styles.stats}>
          <div className={styles.statPill}>
            <div className={styles.statNum}>{log.length}</div>
            <div className={styles.statLbl}>Scanned</div>
          </div>
          <div className={styles.statPill}>
            <div className={styles.statNum} style={{ color: '#6EE7B7' }}>{validCount}</div>
            <div className={styles.statLbl}>Valid</div>
          </div>
          <div className={styles.statPill}>
            <div className={styles.statNum} style={{ color: '#FCA5A5' }}>{invalidCount}</div>
            <div className={styles.statLbl}>Invalid</div>
          </div>
          <div className={styles.statPill}>
            <div className={styles.statNum}>{loadingTickets ? '…' : tickets.length}</div>
            <div className={styles.statLbl}>Registered</div>
          </div>
        </div>
      </div>

      <div className={styles.body}>
        {/* Scanner card */}
        <div className={styles.scannerCard}>
          <div className={styles.scannerTop}>
            <div>
              <h2>Scanner Console</h2>
              <p>Open the camera and scan each ticket for instant access validation.</p>
            </div>
            <div className={styles.scanStatus}>
              <div className={`${styles.statusDot} ${cameraOn ? styles.active : ''}`} />
              <span>{cameraOn ? 'Camera active' : 'Camera off'}</span>
            </div>
          </div>

          <div className={styles.viewport}>
            <video ref={videoRef} autoPlay playsInline muted className={styles.video} />
            {!cameraOn && (
              <div className={styles.overlay}>
                <div className={styles.scanFrame} />
                <p className={styles.scanHint}>
                  Tap the scanner controls to open the camera, then point the device at the QR code on the guest ticket.
                </p>
              </div>
            )}
          </div>

          <div className={styles.scanActions}>
            <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={toggleCamera}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {cameraOn
                  ? <><line x1="1" y1="1" x2="23" y2="23"/><path d="M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3m3-3h6l2 3h4a2 2 0 0 1 2 2v9.34"/></>
                  : <><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></>
                }
              </svg>
              {cameraOn ? 'Stop Camera' : 'Open Camera'}
            </button>
            <button className={`${styles.btn} ${styles.btnSecondary}`} onClick={simulateScan}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Simulate Scan
            </button>
          </div>
        </div>

        {/* Manual lookup */}
        <div className={styles.manualRow}>
          <input
            type="text"
            value={manualInput}
            onChange={e => setManualInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleManualLookup()}
            placeholder="Enter ticket ID (e.g. TKT-A3F8K2) or guest name to verify manually…"
            className={styles.manualInput}
          />
          <button className={styles.manualBtn} onClick={handleManualLookup}>Verify</button>
          <button className={styles.manualBtn} style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)' }} onClick={fetchTickets} title="Refresh ticket list">
            ↻
          </button>
        </div>

        {/* Result */}
        {result && result.status === 'valid' && (
          <div className={styles.resultValid}>
            <div className={styles.resultHeader}>
              <div className={`${styles.resultIcon} ${styles.iconValid}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5"/>
                </svg>
              </div>
              <div>
                <div className={styles.resultName}>{result.ticket.name}</div>
                <div className={styles.resultSub}>Entry Approved</div>
              </div>
            </div>
            <div className={styles.resultDetails}>
              <div className={styles.detailItem}>
                <label>Ticket Type</label>
                <p style={{ color: typeColor[result.ticket.type] || 'inherit' }}>{result.ticket.type}</p>
              </div>
              {result.ticket.phone && (
                <div className={styles.detailItem}><label>Phone</label><p>{result.ticket.phone}</p></div>
              )}
              <div className={styles.detailItem}><label>Ticket ID</label><p>{result.ticket.id}</p></div>
              <div className={styles.detailItem}><label>Registered</label><p>{result.ticket.date}</p></div>
            </div>
          </div>
        )}

        {result && result.status === 'invalid' && (
          <div className={styles.resultInvalid}>
            <div className={styles.resultHeader}>
              <div className={`${styles.resultIcon} ${styles.iconInvalid}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </div>
              <div>
                <div className={styles.resultName}>Entry Denied</div>
                <div className={styles.resultSub}>{result.reason}</div>
              </div>
            </div>
          </div>
        )}

        {/* Entry Log */}
        <div className={styles.logCard}>
          <div className={styles.logHeader}>
            <h3>Entry Log</h3>
            <span>{log.length} scan{log.length !== 1 ? 's' : ''}</span>
          </div>
          {log.length === 0 ? (
            <div className={styles.logEmpty}>No scans recorded yet. Start scanning tickets to see activity here.</div>
          ) : (
            <div className={styles.logList}>
              {log.map((entry, i) => (
                <div key={i} className={styles.logItem}>
                  <div className={`${styles.logDot} ${entry.status === 'valid' ? styles.dotValid : styles.dotInvalid}`} />
                  <div className={styles.logName}>{entry.name}</div>
                  <div className={styles.logType}>{entry.type}</div>
                  <div className={styles.logTime}>{entry.time}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

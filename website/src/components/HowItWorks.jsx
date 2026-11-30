
import Reveal from './Reveal'
import './HowItWorks.css'

const STEPS = [
  {
    n: '01',
    tint: 'cyan',
    title: 'The Windows Host gets ready',
    body: 'The Electron Host captures the Windows desktop and connects to the signaling server. The server generates a six-character pairing code, which the Host displays for the Android client.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="3" width="14" height="9.5" rx="1.2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6.5 15.5h5M9 12.5v3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    n: '02',
    tint: 'pink',
    title: 'Both devices find each other',
    body: 'The Android client enters the pairing code. The signaling server pairs the devices and coordinates the WebRTC offer, answer, ICE candidates and connection configuration.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="4" cy="9" r="2" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="14" cy="9" r="2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6.3 8.1 L11.7 5.4M6.3 9.9 L11.7 12.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    n: '03',
    tint: 'amber',
    title: 'WebRTC carries the session',
    body: 'The Windows screen is streamed to Android over WebRTC. Devices establish a direct path when possible, or use the configured TURN relay when network conditions require it. A DataChannel carries remote-control commands in the opposite direction.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3 6h12M3 12h12M6 3l-3 3 3 3M12 9l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    n: '04',
    tint: 'violet',
    title: 'Android controls the Windows desktop',
    body: 'Touch gestures and keyboard input are sent through the DataChannel. The Windows Host processes those commands and performs the corresponding mouse and keyboard actions on the desktop.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3 2.5 L15 8 L9.2 9.7 L7.4 15.5 Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    ),
  },
]

function HowItWorks() {
  return (
    <section id="how-it-works">
      <div className="container">
        <Reveal className="section-head" as="div">
          <span className="section-kicker mono">section · 03</span>
          <h2>From a pairing code to remote control</h2>
          <p>
            Four stages connect your phone to a Windows desktop:
            pairing, signaling, WebRTC communication and remote input.
          </p>
        </Reveal>

        <Reveal className="arch-overview" as="div">
          <div className="arch-overview__row">
            <div className="arch-overview__node">
              <span className="arch-overview__dot arch-overview__dot--cyan" />
              <span className="mono">Android client</span>
            </div>

            <div className="arch-overview__link">
              <span className="arch-overview__link-line" />
              <span className="mono arch-overview__link-label">
                signaling + WebRTC
              </span>
              <span className="arch-overview__link-line" />
            </div>

            <div className="arch-overview__node">
              <span className="arch-overview__dot arch-overview__dot--amber" />
              <span className="mono">Windows host</span>
            </div>
          </div>

          <p className="arch-overview__caption">
            The signaling server coordinates pairing and WebRTC setup.
            Once connected, screen media travels from the Windows Host
            to Android, while control commands travel back through a
            WebRTC DataChannel. TURN provides a relay path when a direct
            connection cannot be established.
          </p>
        </Reveal>

        <span className="arch-overview__detail-label mono">
          the connection flow
        </span>

        <ol className="steps">
          {STEPS.map((step, index) => (
            <Reveal
              as="li"
              className="steps__item"
              key={step.n}
              delay={index * 70}
            >
              <div className={`steps__marker steps__marker--${step.tint}`}>
                <span className="steps__icon">{step.icon}</span>
              </div>

              <div className="steps__content">
                <span className="steps__n mono">{step.n}</span>
                <h3 className="steps__title">{step.title}</h3>
                <p className="steps__body">{step.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

export default HowItWorks

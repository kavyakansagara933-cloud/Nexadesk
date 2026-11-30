
import Reveal from './Reveal'
import { handleSpotlightMove } from '../lib/spotlight'
import './Features.css'

const FEATURES = [
  {
    tint: 'pink',
    title: 'Adaptive WebRTC connectivity',
    body: 'The signaling server coordinates pairing and connection setup. WebRTC uses a direct peer-to-peer path when possible, with Metered TURN relay support when network conditions require it.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <circle cx="5" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="15" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7.5 10h5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="1.5 2" />
      </svg>
    ),
  },
  {
    tint: 'violet',
    title: 'Screen and control, one connection',
    body: 'The Windows Host streams its desktop to the client while a WebRTC DataChannel carries mouse, touch and keyboard commands back to the host.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M4 7.5 L16 7.5 M13 4.5 L16 7.5 L13 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 13 L4 13 M7 10 L4 13 L7 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    tint: 'cyan',
    title: 'Designed for Android control',
    body: 'Use your phone like a trackpad. Move the cursor, click, drag, scroll with two fingers and type using the Android keyboard and shortcut controls.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <rect x="3" y="3.5" width="14" height="10" rx="1.2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7.5 16.5h5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="10" cy="8.5" r="1.6" fill="currentColor" />
      </svg>
    ),
  },
]

function Features() {
  return (
    <section className="features">
      <div className="container">
        <Reveal className="section-head" as="div">
          <span className="section-kicker mono">section · 02</span>
          <h2>Remote control, built around WebRTC</h2>
          <p>
            A Windows desktop, an Android client and a connection designed
            to work across different networks — without putting the screen
            stream through the signaling server.
          </p>
        </Reveal>

        <div className="features__grid">
          {FEATURES.map((feature, index) => (
            <Reveal
              className={`feature-card accent-top spotlight feature-card--${feature.tint}`}
              key={feature.title}
              delay={index * 90}
              as="div"
              onMouseMove={handleSpotlightMove}
            >
              <span className="feature-card__icon">{feature.icon}</span>
              <h3 className="feature-card__title">{feature.title}</h3>
              <p className="feature-card__body">{feature.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Features

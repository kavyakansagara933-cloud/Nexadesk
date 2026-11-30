
import Reveal from './Reveal'
import { handleSpotlightMove } from '../lib/spotlight'
import './Status.css'

const WORKING = [
  'Six-character pairing between Windows Host and Android Client',
  'WebRTC offer, answer and ICE candidate exchange',
  'Live Windows screen streaming to Android',
  'Remote cursor movement and mouse clicks',
  'Right-click, double-click and drag-and-drop',
  'Two-finger scrolling and Android keyboard input',
  'Keyboard shortcuts with Ctrl, Alt and Shift',
  'STUN connectivity and Metered TURN relay support',
]

const NOT_INCLUDED = [
  'Audio streaming',
  'Clipboard synchronization',
  'File transfer between devices',
]

function Status() {
  return (
    <section id="status" className="status">
      <div className="container">
        <Reveal className="section-head" as="div">
          <span className="section-kicker mono">section · 04</span>
          <h2>Where NexaDesk stands</h2>
          <p>
            The core remote desktop workflow is implemented:
            connect a Windows machine, pair an Android device,
            view the screen and control it remotely. Here is what
            the current build includes and what remains outside
            its scope.
          </p>
        </Reveal>

        <div className="status__grid">
          <Reveal
            className="status__panel accent-top spotlight status__panel--live"
            as="div"
            onMouseMove={handleSpotlightMove}
          >
            <h3 className="status__group-title">
              <span className="status__dot status__dot--live" />
              Working in the current build
            </h3>

            <ul className="status__list">
              {WORKING.map((item) => (
                <li key={item}>
                  <svg
                    className="status__icon"
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                  >
                    <path
                      d="M2.5 7.2 L5.6 10.3 L11.5 3.8"
                      stroke="var(--connected)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal
            className="status__panel accent-top spotlight"
            as="div"
            delay={90}
            onMouseMove={handleSpotlightMove}
          >
            <h3 className="status__group-title">
              <span className="status__dot status__dot--pending" />
              Not included yet
            </h3>

            <ul className="status__list status__list--pending">
              {NOT_INCLUDED.map((item) => (
                <li key={item}>
                  <span className="status__icon status__icon--ring" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export default Status

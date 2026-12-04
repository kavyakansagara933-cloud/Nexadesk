
import { useState } from 'react'
import Reveal from './Reveal'
import {
  RELEASES_URL,
  WINDOWS_DOWNLOAD_URL,
  ANDROID_DOWNLOAD_URL,
  LATEST_RELEASE_VERSION,
  CLONE_COMMAND,
} from '../siteConfig'
import './CTA.css'

function CTA() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CLONE_COMMAND)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard API may be unavailable. The command remains selectable.
    }
  }

  return (
    <section id="downloads" className="cta">
      <Reveal className="container cta__box" as="div">
        <div className="blob-field" aria-hidden="true">
          <span className="blob cta__blob cta__blob--pink" />
          <span className="blob cta__blob cta__blob--violet" />
        </div>

        <div className="cta__text">
          <h2 className="cta__title">
            One project. Every component. One repository.
          </h2>

          <p className="cta__sub">
            Explore the NexaDesk monorepo: the Windows Host, Android
            Client, Browser Test Client and WebSocket Signaling Server.
            Browse the implementation, follow its development or
            download the latest published applications.
          </p>

          <p className="cta__version">
            Current published release: <strong>{LATEST_RELEASE_VERSION}</strong>
          </p>

          <div className="clone-box mono">
            <span className="clone-box__prompt">$</span>

            <span className="clone-box__cmd">
              {CLONE_COMMAND}
            </span>

            <button
              className="clone-box__copy"
              onClick={handleCopy}
              aria-label={copied ? 'Clone command copied' : 'Copy clone command'}
              title={copied ? 'Copied' : 'Copy command'}
            >
              {copied ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M2.5 7.2 L5.6 10.3 L11.5 3.8"
                    stroke="var(--connected)"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect
                    x="4.5"
                    y="4.5"
                    width="8"
                    height="8"
                    rx="1"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M2.5 9.5V2.5a1 1 0 0 1 1-1h7"
                    stroke="currentColor"
                    strokeWidth="1.3"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="hero__actions cta__actions">
          <a className="btn btn--primary" href={WINDOWS_DOWNLOAD_URL}>
            Download for Windows
          </a>

          <a className="btn btn--ghost" href={ANDROID_DOWNLOAD_URL}>
            Download for Android
          </a>

          <a
            className="btn btn--ghost"
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
          >
            All releases
          </a>
        </div>
      </Reveal>
    </section>
  )
}

export default CTA

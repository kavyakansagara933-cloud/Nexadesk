
import {
  GITHUB_URL,
  RELEASES_URL,
  LATEST_RELEASE_URL,
} from '../siteConfig'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__row">
        <span className="footer__brand mono">NexaDesk</span>

        <p className="footer__note">
          A real-time remote desktop project, designed and built by Kavya.
        </p>

        <nav className="footer__links" aria-label="Footer navigation">
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>

          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
          >
            Releases
          </a>

          <a
            href={LATEST_RELEASE_URL}
            target="_blank"
            rel="noreferrer"
          >
            Latest version
          </a>
        </nav>
      </div>
    </footer>
  )
}

export default Footer

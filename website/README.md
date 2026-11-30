
# NexaDesk Website

The official website for **NexaDesk**, a real-time remote desktop system that connects a Windows PC to an Android device using WebRTC.

The website presents the platform, its architecture, technology stack, capabilities and published releases.

The website is part of the main NexaDesk monorepo. The actual remote desktop implementation is maintained alongside it.

## NexaDesk Platform

NexaDesk consists of four main components:

| Component | Description | Technology |
|---|---|---|
| Windows Host | Captures and streams the Windows desktop and executes remote input | Electron, Node.js |
| Android Client | Displays the desktop and provides touch and keyboard controls | React Native, TypeScript |
| Browser Test Client | Tests WebRTC connections with the Windows Host | HTML, JavaScript |
| Signaling Server | Handles pairing and WebRTC connection negotiation | Node.js, WebSocket |

### Core capabilities

- Six-character device pairing.
- Real-time Windows screen streaming.
- WebRTC peer-to-peer communication.
- STUN connectivity and Metered TURN relay support.
- Remote cursor movement and mouse controls.
- Left-click, right-click and double-click.
- Drag-and-drop and two-finger scrolling.
- Android keyboard input and modifier shortcuts.
- Resolution-independent mouse coordinates.

Audio streaming, clipboard synchronization and file transfer are not currently included.

## Technology Stack

### Website

- React 19
- Vite 8
- JavaScript and JSX
- Custom CSS design system
- Self-hosted static fonts
- CSS animations and transitions

### Remote Desktop Platform

- Electron and Node.js
- React Native and TypeScript
- WebRTC
- WebRTC DataChannel
- WebSocket signaling
- STUN and TURN
- Metered TURN integration
- Render deployment for the signaling server

## Website Structure

The website is located at `website/` in the main repository.

```text
website/
├── public/
├── src/
│   ├── assets/
│   │   └── fonts/
│   ├── components/
│   │   ├── Nav.jsx
│   │   ├── Hero.jsx
│   │   ├── Features.jsx
│   │   ├── HowItWorks.jsx
│   │   ├── SpecStrip.jsx
│   │   ├── Status.jsx
│   │   ├── CTA.jsx
│   │   ├── Footer.jsx
│   │   ├── Reveal.jsx
│   │   ├── CustomCursor.jsx
│   │   ├── CursorTrail.jsx
│   │   └── ScrollProgress.jsx
│   ├── lib/
│   ├── theme/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.css
│   ├── fonts.css
│   └── siteConfig.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Getting Started

### Prerequisites

- Node.js 22 or newer.
- npm.
- Git.

### 1. Clone the monorepo

```bash
git clone https://github.com/kavyakansagara933-cloud/Nexadesk.git
```

Navigate into the repository:

```bash
cd Nexadesk
```

### 2. Navigate to the website

```bash
cd website
```

### 3. Install dependencies

```bash
npm ci
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite, normally:

```text
http://localhost:5173/
```

### 5. Build for production

```bash
npm run build
```

The production output is generated in:

```text
website/dist/
```

### 6. Preview the production build

```bash
npm run preview
```

## GitHub Pages Deployment

The website is deployed using GitHub Actions from the main NexaDesk monorepo.

The workflow is located at:

```text
.github/workflows/deploy-website.yml
```

The workflow:

1. Checks out the NexaDesk monorepo.
2. Sets up Node.js.
3. Installs website dependencies from `website/package-lock.json`.
4. Builds the website from the `website/` directory.
5. Uses `/Nexadesk/` as the Vite base path.
6. Publishes `website/dist/` to GitHub Pages.

Deployment is triggered by pushes to `main` that change files under `website/` or the website deployment workflow. It can also be started manually using `workflow_dispatch`.

### GitHub Pages setup

In the NexaDesk repository:

1. Open **Settings → Pages**.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Check the Actions tab for the website deployment workflow.
4. Confirm that the deployment completes successfully.

The expected project-site URL is:

```text
https://kavyakansagara933-cloud.github.io/Nexadesk/
```

The URL is available once GitHub Pages has been enabled and the first deployment succeeds.

## Design System

The website uses a custom visual system rather than a UI framework.

### Typography

Four self-hosted font families are used:

- **Bricolage Grotesque:** Major headings and display typography.
- **Hanken Grotesk:** Body text and interface elements.
- **IBM Plex Mono:** Technical labels and metadata.
- **Instrument Serif:** Editorial accent typography.

Font files are stored in:

```text
src/assets/fonts/
```

### Visual design

- Graphite-inspired light and dark themes.
- Custom CSS design tokens.
- Responsive navigation.
- Animated hero section.
- Cursor interactions and scroll effects.
- Reveal-on-scroll transitions.
- Reduced-motion support.
- Theme persistence using local storage.

The dark theme is designed as a separate visual mode rather than a simple color inversion.

## Repository Links

**Main Repository**

https://github.com/kavyakansagara933-cloud/Nexadesk

**Releases and Downloads**

https://github.com/kavyakansagara933-cloud/Nexadesk/releases

**Latest Release**

https://github.com/kavyakansagara933-cloud/Nexadesk/releases/latest

## Development Notes

The website is a presentation and documentation layer for the NexaDesk platform. It does not itself establish remote desktop sessions.

The Windows Host, Android Client, Browser Test Client and Signaling Server contain the actual remote desktop implementation.

Website content should be kept consistent with the capabilities implemented and verified in those components.

---

**NexaDesk — Your desktop, wherever you are.**

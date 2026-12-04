// Central configuration for NexaDesk website links.

export const REPO_URL =
  'https://github.com/kavyakansagara933-cloud/Nexadesk'

export const GITHUB_URL = REPO_URL

export const RELEASES_URL = `${REPO_URL}/releases`

export const LATEST_RELEASE_URL = `${RELEASES_URL}/latest`

export const LATEST_RELEASE_VERSION = 'v1.0.0'

export const WINDOWS_DOWNLOAD_URL =
  `${RELEASES_URL}/download/${LATEST_RELEASE_VERSION}/NexaDesk.Host.Setup.1.0.0.exe`

export const ANDROID_DOWNLOAD_URL =
  `${RELEASES_URL}/download/${LATEST_RELEASE_VERSION}/app-release.apk`

export const CLONE_COMMAND = `git clone ${REPO_URL}.git`

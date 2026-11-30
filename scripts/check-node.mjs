/**
 * The build runs scripts/build-settings-page.ts directly, which needs Node.js
 * type stripping (22.18+, or 23.6+). Older versions fail with a cryptic
 * "Unknown file extension .ts", so say what to do instead.
 */
const [major, minor] = process.versions.node.split('.').map(Number)
const supported = major >= 24 || (major === 23 && minor >= 6) || (major === 22 && minor >= 18)

if (!supported) {
  console.error(
    `Building payload-all-in-one-accessibility needs Node.js 22.18 or newer (this is Node.js ${process.versions.node}).\n` +
      'Run `nvm use` in the plugin folder (Node.js version from .nvmrc) and try again.',
  )
  process.exit(1)
}

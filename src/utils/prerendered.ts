export const SITE_NAME = 'Haven Community'

/**
 * The web server can put a public page in index.html as plain HTML, readable
 * before (or without) JavaScript. While it is there, #app is hidden: call
 * this once the page is on screen, or won't be.
 */
export const showApp = () => document.getElementById('prerendered')?.remove()

/** What the server said about the page in <head> is only true for that page. */
export const forgetPrerenderedHead = () =>
    document.head.querySelectorAll('[data-prerendered]').forEach(element => element.remove())

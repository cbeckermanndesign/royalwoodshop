import { PassThrough } from 'node:stream'
import { createReadableStreamFromReadable } from '@react-router/node'
import { renderToPipeableStream } from 'react-dom/server'
import { ServerRouter, isRouteErrorResponse } from 'react-router'
import { isbot } from 'isbot'
import { BASE, INDEXING_ENABLED } from './seo'

const ABORT_DELAY = 10_000

/** As React Router's default, except for 404s. An unknown address is not a
 *  server error: it is answered below (a redirect, or a recorded 404), and
 *  logging each one would bury the real errors once old links arrive. */
export function handleError(error, { request }) {
  if (request.signal.aborted) return
  if (isRouteErrorResponse(error) && error.status === 404) return
  console.error(isRouteErrorResponse(error) && error.error ? error.error : error)
}

export default async function handleRequest(
  request, responseStatusCode, responseHeaders, routerContext,
) {
  // One address per page. The canonical form is lowercase with no trailing
  // slash. WordPress ended every address with a slash, so the old site's links
  // and Google's index are full of them. Capitals, from a typed or shared link,
  // would otherwise serve a second copy of the same page. Both are fixed here
  // in one 301. (A 404 is handled by the redirect lookup below instead.)
  const url = new URL(request.url)
  const { pathname, search } = url
  if (responseStatusCode < 400 && (request.method === 'GET' || request.method === 'HEAD')) {
    // Leading slashes collapsed too, so //example.com/ cannot become a
    // redirect to another site.
    const canonicalPath = ('/' + pathname.replace(/^\/+|\/+$/g, '')).replace(/[A-Z]/g, (c) => c.toLowerCase())
    // On the live site, the bare domain and plain http go to https://www in
    // the same single hop as the path fix. Behind the host's proxy the
    // protocol arrives in x-forwarded-proto. Other hosts (the Railway address)
    // are left alone, and nothing changes when indexing is off.
    if (INDEXING_ENABLED) {
      const host = request.headers.get('host') || url.host
      const proto = request.headers.get('x-forwarded-proto') || url.protocol.slice(0, -1)
      const bareDomain = host === 'royalwoodshop.com'
      if (bareDomain || proto !== 'https') {
        const target = bareDomain ? new URL(BASE).host : host
        return new Response(null, { status: 301, headers: { Location: `https://${target}${canonicalPath}${search}` } })
      }
    }
    if (canonicalPath !== pathname) {
      return new Response(null, { status: 301, headers: { Location: canonicalPath + search } })
    }
  }

  // A 404 may be an address from the old WordPress site: send it to the new
  // one, or record it so the gap in the redirect map shows up.
  if (responseStatusCode === 404) {
    const { redirectFor, articleSlashFor, goneFor, recordNotFound } = await import('./lib/redirects.server.js')
    const moved = (await redirectFor(request)) ?? (await articleSlashFor(request))
    if (moved) return moved
    // Old addresses with no new page answer 410, so search engines drop them.
    const gone = goneFor(request)
    if (gone) return gone
    recordNotFound(request)
  }
  return render(request, responseStatusCode, responseHeaders, routerContext)
}

function render(request, responseStatusCode, responseHeaders, routerContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false
    const userAgent = request.headers.get('user-agent')

    // Crawlers get the fully rendered document rather than a stream, so the
    // complete markup is present in the first response.
    const readyOption =
      (userAgent && isbot(userAgent)) || routerContext.isSpaMode
        ? 'onAllReady'
        : 'onShellReady'

    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={routerContext} url={request.url} abortDelay={ABORT_DELAY} />,
      {
        [readyOption]() {
          shellRendered = true
          const body = new PassThrough()
          responseHeaders.set('Content-Type', 'text/html')
          resolve(new Response(createReadableStreamFromReadable(body), {
            headers: responseHeaders,
            status: responseStatusCode,
          }))
          pipe(body)
        },
        onShellError(error) { reject(error) },
        onError(error) {
          responseStatusCode = 500
          if (shellRendered) console.error(error)
        },
      },
    )
    setTimeout(abort, ABORT_DELAY)
  })
}

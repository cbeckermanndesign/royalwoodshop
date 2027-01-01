import { PassThrough } from 'node:stream'
import { createReadableStreamFromReadable } from '@react-router/node'
import { renderToPipeableStream } from 'react-dom/server'
import { ServerRouter, isRouteErrorResponse } from 'react-router'
import { isbot } from 'isbot'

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
  const { pathname, search } = new URL(request.url)
  if (responseStatusCode < 400 && pathname.length > 1
      && (request.method === 'GET' || request.method === 'HEAD')) {
    // Leading slashes collapsed too, so //example.com/ cannot become a
    // redirect to another site.
    const canonical = ('/' + pathname.replace(/^\/+|\/+$/g, '')).replace(/[A-Z]/g, (c) => c.toLowerCase())
    if (canonical !== pathname) {
      return new Response(null, { status: 301, headers: { Location: canonical + search } })
    }
  }

  // A 404 may be an address from the old WordPress site: send it to the new
  // one, or record it so the gap in the redirect map shows up.
  if (responseStatusCode === 404) {
    const { redirectFor, recordNotFound } = await import('./lib/redirects.server.js')
    const moved = await redirectFor(request)
    if (moved) return moved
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

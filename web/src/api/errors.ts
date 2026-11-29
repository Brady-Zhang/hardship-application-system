import { ApiError } from './client'

const UNEXPECTED = 'Something went wrong. Please try again.'

/**
 * An ApiError already carries a message meant for the user; anything else does not.
 *
 * A failure the server could not explain gets its trace id appended. That is the only
 * thing tying what the user saw to the line in our log, and they are the ones who have to
 * quote it — telling them to try again and nothing else leaves support with nowhere to
 * start. A 400 or a 404 says what to do about it, so a reference there is just noise.
 */
export function messageFor(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return UNEXPECTED
  }

  return error.status >= 500 && error.traceId
    ? `${error.message} Reference: ${error.traceId}`
    : error.message
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404
}

import { describe, expect, it } from 'vitest'
import { ApiError } from './client'
import { isNotFound, messageFor } from './errors'

const TRACE_ID = '00-4dcade541a915bb78e73338028e00230-17a29fdb2affb81d-00'

describe('messageFor', () => {
  it('quotes the reference when the server could not explain the failure', () => {
    const error = new ApiError(500, 'The request could not be completed.', {}, TRACE_ID)

    expect(messageFor(error)).toBe(`The request could not be completed. Reference: ${TRACE_ID}`)
  })

  it('leaves a reference off a failure the user can act on', () => {
    const notFound = new ApiError(404, 'No hardship application exists with that id.', {}, TRACE_ID)

    expect(messageFor(notFound)).toBe('No hardship application exists with that id.')
  })

  it('says something useful when there is no reference to quote', () => {
    // An unreachable server never answered, so there is no id to give.
    const unreachable = new ApiError(0, 'Could not reach the server.')

    expect(messageFor(unreachable)).toBe('Could not reach the server.')
  })

  it('does not pass on the message of an error that was not the API', () => {
    expect(messageFor(new TypeError('x is not a function'))).toBe('Something went wrong. Please try again.')
  })
})

describe('isNotFound', () => {
  it('is true only for a 404 from the API', () => {
    expect(isNotFound(new ApiError(404, 'gone'))).toBe(true)
    expect(isNotFound(new ApiError(500, 'broken'))).toBe(false)
    expect(isNotFound(new Error('404'))).toBe(false)
  })
})

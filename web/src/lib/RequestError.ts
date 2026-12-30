/** A failed request, with a message written for the person at the page. */
export class RequestError extends Error {
  static messageOf(error: unknown): string {
    return error instanceof RequestError ? error.message : "Something went wrong. Reload the page and try again.";
  }
}

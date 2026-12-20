export const API_REQUEST_TIMEOUT_MS = 15_000;

export async function requestWithTimeout<T>(
  url: string,
  handleResponse: (response: Response) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });
    return await handleResponse(response);
  } catch (cause) {
    if (timedOut) {
      throw new Error(
        `API request timed out after ${API_REQUEST_TIMEOUT_MS / 1000} seconds.`,
      );
    }
    throw cause;
  } finally {
    clearTimeout(timeout);
  }
}

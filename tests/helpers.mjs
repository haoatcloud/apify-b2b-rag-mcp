export function jsonResponse(body, init = {}) {
  return new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { "content-type": "application/json", ...(init.headers ?? {}) },
  });
}

export function recordingFetch(responder) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init });
    return responder(url, init, calls.length);
  };
  return { calls, fetchImpl };
}

export function baseConfig(overrides = {}) {
  return {
    apifyToken: "test-token-value",
    apiBaseUrl: "https://api.apify.com/v2",
    defaultRunTimeoutSecs: 300,
    defaultMaxResults: 200,
    ...overrides,
  };
}

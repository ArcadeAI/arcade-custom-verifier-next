/** The login page, set to return to /verify with the same flow afterwards. */
export function loginPath(flowId: string, flowNonce: string): string {
  const query = new URLSearchParams({ flow_id: flowId, flow_nonce: flowNonce })
  return `/login?redirect=${encodeURIComponent(`/verify?${query}`)}`
}

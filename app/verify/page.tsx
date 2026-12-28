import Link from 'next/link'
import { redirect } from 'next/navigation'

import { createClient } from '@/utils/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { confirmFlow } from './actions'
import { loginPath } from './login-path'

// Arcade sends the user here with a flow_id, and a flow_nonce that only the
// browser that authorized the external account receives. Anyone can send
// someone a link to this page, so opening it must not confirm anything: the
// user has to submit the form, which calls the `confirmFlow` server action with
// a POST.
export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ flow_id?: string | string[]; flow_nonce?: string | string[] }>
}) {
  const { flow_id: flowId, flow_nonce: nonce } = await searchParams
  if (typeof flowId !== 'string' || !flowId) {
    return <p>The flow_id parameter is required</p>
  }
  const flowNonce = typeof nonce === 'string' ? nonce : ''

  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect(loginPath(flowId, flowNonce))
  }

  return (
    <div className="min-h-dvh flex items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Connect this account?</CardTitle>
          <CardDescription>
            You are signed in as <strong>{data.user.email}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <p className="text-sm">
            The external account you just authorized will be connected to this user. Only continue
            if you started this yourself. If someone sent you this link, cancel.
          </p>
          <form action={confirmFlow} className="flex gap-2">
            <input type="hidden" name="flow_id" value={flowId} />
            <input type="hidden" name="flow_nonce" value={flowNonce} />
            <Button type="submit" className="flex-1">
              Connect
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link href="/">Cancel</Link>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

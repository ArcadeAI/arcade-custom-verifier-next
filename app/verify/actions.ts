'use server'

import { redirect } from 'next/navigation'
import { Arcade } from '@arcadeai/arcadejs'

import { createClient } from '@/utils/supabase/server'
import { loginPath } from './login-path'

export async function confirmFlow(formData: FormData) {
  const flowId = formData.get('flow_id')
  if (typeof flowId !== 'string' || !flowId) {
    redirect('/error')
  }

  // Always send flow_nonce, even when it's missing: Arcade refuses an empty
  // value, but skips the check when the field is absent.
  const nonce = formData.get('flow_nonce')
  const flowNonce = typeof nonce === 'string' ? nonce : ''

  // The user ID always comes from the session, never from the request
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect(loginPath(flowId, flowNonce))
  }

  const arcade = new Arcade({
    apiKey: process.env.ARCADE_API_KEY,
  })

  // The SDK types don't include flow_nonce yet, but it sends the body as is
  const body = {
    flow_id: flowId,
    flow_nonce: flowNonce,
    user_id: data.user.id,
  }

  try {
    const response = await arcade.auth.confirmUser(body)

    await arcade.auth.waitForCompletion(response.auth_id)
  } catch (error) {
    console.error(error)
    redirect('/error')
  }

  redirect('/')
}

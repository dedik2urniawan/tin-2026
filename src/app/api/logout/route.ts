import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const supabase = await createClient()
  
  // Force signOut to clear stale cookies & JWT
  await supabase.auth.signOut()
  
  const url = new URL(request.url)
  const redirectTo = url.searchParams.get('to') || '/login'
  
  const response = NextResponse.redirect(new URL(redirectTo, request.url))
  
  // Also clear all supabase cookies manually
  const cookiesToClear = ['sb-rrveztgffefvklkvygup-auth-token', 'sb-access-token', 'sb-refresh-token']
  cookiesToClear.forEach(name => {
    response.cookies.delete(name)
  })
  
  return response
}

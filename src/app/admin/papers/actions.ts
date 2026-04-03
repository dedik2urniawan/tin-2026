'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function setPaperStatus(id: string, status: string, comment?: string) {
  const supabase = await createClient()
  const payload: any = { status }
  if (comment !== undefined) {
    payload.reviewer_comment = comment
  }
  await supabase.from('papers').update(payload).eq('id', id)
  revalidatePath('/admin/papers')
}

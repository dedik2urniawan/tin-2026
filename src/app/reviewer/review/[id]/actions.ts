'use server'
import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

const REVIEWER_SUBJECTS: Record<string, string | null> = {
  'asdi@tin2026.com': 'ASDI',
  'isna@tin2026.com': 'ISNA',
  'asni@tin2026.com': 'ASNI',
  'paperadmin@tin2026.com': null,
}

export async function submitReview(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !Object.keys(REVIEWER_SUBJECTS).includes(user.email!)) {
    throw new Error('Unauthorized')
  }

  const paperId = formData.get('paper_id') as string
  
  // Scores (1-5)
  const s1 = Number(formData.get('score_originality')) // bobot 20%
  const s2 = Number(formData.get('score_methodology')) // bobot 25%
  const s3 = Number(formData.get('score_results'))     // bobot 30%
  const s4 = Number(formData.get('score_implication')) // bobot 15%
  const s5 = Number(formData.get('score_writing'))     // bobot 10%

  // Weighted final score
  const finalScore = (s1 * 0.20) + (s2 * 0.25) + (s3 * 0.30) + (s4 * 0.15) + (s5 * 0.10)

  // Determine status from recommendation
  const recommendation = formData.get('recommendation') as string
  let newStatus = 'under_review'
  if (recommendation === 'accepted') newStatus = 'accepted'
  else if (recommendation === 'minor_revision' || recommendation === 'major_revision') newStatus = 'revision'
  else if (recommendation === 'rejected') newStatus = 'rejected'

  const { error } = await supabase.from('papers').update({
    status: newStatus,
    score_originality: s1,
    score_methodology: s2,
    score_results: s3,
    score_implication: s4,
    score_writing: s5,
    final_score: finalScore,
    recommendation,
    assessment_judul: formData.get('assessment_judul') as string,
    assessment_abstrak: formData.get('assessment_abstrak') as string,
    assessment_pendahuluan: formData.get('assessment_pendahuluan') as string,
    assessment_metode: formData.get('assessment_metode') as string,
    assessment_hasil: formData.get('assessment_hasil') as string,
    assessment_pembahasan: formData.get('assessment_pembahasan') as string,
    assessment_kesimpulan: formData.get('assessment_kesimpulan') as string,
    assessment_referensi: formData.get('assessment_referensi') as string,
    assessment_bahasa: formData.get('assessment_bahasa') as string,
    reviewer_comment_private: formData.get('reviewer_comment_private') as string,
    reviewer_comment_public: formData.get('reviewer_comment_public') as string,
    reviewer_comment: formData.get('reviewer_comment_public') as string, // backward compat
    article_type: formData.get('article_type') as string,
    reviewer_name: formData.get('reviewer_name') as string,
    reviewer_institution: formData.get('reviewer_institution') as string,
    reviewed_at: new Date().toISOString(),
    reviewer_id: user.id,
  }).eq('id', paperId)

  if (error) throw new Error(error.message)
  revalidatePath('/reviewer/dashboard')
  revalidatePath(`/reviewer/review/${paperId}`)
}

'use client'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/utils/supabase/client'
import { Send, FileUp, BookOpen } from 'lucide-react'
import dynamic from 'next/dynamic'
import 'react-quill-new/dist/quill.snow.css'

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false, loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-xl" /> })

const toolbarOptions = [
  ['bold', 'italic', 'underline'],
  [{ 'list': 'ordered' }, { 'list': 'bullet' }],
  [{ 'script': 'sub' }, { 'script': 'super' }],
  [{ 'color': [] }],
  ['clean']
]

import { Suspense } from 'react'

export default function CFPUploadPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-24 pb-16 flex justify-center items-center">Loading form...</div>}>
      <CFPUploadContent />
    </Suspense>
  )
}

function CFPUploadContent() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string|null>(null)
  const [success, setSuccess] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [formData, setFormData] = useState({ title: '', authors: '' })
  const [abstractHtml, setAbstractHtml] = useState('')
  const [file, setFile] = useState<File|null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const reviseId = searchParams.get('revise')

  const supabase = createClient()

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return; }
      setUser(user)
      const { data: cfpProfile } = await supabase.from('cfp_users').select('*').eq('id', user.id).single()
      if (!cfpProfile) { router.push('/dashboard'); return; }
      setProfile(cfpProfile)
    }
    load()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) { setError("Dokumen Abstrak (PDF) wajib diupload"); return; }
    if (!abstractHtml || abstractHtml.trim() === '<p><br></p>') { setError("Isi Abstrak tidak boleh kosong"); return; }
    setLoading(true)
    setError(null)

    const fileExt = file.name.split('.').pop()
    const fileName = `cfp/${user.id}-abstract-${Date.now()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('papers').upload(fileName, file)
    if (uploadError) { setError("Gagal mengupload: " + uploadError.message); setLoading(false); return; }

    if (reviseId) {
      // Update existing paper for revision
      const { error: updateError } = await supabase.from('papers').update({
        title: formData.title,
        abstract: abstractHtml,
        authors: formData.authors,
        file_url: fileName,
        status: 'submitted',
        reviewer_comment: null,
        reviewer_comment_public: null,
      }).eq('id', reviseId).eq('user_id', user.id)
      if (updateError) { setError("Gagal mengupdate: " + updateError.message); setLoading(false); return; }
    } else {
      // Insert new paper
      const { error: insertError } = await supabase.from('papers').insert({
        user_id: user.id,
        title: formData.title,
        abstract: abstractHtml,
        authors: formData.authors,
        file_url: fileName,
        subject: profile.subject,
        presentation_type: profile.presentation_type,
        publication_type: profile.publication_type,
        publication_target: profile.publication_target,
        status: 'submitted',
        is_cfp: true,
      })
      if (insertError) { setError("Gagal menyimpan: " + insertError.message); setLoading(false); return; }
    }

    setSuccess(true)
    setTimeout(() => router.push('/cfp/dashboard'), 2000)
  }

  if (!user || !profile) return null

  const SUBJECT_LABELS: Record<string, string> = {
    ASDI: 'AsDI — Asosiasi Dietisien Indonesia',
    ISNA: 'ISNA — Indonesia Sport Nutritionist Association',
    ASNI: 'ASNI — Asosiasi Nutrisionis Indonesia',
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16" style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 20%, #f8faff 100%)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6">

          <div className="mb-6">
            <Link href="/cfp/dashboard" className="text-indigo-600 hover:underline text-sm font-medium">
              ← Kembali ke Dashboard CFP
            </Link>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 lg:p-10">
            <div className="flex items-center mb-8 border-b pb-6">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mr-4 shadow-md" style={{ background: 'linear-gradient(135deg, #4f46e5, #6d28d9)' }}>
                <BookOpen className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black" style={{ color: '#1e1b4b' }}>
                  {reviseId ? 'Upload Revisi Abstrak' : 'Submit Abstrak Baru'}
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Bidang: <span className="font-bold text-indigo-700">{SUBJECT_LABELS[profile.subject]}</span>
                </p>
              </div>
            </div>

            {/* Info Box */}
            <div className="mb-6 p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-sm text-indigo-800">
              <p className="font-bold mb-1">📌 Informasi Registrasi Anda:</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                <div><span className="text-indigo-500">Presentasi:</span> <span className="font-semibold capitalize">{profile.presentation_type}</span></div>
                <div><span className="text-indigo-500">Publikasi:</span> <span className="font-semibold">{profile.publication_type?.replace('_', ' ')}</span></div>
                <div><span className="text-indigo-500">Target:</span> <span className="font-semibold text-xs">{profile.publication_target}</span></div>
              </div>
            </div>

            {error && <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>}
            {success && (
              <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-center font-bold">
                ✅ Abstrak berhasil dikirim ke reviewer! Mengalihkan ke Dashboard...
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Judul Penelitian *</label>
                <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-400 outline-none shadow-sm"
                  placeholder="Masukkan judul penelitian yang komprehensif..." />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Penulis / Authors *</label>
                <input type="text" value={formData.authors} onChange={e => setFormData({...formData, authors: e.target.value})} required
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-400 outline-none shadow-sm"
                  placeholder="Nama Penulis 1, Nama Penulis 2, ... (pisahkan dengan koma)" />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Isi Abstrak *</label>
                <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 [&>.ql-container]:min-h-[300px] [&>.ql-container]:text-base [&>.ql-toolbar]:bg-slate-50 [&>.ql-container]:border-none shadow-sm focus-within:ring-2 focus-within:ring-indigo-400 transition-all">
                  <ReactQuill
                    theme="snow"
                    value={abstractHtml}
                    onChange={setAbstractHtml}
                    modules={{ toolbar: toolbarOptions }}
                    placeholder="Tuliskan Latar Belakang, Metode, Hasil, dan Kesimpulan..."
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <label className="block text-sm font-bold text-slate-700 mb-2">Upload Dokumen Abstrak (PDF) *</label>
                <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} required accept=".pdf"
                  className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:font-bold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 transition-all" />
                <p className="text-xs text-slate-400 mt-2">Format: PDF, maks. 5MB. Pastikan tidak terpassword.</p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <button disabled={loading || success} type="submit"
                  className="flex items-center justify-center gap-2 px-8 h-13 py-3.5 rounded-2xl font-bold text-white text-lg transition-all disabled:opacity-60 hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #6d28d9)' }}>
                  {loading ? 'Mengirim...' : (<><Send className="w-5 h-5" /> {reviseId ? 'Submit Revisi' : 'Submit Abstrak'}</>)}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  )
}

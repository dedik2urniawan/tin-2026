'use client'
import { useEffect, useState, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { createClient } from '@/utils/supabase/client'
import { Send, FileUp, BookOpen, AlertTriangle } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function CFPFullPaperPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string|null>(null)
  const [success, setSuccess] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [paper, setPaper] = useState<any>(null)
  const [file, setFile] = useState<File|null>(null)
  const router = useRouter()
  
  const supabase = createClient()

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return; }
      setUser(user)
      
      const { data: paperData } = await supabase.from('papers').select('*').eq('id', resolvedParams.id).eq('user_id', user.id).single()
      if (!paperData) { setError("Data Abstrak tidak ditemukan."); return; }
      
      // Ensure only accepted abstracts can upload full paper
      if (paperData.status !== 'accepted' && paperData.status !== 'full_paper_submitted') {
        setError("Status Abstrak belum diterima. Tidak bisa mengunggah Full Paper.");
        return;
      }
      
      setPaper(paperData)
    }
    load()
  }, [resolvedParams.id, router, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) { setError("Dokumen Full Paper (PDF/DOCX) wajib diupload"); return; }
    
    setLoading(true)
    setError(null)

    const fileExt = file.name.split('.').pop()
    const fileName = `cfp/${user.id}-fullpaper-${Date.now()}.${fileExt}`
    
    const { error: uploadError } = await supabase.storage.from('papers').upload(fileName, file)
    if (uploadError) { setError("Gagal mengupload dokumen: " + uploadError.message); setLoading(false); return; }

    // Update existing paper to indicate full paper is submitted
    const { error: updateError } = await supabase.from('papers').update({
      full_paper_url: fileName,
      status: 'full_paper_submitted',
    }).eq('id', paper.id)
    
    if (updateError) { setError("Gagal memproses data: " + updateError.message); setLoading(false); return; }

    setSuccess(true)
    setTimeout(() => router.push('/cfp/dashboard'), 2000)
  }

  if (error && !paper) return (
     <>
      <Navbar />
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center">
         <div className="bg-red-50 p-8 rounded-3xl max-w-lg border border-red-200 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-red-700 mb-2">Akses Ditolak</h1>
            <p className="text-red-600 font-medium mb-6">{error}</p>
            <Link href="/cfp/dashboard" className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700">Kembali ke Dashboard</Link>
         </div>
      </div>
     </>
  )
  
  if (!user || !paper) return null

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16" style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 20%, #f8faff 100%)' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6">

          <div className="mb-6">
            <Link href="/cfp/dashboard" className="text-indigo-600 hover:underline text-sm font-medium">
              ← Kembali ke Dashboard CFP
            </Link>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 lg:p-10">
            <div className="flex items-center mb-6 border-b pb-6">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mr-4 shadow-md bg-emerald-600">
                <FileUp className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black" style={{ color: '#1e1b4b' }}>
                  Upload Full Paper
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                  Upload dokumen lengkap untuk abstrak: <span className="font-bold text-indigo-700">{paper.title}</span>
                </p>
              </div>
            </div>

            {/* Info Box */}
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 flex items-start gap-3">
              <FileUp className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div>
                <p className="font-bold mb-1">Upload Full Paper</p>
                <p className="text-emerald-700">Abstrak Anda telah diterima. Silakan unggah Full Paper agar reviewer dapat menilai makalah Anda dan menentukan jadwal/tipe presentasi Anda (Oral/Poster).</p>
              </div>
            </div>

            {error && <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>}
            {success && (
              <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-center font-bold">
                ✅ Full Paper berhasil diunggah! Penilaian tahap 2 akan segera dilakukan. Mengalihkan ke Dashboard...
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <label className="block text-sm font-bold text-slate-700 mb-3">Pilih Dokumen Full Paper (PDF/DOCX) *</label>
                <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} required accept=".pdf,.doc,.docx"
                  className="w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:font-bold file:bg-emerald-100 file:text-emerald-800 hover:file:bg-emerald-200 transition-all cursor-pointer bg-white border border-slate-200 rounded-xl p-1 shadow-sm" />
                <p className="text-xs text-slate-400 mt-3 font-medium">✨ Format file: .pdf atau .docx. Ukuran maksimal file: 20MB.</p>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <button disabled={loading || success} type="submit"
                  className="w-full flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold text-white text-lg transition-all disabled:opacity-60 hover:scale-[1.02] active:scale-[0.98] shadow-lg bg-emerald-600 hover:bg-emerald-700">
                  {loading ? 'Mengunggah...' : (<><Send className="w-5 h-5" /> Unggah Dokumen</>)}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  )
}

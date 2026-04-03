'use client'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { FileUp, BookOpen, Send } from 'lucide-react'
import dynamic from 'next/dynamic'
import 'react-quill-new/dist/quill.snow.css'

// Dynamically import ReactQuill to prevent SSR hydration mismatch & window not found errors
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false, loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-xl" /> })

const toolbarOptions = [
  ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
  ['blockquote', 'code-block'],
  [{ 'header': 1 }, { 'header': 2 }],               // custom button values
  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
  [{ 'script': 'sub'}, { 'script': 'super' }],      // superscript/subscript
  [{ 'indent': '-1'}, { 'indent': '+1' }],          // outdent/indent
  [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
  ['clean']                                         // remove formatting button
];

export default function PaperSubmission() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string|null>(null)
  const [success, setSuccess] = useState(false)
  const [user, setUser] = useState<any>(null)
  
  const router = useRouter()
  const supabase = createClient()
  
  const [formData, setFormData] = useState({ title: '', authors: '' })
  const [abstractHtml, setAbstractHtml] = useState('')
  const [file, setFile] = useState<File|null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) router.push('/login')
      else setUser(data.user)
    })
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) { setError("Dokumen Abstrak (PDF) wajib diupload"); return; }
    if (!abstractHtml || abstractHtml.trim() === '<p><br></p>') { setError("Isi Abstrak Singkat tidak boleh kosong."); return; }
    
    setLoading(true)
    setError(null)

    // Upload PDF
    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}-abstract-${Math.random()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('papers').upload(fileName, file)
    
    if (uploadError) {
       setError("Gagal mengupload dokumen: " + uploadError.message);
       setLoading(false); 
       return;
    }

    // Insert to papers table
    const { error: insertError } = await supabase.from('papers').insert({
      user_id: user.id,
      title: formData.title,
      abstract: abstractHtml,
      authors: formData.authors,
      file_url: fileName,
      status: 'submitted'
    })

    if (insertError) {
      setError("Gagal mensubmit Abstrak: " + insertError.message)
      setLoading(false); 
      return;
    }

    setSuccess(true)
    setTimeout(() => {
      router.push('/dashboard')
    }, 2000)
  }

  if (!user) return null

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-12 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          <div className="flex items-center mb-6">
            <Link href="/dashboard" className="text-primary-600 hover:underline mr-4 font-medium flex items-center">
              &larr; Kembali ke Dashboard
            </Link>
          </div>

          <div className="bg-white p-8 lg:p-10 rounded-3xl shadow-sm border border-slate-200">
            <div className="flex items-center mb-8 border-b pb-6">
              <div className="bg-indigo-100 p-3 rounded-2xl mr-4">
                <BookOpen className="w-8 h-8 text-indigo-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Submission Jurnal Gizi (OJS)</h1>
                <p className="text-slate-500 text-sm mt-1">Sistem Pengiriman Artikel dan Prosiding Call For Paper TIN 2026.</p>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-200">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-6 p-4 bg-emerald-50 text-emerald-700 font-bold rounded-xl text-center border border-emerald-200">
                Data Prosiding & Abstrak berhasil dikirimkan ke Penilai Jurnal! Mengalihkan...
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Judul Penelitian *</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Masukkan judul penelitian jurnal yang komprehensif..." />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Daftar Penulis Lengkap (Authors) *</label>
                <input type="text" name="authors" value={formData.authors} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Cth: Budi Susanto, Andi Muhammad (Pisahkan dengan koma)" />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Abstrak (Rich Text Editor) *</label>
                <div className="bg-white rounded-2xl overflow-hidden border border-slate-300 [&>.ql-container]:min-h-[400px] [&>.ql-container]:text-base [&>.ql-toolbar]:border-t-0 [&>.ql-toolbar]:border-x-0 [&>.ql-toolbar]:bg-slate-50 [&>.ql-container]:border-none shadow-sm focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
                  <ReactQuill 
                    theme="snow" 
                    value={abstractHtml} 
                    onChange={setAbstractHtml} 
                    modules={{ toolbar: toolbarOptions }}
                    placeholder="Tuliskan Pendahuluan, Metode, Hasil, dan Kesimpulan dengan formatting (Bold, Italic)..."
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                <label className="block text-sm font-bold text-slate-700 mb-2">Unggah Dokumen *Full Paper* atau Bukti (PDF) *</label>
                <div className="flex items-center space-x-4">
                  <div className="border border-indigo-200 bg-white shadow-sm rounded-xl p-4 flex-1 hover:border-indigo-400 transition-colors">
                    <input type="file" onChange={e => setFile(e.target.files?.[0]||null)} required accept=".pdf" className="w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                  </div>
                  <div className="text-xs text-slate-500 w-48 hidden sm:block">Max PDF Upload size: 5MB.<br/>Make sure no passwords on PDF.</div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <button disabled={loading} type="submit" className="w-full sm:w-auto px-8 h-14 rounded-xl shadow-lg shadow-indigo-500/30 text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all disabled:opacity-50 flex items-center justify-center">
                   {loading ? 'Me-review Ulang & Mengirim...' : <><Send className="w-5 h-5 mr-2" /> Submit Journal / Proceeding</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  )
}

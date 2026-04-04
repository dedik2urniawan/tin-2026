'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText, CheckCircle2, Clock, AlertCircle, XCircle,
  Save, AlertTriangle, User, Building, BookOpen, Download
} from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

// Kriteria Kualitatif
const KUALITATIF_ITEMS = [
  { key: 'assessment_judul', label: 'Judul', desc: 'Mencerminkan isi, ringkas, dan menarik.' },
  { key: 'assessment_abstrak', label: 'Abstrak', desc: 'Mencakup IMRAD, jelas, dan sesuai batas kata.' },
  { key: 'assessment_pendahuluan', label: 'Pendahuluan', desc: 'Latar belakang kuat, urgensi masalah jelas.' },
  { key: 'assessment_metode', label: 'Metode', desc: 'Desain, populasi, instrumen, dan analisis data rinci.' },
  { key: 'assessment_hasil', label: 'Hasil', desc: 'Disajikan logis, menjawab tujuan penelitian.' },
  { key: 'assessment_pembahasan', label: 'Pembahasan', desc: 'Interpretasi hasil dan komparasi literatur.' },
  { key: 'assessment_kesimpulan', label: 'Kesimpulan & Saran', desc: 'Menjawab tujuan dan rekomendasi praktis.' },
  { key: 'assessment_referensi', label: 'Referensi', desc: 'Mutakhir dan format relevan.' },
  { key: 'assessment_bahasa', label: 'Bahasa & Tata Tulis', desc: 'Baku, logis, bebas typo.' },
]

// Kriteria Kuantitatif (Bobot)
const KUANTITATIF_ITEMS = [
  { key: 'score_originality', label: 'Orisinalitas & Kebaruan', weight: 0.20, desc: 'Kontribusi terhadap ilmu gizi, kebaruan topik/metode.' },
  { key: 'score_methodology', label: 'Metodologi Ilmiah', weight: 0.25, desc: 'Ketepatan dan kedalaman metode yang digunakan.' },
  { key: 'score_results', label: 'Kualitas Hasil & Pembahasan', weight: 0.30, desc: 'Logika argumen, kedalaman analisis, interpretasi data.' },
  { key: 'score_implication', label: 'Implikasi Praktis/Kebijakan', weight: 0.15, desc: 'Relevansi hasil dengan program gizi nasional (MBG).' },
  { key: 'score_writing', label: 'Kualitas Penulisan', weight: 0.10, desc: 'Struktur, gaya bahasa, dan ketaatan pada template.' },
]

export default function ReviewFormClient({ paper, reviewerName, reviewerInstitution, reviewerId }: any) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // State
  const [kualitatif, setKualitatif] = useState<Record<string, string>>({})
  const [kuantitatif, setKuantitatif] = useState<Record<string, number | ''>>({
    score_originality: '', score_methodology: '', score_results: '', score_implication: '', score_writing: ''
  })
  const [recommendation, setRecommendation] = useState<string>('')
  const [commentsPublic, setCommentsPublic] = useState<string>('')
  const [commentsPrivate, setCommentsPrivate] = useState<string>('')
  const [conflictFree, setConflictFree] = useState<boolean>(false)
  const [presentationType, setPresentationType] = useState<string>('')

  // Initialize Data (if already reviewed)
  useEffect(() => {
    if (paper) {
      const kData: Record<string, string> = {}
      KUALITATIF_ITEMS.forEach(it => {
        kData[it.key] = paper[it.key] || ''
      })
      setKualitatif(kData)

      setKuantitatif({
        score_originality: paper.score_originality || '',
        score_methodology: paper.score_methodology || '',
        score_results: paper.score_results || '',
        score_implication: paper.score_implication || '',
        score_writing: paper.score_writing || ''
      })
      setRecommendation(paper.recommendation || '')
      setCommentsPublic(paper.reviewer_comment_public || '')
      setCommentsPrivate(paper.reviewer_comment_private || '')
      setPresentationType(paper.presentation_type || '')
      if (paper.reviewed_at) setConflictFree(true)
    }
  }, [paper])

  // Hitung Skor
  const finalScore = KUANTITATIF_ITEMS.reduce((total, item) => {
    const val = Number(kuantitatif[item.key]) || 0
    return total + (val * item.weight)
  }, 0)

  // Validasi Form
  const isFormValid = () => {
    const isKualitatifComplete = KUALITATIF_ITEMS.every(it => kualitatif[it.key])
    const isKuantitatifComplete = KUANTITATIF_ITEMS.every(it => kuantitatif[it.key] !== '')
    const baseValid = isKualitatifComplete && isKuantitatifComplete && recommendation && conflictFree
    
    // Jika full paper sudah ada, reviewer wajib mengisi presentationType
    if (paper?.full_paper_url) {
      return baseValid && presentationType !== ''
    }
    return baseValid
  }

  // Handle Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')
    
    if (!isFormValid()) {
      setErrorMsg('Mohon lengkapi semua kolom wajib dan centang pernyataan bebas konflik kepentingan.')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    setLoading(true)

    try {
      // Tentukan status artikel
      let updatedStatus = paper.status
      if (paper.status === 'full_paper_submitted' && presentationType) {
        updatedStatus = 'final_accepted'
      } else {
        if (recommendation === 'accepted') updatedStatus = 'accepted'
        else if (recommendation === 'minor_revision' || recommendation === 'major_revision') updatedStatus = 'revision'
        else if (recommendation === 'rejected') updatedStatus = 'rejected'
      }

      const payload = {
        ...kualitatif,
        ...kuantitatif,
        final_score: finalScore,
        recommendation,
        reviewer_comment_public: commentsPublic,
        reviewer_comment_private: commentsPrivate,
        reviewed_at: new Date().toISOString(),
        reviewer_id: reviewerId,
        reviewer_name: reviewerName,
        reviewer_institution: reviewerInstitution,
        status: updatedStatus,
        presentation_type: presentationType || paper.presentation_type,
      }

      const { error } = await supabase
        .from('papers')
        .update(payload)
        .eq('id', paper.id)

      if (error) throw error

      setSuccessMsg('Penilaian berhasil disimpan!')
      window.scrollTo({ top: 0, behavior: 'smooth' })
      
      // Berikan waktu sejenak agar user lihat pesan sukses lalu redirect
      setTimeout(() => {
         router.push('/reviewer/dashboard')
         router.refresh()
      }, 2000)

    } catch (err: any) {
      setErrorMsg('Gagal menyimpan penilaian: ' + err.message)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-12">
      
      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-bold flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" /> {errorMsg}
        </div>
      )}
      
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> {successMsg}
        </div>
      )}

      {/* Identitas Artikel & Reviewer */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" /> Identitas Artikel
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">ID / Subjek</p>
              <p className="font-semibold text-slate-800">{paper.id.split('-')[0].toUpperCase()} - {paper.subject}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">Judul Artikel</p>
              <p className="font-semibold text-slate-800 leading-snug">{paper.title}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">Dokumen Abstrak</p>
              <div className="mt-2 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 max-h-48 overflow-y-auto" dangerouslySetInnerHTML={{ __html: paper.abstract }}></div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 border-b pb-3 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-600" /> Identitas Reviewer
          </h2>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">Nama Lengkap</p>
              <p className="font-semibold text-slate-800">{reviewerName}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">Institusi / Afiliasi</p>
              <p className="font-semibold text-slate-800">{reviewerInstitution}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bagian IV: Kualitatif */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-2">I. Penilaian Umum (Komponen Manuskrip)</h2>
        <p className="text-slate-500 mb-6 text-sm">Pilih tingkat kualitas untuk setiap komponen tulisan ilmiah di bawah ini.</p>
        
        <div className="space-y-4">
          <div className="hidden md:grid grid-cols-12 gap-4 pb-2 border-b text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
            <div className="col-span-4 text-left">Komponen</div>
            <div className="col-span-2">Sangat Baik</div>
            <div className="col-span-2">Baik</div>
            <div className="col-span-2">Cukup</div>
            <div className="col-span-2">Kurang</div>
          </div>

          {KUALITATIF_ITEMS.map((item, idx) => (
            <div key={item.key} className="grid grid-cols-1 md:grid-cols-12 gap-4 py-3 border-b border-slate-100 items-center">
              <div className="col-span-1 md:col-span-4">
                <span className="font-bold text-slate-800 text-sm">{idx + 1}. {item.label}</span>
                <p className="text-xs text-slate-500 leading-tight mt-1">{item.desc}</p>
              </div>
              {['Sangat Baik', 'Baik', 'Cukup', 'Kurang'].map((opt) => (
                <div key={opt} className="col-span-1 md:col-span-2 flex items-center md:justify-center">
                  <label className="flex items-center cursor-pointer group">
                    <input type="radio" 
                      name={item.key} 
                      value={opt}
                      checked={kualitatif[item.key] === opt}
                      onChange={(e) => setKualitatif({...kualitatif, [item.key]: e.target.value})}
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300"
                    />
                    <span className="ml-2 text-sm text-slate-700 md:hidden">{opt}</span>
                  </label>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bagian V: Kuantitatif (Scoring) */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-2">II. Rubrik Penilaian Kuantitatif (Skor)</h2>
        <p className="text-slate-500 mb-6 text-sm">Berikan skor (Angka 1-5) untuk setiap kriteria. Sistem akan menghitung akumulasi bobot.</p>
        
        <div className="space-y-4 mb-8">
          <div className="hidden md:grid grid-cols-12 gap-4 pb-2 border-b text-xs font-bold text-slate-400 uppercase tracking-wider">
            <div className="col-span-6">Kriteria Penilaian</div>
            <div className="col-span-2 text-center">Bobot</div>
            <div className="col-span-2 text-center">Skor (1-5)</div>
            <div className="col-span-2 text-right">Nilai Akhir</div>
          </div>

          {KUANTITATIF_ITEMS.map((item, idx) => {
            const currentScore = Number(kuantitatif[item.key]) || 0
            const weightedScore = currentScore * item.weight
            
            return (
              <div key={item.key} className="grid grid-cols-1 md:grid-cols-12 gap-4 py-3 border-b border-slate-100 items-center">
                <div className="col-span-1 md:col-span-6">
                  <span className="font-bold text-slate-800 text-sm">{idx + 1}. {item.label}</span>
                  <p className="text-xs text-slate-500 leading-tight mt-1">{item.desc}</p>
                </div>
                <div className="col-span-1 md:col-span-2 text-center font-mono text-sm text-slate-500">
                  {item.weight * 100}%
                </div>
                <div className="col-span-1 md:col-span-2">
                  <input type="number" min="1" max="5" step="1"
                    placeholder="1-5"
                    value={kuantitatif[item.key]}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : Math.min(5, Math.max(1, Number(e.target.value)))
                      setKuantitatif({...kuantitatif, [item.key]: val})
                    }}
                    className="w-full text-center p-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 font-bold"
                  />
                </div>
                <div className="col-span-1 md:col-span-2 text-right font-bold text-indigo-700">
                  {weightedScore.toFixed(2)}
                </div>
              </div>
            )
          })}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-4 bg-slate-50 rounded-xl px-4 mt-4">
             <div className="col-span-1 md:col-span-8 font-black text-right uppercase text-slate-800 tracking-wider">
                Total Skor Akhir
             </div>
             <div className="col-span-1 md:col-span-4 text-right">
                <span className="text-3xl font-black text-indigo-700">{finalScore.toFixed(2)}</span>
                <span className="text-slate-400 font-bold ml-1">/ 5.00</span>
             </div>
          </div>
        </div>

        <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
          <p className="text-xs uppercase font-bold text-indigo-800 mb-2">Panduan Skor:</p>
          <ul className="text-sm text-indigo-900 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <li><strong className="bg-indigo-200 px-1.5 py-0.5 rounded">5</strong> = Sangat Baik (Tanpa cela)</li>
            <li><strong className="bg-indigo-200 px-1.5 py-0.5 rounded">4</strong> = Baik (Minor revisi)</li>
            <li><strong className="bg-indigo-200 px-1.5 py-0.5 rounded">3</strong> = Cukup (Mayor revisi)</li>
            <li><strong className="bg-indigo-200 px-1.5 py-0.5 rounded">2</strong> = Kurang (Kelemahan substansial)</li>
            <li><strong className="bg-indigo-200 px-1.5 py-0.5 rounded">1</strong> = Sangat Kurang (Tidak relevan)</li>
          </ul>
        </div>
      </div>

      {/* Bagian VI & VII: Rekomendasi & Komentar */}
      <div className="grid md:grid-cols-1 gap-6">
        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 mb-6 border-b pb-3">III. Keputusan & Catatan</h2>
          
          <div className="mb-8">
            <h3 className="font-bold text-sm text-slate-700 mb-3 uppercase tracking-wider">Rekomendasi Akhir Reviewer <span className="text-red-500">*</span></h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { val: 'accepted', label: 'Accepted (Diterima tanpa revisi)', icon: CheckCircle2, color: 'text-emerald-700', bg: 'bg-emerald-50', ring: 'ring-emerald-500' },
                { val: 'minor_revision', label: 'Accepted with Minor Revision', icon: Edit3, color: 'text-blue-700', bg: 'bg-blue-50', ring: 'ring-blue-500' },
                { val: 'major_revision', label: 'Accepted with Major Revision', icon: AlertCircle, color: 'text-orange-700', bg: 'bg-orange-50', ring: 'ring-orange-500' },
                { val: 'rejected', label: 'Rejected (Ditolak)', icon: XCircle, color: 'text-red-700', bg: 'bg-red-50', ring: 'ring-red-500' }
              ].map(opt => {
                const Icon = opt.icon
                const isActive = recommendation === opt.val
                return (
                  <label key={opt.val} className={`cursor-pointer border-2 rounded-2xl p-4 flex items-start gap-3 transition-all ${isActive ? `${opt.bg} border-transparent ring-2 ${opt.ring}` : 'border-slate-200 hover:border-slate-300'}`}>
                    <input type="radio" className="sr-only" name="recommendation" value={opt.val} checked={isActive} onChange={(e) => setRecommendation(e.target.value)} />
                    <Icon className={`w-5 h-5 mt-0.5 ${isActive ? opt.color : 'text-slate-400'}`} />
                    <span className={`font-bold text-sm ${isActive ? opt.color : 'text-slate-600'}`}>{opt.label}</span>
                  </label>
                )
              })}
            </div>
          </div>

          <div className="mb-6">
            <h3 className="font-bold text-sm text-slate-700 mb-2">Komentar/Saran untuk Penulis (Public)</h3>
            <p className="text-xs text-slate-500 mb-3">Komentar ini akan dtampilkan di dashboard milik Author untuk keperluan perbaikan.</p>
            <textarea rows={5} value={commentsPublic} onChange={e => setCommentsPublic(e.target.value)}
              placeholder="Berikan saran membangun, detail revisi, dll..."
              className="w-full rounded-2xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-4 text-sm resize-none"
            />
          </div>

          <div>
             <h3 className="font-bold text-sm text-slate-700 mb-2">Catatan Rahasia (Hanya untuk Admin/OC TIN 2026)</h3>
             <textarea rows={3} value={commentsPrivate} onChange={e => setCommentsPrivate(e.target.value)}
              placeholder="Catatan tambahan seperti kecurigaan plagiasi, kualitas penulis, dll..."
              className="w-full rounded-2xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-4 text-sm resize-none"
            />
          </div>
        </div>
      </div>

      {/* Bagian VIII: Penentuan Presentasi (Hanya Jika Full Paper Diunggah) */}
      {paper?.full_paper_url && (
        <div className="bg-purple-50 p-6 md:p-8 rounded-3xl shadow-sm border border-purple-200">
          <h2 className="text-xl font-bold text-purple-900 mb-6 border-b border-purple-200 pb-3">IV. Penentuan Presentasi Full Paper</h2>
          <div className="mb-4">
            <h3 className="font-bold text-sm text-purple-800 mb-3 uppercase tracking-wider">Tipe Presentasi <span className="text-red-500">*</span></h3>
            <p className="text-xs text-purple-700 mb-4 font-semibold">Tentukan tipe presentasi akhir untuk penulis ini. Keputusan ini bersifat final dan menentukan track penulis pada saat The Conference day.</p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
               <a href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/papers/${paper.full_paper_url}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-4 py-2 bg-purple-600 text-white font-bold rounded-xl shadow-md hover:bg-purple-700 transition-colors">
                  <Download className="w-4 h-4 mr-2" /> Unduh Full Paper
               </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { val: 'oral', label: 'Oral Presentation (Dipresentasikan Langsung via Slide)' },
                { val: 'poster', label: 'Poster Presentation (E-Poster Display)' }
              ].map(opt => {
                const isActive = presentationType === opt.val
                return (
                  <label key={opt.val} className={`cursor-pointer border-2 rounded-2xl p-4 flex items-start gap-3 transition-all bg-white ${isActive ? 'border-purple-500 ring-2 ring-purple-500 shadow-md' : 'border-purple-200 hover:border-purple-300'}`}>
                    <input type="radio" className="sr-only" name="presentationType" value={opt.val} checked={isActive} onChange={(e) => setPresentationType(e.target.value)} />
                    <span className={`font-bold text-sm mt-0.5 ${isActive ? 'text-purple-700' : 'text-slate-600'}`}>{opt.label}</span>
                  </label>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Integritas & Submit */}
      <div className="bg-slate-800 p-6 md:p-8 rounded-3xl shadow-xl border border-slate-700 text-white">
         <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-400" /> Deklarasi
         </h2>
         <label className="flex items-start gap-4 cursor-pointer mb-8">
            <input type="checkbox" checked={conflictFree} onChange={e => setConflictFree(e.target.checked)} className="mt-1 w-5 h-5 text-indigo-600 focus:ring-indigo-500 rounded border-slate-300" />
            <span className="text-sm text-slate-300 leading-relaxed font-semibold">
              Saya menyatakan bahwa saya **tidak memiliki konflik kepentingan** dengan penulis artikel ini dan akan senantiasa menjaga **kerahasiaan** manuskrip serta penilaian ini sebelum dipublikasikan secara resmi oleh panitia TIN 2026.
            </span>
         </label>

         <div className="flex flex-col sm:flex-row gap-4 items-center justify-end border-t border-slate-700 pt-6">
            {!isFormValid() && (
               <span className="text-sm font-bold text-amber-400">Harap lengkapi instrumen untuk mensubmit form.</span>
            )}
            <button
               type="submit" disabled={loading || !isFormValid()}
               className={`w-full sm:w-auto px-10 py-4 rounded-xl font-black text-sm flex justify-center items-center gap-2 shadow-lg transition-all ${
                 (loading || !isFormValid()) ? 'bg-slate-600 text-slate-400 cursor-not-allowed' : 'bg-indigo-500 hover:bg-indigo-400 hover:scale-105 active:scale-95 text-white'
               }`}
            >
               {loading ? (
                 <><div className="w-5 h-5 border-2 border-white rounded-full border-t-transparent animate-spin"/> Menyimpan...</>
               ) : (
                 <><Save className="w-5 h-5" /> Kirim Penilaian & Kunci Nilai Akhir</>
               )}
            </button>
         </div>
      </div>
    </form>
  )
}

function Edit3(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  )
}

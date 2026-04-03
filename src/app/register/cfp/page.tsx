'use client'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { FileText, CheckCircle, ChevronDown } from 'lucide-react'

const PUBLICATION_TARGETS: Record<string, string[]> = {
  prosiding: ['Prosiding TIN 2026 PERSAGI'],
  suplemen_jurnal: [
    'IJHN (Indonesian Journal of Human Nutrition) — Sinta 2',
    'Media Gizi Indonesia — Q3',
    'Jurnal Gizi Klinik Indonesia (PERSAGI) — Sinta 2',
  ],
  jurnal_reguler: [
    'IJHN (Indonesian Journal of Human Nutrition) — Sinta 2',
    'Media Gizi Indonesia — Q3',
    'Jurnal Gizi Klinik Indonesia (PERSAGI) — Sinta 2',
  ],
}

export default function RegisterCFPPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string|null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState({
    email: '', password: '', gelarDepan: '', namaLengkap: '', gelarBelakang: '',
    alamat: '', jenisKelamin: '', instansi: '', kta: '', hp: '',
    subject: '', presentationType: '', publicationType: '', publicationTarget: ''
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    if (name === 'publicationType') {
      setFormData(prev => ({ ...prev, [name]: value, publicationTarget: '' }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.subject) { setError("Pilih bidang subject (AsDI/ISNA/ASNI)"); return; }
    if (!formData.presentationType) { setError("Pilih jenis presentasi"); return; }
    if (!formData.publicationType) { setError("Pilih jenis publikasi"); return; }
    if (!formData.publicationTarget) { setError("Pilih target jurnal/prosiding"); return; }

    setLoading(true)
    setError(null)

    const fullName = `${formData.gelarDepan} ${formData.namaLengkap} ${formData.gelarBelakang}`.trim()

    try {
      // Panggil Edge Function agar bisa gunakan service_role = bypass RLS
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/register-cfp`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            full_name: fullName,
            address: formData.alamat,
            gender: formData.jenisKelamin,
            institution: formData.instansi,
            kta_number: formData.kta,
            phone: formData.hp,
            subject: formData.subject,
            presentation_type: formData.presentationType,
            publication_type: formData.publicationType,
            publication_target: formData.publicationTarget,
          }),
        }
      )

      const result = await res.json()

      if (!res.ok || result.error) {
        // Jika password salah untuk existing email
        if (res.status === 400 && result.error?.includes('password')) {
          setError('Email ini sudah terdaftar sebagai peserta Event. Gunakan password akun Event Anda untuk mendaftarkan CFP.')
        } else {
          setError(result.error || 'Pendaftaran gagal, silakan coba lagi.')
        }
        setLoading(false)
        return
      }

      // Set session dari Edge Function response supaya client langsung terlogin
      if (result.session) {
        await supabase.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
        })
      }

      setSuccess(true)
      // is_existing_account = email sudah ada sebagai event user
      const dest = result.is_existing_account ? '/choose-dashboard' : '/cfp/dashboard'
      setTimeout(() => router.push(dest), 2000)

    } catch (err: any) {
      setError('Terjadi kesalahan jaringan: ' + (err.message || 'Coba lagi.'))
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none transition-all text-slate-800 placeholder-slate-400 shadow-sm"
  const labelClass = "block text-sm font-semibold text-slate-700 mb-1.5"

  const availableTargets = formData.publicationType ? PUBLICATION_TARGETS[formData.publicationType] || [] : []

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16" style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 30%, #f8faff 100%)' }}>
        <div className="max-w-3xl w-full mx-auto px-4 sm:px-6">
          
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/register" className="inline-flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-medium mb-4 hover:underline">
              ← Kembali ke Pilihan Registrasi
            </Link>
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold mb-4 border border-indigo-200 ml-4">
              <FileText className="w-4 h-4 mr-2" /> Call for Paper TIN 2026
            </div>
            <h1 className="text-3xl font-black mb-2" style={{ color: '#1e1b4b' }}>Registrasi Call for Paper</h1>
            <p className="text-slate-500">Daftarkan diri Anda sebagai penulis/presenter TIN 2026</p>
          </div>
          
          {/* Info Banner for Existing Event Users */}
          <div className="mb-8 p-4 md:p-5 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-start gap-4">
            <div className="bg-indigo-100 p-2 rounded-full mt-0.5 text-indigo-600 shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <h3 className="font-bold text-indigo-900 mb-1 leading-tight">Sudah Mendaftar sebagai Peserta Event?</h3>
              <p className="text-sm text-indigo-700/80 leading-relaxed">
                Jika Anda sudah mendaftar sebagai peserta Seminar/Workshop (Event), Anda <strong>tidak perlu</strong> membuat akun baru. Cukup isi form di bawah menggunakan <strong>Email dan Password Event Anda</strong>, sistem akan otomatis menambahkan akses CFP ke akun Anda.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 lg:p-10">
            {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>}
            {success && (
              <div className="mb-6 p-6 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-center">
                <CheckCircle className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
                <p className="font-bold text-lg">Registrasi CFP Berhasil! 🎉</p>
                <p className="text-sm mt-1">Mengalihkan ke dashboard...</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* 1. Info Akun */}
              <div className="p-6 rounded-2xl bg-indigo-50 border border-indigo-100">
                <h3 className="text-lg font-bold text-indigo-900 mb-5 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center mr-3">1</div>
                  Informasi Akun
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Email *</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputClass} placeholder="nama@email.com" />
                  </div>
                  <div>
                    <label className={labelClass}>Password *</label>
                    <input type="password" name="password" value={formData.password} onChange={handleChange} required minLength={6} className={inputClass} placeholder="Min. 6 karakter" />
                  </div>
                </div>
              </div>

              {/* 2. Data Pribadi */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-slate-700 text-white text-xs font-black flex items-center justify-center mr-3">2</div>
                  Data Pribadi
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className={labelClass}>Nama Lengkap (Sesuai Sertifikat) *</label>
                    <div className="grid gap-2" style={{ gridTemplateColumns: '160px 1fr 200px' }}>
                      <input type="text" name="gelarDepan" value={formData.gelarDepan} onChange={handleChange}
                        placeholder="Gelar Depan" className={inputClass} />
                      <input type="text" name="namaLengkap" value={formData.namaLengkap} onChange={handleChange} required
                        placeholder="Nama Lengkap Tanpa Gelar" className={inputClass} />
                      <input type="text" name="gelarBelakang" value={formData.gelarBelakang} onChange={handleChange}
                        placeholder="Gelar Belakang (S.Gz, M.Kes)" className={inputClass} />
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">Contoh: dr. | Budi Santoso | S.Gz., M.Kes.</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>Alamat Lengkap *</label>
                    <textarea name="alamat" value={formData.alamat} onChange={handleChange} required rows={2} className={inputClass} placeholder="Jl. ..." />
                  </div>
                  <div>
                    <label className={labelClass}>Jenis Kelamin *</label>
                    <select name="jenisKelamin" value={formData.jenisKelamin} onChange={handleChange} required className={inputClass}>
                      <option value="">Pilih Jenis Kelamin</option>
                      <option value="L">Laki-laki</option>
                      <option value="P">Perempuan</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Instansi / Tempat Kerja *</label>
                    <input type="text" name="instansi" value={formData.instansi} onChange={handleChange} required className={inputClass} placeholder="RS / Puskesmas / Universitas / ..." />
                  </div>
                  <div>
                    <label className={labelClass}>Nomor KTA PERSAGI <span className="text-slate-400 font-normal">(Opsional)</span></label>
                    <input type="text" name="kta" value={formData.kta} onChange={handleChange} className={inputClass} placeholder="No. KTA (jika anggota)" />
                  </div>
                  <div>
                    <label className={labelClass}>Nomor HP / WhatsApp *</label>
                    <input type="tel" name="hp" value={formData.hp} onChange={handleChange} required className={inputClass} placeholder="08..." />
                  </div>
                </div>
              </div>

              {/* 3. Detail Call for Paper */}
              <div className="p-6 rounded-2xl bg-violet-50 border border-violet-200">
                <h3 className="text-lg font-bold text-violet-900 mb-5 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-violet-600 text-white text-xs font-black flex items-center justify-center mr-3">3</div>
                  Detail Call for Paper
                </h3>

                {/* Subject / Bidang */}
                <div className="mb-6">
                  <label className="block text-sm font-bold text-slate-700 mb-3">Bidang / Subject Paper *</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { value: 'ASDI', label: 'AsDI', fullName: 'Asosiasi Dietisien Indonesia', desc: 'Spesialisasi dietetik, terapi gizi klinik, dan manajemen asuhan gizi di RS maupun komunitas.', color: 'blue' },
                      { value: 'ISNA', label: 'ISNA', fullName: 'Indonesia Sport Nutritionist Association', desc: 'Gizi olahraga: nutrisi untuk performa atlet, kebugaran fisik, dan pengaturan berat badan.', color: 'green' },
                      { value: 'ASNI', label: 'ASNI', fullName: 'Asosiasi Nutrisionis Indonesia', desc: 'Pengembangan kapasitas ahli gizi/nutrisionis: komunitas, edukasi, dan ketahanan pangan.', color: 'purple' },
                    ].map(opt => (
                      <label key={opt.value}
                        className={`relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.subject === opt.value
                            ? opt.color === 'blue' ? 'border-blue-500 bg-blue-50' : opt.color === 'green' ? 'border-emerald-500 bg-emerald-50' : 'border-purple-500 bg-purple-50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}>
                        <input type="radio" name="subject" value={opt.value} checked={formData.subject === opt.value} onChange={handleChange} className="sr-only" />
                        {formData.subject === opt.value && (
                          <div className="absolute top-3 right-3">
                            <CheckCircle className={`w-5 h-5 ${opt.color === 'blue' ? 'text-blue-500' : opt.color === 'green' ? 'text-emerald-500' : 'text-purple-500'}`} />
                          </div>
                        )}
                        <span className={`text-xl font-black mb-1 ${opt.color === 'blue' ? 'text-blue-700' : opt.color === 'green' ? 'text-emerald-700' : 'text-purple-700'}`}>{opt.label}</span>
                        <span className="text-xs font-bold text-slate-700 mb-2 leading-tight">{opt.fullName}</span>
                        <span className="text-xs text-slate-500 leading-relaxed">{opt.desc}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Presentation Type */}
                <div className="mb-6">
                  <label className="block text-sm font-bold text-slate-700 mb-3">Jenis Presentasi *</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'oral', label: '🎤 Oral Presentation', desc: 'Presentasi lisan di depan peserta' },
                      { value: 'poster', label: '🖼️ Poster Presentation', desc: 'Penyajian dalam bentuk poster ilmiah' },
                    ].map(opt => (
                      <label key={opt.value}
                        className={`flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.presentationType === opt.value ? 'border-violet-500 bg-violet-50' : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}>
                        <input type="radio" name="presentationType" value={opt.value} checked={formData.presentationType === opt.value} onChange={handleChange} className="sr-only" />
                        <span className="font-bold text-slate-800 text-sm mb-0.5">{opt.label}</span>
                        <span className="text-xs text-slate-500">{opt.desc}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Publication Type */}
                <div className="mb-5">
                  <label className="block text-sm font-bold text-slate-700 mb-3">Jenis Publikasi *</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { value: 'prosiding', label: '📄 Prosiding', desc: 'Publikasi di Prosiding TIN 2026' },
                      { value: 'suplemen_jurnal', label: '📰 Suplemen Jurnal', desc: 'Publikasi di edisi suplemen jurnal' },
                      { value: 'jurnal_reguler', label: '📚 Jurnal Reguler', desc: 'Submit ke jurnal terakreditasi' },
                    ].map(opt => (
                      <label key={opt.value}
                        className={`flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.publicationType === opt.value ? 'border-violet-500 bg-violet-50' : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}>
                        <input type="radio" name="publicationType" value={opt.value} checked={formData.publicationType === opt.value} onChange={handleChange} className="sr-only" />
                        <span className="font-bold text-slate-800 text-sm mb-0.5">{opt.label}</span>
                        <span className="text-xs text-slate-500">{opt.desc}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Publication Target (conditional) */}
                {formData.publicationType && (
                  <div>
                    <label className={labelClass}>Target Jurnal / Prosiding *</label>
                    <select name="publicationTarget" value={formData.publicationTarget} onChange={handleChange} required className={inputClass}>
                      <option value="">Pilih Target Publikasi</option>
                      {availableTargets.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <button disabled={loading || success} type="submit"
                className="w-full h-14 rounded-2xl text-lg font-bold text-white transition-all disabled:opacity-60 hover:scale-[1.01] active:scale-[0.99] shadow-lg"
                style={{ background: loading ? '#94a3b8' : 'linear-gradient(135deg, #4f46e5, #6d28d9)' }}>
                {loading ? 'Memproses Pendaftaran...' : '📄 Selesaikan Registrasi CFP'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-500">
              Sudah punya akun CFP?{' '}
              <Link href="/login" className="font-bold text-indigo-600 hover:underline">Masuk di sini</Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

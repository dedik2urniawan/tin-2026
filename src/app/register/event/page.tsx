'use client'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { Ticket, User, CreditCard, CheckCircle } from 'lucide-react'

export default function RegisterEventPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string|null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()
  
  const [formData, setFormData] = useState({
    email: '', password: '', gelarDepan: '', namaLengkap: '', gelarBelakang: '',
    alamat: '', jenisKelamin: '', instansi: '', kta: '', hp: '', kategori: ''
  })
  const [file, setFile] = useState<File|null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) { setError("Bukti transfer wajib diupload"); return; }
    setLoading(true)
    setError(null)

    const fullName = `${formData.gelarDepan} ${formData.namaLengkap} ${formData.gelarBelakang}`.trim()

    try {
      // Step 1: Upload bukti bayar terlebih dahulu menggunakan anon key
      // (storage bucket 'payments' harus public atau ada policy upload)
      const fileExt = file.name.split('.').pop()
      const tempFileName = `pending-${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`
      
      const { error: uploadError } = await supabase.storage
        .from('payments')
        .upload(tempFileName, file)
      
      if (uploadError) {
        // Jika gagal upload sebelum login, coba daftar dulu lalu upload
        // Lanjut ke edge function dengan payment_proof_url kosong sementara
        console.warn('Upload awal gagal, akan retry setelah registrasi:', uploadError.message)
      }

      // Step 2: Panggil Edge Function untuk buat akun + simpan profil
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/register-event`,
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
            category: formData.kategori,
            payment_proof_url: uploadError ? null : tempFileName,
          }),
        }
      )

      const result = await res.json()
      if (!res.ok || result.error) {
        setError(result.error || 'Pendaftaran gagal, silakan coba lagi.')
        setLoading(false)
        return
      }

      // Step 3: Set session setelah registrasi berhasil
      if (result.session) {
        await supabase.auth.setSession({
          access_token: result.session.access_token,
          refresh_token: result.session.refresh_token,
        })

        // Jika upload awal gagal, coba upload ulang sekarang sudah terlogin
        if (uploadError && result.user?.id) {
          const retryFileName = `${result.user.id}-${Math.random().toString(36).slice(2)}.${fileExt}`
          const { error: retryUploadError } = await supabase.storage
            .from('payments')
            .upload(retryFileName, file)
          
          if (!retryUploadError) {
            // Update payment_proof_url di database
            await supabase
              .from('registrations')
              .update({ payment_proof_url: retryFileName })
              .eq('user_id', result.user.id)
          }
        }
      }

      setSuccess(true)
      setTimeout(() => router.push('/dashboard'), 2000)

    } catch (err: any) {
      setError('Terjadi kesalahan jaringan: ' + (err.message || 'Coba lagi.'))
      setLoading(false)
    }
  }

  const inputClass = "w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary-400 focus:border-primary-400 outline-none transition-all text-slate-800 placeholder-slate-400 shadow-sm"
  const labelClass = "block text-sm font-semibold text-slate-700 mb-1.5"

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16" style={{ background: 'linear-gradient(135deg, #f8faff 0%, #eff6ff 50%, #f8faff 100%)' }}>
        <div className="max-w-3xl w-full mx-auto px-4 sm:px-6">

          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/register" className="inline-flex items-center text-primary-600 hover:text-primary-800 text-sm font-medium mb-4 hover:underline">
              ← Kembali ke Pilihan Registrasi
            </Link>
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-bold mb-4 border border-primary-200 ml-4">
              <Ticket className="w-4 h-4 mr-2" /> Pendaftaran Peserta TIN 2026
            </div>
            <h1 className="text-3xl font-black mb-2" style={{ color: '#0f2a5e' }}>Registrasi Even TIN 2026</h1>
            <p className="text-slate-500">Lengkapi data diri dan unggah bukti pembayaran Anda</p>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 lg:p-10">
            {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm">{error}</div>}
            {success && (
              <div className="mb-6 p-6 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-center">
                <CheckCircle className="w-10 h-10 mx-auto mb-2 text-emerald-500" />
                <p className="font-bold text-lg">Registrasi Berhasil!</p>
                <p className="text-sm mt-1">Mengalihkan ke Dashboard...</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Informasi Akun */}
              <div className="p-6 rounded-2xl bg-primary-50 border border-primary-100">
                <h3 className="text-lg font-bold text-primary-900 mb-5 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-primary-600 text-white text-xs font-black flex items-center justify-center mr-3">1</div>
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

              {/* Data Pribadi */}
              <div className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-slate-700 text-white text-xs font-black flex items-center justify-center mr-3">2</div>
                  Data Pribadi
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className={labelClass}>Nama Lengkap (Sesuai Sertifikat) *</label>
                    <div className="grid gap-2" style={{ gridTemplateColumns: '160px 1fr 200px' }}>
                      <input type="text" name="gelarDepan" value={formData.gelarDepan} onChange={handleChange} placeholder="Gelar Depan" className={inputClass} />
                      <input type="text" name="namaLengkap" value={formData.namaLengkap} onChange={handleChange} required placeholder="Nama Lengkap" className={inputClass} />
                      <input type="text" name="gelarBelakang" value={formData.gelarBelakang} onChange={handleChange} placeholder="Gelar Belakang (S.Gz, M.Kes)" className={inputClass} />
                    </div>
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

              {/* Informasi Pembayaran */}
              <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100">
                <h3 className="text-lg font-bold text-amber-900 mb-5 flex items-center">
                  <div className="w-7 h-7 rounded-full bg-amber-500 text-white text-xs font-black flex items-center justify-center mr-3">3</div>
                  Informasi Pembayaran
                </h3>
                <div className="mb-5 p-4 bg-white rounded-xl border border-amber-200 shadow-sm">
                  <p className="text-sm text-slate-600 mb-1 font-medium">Transfer Pembayaran ke:</p>
                  <p className="text-xl font-black text-slate-900">Bank Mandiri <span className="text-primary-700">126 000 728 5520</span></p>
                  <p className="text-sm font-semibold text-slate-600 mt-0.5">a/n DPP PERSAGI-ADVOKASI</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className={labelClass}>Kategori Kepesertaan *</label>
                    <select name="kategori" value={formData.kategori} onChange={handleChange} required className={inputClass}>
                      <option value="">Pilih Kategori</option>
                      <option value="Anggota Aktif PERSAGI">Anggota Aktif PERSAGI — Rp 1.500.000</option>
                      <option value="Umum">Umum — Rp 2.000.000</option>
                      <option value="Mahasiswa Undergraduate">Mahasiswa Undergraduate — Rp 1.000.000</option>
                      <option value="Onsite">Onsite — Rp 2.000.000</option>
                      <option value="Paket Fullboard">Paket Fullboard — Rp 3.000.000</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Upload Bukti Transfer (maks. 2MB) *</label>
                    <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} required accept="image/*,.pdf" className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-primary-100 file:text-primary-700 hover:file:bg-primary-200 transition-all" />
                  </div>
                </div>
              </div>

              <button disabled={loading || success} type="submit"
                className="w-full h-14 rounded-2xl text-lg font-bold text-white transition-all disabled:opacity-60 hover:scale-[1.01] active:scale-[0.99] shadow-lg"
                style={{ background: loading ? '#94a3b8' : 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
                {loading ? 'Memproses Pendaftaran...' : '✅ Selesaikan Pendaftaran'}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-slate-500">
              Sudah mendaftar?{' '}
              <Link href="/login" className="font-bold text-primary-600 hover:underline">Masuk di sini</Link>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

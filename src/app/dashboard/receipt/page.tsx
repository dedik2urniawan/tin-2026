import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import PrintButton from '@/components/ui/PrintButton'

export default async function ReceiptPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  const { data: registration } = await supabase.from('registrations').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).single()

  if (!registration || registration.status !== 'approved') {
    return <div className="p-10 text-center font-bold text-xl text-slate-700">Akses Ditolak. Registrasi belum disetujui.</div>
  }

  const invoiceId = `INV/TIN2026/${new Date(registration.created_at).getFullYear()}/${registration.id.slice(0, 6).toUpperCase()}`

  return (
    <div className="min-h-screen bg-slate-50 py-10 print:py-0 print:bg-white font-sans text-slate-800">
      <div className="max-w-3xl mx-auto bg-white p-12 sm:p-16 shadow-lg rounded-sm print:shadow-none print:w-full">
        
        {/* Header Section */}
        <div className="flex justify-between items-start mb-12 border-b-2 border-slate-900 pb-8">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">Kuitansi Pembayaran</h1>
            <p className="text-slate-500 font-medium mt-1">Resi Pembayaran Resmi TIN 2026</p>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-black text-primary-600 tracking-tighter">TIN 2026</h2>
            <p className="text-sm font-bold text-slate-600 mt-1">Dewan Pimpinan Pusat PERSAGI</p>
            <p className="text-xs text-slate-500">Jl. Hang Jebat III Blok F3,<br/>Kebayoran Baru, Jakarta Selatan</p>
          </div>
        </div>

        {/* Invoice Meta */}
        <div className="flex justify-between mb-12">
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Diterima Dari:</p>
            <p className="font-bold text-lg uppercase">{profile?.full_name}</p>
            <p className="text-sm text-slate-600 font-medium">{profile?.institution}</p>
            <p className="text-sm text-slate-600">{user.email}</p>
          </div>
          <div className="text-right">
            <div className="mb-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Nomor Kuitansi</p>
              <p className="font-mono font-bold text-slate-900">{invoiceId}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Tanggal Terbit</p>
              <p className="font-bold text-slate-900">
                {new Date(registration.updated_at || registration.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric', month: 'long', year: 'numeric'
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Table Details */}
        <div className="mb-12">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-300 bg-slate-50">
                <th className="py-3 px-4 font-bold text-sm text-slate-600 uppercase">Deskripsi Pembayaran</th>
                <th className="py-3 px-4 font-bold text-sm text-slate-600 uppercase text-right">Jumlah Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="py-6 px-4">
                  <p className="font-bold text-slate-900">Registrasi Luring (Offline)</p>
                  <p className="text-sm text-slate-500 mt-1">Acara: Temu Ilmiah Nasional PERSAGI 2026</p>
                  <p className="text-sm text-slate-500">Kategori: {registration.category}</p>
                  {registration.kta_number && <p className="text-sm text-slate-500">KTA: {registration.kta_number}</p>}
                </td>
                <td className="py-6 px-4 text-right font-black text-xl text-slate-900 align-top">
                  L U N A S
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Amount in words & Signature */}
        <div className="flex justify-between items-end mt-16 pt-8 border-t border-slate-100">
          <div className="w-1/2">
             <div className="inline-block border-2 border-emerald-500 text-emerald-600 rounded-lg px-6 py-2 pb-1 font-black uppercase tracking-widest rotate-[-5deg] opacity-80 text-xl">
               PAID OFF
             </div>
             <p className="mt-6 text-xs text-slate-400">Dokumen elektronik ini digenerate secara otomatis oleh sistem.</p>
          </div>
          <div className="w-64 text-center">
             <p className="text-sm font-medium mb-16">Panitia Pelaksana TIN 2026</p>
             <div className="border-t border-slate-800 pt-2">
               <p className=" font-bold text-slate-900">Bendahara Kegiatan</p>
             </div>
          </div>
        </div>

      </div>

      <PrintButton label="Cetak Kuitansi (PDF)" />
    </div>
  )
}

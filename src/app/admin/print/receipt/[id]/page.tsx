import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import PrintAction from '@/components/ui/PrintAction'

export default async function AdminPrintReceipt({ params }: { params: Promise<{ id: string }> }) {
  const { id: userId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== 'admin@tin2026.com') redirect('/')

  const { data: profile } = await supabase.from('users').select('*').eq('id', userId).single()
  const { data: registration } = await supabase.from('registrations').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle()

  const HARGA: Record<string, string> = {
    'Anggota Aktif PERSAGI': 'Rp 1.500.000',
    'Umum': 'Rp 2.000.000',
    'Mahasiswa Undergraduate': 'Rp 1.000.000',
    'Onsite': 'Rp 2.000.000',
    'Paket Fullboard': 'Rp 3.000.000',
  }

  if (!profile || !registration) {
    return <div className="flex items-center justify-center min-h-screen text-red-600 font-bold">Data peserta tidak ditemukan.</div>
  }

  const invoiceNum = `INV-TIN2026-${registration.id.slice(0,8).toUpperCase()}`
  const tanggal = new Date(registration.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-8">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden print:shadow-none print:rounded-none">
        {/* Print Button */}
        <div className="p-4 bg-slate-50 border-b flex justify-between items-center print:hidden">
          <span className="text-sm text-slate-500 font-medium">Preview Kuitansi — Admin View</span>
          <PrintAction className="px-4 py-2 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 text-sm transition-colors">
            🖨️ Cetak Kuitansi
          </PrintAction>
        </div>

        <div className="p-10">
          {/* Header */}
          <div className="flex items-start justify-between mb-8 pb-6 border-b-2 border-slate-200">
            <div>
              <div className="text-2xl font-black tracking-tighter" style={{ color: '#0f2a5e' }}>
                TIN<span style={{ color: '#2563eb' }}>2026</span>
              </div>
              <div className="text-sm text-slate-500 font-medium mt-0.5">PERSAGI — Temu Ilmiah Nasional II</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400 font-medium uppercase tracking-widest mb-1">KUITANSI RESMI</div>
              <div className="text-lg font-black font-mono text-slate-900">{invoiceNum}</div>
              <div className="text-xs text-slate-500 mt-0.5">{tanggal}</div>
            </div>
          </div>

          {/* Body */}
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-2 py-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Diterima dari</span>
              <span className="col-span-2 font-bold text-slate-900">{profile.full_name}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 py-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Instansi</span>
              <span className="col-span-2 font-bold text-slate-900">{profile.institution}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 py-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Kategori</span>
              <span className="col-span-2 font-bold text-slate-900">{registration.category}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 py-3 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Keperluan</span>
              <span className="col-span-2 font-bold text-slate-900">Biaya Registrasi TIN 2026 PERSAGI<br/>3–5 Juli 2026, The Trans Luxury Hotel, Surabaya</span>
            </div>

            {/* Amount */}
            <div className="mt-6 p-5 rounded-2xl border-2 flex justify-between items-center" style={{ borderColor: '#1d4ed8', background: '#eff6ff' }}>
              <span className="font-bold text-slate-700">Total Pembayaran</span>
              <span className="text-3xl font-black" style={{ color: '#1e40af' }}>
                {HARGA[registration.category] || 'Sesuai Kategori'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 leading-relaxed">
              Pembayaran dilakukan melalui transfer ke Bank Mandiri 126 000 728 5520 a/n DPP PERSAGI-ADVOKASI.
              Status: <span className={`font-bold ${registration.status === 'approved' ? 'text-emerald-600' : 'text-amber-600'}`}>
                {registration.status === 'approved' ? '✅ LUNAS & TERVERIFIKASI' : '⏳ Menunggu Verifikasi'}
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 flex justify-between items-end pt-6 border-t border-slate-200">
            <div className="text-xs text-slate-400">
              Kuitansi ini dicetak oleh Sistem TIN 2026 PERSAGI<br />
              Dicetak oleh: Panitia TIN 2026
            </div>
            <div className="text-center">
              <div className="h-16 w-32 border-b-2 border-slate-300 mb-1"></div>
              <div className="text-xs text-slate-500 font-medium">Panitia TIN 2026</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

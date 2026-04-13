import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import PrintAction from '@/components/ui/PrintAction'

export default async function AdminPrintTicket({ params }: { params: Promise<{ id: string }> }) {
  const { id: userId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== 'admin@tin2026.com') redirect('/')

  const { data: profile } = await supabase.from('users').select('*').eq('id', userId).single()
  const { data: registration } = await supabase.from('registrations').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle()
  const { data: ticket } = await supabase.from('tickets').select('*').eq('user_id', userId).maybeSingle()

  if (!profile || !registration) {
    return <div className="flex items-center justify-center min-h-screen text-red-600 font-bold">Data peserta tidak ditemukan.</div>
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-8">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden print:shadow-none print:rounded-none print:max-w-full">
        {/* Print Button - hidden when printing */}
        <div className="p-4 bg-slate-50 border-b flex justify-between items-center print:hidden">
          <span className="text-sm text-slate-500 font-medium">Preview Tiket — Admin View</span>
          <PrintAction className="px-4 py-2 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 text-sm transition-colors">
            🖨️ Cetak Tiket
          </PrintAction>
        </div>

        {/* Ticket */}
        <div style={{ background: 'linear-gradient(135deg, #0f2a5e 0%, #1d4ed8 60%, #1e40af 100%)' }}>
          <div className="px-8 pt-10 pb-6 text-center">
            <div className="text-white/60 text-xs font-bold uppercase tracking-widest mb-2">Temu Ilmiah Nasional II</div>
            <div className="text-white font-black text-4xl tracking-tighter mb-1">TIN 2026</div>
            <div className="text-blue-200 font-semibold">PERSAGI — Surabaya</div>
          </div>
        </div>

        <div className="p-8">
          {ticket && (
            <div className="text-center mb-6">
              <div className="bg-white border-2 border-slate-900 rounded-2xl p-4 inline-block shadow-inner">
                <div className="text-3xl font-black font-mono tracking-tighter text-slate-900">{ticket.unique_code}</div>
                <p className="text-xs text-slate-500 mt-1">Tunjukkan kode ini kepada panitia</p>
              </div>
            </div>
          )}

          <div className="space-y-3 text-sm">
            {[
              { label: 'Nama Lengkap', value: profile.full_name },
              { label: 'Instansi', value: profile.institution },
              { label: 'Kategori', value: registration.category },
              { label: 'Status', value: registration.status === 'approved' ? '✅ LUNAS & TERVERIFIKASI' : '⏳ Menunggu Verifikasi' },
              { label: 'Tanggal & Tempat', value: '3–5 Juli 2026 | The Trans Luxury Hotel, Surabaya' },
            ].map(item => (
              <div key={item.label} className="flex justify-between items-start py-2 border-b border-slate-100 last:border-0">
                <span className="text-slate-500 font-medium">{item.label}</span>
                <span className="font-bold text-slate-900 text-right max-w-[55%]">{item.value}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-2xl border border-blue-100 text-center text-xs text-blue-700">
            Dicetak oleh Panitia TIN 2026 PERSAGI
          </div>
        </div>
      </div>
    </div>
  )
}

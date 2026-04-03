import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import PrintButton from '@/components/ui/PrintButton'

export default async function TicketPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  const { data: registration } = await supabase.from('registrations').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).single()

  if (!registration || registration.status !== 'approved') {
    return <div className="p-10 text-center font-bold text-xl text-slate-700">Akses Ditolak. Registrasi Anda belum disetujui.</div>
  }

  // A generic QR Code rendering using a public API for demo purposes
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=TIN2026-${registration.id}`

  return (
    <div className="min-h-screen bg-slate-200 py-10 print:py-0 print:bg-white flex items-center justify-center font-sans">
      <div className="bg-white w-full max-w-2xl mx-auto shadow-2xl overflow-hidden flex flex-col sm:flex-row print:shadow-none print:max-w-none print:w-full">
        
        {/* Left / Top Side: Graphic & Logo */}
        <div className="bg-emerald-600 p-8 flex flex-col justify-between sm:w-1/3 text-white">
          <div>
            <h1 className="font-black text-3xl tracking-tighter leading-none mb-1">TIN<br/>2026</h1>
            <p className="text-emerald-100 text-xs font-semibold tracking-widest uppercase">E-Ticket</p>
          </div>
          
          <div className="mt-12 sm:mt-0">
            <h3 className="font-bold text-lg leading-tight uppercase relative z-10">Temu Ilmiah Nasional Persagi</h3>
            <p className="text-emerald-200 text-sm mt-2 opacity-80">26-28 Agustus 2026</p>
          </div>
        </div>

        {/* Right / Bottom Side: Info & QR */}
        <div className="p-8 sm:w-2/3 flex flex-col bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-50 via-white to-white relative">
          
          <div className="flex justify-between items-start mb-6 border-b border-dashed border-slate-300 pb-6">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nama Peserta</p>
              <h2 className="text-2xl font-bold text-slate-800 uppercase mt-1">{profile?.full_name}</h2>
              <p className="text-slate-500 font-medium text-sm mt-1">{profile?.institution}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Kategori</p>
              <p className="text-slate-800 font-bold mt-1 text-lg">{registration.category}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No. Ref Registrasi</p>
              <p className="font-mono text-slate-800 font-bold mt-1 tracking-wider text-sm">#TRX-{registration.id.slice(0, 8).toUpperCase()}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</p>
              <p className="text-emerald-600 font-black mt-1 uppercase text-sm flex items-center">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2"></span> VALID
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No. Anggota / KTA</p>
              <p className="text-slate-800 font-bold mt-1 text-sm">{registration.kta_number || '-'}</p>
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between">
            <div className="text-xs text-slate-500">
              <p className="font-bold text-slate-700 mb-1">PENTING:</p>
              <p>1. Tunjukkan QR Code ini pada saat registrasi ulang di lokasi acara.</p>
              <p>2. Dilarang membagikan barcode ke pihak lain.</p>
            </div>
            <div className="ml-6 flex-shrink-0 bg-white p-2 border border-slate-200 rounded-xl shadow-sm">
               {/* eslint-disable-next-line @next/next/no-img-element */}
               <img src={qrUrl} alt="QR Code" className="w-24 h-24 object-contain" />
            </div>
          </div>

          {/* Cutout details to make it look like a ticket */}
          <div className="absolute -left-3 top-1/2 w-6 h-6 bg-slate-200 print:bg-white rounded-full translate-y-[-50%] sm:hidden"></div>
          <div className="absolute -right-3 top-1/2 w-6 h-6 bg-slate-200 print:bg-white rounded-full translate-y-[-50%] sm:hidden"></div>
        </div>
        
      </div>

      <PrintButton label="Cetak Tiket (PDF)" />
    </div>
  )
}

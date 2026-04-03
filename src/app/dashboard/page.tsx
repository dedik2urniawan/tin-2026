import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { Ticket, FileText, CheckCircle, Clock, Download, FileSignature, CheckCircle2, XCircle, AlertCircle, ShieldCheck } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 1. Cek role dari metadata (tidak butuh query DB, selalu akurat)
  const metaRole = user.user_metadata?.role || user.app_metadata?.role
  if (metaRole === 'cfp_participant') redirect('/cfp/dashboard')

  // 2. Double-check via cfp_users table sebagai fallback
  const { data: cfpUser } = await supabase.from('cfp_users').select('id').eq('id', user!.id).maybeSingle()
  if (cfpUser) redirect('/cfp/dashboard')

  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single()
  const { data: registration } = await supabase.from('registrations').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle()

  const isAdmin = user.email === 'admin@tin2026.com'

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-12" style={{ background: 'linear-gradient(135deg, #f8faff 0%, #f1f5f9 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Page Header */}
          <div className="mb-8 flex justify-between items-end">
            <div>
              <p className="text-sm text-primary-600 font-semibold uppercase tracking-wider mb-1">TIN 2026 PERSAGI</p>
              <h1 className="text-3xl font-black" style={{ color: '#0f2a5e' }}>
                {isAdmin ? 'Panel Administrator' : 'Dashboard Peserta'}
              </h1>
              <p className="text-slate-500 mt-1">
                Selamat datang, <span className="font-bold text-slate-700">{profile?.full_name || user.email}</span>
              </p>
            </div>
            {isAdmin && (
              <Link href="/admin" className="px-6 py-2.5 bg-amber-100 text-amber-800 font-bold rounded-xl hover:bg-amber-200 transition-colors border border-amber-200">
                Admin Panel →
              </Link>
            )}
          </div>

          {/* Admin Panel */}
          {isAdmin ? (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 sm:p-12 relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-5 pointer-events-none">
                <ShieldCheck className="w-96 h-96 -mt-20 -mr-20" style={{ color: '#1e40af' }} />
              </div>
              <div className="relative z-10">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg" style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
                  <ShieldCheck className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-black mb-3" style={{ color: '#0f2a5e' }}>Pusat Kontrol TIN 2026</h2>
                <p className="text-slate-500 mb-8 max-w-2xl leading-relaxed">Kelola proses pendaftaran peserta dan review Call for Paper secara real-time.</p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/admin" className="flex items-center justify-center px-6 py-4 rounded-2xl font-bold text-white shadow-lg hover:scale-105 active:scale-95 transition-all" style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
                    <Ticket className="w-5 h-5 mr-3" /> Manajemen Registrasi Peserta
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

              {/* Main Status */}
              <div className="md:col-span-2 space-y-6">

                {/* Status Kepesertaan */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                  <h2 className="text-xl font-bold mb-6 flex items-center" style={{ color: '#0f2a5e' }}>
                    <Ticket className="w-6 h-6 mr-2 text-primary-600" /> Status Kepesertaan TIN 2026
                  </h2>

                  {registration?.status === 'pending' && (
                    <div className="bg-amber-50 p-6 rounded-2xl flex flex-col sm:flex-row items-start border border-amber-200">
                      <Clock className="w-10 h-10 text-amber-500 mr-4 shrink-0 mb-4 sm:mb-0" />
                      <div>
                        <h3 className="text-amber-800 font-bold text-lg mb-1">Menunggu Approval Admin</h3>
                        <p className="text-amber-700 text-sm leading-relaxed">Tim kami sedang memverifikasi bukti pembayaran Anda. Notifikasi maksimal 1×24 jam setelah divalidasi.</p>
                        <div className="mt-3 inline-flex px-4 py-2 bg-white/60 border border-amber-200 rounded-lg text-sm text-amber-800 font-medium">
                          Invoice ID: <span className="font-mono font-bold ml-2 text-amber-900">INV-{registration.id.slice(0,8).toUpperCase()}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {registration?.status === 'approved' && (
                    <div className="bg-emerald-50 p-6 rounded-2xl flex flex-col sm:flex-row items-start border border-emerald-200">
                      <CheckCircle className="w-10 h-10 text-emerald-500 mr-4 shrink-0 mb-4 sm:mb-0" />
                      <div className="flex-1">
                        <h3 className="text-emerald-800 font-bold text-lg mb-1">Pembayaran Lunas & Disetujui! 🎉</h3>
                        <p className="text-emerald-700 text-sm mb-5">Pendaftaran Anda telah terverifikasi. Tiket Digital dan Kuitansi Resmi siap diunduh.</p>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <Link href="/dashboard/ticket" target="_blank"
                            className="flex items-center justify-center px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-md w-full sm:w-auto">
                            <Download className="w-4 h-4 mr-2" /> Unduh Tiket (QR)
                          </Link>
                          <Link href="/dashboard/receipt" target="_blank"
                            className="flex items-center justify-center px-5 py-2.5 bg-white text-emerald-700 border border-emerald-300 rounded-xl font-bold hover:bg-emerald-50 transition-all w-full sm:w-auto">
                            <FileSignature className="w-4 h-4 mr-2" /> Cetak Kuitansi
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}

                  {!registration && (
                    <div className="text-center p-8 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                      <Ticket className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 mb-4 font-medium">Anda belum mendaftar sebagai peserta acara</p>
                      <Link href="/register/event" className="inline-flex items-center px-6 py-2.5 text-primary-700 font-bold bg-primary-50 rounded-xl hover:bg-primary-100 transition-colors border border-primary-200">
                        Daftar Sekarang →
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar Profile */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                  <h3 className="text-lg font-bold mb-4 border-b pb-3" style={{ color: '#0f2a5e' }}>Informasi Profil</h3>
                  <div className="space-y-3 text-sm">
                    {[
                      { label: 'Nama Sertifikat', value: profile?.full_name, highlight: false },
                      { label: 'Email', value: user.email, highlight: false },
                      { label: 'Instansi', value: profile?.institution || '-', highlight: false },
                      { label: 'Kategori', value: registration?.category || '-', highlight: true },
                    ].map(item => (
                      <div key={item.label} className={`p-3 rounded-xl border ${item.highlight ? 'bg-primary-50 border-primary-100' : 'bg-slate-50 border-slate-100'}`}>
                        <div className={`text-xs uppercase tracking-wider font-bold mb-0.5 ${item.highlight ? 'text-primary-600' : 'text-slate-400'}`}>{item.label}</div>
                        <div className={`font-bold ${item.highlight ? 'text-primary-900' : 'text-slate-900'}`}>{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  )
}

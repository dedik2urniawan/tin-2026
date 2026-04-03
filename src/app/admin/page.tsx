import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { CheckCircle, ExternalLink, ShieldCheck, Printer, Ticket } from 'lucide-react'
import { revalidatePath } from 'next/cache'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user || user.email !== 'admin@tin2026.com') redirect('/')

  const { data: regs } = await supabase.from('registrations')
    .select('*, user:users(*)')
    .order('created_at', { ascending: false })

  async function approveRegistration(formData: FormData) {
    'use server'
    const regId = formData.get('id') as string
    const supabaseAction = await createClient()
    await supabaseAction.from('registrations').update({ status: 'approved' }).eq('id', regId)
    const { data: reg } = await supabaseAction.from('registrations').select('user_id').eq('id', regId).single()
    if (reg) {
      const { data: existingTicket } = await supabaseAction.from('tickets').select('id').eq('user_id', reg.user_id).maybeSingle()
      if (!existingTicket) {
        await supabaseAction.from('tickets').insert({
          user_id: reg.user_id,
          registration_id: regId,
          unique_code: `TIN2026-${Math.floor(100000 + Math.random() * 900000)}`,
          status: 'lunas'
        })
      }
    }
    revalidatePath('/admin')
  }

  const totalPending = regs?.filter(r => r.status === 'pending').length || 0
  const totalApproved = regs?.filter(r => r.status === 'approved').length || 0

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-12" style={{ background: 'linear-gradient(135deg, #f8faff 0%, #f1f5f9 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Page Header */}
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black" style={{ color: '#0f2a5e' }}>Admin Board</h1>
              <p className="text-slate-500">Manajemen Approval Registrasi Peserta TIN 2026</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Pendaftar', value: regs?.length || 0, color: 'text-slate-700', bg: 'bg-white', border: 'border-slate-200' },
              { label: 'Menunggu Approval', value: totalPending, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
              { label: 'Sudah Disetujui', value: totalApproved, color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
              { label: 'Persen Terverifikasi', value: regs?.length ? `${Math.round(totalApproved / regs.length * 100)}%` : '0%', color: 'text-primary-700', bg: 'bg-primary-50', border: 'border-primary-200' },
            ].map((stat, i) => (
              <div key={i} className={`p-5 rounded-2xl border ${stat.bg} ${stat.border} shadow-sm`}>
                <div className={`text-3xl font-black mb-1 ${stat.color}`}>{stat.value}</div>
                <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Ticket className="w-5 h-5 text-primary-600" />
                Daftar Registrasi Peserta
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                  <tr>
                    <th className="px-5 py-4">Tanggal</th>
                    <th className="px-5 py-4">Peserta</th>
                    <th className="px-5 py-4">Instansi</th>
                    <th className="px-5 py-4">Kategori</th>
                    <th className="px-5 py-4 text-center">Bukti Bayar</th>
                    <th className="px-5 py-4 text-center">Status</th>
                    <th className="px-5 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {regs?.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-500">
                        {new Date(row.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">{row.user?.full_name}</div>
                        <div className="text-xs text-slate-400">{row.user?.phone}</div>
                      </td>
                      <td className="px-5 py-4 text-sm">{row.user?.institution}</td>
                      <td className="px-5 py-4">
                        <span className="text-xs font-bold px-2.5 py-1 bg-primary-50 text-primary-700 rounded-full border border-primary-100">
                          {row.category}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <a
                          href={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/payments/${row.payment_proof_url}`}
                          target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-xs font-bold gap-1">
                          <ExternalLink className="w-3.5 h-3.5" /> Cek
                        </a>
                      </td>
                      <td className="px-5 py-4 text-center">
                        {row.status === 'pending' ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">⏳ Menunggu</span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">✅ Approved</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-col gap-1.5 min-w-[180px]">
                          {/* Approve button */}
                          {row.status === 'pending' && (
                            <form action={approveRegistration}>
                              <input type="hidden" name="id" value={row.id} />
                              <button type="submit"
                                className="w-full inline-flex items-center justify-center px-3 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors text-xs gap-1.5">
                                <CheckCircle className="w-3.5 h-3.5" /> Setujui
                              </button>
                            </form>
                          )}
                          {/* Print Ticket */}
                          <Link href={`/admin/print/ticket/${row.user_id}`} target="_blank"
                            className="w-full inline-flex items-center justify-center px-3 py-2 bg-primary-50 text-primary-700 border border-primary-200 font-bold rounded-xl hover:bg-primary-100 transition-colors text-xs gap-1.5">
                            <Ticket className="w-3.5 h-3.5" /> Cetak Tiket
                          </Link>
                          {/* Print Receipt */}
                          <Link href={`/admin/print/receipt/${row.user_id}`} target="_blank"
                            className="w-full inline-flex items-center justify-center px-3 py-2 bg-slate-50 text-slate-700 border border-slate-200 font-bold rounded-xl hover:bg-slate-100 transition-colors text-xs gap-1.5">
                            <Printer className="w-3.5 h-3.5" /> Cetak Kuitansi
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {regs?.length === 0 && (
                    <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">Belum ada peserta yang mendaftar.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

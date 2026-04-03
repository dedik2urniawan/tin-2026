import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import { FileText, ExternalLink, CheckCircle, Search } from 'lucide-react'
import PaperRowClient from './PaperRowClient'

export default async function AdminPapersOJS() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user || user.email !== 'admin@tin2026.com') {
    redirect('/')
  }

  const { data: rawPapers } = await supabase.from('papers')
    .select('*')
    .order('created_at', { ascending: false })

  let papers = rawPapers || []
  if (papers.length > 0) {
    const userIds = papers.map((p: any) => p.user_id)
    const [{ data: evtUsers }, { data: cfpUsers }] = await Promise.all([
      supabase.from('users').select('*').in('id', userIds),
      supabase.from('cfp_users').select('*').in('id', userIds)
    ])
    
    papers = papers.map((p: any) => ({
        ...p,
        user: evtUsers?.find(u => u.id === p.user_id) || cfpUsers?.find(u => u.id === p.user_id)
    }))
  }



  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <FileText className="w-10 h-10 text-indigo-500" />
              <div>
                <h1 className="text-3xl font-bold text-slate-900">OJS Proceedings (Call For Papers)</h1>
                <p className="text-slate-600">Review & Seleksi Submit Abstrak Peserta Pameran Gizi</p>
              </div>
            </div>
            <Link href="/admin" className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 shadow-sm transition-colors">
              Pindah ke Registrasi Event
            </Link>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center">
               <Search className="w-5 h-5 text-slate-400 mr-2" />
               <input type="text" placeholder="Cari judul paper atau penulis..." className="bg-transparent border-none outline-none text-sm w-full font-medium" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-white border-b border-slate-200 text-slate-900 font-semibold">
                  <tr>
                    <th className="px-6 py-4">Tanggal Submit</th>
                    <th className="px-6 py-4">Author(s)</th>
                    <th className="px-6 py-4">Judul Abstrak</th>
                    <th className="px-6 py-4 text-center">Dokumen PDF</th>
                    <th className="px-6 py-4 text-center">Status Jurnal</th>
                    <th className="px-6 py-4 text-center">Aksi Reviewer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {papers?.map((row) => (
                    <PaperRowClient key={row.id} row={row} />
                  ))}
                  {papers?.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                        Belum ada abstrak penelitian yang di-submit.
                      </td>
                    </tr>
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

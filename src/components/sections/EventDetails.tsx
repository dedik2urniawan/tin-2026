'use client'
import React from 'react';
import { Presentation, Users, Utensils, Map, CheckCircle2, MapPin, Phone, Globe, Clock, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.1 } })
}

export default function EventDetails() {
  const events = [
    {
      id: "plenary",
      title: "Plenary Sessions",
      icon: <Presentation className="w-7 h-7 text-primary-600" />,
      bg: "bg-primary-50",
      border: "border-primary-200",
      iconBg: "bg-primary-100",
      badge: "text-primary-700 bg-primary-100",
      description: "6 Topik utama yang membahas isu strategis berskala nasional & internasional bersama pakar terkemuka.",
      items: ["Pakar Gizi Internasional", "Perwakilan Kemenkes RI", "Perwakilan BAPPENAS"],
    },
    {
      id: "symposium",
      title: "Simposium Paralel",
      icon: <Users className="w-7 h-7 text-violet-600" />,
      bg: "bg-violet-50",
      border: "border-violet-200",
      iconBg: "bg-violet-100",
      badge: "text-violet-700 bg-violet-100",
      description: "Kelas paralel intensif yang disesuaikan dengan fokus keilmuan dan profesi gizi masing-masing asosiasi.",
      items: ["Ruang A: AsDI — Gizi Klinik", "Ruang B: ISNA — Gizi Olahraga", "Ruang C: AsNI — Gizi Komunitas"],
    },
    {
      id: "expo",
      title: "Call for Paper & OJS",
      icon: <Utensils className="w-7 h-7 text-emerald-600" />,
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      iconBg: "bg-emerald-100",
      badge: "text-emerald-700 bg-emerald-100",
      description: "Ajang presentasi hasil penelitian ilmiah dan publikasi di jurnal terakreditasi Sinta 2 & Q3.",
      items: ["Poster Presentation", "Oral Presentation", "Jurnal Sinta 2 & Q3"],
    },
    {
      id: "ntp",
      title: "Nutrition Tourism",
      icon: <Map className="w-7 h-7 text-amber-600" />,
      bg: "bg-amber-50",
      border: "border-amber-200",
      iconBg: "bg-amber-100",
      badge: "text-amber-700 bg-amber-100",
      description: "Wisata edukasi gizi dan eksplorasi kekayaan budaya kuliner khas Jawa Timur secara interaktif.",
      items: ["Kunjungan Industri Pangan", "Eksplorasi Kuliner Lokal", "Networking Session"],
    }
  ];

  return (
    <>
      {/* Agenda Section */}
      <section id="agenda" className="py-24 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#eff6ff_0%,_transparent_60%)] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-bold mb-4 border border-primary-200">
              📅 Program Acara
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-5 tracking-tight" style={{ color: '#0f2a5e' }}>
              Agenda Utama
            </h2>
            <p className="text-lg text-slate-500 font-light leading-relaxed">
              Rangkaian kegiatan komprehensif yang dirancang khusus untuk meningkatkan kompetensi ahli gizi Indonesia.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((evt, idx) => (
              <motion.div
                key={evt.id}
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-50px' }}
                variants={fadeUp}
                className={`group p-7 rounded-2xl ${evt.bg} border ${evt.border} card-hover shadow-sm relative overflow-hidden`}
              >
                <div className="absolute -right-6 -bottom-6 opacity-5 group-hover:opacity-10 transition-opacity duration-500 transform group-hover:scale-110 group-hover:rotate-12">
                  {React.cloneElement(evt.icon as React.ReactElement<{ className: string }>, { className: 'w-36 h-36' })}
                </div>

                <div className={`w-14 h-14 rounded-2xl ${evt.iconBg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 shadow-sm`}>
                  {evt.icon}
                </div>

                <h3 className="text-xl font-bold text-slate-900 mb-3">{evt.title}</h3>
                <p className="text-slate-600 mb-5 leading-relaxed text-sm">{evt.description}</p>

                <ul className="space-y-2">
                  {evt.items.map((item, i) => (
                    <li key={i} className="flex items-center text-sm">
                      <CheckCircle2 className="w-4 h-4 mr-2.5 flex-shrink-0 text-slate-400" />
                      <span className="text-slate-700 font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Venue Section */}
      <section id="venue" className="py-24 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #0f2a5e 0%, #1d4ed8 50%, #1e40af 100%)' }}>
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-5 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%221%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 text-blue-200 text-sm font-bold mb-4 border border-white/20">
              📍 Lokasi Acara
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4 tracking-tight">Venue TIN 2026</h2>
            <p className="text-blue-200 text-lg font-light">Berlokasi di jantung Kota Pahlawan, Surabaya</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            
            {/* Hotel Info Card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.6 }}
              className="bg-white rounded-3xl p-8 shadow-2xl"
            >
              {/* Hotel Header */}
              <div className="flex items-start mb-6">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mr-4 flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}>
                  <span className="text-2xl">🏨</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-primary-600 uppercase tracking-widest mb-1">Official Venue</div>
                  <h3 className="text-2xl font-black text-slate-900 leading-tight">HARRIS Hotel & Conventions</h3>
                  <p className="text-primary-600 font-semibold">Gubeng — Surabaya</p>
                </div>
              </div>

              {/* Star Rating */}
              <div className="flex items-center gap-1 mb-6">
                {[...Array(4)].map((_, i) => (
                  <svg key={i} className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
                <span className="text-sm text-slate-500 ml-1 font-medium">Bintang 4 — Conventions Center</span>
              </div>

              {/* Details */}
              <div className="space-y-4">
                <div className="flex items-start p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <MapPin className="w-5 h-5 text-primary-600 mr-3 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900 text-sm mb-0.5">Alamat Lengkap</p>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      Jl. Bangka No.08-18, Gubeng, Kec. Gubeng,<br />
                      Surabaya, Jawa Timur 60281
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center p-3.5 bg-blue-50 rounded-xl border border-blue-100">
                    <Clock className="w-4 h-4 text-primary-600 mr-2.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-slate-700">Tanggal</p>
                      <p className="text-sm font-semibold text-primary-700">3–5 Juli 2026</p>
                    </div>
                  </div>
                  <div className="flex items-center p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
                    <Users className="w-4 h-4 text-emerald-600 mr-2.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-slate-700">Kapasitas</p>
                      <p className="text-sm font-semibold text-emerald-700">500+ Peserta</p>
                    </div>
                  </div>
                </div>

                <a
                  href="https://maps.google.com/?q=HARRIS+Hotel+Conventions+Gubeng+Surabaya"
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center w-full py-3.5 rounded-xl font-bold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] gap-2 text-white"
                  style={{ background: 'linear-gradient(135deg, #1e40af, #2563eb)' }}
                >
                  <MapPin className="w-4 h-4" />
                  Lihat di Google Maps
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </motion.div>

            {/* Map Embed / Visual */}
            <motion.div
              initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.6 }}
              className="space-y-5"
            >
              {/* Embedded Map */}
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 h-72">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3957.5432423!2d112.7460!3d-7.2659!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7fb82476f24c7%3A0x7ea8046db3cbe9ae!2sHARRIS%20Hotel%20%26%20Conventions%20Gubeng%20Surabaya!5e0!3m2!1sen!2sid!4v1680000000000"
                  width="100%" height="100%"
                  style={{ border: 0 }}
                  allowFullScreen loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Facilities */}
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/20">
                <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">✨ Fasilitas Venue</h4>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    '🎤 Grand Ballroom', '🖥️ Ruang Plenary', '🍽️ Catering Bergizi',
                    '🚗 Parkir Luas', '📶 WiFi High-Speed', '🏨 Akomodasi On-site',
                  ].map((f, i) => (
                    <div key={i} className="flex items-center text-blue-100 text-sm py-1.5">
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  )
}

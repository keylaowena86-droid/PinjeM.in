import { motion } from "motion/react";
import { ArrowRight, Building2, Camera, Wind } from "lucide-react";

export default function Hero({ onStartBorrowing }: { onStartBorrowing: () => void }) {
  return (
    <div className="relative overflow-hidden py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold tracking-tight text-white sm:text-6xl"
          >
            Pinjam Fasilitas Kampus <br />
            <span className="text-blue-500">Lebih Mudah & Cepat</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-400"
          >
            Sistem peminjaman ruangan, peralatan produksi, dan AC portable untuk mahasiswa MMTC.
            Cek ketersediaan dan ajukan permohonan secara online.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-10 flex items-center justify-center gap-x-6"
          >
            <button
              onClick={onStartBorrowing}
              className="group flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:bg-blue-500 hover:shadow-blue-500/20"
            >
              Mulai Pinjam
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
          </motion.div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {[
            {
              title: "Ruangan",
              desc: "Studio TV, Radio, Aula, dan Lab Komputer.",
              icon: Building2,
              color: "bg-blue-500/10 text-blue-500",
            },
            {
              title: "Peralatan",
              desc: "Kamera, Tripod, Mic, dan Mixer Audio.",
              icon: Camera,
              color: "bg-emerald-500/10 text-emerald-500",
            },
            {
              title: "AC Portable",
              desc: "Pendingin ruangan untuk kebutuhan studio.",
              icon: Wind,
              color: "bg-purple-500/10 text-purple-500",
            },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="relative flex flex-col rounded-2xl border border-white/5 bg-white/5 p-8 backdrop-blur-sm"
            >
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}>
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white">{feature.title}</h3>
              <p className="mt-2 text-gray-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Phone, User, ShieldCheck } from "lucide-react";
import { api } from "../lib/api";

interface PIC {
  id: number;
  name: string;
  role: string;
  contact: string;
}

export default function PICContacts() {
  const [pics, setPics] = useState<PIC[]>([]);

  useEffect(() => {
    api.pics.getAll()
      .then((data) => setPics(data))
      .catch((err) => console.error("Error fetching PICs:", err));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white">Kontak PIC</h2>
        <p className="mt-1 text-gray-400">Hubungi penanggung jawab untuk konfirmasi lebih lanjut.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {pics.map((pic) => (
          <div
            key={pic.id}
            className="group relative flex flex-col rounded-2xl border border-white/5 bg-white/5 p-8 transition-all hover:border-white/10 hover:bg-white/10"
          >
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600">
              <User className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-white">{pic.name}</h3>
            <div className="mt-2 flex items-center gap-2 text-sm text-gray-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>{pic.role}</span>
            </div>
            <div className="mt-6 flex items-center gap-3 rounded-xl bg-white/5 p-4">
              <Phone className="h-5 w-5 text-blue-500" />
              <span className="font-mono text-lg font-medium text-white">{pic.contact}</span>
            </div>
            <a
              href={`https://wa.me/${pic.contact.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-blue-600 py-3 font-semibold text-white transition-all hover:bg-blue-500"
            >
              Hubungi via WhatsApp
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

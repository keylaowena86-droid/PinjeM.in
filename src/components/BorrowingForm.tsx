import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect, useState } from "react";
import { Building2, Camera, Wind, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "../lib/utils";
import { api } from "../lib/api";

const formSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter"),
  nim: z.string().min(5, "NIM tidak valid"),
  organization: z.string().min(2, "Organisasi minimal 2 karakter"),
  category: z.enum(["room", "equipment", "ac"]),
  facility_id: z.string().min(1, "Pilih fasilitas"),
  date: z.string().min(1, "Pilih tanggal"),
  time: z.string().min(1, "Pilih waktu"),
  purpose: z.string().min(10, "Tujuan minimal 10 karakter"),
  proposal_url: z.string().url("URL proposal tidak valid").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

interface Facility {
  id: number;
  name: string;
  category: string;
  description: string;
  total_quantity: number;
  available_quantity?: number;
}

export default function BorrowingForm({ onSuccess }: { onSuccess: () => void }) {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      category: "room",
    },
  });

  const selectedCategory = watch("category");
  const selectedDate = watch("date");

  useEffect(() => {
    api.facilities.getAll(selectedDate)
      .then((data) => setFacilities(data))
      .catch((err) => console.error("Error fetching facilities:", err));
  }, [selectedDate]);

  const filteredFacilities = facilities.filter((f) => f.category === selectedCategory);

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    try {
      await api.requests.create({
        ...data,
        facility_id: parseInt(data.facility_id),
      });

      setIsSuccess(true);
      reset();
      setTimeout(() => {
        setIsSuccess(false);
        onSuccess();
      }, 3000);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-12 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold text-white">Permohonan Berhasil Dikirim!</h2>
        <p className="mt-2 text-gray-400">
          Silakan cek status peminjaman Anda di menu Schedule secara berkala.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-white/5 bg-white/5 p-8 backdrop-blur-sm">
      <h2 className="mb-8 text-2xl font-bold text-white">Formulir Peminjaman</h2>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-400">Nama Lengkap</label>
            <input
              {...register("name")}
              className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Masukkan nama lengkap"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400">NIM</label>
            <input
              {...register("nim")}
              className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Masukkan NIM"
            />
            {errors.nim && <p className="mt-1 text-xs text-red-500">{errors.nim.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400">Organisasi / UKM</label>
          <input
            {...register("organization")}
            className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Contoh: BEM MMTC"
          />
          {errors.organization && <p className="mt-1 text-xs text-red-500">{errors.organization.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">Kategori Peminjaman</label>
          <div className="grid grid-cols-3 gap-4">
            {[
              { id: "room", label: "Ruangan", icon: Building2 },
              { id: "equipment", label: "Alat", icon: Camera },
              { id: "ac", label: "AC Portable", icon: Wind },
            ].map((cat) => (
              <label
                key={cat.id}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-white/10 bg-white/5 p-4 transition-all hover:bg-white/10",
                  selectedCategory === cat.id && "border-blue-500 bg-blue-500/10 ring-1 ring-blue-500"
                )}
              >
                <input
                  type="radio"
                  {...register("category")}
                  value={cat.id}
                  className="sr-only"
                />
                <cat.icon className={cn("h-6 w-6 mb-2", selectedCategory === cat.id ? "text-blue-500" : "text-gray-400")} />
                <span className={cn("text-xs font-medium", selectedCategory === cat.id ? "text-white" : "text-gray-400")}>
                  {cat.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400">Pilih Fasilitas</label>
          <select
            {...register("facility_id")}
            className="mt-1 block w-full rounded-xl border border-white/10 bg-[#0a192f] px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Pilih fasilitas...</option>
            {filteredFacilities.map((f) => (
              <option key={f.id} value={f.id} disabled={f.available_quantity === 0}>
                {f.name} {f.available_quantity !== undefined ? `(Tersedia: ${f.available_quantity})` : ""}
              </option>
            ))}
          </select>
          {errors.facility_id && <p className="mt-1 text-xs text-red-500">{errors.facility_id.message}</p>}
          {!selectedDate && <p className="mt-1 text-xs text-amber-500/80 italic">Pilih tanggal terlebih dahulu untuk melihat ketersediaan.</p>}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-400">Tanggal</label>
            <input
              type="date"
              {...register("date")}
              className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400">Waktu</label>
            <input
              type="time"
              {...register("time")}
              className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            {errors.time && <p className="mt-1 text-xs text-red-500">{errors.time.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400">Tujuan Peminjaman</label>
          <textarea
            {...register("purpose")}
            rows={3}
            className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Jelaskan tujuan peminjaman secara detail"
          />
          {errors.purpose && <p className="mt-1 text-xs text-red-500">{errors.purpose.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400">Link Proposal (Google Drive/Lainnya)</label>
          <input
            {...register("proposal_url")}
            className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="https://drive.google.com/..."
          />
          {errors.proposal_url && <p className="mt-1 text-xs text-red-500">{errors.proposal_url.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-lg font-semibold text-white transition-all hover:bg-blue-500 disabled:opacity-50"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Mengirim...
            </>
          ) : (
            "Kirim Permohonan"
          )}
        </button>
      </form>
    </div>
  );
}

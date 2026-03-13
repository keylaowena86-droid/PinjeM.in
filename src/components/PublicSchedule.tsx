import { useEffect, useState } from "react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Calendar as CalendarIcon, Clock, User, Building2, CheckCircle2, XCircle, Clock3 } from "lucide-react";
import { cn } from "../lib/utils";
import { api } from "../lib/api";

interface Request {
  id: number;
  name: string;
  nim: string;
  organization: string;
  category: string;
  facility_name: string;
  date: string;
  time: string;
  purpose: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

interface Facility {
  id: number;
  name: string;
  category: string;
  description: string;
  total_quantity: number;
  available_quantity: number;
}

export default function PublicSchedule() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = (date: string) => {
    setIsLoading(true);
    Promise.all([
      api.requests.getAll(),
      api.facilities.getAll(date),
    ]).then(([requestsData, facilitiesData]) => {
      setRequests(requestsData);
      setFacilities(facilitiesData);
      setIsLoading(false);
    }).catch(err => {
      console.error("Error fetching schedule data:", err);
      setIsLoading(false);
    });
  };

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock3 className="h-4 w-4 text-amber-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      default:
        return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-3xl font-bold text-white">Status Fasilitas & Jadwal</h2>
          <p className="mt-1 text-gray-400">Pantau ketersediaan stok dan siapa yang sedang meminjam.</p>
        </div>
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium text-gray-400">Cek Tanggal:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Availability Section Grouped by Category */}
      <div className="space-y-12">
        {["room", "equipment", "ac"].map((category) => {
          const categoryFacilities = facilities.filter(f => f.category === category);
          if (categoryFacilities.length === 0) return null;

          return (
            <div key={category} className="space-y-6">
              <h3 className="flex items-center gap-2 text-xl font-bold text-white uppercase tracking-wider">
                {category === "room" ? <Building2 className="h-5 w-5 text-blue-500" /> : 
                 category === "equipment" ? <CalendarIcon className="h-5 w-5 text-emerald-500" /> : 
                 <Clock3 className="h-5 w-5 text-amber-500" />}
                Daftar {category === "room" ? "Ruangan" : category === "equipment" ? "Peralatan" : "AC Portable"}
              </h3>
              
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {categoryFacilities.map((f) => {
                  const currentBorrowers = requests.filter(r => 
                    r.facility_name === f.name && 
                    r.date === selectedDate && 
                    r.status === "approved"
                  );

                  return (
                    <div key={f.id} className="flex flex-col rounded-2xl border border-white/5 bg-white/5 p-6 transition-all hover:border-white/10">
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="text-lg font-bold text-white">{f.name}</h4>
                        <span className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                          f.available_quantity > 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"
                        )}>
                          {f.available_quantity > 0 ? "Tersedia" : "Penuh"}
                        </span>
                      </div>

                      <div className="mb-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-400">Total Stok</span>
                          <span className="text-white font-mono">{f.total_quantity} Unit</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-400">Sisa Tersedia</span>
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "text-xl font-mono font-bold",
                              f.available_quantity > 0 ? "text-blue-400" : "text-red-500"
                            )}>
                              {f.available_quantity}
                            </span>
                            <span className="text-xs text-gray-500">/ {f.total_quantity}</span>
                          </div>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/5">
                          <div 
                            className={cn(
                              "h-full transition-all duration-500",
                              f.available_quantity === 0 ? "bg-red-500" : "bg-blue-500"
                            )}
                            style={{ width: `${(f.available_quantity / f.total_quantity) * 100}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex-1 border-t border-white/5 pt-4">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Peminjam Hari Ini:</p>
                        {currentBorrowers.length > 0 ? (
                          <div className="space-y-2">
                            {currentBorrowers.map((b) => (
                              <div key={b.id} className="flex items-center justify-between rounded-lg bg-white/5 p-2 text-xs">
                                <div className="flex flex-col">
                                  <span className="font-medium text-gray-200">{b.organization}</span>
                                  <span className="text-[10px] text-gray-500">{b.name}</span>
                                </div>
                                <span className="text-blue-400">{b.time}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs italic text-gray-600">Belum ada peminjaman aktif.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-20 border-t border-white/5 pt-12">
        <h3 className="mb-8 text-2xl font-bold text-white flex items-center gap-2">
          <Clock3 className="h-6 w-6 text-blue-500" />
          Semua Riwayat & Antrean Jadwal
        </h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {requests.length === 0 ? (
            <div className="col-span-full flex h-48 flex-col items-center justify-center rounded-2xl border border-white/5 bg-white/5 text-gray-500">
              <CalendarIcon className="mb-2 h-12 w-12 opacity-20" />
              <p>Belum ada data peminjaman.</p>
            </div>
          ) : (
            requests.map((request) => (
              <div
                key={request.id}
                className="group relative flex flex-col rounded-2xl border border-white/5 bg-white/5 p-6 transition-all hover:border-white/10 hover:bg-white/10"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider",
                      getStatusBadge(request.status)
                    )}
                  >
                    {getStatusIcon(request.status)}
                    {request.status}
                  </span>
                  <span className="text-xs text-gray-500">
                    {format(new Date(request.created_at), "dd MMM yyyy", { locale: idLocale })}
                  </span>
                </div>

                <h3 className="mb-1 text-lg font-bold text-white">{request.facility_name}</h3>
                <p className="mb-4 text-sm text-gray-400 line-clamp-2">{request.purpose}</p>

                <div className="mt-auto space-y-2 border-t border-white/5 pt-4">
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <User className="h-4 w-4 text-blue-500" />
                    <span>{request.name} ({request.organization})</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <CalendarIcon className="h-4 w-4 text-blue-500" />
                    <span>{format(new Date(request.date), "EEEE, dd MMMM yyyy", { locale: idLocale })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <Clock className="h-4 w-4 text-blue-500" />
                    <span>{request.time} WIB</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

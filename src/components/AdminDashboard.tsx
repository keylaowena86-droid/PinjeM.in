import { useEffect, useState, FormEvent } from "react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { CheckCircle2, XCircle, Clock3, FileText, User, Calendar, Clock, Loader2 } from "lucide-react";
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
  proposal_url: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

interface Facility {
  id: number;
  name: string;
  category: string;
  description: string;
  total_quantity: number;
}

export default function AdminDashboard() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [activeTab, setActiveTab] = useState<"requests" | "facilities">("requests");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<number | null>(null);
  
  // Facility form state
  const [editingFacility, setEditingFacility] = useState<Facility | null>(null);
  const [facilityForm, setFacilityForm] = useState({
    name: "",
    category: "room",
    description: "",
    total_quantity: 1
  });

  const fetchData = () => {
    setIsLoading(true);
    Promise.all([
      api.requests.getAll(),
      api.facilities.getAll(),
    ]).then(([requestsData, facilitiesData]) => {
      setRequests(requestsData);
      setFacilities(facilitiesData);
      setIsLoading(false);
    }).catch(err => {
      console.error("Error fetching admin data:", err);
      setIsLoading(false);
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    setIsUpdating(id);
    try {
      await api.requests.updateStatus(id, status);
      fetchData();
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setIsUpdating(null);
    }
  };

  const handleFacilitySubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingFacility) {
        await api.facilities.update(editingFacility.id, facilityForm);
      } else {
        await api.facilities.create(facilityForm);
      }

      setEditingFacility(null);
      setFacilityForm({ name: "", category: "room", description: "", total_quantity: 1 });
      fetchData();
    } catch (error) {
      console.error("Error saving facility:", error);
    }
  };

  const deleteFacility = async (id: number) => {
    if (!confirm("Hapus fasilitas ini?")) return;
    try {
      await api.facilities.delete(id);
      fetchData();
    } catch (error) {
      console.error("Error deleting facility:", error);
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
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-3xl font-bold text-white">Admin Dashboard</h2>
          <p className="mt-1 text-gray-400">Kelola permohonan dan stok fasilitas.</p>
        </div>
        <div className="flex rounded-xl bg-white/5 p-1">
          <button
            onClick={() => setActiveTab("requests")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-all",
              activeTab === "requests" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
            )}
          >
            Permohonan
          </button>
          <button
            onClick={() => setActiveTab("facilities")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-all",
              activeTab === "facilities" ? "bg-blue-600 text-white" : "text-gray-400 hover:text-white"
            )}
          >
            Kelola Stok
          </button>
        </div>
      </div>

      {activeTab === "requests" ? (
        <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-sm font-medium text-gray-400">
                  <th className="px-6 py-4">Peminjam</th>
                  <th className="px-6 py-4">Fasilitas</th>
                  <th className="px-6 py-4">Jadwal</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {requests.map((request) => (
                  <tr key={request.id} className="transition-colors hover:bg-white/5">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-white">{request.name}</span>
                        <span className="text-xs text-gray-500">{request.nim} - {request.organization}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-white">{request.facility_name}</span>
                        <span className="text-xs text-gray-500 uppercase">{request.category}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col text-sm text-gray-300">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-blue-500" />
                          <span>{format(new Date(request.date), "dd MMM yyyy", { locale: idLocale })}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-blue-500" />
                          <span>{request.time} WIB</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wider",
                          request.status === "approved" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                          request.status === "rejected" ? "bg-red-500/10 text-red-500 border-red-500/20" :
                          "bg-amber-500/10 text-amber-500 border-amber-500/20"
                        )}
                      >
                        {request.status === "approved" ? <CheckCircle2 className="h-3 w-3" /> :
                         request.status === "rejected" ? <XCircle className="h-3 w-3" /> :
                         <Clock3 className="h-3 w-3" />}
                        {request.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {request.proposal_url && (
                          <a
                            href={request.proposal_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                            title="Lihat Proposal"
                          >
                            <FileText className="h-4 w-4" />
                          </a>
                        )}
                        
                        {request.status === "pending" && (
                          <>
                            <button
                              onClick={() => updateStatus(request.id, "approved")}
                              disabled={isUpdating === request.id}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white disabled:opacity-50"
                              title="Approve"
                            >
                              {isUpdating === request.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => updateStatus(request.id, "rejected")}
                              disabled={isUpdating === request.id}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white disabled:opacity-50"
                              title="Reject"
                            >
                              {isUpdating === request.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <div className="rounded-2xl border border-white/5 bg-white/5 p-6">
              <h3 className="mb-6 text-xl font-bold text-white">
                {editingFacility ? "Edit Fasilitas" : "Tambah Fasilitas"}
              </h3>
              <form onSubmit={handleFacilitySubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-400">Nama Fasilitas</label>
                  <input
                    type="text"
                    required
                    value={facilityForm.name}
                    onChange={(e) => setFacilityForm({ ...facilityForm, name: e.target.value })}
                    className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-400">Kategori</label>
                  <select
                    value={facilityForm.category}
                    onChange={(e) => setFacilityForm({ ...facilityForm, category: e.target.value })}
                    className="mt-1 block w-full rounded-xl border border-white/10 bg-[#0a192f] px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="room">Ruangan</option>
                    <option value="equipment">Peralatan</option>
                    <option value="ac">AC</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-400">Total Stok</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={facilityForm.total_quantity}
                    onChange={(e) => setFacilityForm({ ...facilityForm, total_quantity: parseInt(e.target.value) })}
                    className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-400">Deskripsi</label>
                  <textarea
                    rows={3}
                    value={facilityForm.description}
                    onChange={(e) => setFacilityForm({ ...facilityForm, description: e.target.value })}
                    className="mt-1 block w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-blue-600 py-2 font-semibold text-white hover:bg-blue-500"
                  >
                    {editingFacility ? "Simpan Perubahan" : "Tambah Fasilitas"}
                  </button>
                  {editingFacility && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFacility(null);
                        setFacilityForm({ name: "", category: "room", description: "", total_quantity: 1 });
                      }}
                      className="rounded-xl bg-white/5 px-4 py-2 font-semibold text-white hover:bg-white/10"
                    >
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-white/5 bg-white/5">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-sm font-medium text-gray-400">
                    <th className="px-6 py-4">Fasilitas</th>
                    <th className="px-6 py-4">Kategori</th>
                    <th className="px-6 py-4">Stok</th>
                    <th className="px-6 py-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {facilities.map((f) => (
                    <tr key={f.id} className="transition-colors hover:bg-white/5">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-white">{f.name}</span>
                          <span className="text-xs text-gray-500 line-clamp-1">{f.description}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs uppercase text-gray-400">{f.category}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-blue-400">{f.total_quantity}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setEditingFacility(f);
                              setFacilityForm({
                                name: f.name,
                                category: f.category,
                                description: f.description || "",
                                total_quantity: f.total_quantity
                              });
                            }}
                            className="rounded-lg bg-white/5 p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteFacility(f.id)}
                            className="rounded-lg bg-red-500/10 p-2 text-red-500 hover:bg-red-500 hover:text-white"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

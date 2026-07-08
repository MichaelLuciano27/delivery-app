import { useState, useEffect } from "react";
import { TruckIcon } from "lucide-react";
import toast from "react-hot-toast";
import type { DeliveryPartner } from "../../types";
import Loading from "../../components/Loading";
import { dummyDashboardOrdersData, dummyDeliveryPartnerData } from "../../assets/assets";

export default function AdminOrders() {

    const currency = import.meta.env.VITE_CURRENCY_SYMBOL || "$";

    const [orders, setOrders] = useState<any[]>([]);
    const [partners, setPartners] = useState<DeliveryPartner[]>([]);
    const [loading, setLoading] = useState(true);
    const [assignModal, setAssignModal] = useState<string | null>(null);
    const [selectedPartner, setSelectedPartner] = useState("");

    const fetchOrders = async () => {
        setOrders(dummyDashboardOrdersData)
        setTimeout(() => setLoading(false), 1000)
    };

    const fetchPartners = async () => {
        setPartners(dummyDeliveryPartnerData as any)
        setTimeout(() => setLoading(false), 1000)
    };

    useEffect(() => {
        fetchOrders();
        fetchPartners();
    }, []);

    const handleStatusChange = async (id: string, newStatus: string) => {
        console.log(id, newStatus);
    };

    const handleAssign = async () => {
        if (!assignModal || !selectedPartner) return;
        toast.success("Repartidor asignado!");
        setAssignModal(null);
        setSelectedPartner("");
    };

    const statusOptions = ["Realizado", "Confirmado", "Asignado", "Empacado", "En camino", "Entregado", "Cancelado"];
    const statusColors: any = {
        Realizado: "bg-blue-100 text-blue-800",
        Confirmado: "bg-amber-100 text-amber-800",
        Asignado: "bg-indigo-100 text-indigo-800",
        Empacado: "bg-cyan-100 text-cyan-800",
        "En camino": "bg-purple-100 text-purple-800",
        Entregado: "bg-green-100 text-green-800",
        Cancelado: "bg-red-100 text-red-800",
    };

    if (loading) return <Loading />

    return (
        <>
            <div className="bg-white rounded-2xl shadow-sm border border-app-border overflow-hidden">
                <div className="px-6 py-5 border-b border-app-border">
                    <h2 className="text-xl font-semibold text-zinc-900">Pedidos</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-app-cream/50 text-zinc-500 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-6 py-4">Detalles del pedido</th>
                                <th className="px-6 py-4">Cliente</th>
                                <th className="px-6 py-4">Total</th>
                                <th className="px-6 py-4">Socio de entrega</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-app-border">
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">No se encontraron pedidos.</td>
                                </tr>
                            ) : (
                                orders.map((order: any) => (
                                    <tr key={order._id} className="hover:bg-zinc-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-zinc-900">#{order._id.slice(-6)}</p>
                                            <p className="text-xs text-zinc-500">{new Date(order.createdAt).toLocaleString()}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-medium text-zinc-900">{order.user?.name || "Usuario desconocido"}</p>
                                            <p className="text-xs text-zinc-500">{order.user?.email || "No email"}</p>
                                        </td>
                                        <td className="px-6 py-4 font-medium">{currency}{order.total.toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            {order.deliveryPartner ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="size-6 rounded-full bg-app-green flex-center">
                                                        <span className="text-white text-[10px] font-semibold">{order.deliveryPartner.name?.charAt(0)}</span>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-medium text-zinc-900">{order.deliveryPartner.name}</p>
                                                        <p className="text-[10px] text-zinc-500">{order.deliveryPartner.phone}</p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button onClick={() => { setAssignModal(order._id); setSelectedPartner(""); }} className="px-3 py-1.5 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1">
                                                    <TruckIcon className="size-3" /> Asignar
                                                </button>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={order.status}
                                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border-r-8 border-transparent outline-none cursor-pointer leading-tight ${statusColors[order.status] || "bg-zinc-100 text-zinc-800"}`}
                                            >
                                                {statusOptions.map((s) => (<option key={s} value={s}>{s}</option>))}
                                            </select>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Assign Modal */}
            {assignModal && (
                <>
                    <div className="fixed inset-0 bg-app-cream/80 backdrop-blur z-50" onClick={() => setAssignModal(null)} />
                    <div className="fixed inset-0 z-50 flex-center p-4">
                        <div className="bg-white rounded-2xl p-6 w-full max-w-sm animate-fade-in">
                            <h3 className="text-lg font-semibold text-app-green mb-4">Asignar socio de reparto</h3>
                            {partners.length === 0 ? (
                                <p className="text-sm text-zinc-500 mb-4">No hay socios repartidores activos. Por favor, incorpora primero a un socio.</p>
                            ) : (
                                <div className="space-y-2 mb-5 max-h-60 overflow-y-auto">
                                    {partners.map((p) => (
                                        <label key={p._id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${selectedPartner === p._id ? "border-app-green bg-app-green/5" : "border-app-border hover:bg-app-cream"}`}>
                                            <input type="radio" name="partner" value={p._id} checked={selectedPartner === p._id} onChange={() => setSelectedPartner(p._id)} className="text-app-green" />
                                            <div className="size-8 rounded-full bg-app-green flex-center">
                                                <span className="text-white text-xs font-semibold">{p.name.charAt(0)}</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-zinc-900">{p.name}</p>
                                                <p className="text-xs text-zinc-500 capitalize">{p.vehicleType} • {p.phone}</p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            )}
                            <div className="flex gap-2">
                                <button onClick={() => setAssignModal(null)} className="flex-1 py-2.5 text-sm font-medium text-zinc-600 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-colors">Cancelar</button>
                                <button onClick={handleAssign} disabled={!selectedPartner} className="flex-1 py-2.5 text-sm font-medium text-white bg-app-green rounded-xl hover:bg-app-green-light transition-colors disabled:opacity-50">Asignar</button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}

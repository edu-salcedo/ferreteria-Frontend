import { useMemo, useState } from "react";
import axios from "axios";
import { Search, TrendingUp, DollarSign, FileText, ShoppingBag, FileSpreadsheet } from "lucide-react";

import Sidebar from "../../components/Dashboard/Sidebars";
import { useSalesAnalytics } from "../../hooks/useSalesAnalytics";
import { useApi } from "../../hooks/useApi";
import SalesTable from "../../components/Dashboard/SalesTable";
import OrderModal from "../../components/modal/OrderModal";
import StatsCard from "../../components/Dashboard/StatsCard";

const baseUrl = import.meta.env.VITE_API_URL;

const SalesOperations = () => {
    const { data: orders = [], loading, error } = useApi("/order");
    const [search, setSearch] = useState("");
    const [editingOrder, setEditingOrder] = useState(null);
    const [filter, setFilter] = useState("today");

    // 🌟 CONTROL DE PESTAÑAS CONTABLES EXCLUSIVAS
    const [orderTypeTab, setOrderTypeTab] = useState("ALL");

    // 📈 1. Tu llamada matemática original funcional (Mantiene estable el volumen de datos)
    const { filteredOrders } = useSalesAnalytics(orders, filter);
    const [showModal, setShowModal] = useState(false);
    const { data: products } = useApi("/products");

    // ✨ 2. FILTRADO COMBINADO DE TABLA: Pestañas Comerciales + Buscador por ID
    const ordersToShow = useMemo(() => {
        if (!filteredOrders || !Array.isArray(filteredOrders)) return [];

        let result = filteredOrders;

        if (orderTypeTab !== "ALL") {
            result = filteredOrders.filter(order => {
                if (!order) return false;

                const correctType = order.orderType || "SALE";
                const documento = order.documentType || "";
                const docUpper = documento.toUpperCase();

                if (orderTypeTab === "BUDGET") {
                    return correctType === "BUDGET";
                }
                if (orderTypeTab === "FACTURA_C") {
                    return correctType === "SALE" && docUpper === "INVOICE";
                }
                if (orderTypeTab === "TICKET_C") {
                    return correctType === "SALE" && docUpper === "TICKET";
                }
                if (orderTypeTab === "REMITO") {
                    // Absorbe Remitos de materiales oficiales e historial viejo sin campo asignado
                    return correctType === "SALE" && (docUpper === "DELIVERY_NOTE" || docUpper === "");
                }
                return true;
            });
        }

        if (!search.trim()) return result;
        return result.filter(order =>
            order && String(order.id || '').toLowerCase().includes(search.toLowerCase().trim())
        );
    }, [filteredOrders, orderTypeTab, search]);

    // 📊 3. SINCRONIZACIÓN DE TARJETAS: Alimentamos al gancho con la lista ya recortada de la pestaña activa
    const {
        totalSales,
        totalCosts,
        totalProfit
    } = useSalesAnalytics(ordersToShow, filter);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat(
            "es-AR",
            {
                style: "currency",
                currency: "ARS",
                maximumFractionDigits: 0,
            }
        ).format(value || 0);
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm("¿Eliminar esta venta?");
        if (!confirmDelete) return;

        try {
            await axios.delete(`${baseUrl}/order/${id}`);
            window.location.reload();
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdate = (order) => {
        setEditingOrder(order);
        setShowModal(true);
    };

    const handleSave = async (updatedOrder) => {
        const orderRequest = {
            paymentMethod: updatedOrder.paymentMethod,
            discount: Number(updatedOrder.discount || 0),
            surcharge: Number(updatedOrder.surcharge || 0),
            items: updatedOrder.items.map(item => {
                const quantity = Number(item.quantity || 0);
                const finalPrice = Number(item.finalPrice || item.salePrice || item.price || 0);
                const basePrice = Number(item.basePrice || item.purchasePrice || 0);

                return {
                    id: item.id || null,
                    variantId: item.variantId || item.id,
                    quantity: quantity,
                    basePrice: basePrice,
                    finalPrice: finalPrice
                };
            })
        };

        try {
            await axios.put(`${baseUrl}/order/${editingOrder.id}`, orderRequest);
            alert("Venta actualizada con éxito");
            setEditingOrder(null);
            window.location.reload();
        } catch (error) {
            console.error("El backend rechazó la solicitud:", error.response?.data || error.message);
            alert("Error del servidor al guardar. Revisa la consola del backend.");
        }
        setShowModal(false);
    };

    if (loading) { return (<div className="p-10 text-xl font-semibold text-gray-600"> Cargando ventas... </div>); }
    if (error) { return (<div className="p-10 text-red-500 font-medium">{error}</div>); }
    return (
        <div className="flex min-h-screen bg-gray-100">
            {editingOrder && (
                <OrderModal
                    order={editingOrder}
                    show={showModal}
                    products={products}
                    onHide={() => setShowModal(false)}
                    onSave={handleSave}
                />
            )}
            <Sidebar />
            <main className="flex-1 p-8 space-y-8">
                {/* HEADER */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white rounded-2xl px-6 py-5 shadow-sm">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Historial de Ventas
                        </h1>
                        <p className="text-gray-500 mt-1 text-sm">
                            Gestión integral y auditoría por tipo de comprobante
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3 w-full md:w-auto">
                        {/* BUSCADOR */}
                        <div className="relative flex-1 md:w-[280px]">
                            <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                            <input
                                type="text"
                                placeholder="Buscar por ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        {/* FILTRO POR PERIODO */}
                        <div>
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                className="border border-gray-200 rounded-xl px-4 py-2 bg-white text-sm text-gray-700 font-medium shadow-sm focus:outline-none"
                            >
                                <option value="today">Hoy</option>
                                <option value="week">Esta Semana</option>
                                <option value="month">Este Mes</option>
                                <option value="year">Este Año</option>
                                <option value="all">Todo</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* METRICS (Tarjetas vinculadas a las variables dinámicas recalculadas) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatsCard title="Ventas" value={formatCurrency(totalSales)} icon={<TrendingUp className="text-green-500" />} />
                    <StatsCard title="Costos" value={formatCurrency(totalCosts)} icon={<DollarSign className="text-red-500" />} />
                    <StatsCard title="Ganancias" value={formatCurrency(totalProfit)} icon={<DollarSign className="text-blue-500" />} />
                </div>

                {/* CONTENEDOR DE LA TABLA Y PESTAÑAS CONTABLES */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* BARRA DE 5 PESTAÑAS (TABS) */}
                    <div className="flex flex-wrap border-b border-gray-200 bg-gray-50/50 px-4">
                        <button
                            onClick={() => setOrderTypeTab("ALL")}
                            className={`flex items-center gap-2 px-5 py-4 border-b-2 font-medium text-sm transition-all ${orderTypeTab === "ALL" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                        >
                            Total Global ({filteredOrders.length})
                        </button>
                        <button
                            onClick={() => setOrderTypeTab("FACTURA_C")}
                            className={`flex items-center gap-2 px-5 py-4 border-b-2 font-medium text-sm transition-all ${orderTypeTab === "FACTURA_C" ? "border-green-600 text-green-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                        >
                            <ShoppingBag size={16} /> Factura C (ARCA)
                        </button>
                        <button
                            onClick={() => setOrderTypeTab("TICKET_C")}
                            className={`flex items-center gap-2 px-5 py-4 border-b-2 font-medium text-sm transition-all ${orderTypeTab === "TICKET_C" ? "border-cyan-600 text-cyan-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                        >
                            <ShoppingBag size={16} /> Ticket C (Facturador)
                        </button>
                        <button
                            onClick={() => setOrderTypeTab("REMITO")}
                            className={`flex items-center gap-2 px-5 py-4 border-b-2 font-medium text-sm transition-all ${orderTypeTab === "REMITO" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                        >
                            <FileSpreadsheet size={16} /> Remitos / Historial
                        </button>
                        <button
                            onClick={() => setOrderTypeTab("BUDGET")}
                            className={`flex items-center gap-2 px-5 py-4 border-b-2 font-medium text-sm transition-all ${orderTypeTab === "BUDGET" ? "border-amber-500 text-amber-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                        >
                            <FileText size={16} /> Presupuestos
                        </button>
                    </div>

                    {/* VISTA DE LA TABLA COMPONENTE */}
                    <div className="overflow-x-auto">
                        {ordersToShow.length === 0 ? (
                            <div className="p-12 text-center text-gray-400 text-sm">No se encontraron registros en esta categoría para el periodo seleccionado.</div>
                        ) : (
                            <SalesTable
                                orders={ordersToShow}
                                EditingOrder={handleUpdate}
                                deleteOrder={handleDelete}
                            />
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SalesOperations;

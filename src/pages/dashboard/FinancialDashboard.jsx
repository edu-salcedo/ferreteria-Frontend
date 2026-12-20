import { useState } from "react";
import { TrendingUp, DollarSign, Percent } from "lucide-react";
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ReferenceLine,
} from "recharts";

import Sidebar from "../../components/Dashboard/Sidebars";
import StatsCard from "../../components/Dashboard/StatsCard";
import ExportExcel from "../../components/Dashboard/utils/ExportExcel";
import SalesChart from "../../components/Dashboard/SalesCharts";

import { useApi } from "../../hooks/useApi";
import { useSalesAnalytics } from "../../hooks/useSalesAnalytics";

const formatMonthLabel = (monthKey) => {
    const [year, month] = String(monthKey).split("-");
    const date = new Date(Number(year), Number(month) - 1, 1);
    if (Number.isNaN(date.getTime())) return String(monthKey);
    return date.toLocaleDateString("es-AR", { month: "short" });
};

const FinancialDashboard = () => {
    const [filter, setFilter] = useState("today");
    const [exporting, setExporting] = useState(false);

    const {
        data: analytics = [],
        loading,
        error,
    } = useApi(`/order/analytics?filter=${filter}`);

    const { data: yearAnalytics = [] } = useApi("/order/analytics?filter=year");

    const {
        totalSales,
        totalCosts,
        totalProfit,
        profitMargin,
        salesByDay,
    } = useSalesAnalytics(analytics, filter);

    const { cashFlowByMonth: yearCashFlowByMonth } = useSalesAnalytics(
        yearAnalytics,
        "year"
    );

    const formatCurrency = (value) =>
        new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
            maximumFractionDigits: 0,
        }).format(Number.isFinite(Number(value)) ? Number(value) : 0);

    const handleExport = async () => {
        try {
            setExporting(true);

            const response = await fetch(`${import.meta.env.VITE_API_URL}/order`);
            if (!response.ok) {
                throw new Error("No se pudieron obtener las órdenes");
            }

            const raw = await response.json();
            const allOrders = Array.isArray(raw)
                ? raw
                : (raw.orders || raw.data || []);

            const salesOnly = allOrders.filter(
                (order) => !order.orderType || order.orderType === "SALE"
            );

            const ahora = new Date();
            let fechaLimite = null;

            if (filter === "today") {
                fechaLimite = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), 0, 0, 0, 0);
            } else if (filter === "week") {
                fechaLimite = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - 7, 0, 0, 0, 0);
            } else if (filter === "month") {
                fechaLimite = new Date(ahora.getFullYear(), ahora.getMonth() - 1, ahora.getDate(), 0, 0, 0, 0);
            } else if (filter === "year") {
                fechaLimite = new Date(ahora.getFullYear() - 1, ahora.getMonth(), ahora.getDate(), 0, 0, 0, 0);
            }

            const ordersFiltradas =
                filter === "all"
                    ? salesOnly
                    : salesOnly.filter((order) => {
                        const fechaRaw = order.createdAt || order.created_at || order.date;
                        if (!fechaRaw) return false;
                        const fechaOrden = new Date(fechaRaw);
                        if (Number.isNaN(fechaOrden.getTime())) return false;
                        return fechaOrden >= fechaLimite;
                    });

            if (ordersFiltradas.length === 0) {
                alert("No hay órdenes registradas para el período seleccionado");
                return;
            }

            ExportExcel(ordersFiltradas, filter);
        } catch (err) {
            console.error("Error al exportar:", err);
            alert("No se pudo generar el reporte");
        } finally {
            setExporting(false);
        }
    };

    if (loading) {
        return (
            <div className="p-10 text-xl font-medium text-gray-500">
                Cargando métricas contables...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-10 text-red-500 font-medium">
                Error al conectar con el servidor: {typeof error === "string" ? error : error?.message || "Error desconocido"}
            </div>
        );
    }

    const monthlySeries = Array.isArray(yearCashFlowByMonth)
        ? yearCashFlowByMonth
            .filter((item) => item && item.month && item.month !== "Sin fecha")
            .map((item) => ({
                monthLabel: formatMonthLabel(item.month),
                inflow: Number.isFinite(Number(item.inflow)) ? Number(item.inflow) : 0,
                outflow: Number.isFinite(Number(item.outflow)) ? Number(item.outflow) : 0,
                netFlow: Number.isFinite(Number(item.netFlow)) ? Number(item.netFlow) : 0,
            }))
        : [];

    return (
        <div className="flex min-h-screen bg-gray-50/50">
            <Sidebar />

            <main className="flex-1 p-8 space-y-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white rounded-2xl px-6 py-5 border border-gray-100 shadow-sm">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            Balance Financiero
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">
                            Monitoreo contable del rendimiento comercial
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-4 py-2.5 bg-white text-sm font-medium text-gray-700 shadow-sm focus:outline-none"
                        >
                            <option value="today">Hoy</option>
                            <option value="week">Esta Semana</option>
                            <option value="month">Este Mes</option>
                            <option value="year">Este Año</option>
                            <option value="all">Todo el Historial</option>
                        </select>

                        <button
                            onClick={handleExport}
                            disabled={exporting}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-sm"
                        >
                            {exporting ? "Generando..." : "Exportar Reporte"}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    <StatsCard
                        title="Facturación Bruta"
                        value={formatCurrency(totalSales)}
                        icon={<TrendingUp className="text-blue-500" />}
                    />
                    <StatsCard
                        title="Costo de Mercadería (CMV)"
                        value={formatCurrency(totalCosts)}
                        icon={<DollarSign className="text-red-500" />}
                    />
                    <StatsCard
                        title="Utilidad Bruta"
                        value={formatCurrency(totalProfit)}
                        icon={<DollarSign className="text-emerald-500" />}
                    />
                    <StatsCard
                        title="Margen de Utilidad"
                        value={`${(profitMargin || 0).toFixed(1)}%`}
                        icon={<Percent className="text-purple-500" />}
                    />
                </div>

                {salesByDay && salesByDay.length > 0 && (
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                        <SalesChart data={salesByDay} />
                    </div>
                )}

                {monthlySeries.length > 0 && (
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-800">
                                Curva de Flujo de Caja por Mes (Año Actual)
                            </h2>
                            <p className="text-xs text-gray-400">
                                Comparativa mensual fija de ingresos, egresos (CMV) y flujo neto
                            </p>
                        </div>

                        <div className="h-80 w-full min-w-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={monthlySeries}
                                    margin={{ top: 12, right: 20, left: 10, bottom: 5 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="monthLabel" tick={{ fontSize: 12 }} />
                                    <YAxis
                                        tickFormatter={(v) => {
                                            const num = Number(v);
                                            if (!Number.isFinite(num)) return "0";
                                            return new Intl.NumberFormat("es-AR", {
                                                notation: "compact",
                                                maximumFractionDigits: 1,
                                            }).format(num);
                                        }}
                                        tick={{ fontSize: 12 }}
                                    />
                                    <Tooltip formatter={(value) => formatCurrency(value)} />
                                    <Legend />
                                    <ReferenceLine y={0} stroke="#9ca3af" strokeDasharray="4 4" />

                                    <Line
                                        type="monotone"
                                        dataKey="inflow"
                                        name="Ingresos"
                                        stroke="#2563eb"
                                        strokeWidth={2.5}
                                        dot={{ r: 4 }}
                                        isAnimationActive={false}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="outflow"
                                        name="Egresos (CMV)"
                                        stroke="#dc2626"
                                        strokeWidth={2}
                                        dot={{ r: 3 }}
                                        isAnimationActive={false}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="netFlow"
                                        name="Flujo Neto"
                                        stroke="#059669"
                                        strokeWidth={2.5}
                                        dot={{ r: 4 }}
                                        isAnimationActive={false}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default FinancialDashboard;
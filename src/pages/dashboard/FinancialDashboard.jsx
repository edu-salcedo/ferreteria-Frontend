import { useState } from "react";
import { TrendingUp, DollarSign, Percent } from "lucide-react";

import Sidebar from "../../components/Dashboard/Sidebars";
import StatsCard from "../../components/Dashboard/StatsCard";
import ExportExcel from "../../components/Dashboard/utils/ExportExcel";
import SalesChart from "../../components/Dashboard/SalesCharts";

import { useApi } from "../../hooks/useApi";
import { useSalesAnalytics } from "../../hooks/useSalesAnalytics";

const FinancialDashboard = () => {

    const [filter, setFilter] = useState("all");
    const [exporting, setExporting] = useState(false);

    // ============================================================
    // DATOS LIVIANOS PARA EL DASHBOARD
    // ============================================================

    const {
        data: analytics = [],
        loading,
        error
    } = useApi(`/order/analytics?filter=${filter}`);

    // ============================================================
    // ANALYTICS
    // ============================================================

    const {
        totalSales,
        totalCosts,
        totalProfit,
        profitMargin,
        salesByDay
    } = useSalesAnalytics(analytics, "all");

    // ============================================================
    // FORMATO MONEDA
    // ============================================================

    const formatCurrency = (value) => {

        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
            maximumFractionDigits: 0,
        }).format(value || 0);

    };

    // ============================================================
    // EXPORTAR EXCEL
    // ============================================================

    const handleExport = async () => {

        try {

            setExporting(true);

            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/order`
            );

            if (!response.ok) {
                throw new Error("No se pudieron obtener las órdenes");
            }

            const orders = await response.json();

            ExportExcel(orders);

        } catch (error) {

            console.error(
                "Error exportando ventas:",
                error
            );

            alert("No se pudo generar el reporte");

        } finally {

            setExporting(false);

        }
    };

    // ============================================================
    // LOADING
    // ============================================================

    if (loading) {

        return (
            <div className="p-10 text-xl font-medium text-gray-500">
                Cargando métricas contables...
            </div>
        );

    }

    // ============================================================
    // ERROR
    // ============================================================

    if (error) {

        return (
            <div className="p-10 text-red-500 font-medium">
                Error al conectar con el servidor: {error}
            </div>
        );

    }

    // ============================================================
    // RENDER
    // ============================================================

    return (

        <div className="flex min-h-screen bg-gray-50/50">

            <Sidebar />

            <main className="flex-1 p-8 space-y-8">

                {/* ==================================================
                    HEADER
                ================================================== */}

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
                            onChange={(e) =>
                                setFilter(e.target.value)
                            }
                            className="border border-gray-200 rounded-xl px-4 py-2.5 bg-white text-sm font-medium text-gray-700 shadow-sm focus:outline-none"
                        >

                            <option value="today">
                                Hoy
                            </option>

                            <option value="week">
                                Esta Semana
                            </option>

                            <option value="month">
                                Este Mes
                            </option>

                            <option value="year">
                                Este Año
                            </option>

                            <option value="all">
                                Todo el Historial
                            </option>

                        </select>

                        <button
                            onClick={handleExport}
                            disabled={exporting}
                            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-sm"
                        >

                            {exporting
                                ? "Generando..."
                                : "Exportar Reporte"
                            }

                        </button>

                    </div>

                </div>


                {/* ==================================================
                    ESTADÍSTICAS
                ================================================== */}

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

                    <StatsCard
                        title="Facturación Bruta"
                        value={formatCurrency(totalSales)}
                        icon={
                            <TrendingUp className="text-blue-500" />
                        }
                    />

                    <StatsCard
                        title="Costo de Mercadería (CMV)"
                        value={formatCurrency(totalCosts)}
                        icon={
                            <DollarSign className="text-red-500" />
                        }
                    />

                    <StatsCard
                        title="Utilidad Bruta"
                        value={formatCurrency(totalProfit)}
                        icon={
                            <DollarSign className="text-emerald-500" />
                        }
                    />

                    <StatsCard
                        title="Margen de Utilidad"
                        value={`${(profitMargin || 0).toFixed(1)}%`}
                        icon={
                            <Percent className="text-purple-500" />
                        }
                    />

                </div>


                {/* ==================================================
                    GRÁFICO
                ================================================== */}

                {salesByDay && salesByDay.length > 0 && (

                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">

                        <SalesChart
                            data={salesByDay}
                        />

                    </div>

                )}

            </main>

        </div>

    );
};

export default FinancialDashboard;
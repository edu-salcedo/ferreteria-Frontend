import { useState } from "react";
import { ShoppingCart, Package, ArrowUpRight } from "lucide-react";

import Sidebar from "../../components/Dashboard/Sidebars";
import StatsCard from "../../components/Dashboard/StatsCard";
import { useApi } from "../../hooks/useApi";
import { useSalesAnalytics } from "../../hooks/useSalesAnalytics";
import { TopProductsBarChart, ProductsPieChart } from "../../components/Dashboard/ProductCharts";
import ProfitableProductsTable from "../../components/Dashboard/ProfitableProductsTable";

const ProductAnalytics = () => {
    const { data: orders, loading, error } = useApi("/order");
    const [filter, setFilter] = useState("month"); // Por defecto analizamos el mes en curso

    const {
        totalOrders, totalProducts, averageSale, topProducts, profitableProducts
    } = useSalesAnalytics(orders, filter);

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    if (loading) return <div className="p-10 text-xl font-medium text-gray-500">Analizando rotación de inventario...</div>;
    if (error) return <div className="p-10 text-red-500 font-medium">Error al cargar analíticas de productos: {error}</div>;

    return (
        <div className="flex min-h-screen bg-gray-50/50">
            <Sidebar />

            <main className="flex-1 p-8 space-y-8">
                {/* CABECERA DE LA PÁGINA */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white rounded-2xl px-6 py-5 border border-gray-100 shadow-sm">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Rendimiento de Productos</h1>
                        <p className="text-gray-400 text-sm mt-1">Análisis de rotación de stock, demanda y rentabilidad de artículos</p>
                    </div>

                    <div>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="border border-gray-200 rounded-xl px-4 py-2.5 bg-white text-sm font-medium text-gray-700 shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                            <option value="today">Hoy</option>
                            <option value="week">Esta Semana</option>
                            <option value="month">Este Mes</option>
                            <option value="year">Este Año</option>
                            <option value="all">Historial Completo</option>
                        </select>
                    </div>
                </div>

                {/* TARJETAS DE MÉTRICAS OPERATIVAS DE PRODUCTO */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatsCard title="Volumen de Órdenes" value={totalOrders} icon={<ShoppingCart className="text-blue-500" />} />
                    <StatsCard title="Unidades Movilizadas" value={totalProducts} icon={<Package className="text-emerald-500" />} />
                    <StatsCard title="Ticket Promedio" value={formatCurrency(averageSale)} icon={<ArrowUpRight className="text-amber-500" />} />
                </div>

                {/* SECCIÓN DE GRÁFICOS DISTRIBUIDOS */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                    <TopProductsBarChart data={topProducts} />
                    <ProductsPieChart data={topProducts} />
                </div>

                {/* TABLA DE RENDIMIENTO ADICIONAL */}
                <ProfitableProductsTable products={profitableProducts || topProducts} formatCurrency={formatCurrency} />
            </main>
        </div>
    );
};

export default ProductAnalytics;

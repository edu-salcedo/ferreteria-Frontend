import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";

const SalesCharts = ({ data }) => {

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("es-AR", {
            style: "currency",
            currency: "ARS",
            maximumFractionDigits: 0,
        }).format(value || 0);
    };
    return (
        // 1. Agregamos style={{ minWidth: 0 }} para evitar el bug de expansión de Flexbox/Grid
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6" style={{ minWidth: 0 }}>
            <div className="mb-5">
                <h2 className="text-lg font-bold text-gray-800">Curva de Flujo de Caja</h2>
                <p className="text-sm text-gray-400 mt-1">Comparativa temporal entre ingresos brutos, costos de mercadería y ganancias reales</p>
            </div>
            <div className="h-[380px] w-full">
                {/* 2. Agregamos el flag key={data.length} para que Recharts se resetee limpiamente al cambiar de filtro */}
                <ResponsiveContainer width="100%" height="100%" key={data?.length}>
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                        <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} tickLine={false} />

                        {/* 3. OPTIMIZACIÓN CRÍTICA: Pasamos la referencia directa de la función memorizada */}
                        <YAxis
                            tickFormatter={formatCurrency}
                            stroke="#9CA3AF"
                            fontSize={11}
                            tickLine={false}
                        />

                        <Tooltip
                            contentStyle={{ backgroundColor: "#fff", borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
                            formatter={(value) => [formatCurrency(value)]}
                        />
                        <Legend iconType="circle" iconSize={8} wrapperStyle={{ pt: 10, fontSize: 13 }} />

                        <Line type="monotone" dataKey="sales" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Ventas Totales" />
                        <Line type="monotone" dataKey="costs" stroke="#EF4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Costo de Mercadería" />
                        <Line type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Ganancia Neta" />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default SalesCharts;

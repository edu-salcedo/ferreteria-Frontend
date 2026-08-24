import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend } from "recharts";

const SalesCharts = ({ data, formatCurrency }) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="mb-5">
                <h2 className="text-lg font-bold text-gray-800">Curva de Flujo de Caja</h2>
                <p className="text-sm text-gray-400 mt-1">Comparativa temporal entre ingresos brutos, costos de mercadería y ganancias reales</p>
            </div>
            <div className="h-[380px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                        <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} tickLine={false} />
                        {/* Eje Y formateado en pesos sin decimales */}
                        <YAxis
                            tickFormatter={(val) => formatCurrency(val)}
                            stroke="#9CA3AF"
                            fontSize={11}
                            tickLine={false}
                        />
                        {/* Cartel flotante moderno */}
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

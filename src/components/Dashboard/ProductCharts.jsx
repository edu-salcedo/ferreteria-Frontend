import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#14B8A6"];

export const TopProductsBarChart = ({ data }) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-1">
            <h2 className="text-lg font-bold text-gray-800 mb-5">Volumen de Unidades Vendidas</h2>
            <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                        <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} tickLine={false} />
                        <YAxis tickFormatter={(val) => Math.trunc(val)} stroke="#9CA3AF" fontSize={12} tickLine={false} />
                        <Tooltip
                            contentStyle={{ backgroundColor: "#fff", borderRadius: "12px", border: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
                            formatter={(value) => [Math.trunc(value), "Cantidad"]}
                        />
                        <Bar dataKey="quantity" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export const ProductsPieChart = ({ data }) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex-1">
            <h2 className="text-lg font-bold text-gray-800 mb-5">Participación en el Inventario Vendido</h2>
            <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            dataKey="quantity"
                            nameKey="name"
                            outerRadius={110}
                            innerRadius={70} // Estilo Donut moderno en lugar de círculo sólido
                            paddingAngle={4}
                            label={(entry) => `${entry.name.substring(0, 12)}...`}
                        >
                            {data.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value) => [Math.trunc(value), "Unidades"]} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

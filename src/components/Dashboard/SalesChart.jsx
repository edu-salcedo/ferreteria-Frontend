import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
} from "recharts";

const formatARS = (value) =>
    new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(Number(value)) ? Number(value) : 0);

const SalesChart = ({ data = [], orders = [] }) => {
    const source = Array.isArray(data) && data.length > 0 ? data : orders;

    if (!Array.isArray(source) || source.length === 0) {
        return (
            <div className="bg-white p-6 rounded-xl shadow">
                <h2 className="text-xl font-semibold mb-4">Ventas</h2>
                <p className="text-gray-500">No hay datos para mostrar</p>
            </div>
        );
    }

    const chartData = source.map((item, idx) => {
        if (item.date !== undefined && item.sales !== undefined) {
            return {
                name: String(item.date),
                total: Number.isFinite(Number(item.sales)) ? Number(item.sales) : 0,
            };
        }

        return {
            name: item.id ? `#${item.id}` : `#${idx + 1}`,
            total: Number.isFinite(Number(item.totalAmount)) ? Number(item.totalAmount) : 0,
        };
    });

    return (
        <div className="w-full h-72 min-w-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                    <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#2563eb" stopOpacity={0.4} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => formatARS(value)} />
                    <Bar
                        dataKey="total"
                        name="Ventas"
                        fill="url(#colorTotal)"
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={false}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default SalesChart;
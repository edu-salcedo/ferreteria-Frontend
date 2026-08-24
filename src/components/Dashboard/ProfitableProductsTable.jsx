const ProfitableProductsTable = ({ products = [], formatCurrency }) => {
    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100">
                <h2 className="text-lg font-bold text-gray-800">Ranking de Productos por Rendimiento</h2>
                <p className="text-sm text-gray-400 mt-1">Artículos con mayor impacto financiero en el período</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50/70 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            <th className="px-6 py-4">Producto Variant</th>
                            <th className="px-6 py-4 text-center">Unidades</th>
                            <th className="px-6 py-4 text-right">Ingreso Bruto</th>
                            <th className="px-6 py-4 text-right">Margen Estimado</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm text-gray-600">
                        {products.slice(0, 5).map((prod, idx) => {
                            // 🛡️ PROTECCIÓN ULTRA SEGURA CONTRA DATOS EN BLANCO (Evita el NaN por completo)
                            const unidades = Number(prod.quantity || 0);
                            const totalVentas = Number(prod.totalSales || prod.sales || 0);
                            const margen = Number(prod.margin);

                            return (
                                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        {prod.name || "Producto sin nombre"}
                                    </td>

                                    {/* Unidades vendidas protegidas */}
                                    <td className="px-6 py-4 text-center font-semibold text-gray-700">
                                        {Math.trunc(unidades)}
                                    </td>

                                    {/* Ventas totales formateadas de forma segura */}
                                    <td className="px-6 py-4 text-right text-green-600 font-medium">
                                        {formatCurrency(totalVentas)}
                                    </td>

                                    {/* Margen porcentual protegido contra NaN */}
                                    <td className="px-6 py-4 text-right">
                                        {!isNaN(margen) && margen > 0 ? (
                                            <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-semibold">
                                                {margen.toFixed(1)}%
                                            </span>
                                        ) : (
                                            <span className="bg-gray-50 text-gray-500 px-2 py-1 rounded-md text-xs font-medium">
                                                Alta Rotación
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProfitableProductsTable;

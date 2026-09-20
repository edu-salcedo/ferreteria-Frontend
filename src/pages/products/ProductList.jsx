import React from 'react';
const baseUrl = import.meta.env.VITE_API_URL;

const ProductList = ({ products, handleUpdate }) => {

    return (
        <div className="bg-white p-6 rounded shadow-md">
            <h2 className="text-xl font-bold mb-4">Productos</h2>
            {products.length === 0 && <p>No hay productos agregados.</p>}

            <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="px-4 py-2 text-left">Imagen</th>
                            <th className="px-4 py-2 text-left">ID</th>
                            <th className="px-4 py-2 text-left">Nombre</th>
                            <th className="px-4 py-2 text-left">Variantes</th>
                            <th className="px-4 py-2 text-left">Categoria</th>
                            <th className="px-4 py-2 text-left">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map((p) => {

                            // 🌟 LOGICA DE REPOSICION DINAMICA POR ID DE CATEGORIA
                            const categoriasStockAlto = [1, 2, 8, 13, 15]

                            // Extrae de forma segura el ID de la categoría (revisa cómo viene en tu DTO)
                            const currentCategoryId = p.category?.id || p.categoryId || 0;

                            // Si pertenece a la lista el mínimo es 5, de lo contrario basta con 1 unidad
                            const stockMinimoRequerido = categoriasStockAlto.includes(currentCategoryId) ? 5 : 1;

                            // Evalúa si alguna variante está por debajo del límite configurado
                            const requiereReposicion = p.variants && p.variants.some(v => v.stock < stockMinimoRequerido);

                            // Encuentra el stock actual más bajo para imprimir la relación numérica
                            const stockActualMasBajo = p.variants && p.variants.length > 0
                                ? Math.min(...p.variants.map(v => v.stock))
                                : 0;

                            return (
                                <tr
                                    key={p.id}
                                    className={`border-b transition-colors ${requiereReposicion
                                        ? "bg-amber-50/70 hover:bg-amber-100"
                                        : "hover:bg-gray-50"
                                        }`}
                                >
                                    <td className="px-4 py-2">
                                        <img
                                            src={baseUrl + p.img}
                                            className="w-16 h-16 object-contain"
                                            alt={p.name}
                                        />
                                    </td>

                                    <td className="px-4 py-2 text-sm text-gray-500">{p.id}</td>

                                    <td className="px-4 py-2 font-medium">
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                            {/* Nombre original */}
                                            <span>{p.name}</span>

                                            {/* 🚨 Alerta visual dinámica al lado del nombre */}
                                            {requiereReposicion && (
                                                <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded ${stockActualMasBajo <= 0
                                                    ? "bg-red-100 text-red-800 border border-red-200 animate-pulse"
                                                    : "bg-amber-100 text-amber-800 border border-amber-200"
                                                    }`}>
                                                    {stockActualMasBajo <= 0
                                                        ? "⚠️ Sin Stock"
                                                        : `⚠️ Reponer (${stockActualMasBajo}/${stockMinimoRequerido})`
                                                    }
                                                </span>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-4 py-2 font-medium">{p.variants?.length || 0}</td>
                                    <td className="px-4 py-2">{p.categoryName}</td>

                                    <td className="px-4 py-2">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleUpdate(p)}
                                                className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 transition-colors"
                                            >
                                                Editar
                                            </button>
                                            <button className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition-colors">
                                                Eliminar
                                            </button>
                                        </div>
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

export default ProductList;

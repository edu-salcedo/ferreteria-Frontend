import { NavLink } from "react-router-dom";
import { BarChart2, Package, History, Wrench } from "lucide-react";

const Sidebars = () => {
    // Lista de navegación centralizada para añadir o quitar páginas en 1 segundo
    const menuItems = [
        {
            path: "/dashboard/finance",
            name: "Balance Financiero",
            icon: <BarChart2 size={20} />
        },
        {
            path: "/dashboard/products",
            name: "Rendimiento Productos",
            icon: <Package size={20} />
        },
        {
            path: "/dashboard/sales",
            name: "Historial y Caja",
            icon: <History size={20} />
        }
    ];

    return (
        <aside className="w-64 bg-slate-900 min-h-screen text-slate-100 flex flex-col border-r border-slate-800 shadow-xl">
            {/* LOGO DE LA FERRETERÍA */}
            <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-xl text-white">
                    <Wrench size={22} className="transform -rotate-45" />
                </div>
                <div>
                    <h2 className="font-bold text-lg leading-tight">Ferretería Edu</h2>
                    <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">Sistema de Control</span>
                </div>
            </div>

            {/* VÍAS DE NAVEGACIÓN DINÁMICAS */}
            <nav className="flex-1 p-4 space-y-2 mt-4">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 ${isActive
                                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
                            }`
                        }
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}
            </nav>

            {/* PIE DEL SIDEBAR (INFORMACIÓN DE AUDITORÍA) */}
            <div className="p-4 border-t border-slate-800 text-center">
                <span className="text-xs text-slate-500 font-medium">v1.2.0 • Modo Producción</span>
            </div>
        </aside>
    );
};

export default Sidebars;

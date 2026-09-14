import { useState, useEffect } from "react";
import axios from "axios";
import { useCart } from "../../context/CartContext";
import { useNavigate } from "react-router-dom";

const baseUrl = import.meta.env.VITE_API_URL;

const Budgets = () => {
    const [budgets, setBudgets] = useState([]);
    const { loadBudgetToCart } = useCart();
    const navigate = useNavigate();

    // 1. Buscamos los budgets grandes que guardamos en la base de datos
    useEffect(() => {
        axios.get(`${baseUrl}/order?orderType=BUDGET`)
            .then(res => setBudgets(res.data))
            .catch(err => console.error("Error al traer budgets", err));
    }, []);

    const handlePullBudget = (budget) => {
        // 2. Cargamos los artículos directo al carrito usando nuestra nueva función
        loadBudgetToCart(budget.items);
        console.log("ARTÍCULOS QUE VIENEN DE JAVA:", budget.items);
        // 3. Pasamos el ID del budget al sessionStorage 
        // para que la pantalla de Checkout sepa que estamos EDITANDO este ID y no creando uno nuevo
        sessionStorage.setItem("editing_budget_id", budget.id);

        // 4. Mandamos al vendedor al carrito para que vea los productos cargados
        navigate("/carrito");
    };

    return (
        <div className="max-w-5xl mx-auto mt-10 px-4">
            <h1 className="text-3xl font-semibold mb-6">budgets Guardados</h1>
            <div className="space-y-4">
                {budgets.map(p => (
                    <div key={p.id} className="flex justify-between items-center border p-4 rounded-lg bg-gray-50">
                        <div>
                            <p className="font-bold text-lg">Presupuesto N° {p.id.toString().padStart(6, "0")}</p>
                            <p className="text-sm text-gray-500">Items: {p.items?.length} | Total: ${Math.round(p.totalAmount)}</p>
                        </div>
                        <button
                            onClick={() => handlePullBudget(p)}
                            className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600"
                        >
                            Recuperar en Mostrador
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Budgets;

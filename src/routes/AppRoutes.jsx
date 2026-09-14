
import { Routes, Route } from 'react-router-dom';
import Home from "../pages/home/Home"

import Products from '../pages/products/Products';
import ProductDetail from '../pages/products/ProductDetail';
import Upload from '../pages/other/Upload';
import ProductsAdmin from '../pages/products/ProductsAdmin';
import Cart from '../pages/cart/Cart';
import Checkout from '../pages/checkout/Checkout';
import SalesDashboard from '../pages/sales/SalesDashboard';
import Sales from '../pages/sales/Sales';
import FinancialDashboard from '../pages/dashboard/FinancialDashboard';
import ProductAnalytics from '../pages/dashboard/ProductAnalytics';
import SalesOperations from '../pages/dashboard/SalesOperations';
import Budgets from '../pages/budget/Budgets';

const AppRoutes = () => (

    <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/productosAdmin" element={<ProductsAdmin />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/productos" element={<Products />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/carrito" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/dashboard" element={<SalesDashboard />} />
        <Route path="/ventas" element={<Sales />} />
        <Route path="/financialDashboard" element={<FinancialDashboard />} />
        <Route path="/dashboard/products" element={<ProductAnalytics />} />
        <Route path="/dashboard/sales" element={<SalesOperations />} />
        <Route path="/budgets" element={<Budgets />} />

        {/* Ruta para manejar errores 404 (Página no encontrada) */}
        <Route path="*" element={<div className="p-10 text-center text-xl">404 - Esta página no existe en el sistema</div>} />

    </Routes>

);

export default AppRoutes;
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import IngredientsWarehouse from './pages/IngredientsWarehouse'
import FinishedGoodsWarehouse from './pages/FinishedGoodsWarehouse'
import Production from './pages/Production'
import Counterparties from './pages/Counterparties'
import Employees from './pages/Employees'
import CashRegister from './pages/CashRegister'
import Analytics from './pages/Analytics'
import SystemPage from './pages/SystemPage'

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="ingredients" element={<IngredientsWarehouse />} />
                    <Route path="finished-goods" element={<FinishedGoodsWarehouse />} />
                    <Route path="production" element={<Production />} />
                    <Route path="counterparties" element={<Counterparties />} />
                    <Route path="employees" element={<Employees />} />
                    <Route path="cash" element={<CashRegister />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="system" element={<SystemPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

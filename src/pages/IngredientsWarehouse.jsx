import { useState } from 'react'
import { useIngredients } from '../store/useIngredients'
import { fmt } from '../utils/format'
import { Link } from 'react-router-dom'
import { Wheat, DollarSign, AlertTriangle, XCircle, Search, Settings } from 'lucide-react'

export default function IngredientsWarehouse() {
    const { ingredients } = useIngredients()
    const [search, setSearch] = useState('')

    const filtered = ingredients.filter(i =>
        i.name.toLowerCase().includes(search.toLowerCase())
    )

    const totalValue = ingredients.reduce((s, i) => s + i.quantity * i.price_per_unit, 0)
    const lowStock = ingredients.filter(i => i.quantity < 5)
    const outOfStock = ingredients.filter(i => i.quantity <= 0)

    const getStatus = (i) => {
        if (i.quantity <= 0) return { label: 'Нет', cls: 'badge-danger' }
        if (i.quantity < 5) return { label: 'Мало', cls: 'badge-warning' }
        return { label: 'В наличии', cls: 'badge-success' }
    }

    return (
        <div>
            <div className="page-header">
                <div><h2>Склад сырья</h2><p>Запасы ингредиентов и сырья</p></div>
                <Link to="/system" className="btn btn-secondary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Settings size={15} /> Управление
                </Link>
            </div>

            <div className="stat-grid" style={{ marginBottom: 20 }}>
                {[
                    { icon: <Wheat size={20} />, color: '#16a34a', label: 'Позиций на складе', value: ingredients.length },
                    { icon: <DollarSign size={20} />, color: '#16a34a', label: 'Общая стоимость', value: fmt(totalValue), cls: 'text-success' },
                    { icon: <AlertTriangle size={20} />, color: '#d97706', label: 'Мало осталось', value: lowStock.length, cls: 'text-warning' },
                    { icon: <XCircle size={20} />, color: '#dc2626', label: 'Нет в наличии', value: outOfStock.length, cls: 'text-danger' },
                ].map((s, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color + '18', color: s.color }}>{s.icon}</div>
                        <div className={`stat-value ${s.cls || ''}`}>{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            <div className="card">
                <div className="card-header">
                    <span className="card-title">Все ингредиенты ({filtered.length})</span>
                    <div className="search-bar">
                        <Search size={15} />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск..." />
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>#</th><th>Наименование</th><th>Остаток</th><th>Ед.изм.</th><th>Цена/ед.</th><th>Стоимость</th><th>Статус</th></tr>
                        </thead>
                        <tbody>
                            {filtered.map((i, idx) => {
                                const st = getStatus(i)
                                return (
                                    <tr key={i.id}>
                                        <td className="td-muted">{idx + 1}</td>
                                        <td className="font-medium">{i.name}</td>
                                        <td className="font-bold">{i.quantity}</td>
                                        <td className="td-muted">{i.unit}</td>
                                        <td className="td-muted">{fmt(i.price_per_unit)}</td>
                                        <td className="font-medium">{fmt(i.quantity * i.price_per_unit)}</td>
                                        <td><span className={`badge ${st.cls}`}>{st.label}</span></td>
                                    </tr>
                                )
                            })}
                            {filtered.length === 0 && (
                                <tr><td colSpan="7"><div className="empty-state"><h3>Ничего не найдено</h3></div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

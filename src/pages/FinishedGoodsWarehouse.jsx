import { useIngredients } from '../store/useIngredients'
import { useProducts } from '../store/useProducts'
import { fmt } from '../utils/format'
import { Link } from 'react-router-dom'
import { Layers, Package, DollarSign, TrendingUp, Settings } from 'lucide-react'

export default function FinishedGoodsWarehouse() {
    const { ingredients } = useIngredients()
    const { products, finishedStock, computeCostPrice } = useProducts(ingredients)

    const totalStockValue = finishedStock.reduce((s, f) => {
        const p = products.find(p => p.id === f.product_id)
        return s + f.quantity * (p?.selling_price || 0)
    }, 0)
    const totalCostValue = finishedStock.reduce((s, f) => {
        const p = products.find(pr => pr.id === f.product_id)
        return s + f.quantity * computeCostPrice(p?.recipe || [])
    }, 0)
    const totalItems = finishedStock.reduce((s, f) => s + f.quantity, 0)

    return (
        <div>
            <div className="page-header">
                <div><h2>Готовая продукция</h2><p>Склад готовых продуктов для продажи</p></div>
                <Link to="/system" className="btn btn-secondary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Settings size={15} /> Управление
                </Link>
            </div>

            <div className="stat-grid" style={{ marginBottom: 20 }}>
                {[
                    { icon: <Layers size={20} />, color: '#16a34a', label: 'Видов продукции', value: products.length },
                    { icon: <Package size={20} />, color: '#3b82f6', label: 'Единиц на складе', value: totalItems.toLocaleString() },
                    { icon: <DollarSign size={20} />, color: '#16a34a', label: 'По цене продажи', value: fmt(totalStockValue), cls: 'text-success' },
                    { icon: <TrendingUp size={20} />, color: '#f59e0b', label: 'Потенц. прибыль', value: fmt(totalStockValue - totalCostValue), cls: 'text-warning' },
                ].map((s, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color + '18', color: s.color }}>{s.icon}</div>
                        <div className={`stat-value ${s.cls || ''}`}>{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            <div className="card">
                <div className="card-header"><span className="card-title">Все продукты</span></div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>#</th><th>Продукт</th><th>На складе, шт</th><th>Цена продажи</th><th>Себестоимость</th><th>Наценка</th><th>Рецепт</th></tr>
                        </thead>
                        <tbody>
                            {products.map((p, idx) => {
                                const stock = finishedStock.find(f => f.product_id === p.id)?.quantity || 0
                                const cost = computeCostPrice(p.recipe)
                                const margin = p.selling_price - cost
                                return (
                                    <tr key={p.id}>
                                        <td className="td-muted">{idx + 1}</td>
                                        <td className="font-medium">{p.name}</td>
                                        <td>
                                            <span className={`font-bold ${stock === 0 ? 'text-danger' : stock < 10 ? 'text-warning' : 'text-success'}`}>
                                                {stock.toLocaleString()}
                                            </span>
                                        </td>
                                        <td>{fmt(p.selling_price)}</td>
                                        <td className="td-muted">{fmt(cost)}</td>
                                        <td className={margin >= 0 ? 'text-success font-medium' : 'text-danger'}>{fmt(margin)}</td>
                                        <td className="td-muted" style={{ fontSize: 12 }}>
                                            {p.recipe?.length > 0
                                                ? p.recipe.map(r => {
                                                    const ing = ingredients.find(i => i.id === r.ingredient_id)
                                                    return ing ? `${ing.name} ${r.amount}${ing.unit}` : ''
                                                }).filter(Boolean).join(', ')
                                                : '—'}
                                        </td>
                                    </tr>
                                )
                            })}
                            {products.length === 0 && (
                                <tr><td colSpan="7"><div className="empty-state"><h3>Нет продуктов</h3><p>Добавьте продукты в разделе «Система»</p></div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

import { useState } from 'react'
import { useIngredients } from '../store/useIngredients'
import { useProducts } from '../store/useProducts'
import { useCounterparties } from '../store/useCounterparties'
import { useEmployees } from '../store/useEmployees'
import { useCashRegister } from '../store/useCashRegister'
import {
    BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { fmt } from '../utils/format'
import { Calendar, TrendingUp, TrendingDown, Wallet, Users, Factory, Award } from 'lucide-react'

const COLORS = ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6']

const PRESETS = [
    { label: 'Все время', days: null },
    { label: '7 дней', days: 7 },
    { label: '30 дней', days: 30 },
    { label: '90 дней', days: 90 },
]

function inRange(dateStr, from, to) {
    const d = new Date(dateStr)
    if (from && d < from) return false
    if (to && d > to) return false
    return true
}

function buildRange(preset, dateFrom, dateTo) {
    let from = null, to = null
    if (preset !== null) {
        to = new Date(); to.setHours(23, 59, 59, 999)
        from = new Date(to - preset * 86400000); from.setHours(0, 0, 0, 0)
    } else {
        if (dateFrom) { from = new Date(dateFrom); from.setHours(0, 0, 0, 0) }
        if (dateTo) { to = new Date(dateTo); to.setHours(23, 59, 59, 999) }
    }
    return { from, to }
}

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null
    return (
        <div style={{ background: '#fff', border: '1px solid #e2ede2', borderRadius: 8, padding: '10px 14px', fontSize: 13, boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
            <div style={{ color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
            {payload.map((p, i) => (
                <div key={i} style={{ color: p.color || '#16a34a' }}>
                    {p.name}: <strong>{typeof p.value === 'number' && p.value > 1000 ? fmt(p.value) : p.value}</strong>
                </div>
            ))}
        </div>
    )
}

function FilterBar({ preset, setPreset, dateFrom, setDateFrom, dateTo, setDateTo }) {
    const hasCustom = preset === null && (dateFrom || dateTo)
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 16px', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                <Calendar size={15} /> Период:
            </span>
            {PRESETS.map(p => (
                <button
                    key={String(p.days)}
                    className={`btn btn-sm ${preset === p.days && !hasCustom ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => { setPreset(p.days); setDateFrom(''); setDateTo('') }}
                >
                    {p.label}
                </button>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 4 }}>
                <input type="date" className="form-control" style={{ width: 150, fontSize: 13 }} value={dateFrom}
                    onChange={e => { setDateFrom(e.target.value); setPreset(null) }} />
                <span className="text-muted">—</span>
                <input type="date" className="form-control" style={{ width: 150, fontSize: 13 }} value={dateTo}
                    onChange={e => { setDateTo(e.target.value); setPreset(null) }} />
            </div>
            {hasCustom && (
                <button className="btn btn-secondary btn-sm" onClick={() => { setPreset(null); setDateFrom(''); setDateTo('') }}>✕ Сбросить</button>
            )}
        </div>
    )
}

export default function Analytics() {
    const { ingredients } = useIngredients()
    const { products, finishedStock } = useProducts(ingredients)
    const { counterparties, getBalance } = useCounterparties()
    const { employees, totalPayroll } = useEmployees()
    const { transactions, productionLog } = useCashRegister()

    const [preset, setPreset] = useState(null)
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')

    const { from: rangeFrom, to: rangeTo } = buildRange(preset, dateFrom, dateTo)

    const filteredTx = transactions.filter(t => inRange(t.date, rangeFrom, rangeTo))
    const filteredProd = productionLog.filter(l => inRange(l.date, rangeFrom, rangeTo))

    const filteredIncome = filteredTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const filteredExpenses = filteredTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const filteredBalance = filteredIncome - filteredExpenses
    const filteredProduction = filteredProd.reduce((s, l) => s + l.quantity, 0)
    const filteredPayroll = filteredTx.filter(t => t.source === 'payroll').reduce((s, t) => s + t.amount, 0)

    const productionByProduct = products.map(p => {
        const total = filteredProd.filter(l => l.product_id === p.id).reduce((s, l) => s + l.quantity, 0)
        return { name: p.name.substring(0, 12), quantity: total }
    }).filter(x => x.quantity > 0)

    const popularProducts = [...products]
        .map(p => {
            const totalQty = filteredProd.filter(l => l.product_id === p.id).reduce((s, l) => s + l.quantity, 0)
            return { ...p, totalQty, revenue: totalQty * p.selling_price }
        })
        .sort((a, b) => b.totalQty - a.totalQty)

    const now = new Date()
    const monthlyData = Array.from({ length: 6 }, (_, i) => {
        const m = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1)
        const label = m.toLocaleDateString('ru-KZ', { month: 'short', year: '2-digit' })
        const txInMonth = transactions.filter(t => {
            const d = new Date(t.date)
            return d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear() && inRange(t.date, rangeFrom, rangeTo)
        })
        return {
            name: label,
            'Доходы': txInMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
            'Расходы': txInMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
        }
    })

    const debtData = counterparties
        .map(c => ({ name: c.name.substring(0, 16), debt: Math.max(0, getBalance(c.id)) }))
        .filter(x => x.debt > 0).sort((a, b) => b.debt - a.debt)

    const stockPie = finishedStock.filter(f => f.quantity > 0).map(f => ({
        name: f.product_name.substring(0, 14), value: f.quantity
    }))

    const ingValue = ingredients.map(i => ({
        name: i.name.substring(0, 12),
        value: Math.round(i.quantity * i.price_per_unit),
        _orig: i
    })).sort((a, b) => b.value - a.value).slice(0, 8)

    const medals = ['🥇', '🥈', '🥉']

    return (
        <div>
            <div className="page-header">
                <div><h2>Аналитика</h2><p>Статистика и показатели всего цеха</p></div>
            </div>

            <FilterBar preset={preset} setPreset={setPreset} dateFrom={dateFrom} setDateFrom={setDateFrom} dateTo={dateTo} setDateTo={setDateTo} />

            {/* KPIs */}
            <div className="stat-grid" style={{ marginBottom: 24 }}>
                {[
                    { icon: <TrendingUp size={20} />, color: '#16a34a', label: 'Доходы за период', value: fmt(filteredIncome), cls: 'text-success' },
                    { icon: <TrendingDown size={20} />, color: '#ef4444', label: 'Расходы за период', value: fmt(filteredExpenses), cls: 'text-danger' },
                    { icon: <Wallet size={20} />, color: filteredBalance >= 0 ? '#16a34a' : '#ef4444', label: 'Прибыль за период', value: fmt(filteredBalance), cls: filteredBalance >= 0 ? 'text-success' : 'text-danger' },
                    { icon: <Users size={20} />, color: '#f59e0b', label: 'Зарплаты за период', value: fmt(filteredPayroll), cls: '' },
                    { icon: <Factory size={20} />, color: '#3b82f6', label: 'Произведено за период', value: filteredProduction.toLocaleString(), cls: '' },
                    { icon: <Users size={20} />, color: '#8b5cf6', label: 'Контраг. с долгом', value: counterparties.filter(c => getBalance(c.id) > 0).length, cls: '' },
                ].map((s, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color + '18', color: s.color }}>{s.icon}</div>
                        <div className={`stat-value ${s.cls}`}>{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Charts row 1 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Доходы и расходы по месяцам</div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={monthlyData}>
                            <defs>
                                <linearGradient id="gIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.25} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f7f0" />
                            <XAxis dataKey="name" stroke="#9aaa9a" tick={{ fontSize: 11 }} />
                            <YAxis stroke="#9aaa9a" tick={{ fontSize: 11 }} tickFormatter={v => v > 0 ? (v / 1000).toFixed(0) + 'к' : '0'} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                            <Area type="monotone" dataKey="Доходы" stroke="#22c55e" fill="url(#gIncome)" strokeWidth={2} />
                            <Area type="monotone" dataKey="Расходы" stroke="#ef4444" fill="url(#gExp)" strokeWidth={2} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Производство по продуктам</div>
                    {productionByProduct.length === 0 ? (
                        <div className="empty-state" style={{ padding: '60px 0' }}><p>Нет данных за выбранный период</p></div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={productionByProduct}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f7f0" />
                                <XAxis dataKey="name" stroke="#9aaa9a" tick={{ fontSize: 11 }} />
                                <YAxis stroke="#9aaa9a" tick={{ fontSize: 11 }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="quantity" name="Произведено (шт)" radius={[4, 4, 0, 0]}>
                                    {productionByProduct.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Charts row 2 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Долги контрагентов (₸)</div>
                    {debtData.length === 0 ? (
                        <div className="empty-state" style={{ padding: '60px 0' }}><p>Нет должников</p></div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={debtData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f7f0" />
                                <XAxis type="number" stroke="#9aaa9a" tick={{ fontSize: 11 }} tickFormatter={v => (v / 1000).toFixed(0) + 'к'} />
                                <YAxis dataKey="name" type="category" stroke="#9aaa9a" tick={{ fontSize: 11 }} width={100} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="debt" name="Долг (₸)" fill="#ef4444" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Остатки готовой продукции</div>
                    {stockPie.length === 0 ? (
                        <div className="empty-state" style={{ padding: '60px 0' }}><p>Склад пуст</p></div>
                    ) : (
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={stockPie} cx="50%" cy="50%" outerRadius={78} dataKey="value"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                                    {stockPie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Popular products */}
            <div className="card" style={{ marginBottom: 16 }}>
                <div className="card-header">
                    <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <Award size={17} style={{ color: '#f59e0b' }} /> Популярные продукты
                    </span>
                    <span className="text-muted text-sm">По объёму производства за период</span>
                </div>
                {popularProducts.length === 0 || popularProducts[0].totalQty === 0 ? (
                    <div className="empty-state"><h3>Нет данных</h3><p>Запустите производство, чтобы увидеть статистику</p></div>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>#</th><th>Продукт</th><th>Произведено, шт</th><th>Выручка (ожид.)</th><th>Рейтинг</th></tr></thead>
                            <tbody>
                                {popularProducts.filter(p => p.totalQty > 0).map((p, idx) => {
                                    const max = popularProducts[0].totalQty
                                    return (
                                        <tr key={p.id}>
                                            <td style={{ fontSize: 16, lineHeight: 1 }}>{medals[idx] || `${idx + 1}.`}</td>
                                            <td className="font-medium">{p.name}</td>
                                            <td className="font-bold">{p.totalQty.toLocaleString()} шт</td>
                                            <td className="text-success font-medium">{fmt(p.revenue)}</td>
                                            <td style={{ minWidth: 160 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div className="progress-bar" style={{ flex: 1 }}>
                                                        <div className="progress-fill success" style={{ width: `${max > 0 ? (p.totalQty / max * 100) : 0}%` }} />
                                                    </div>
                                                    <span className="text-muted text-xs">{max > 0 ? (p.totalQty / max * 100).toFixed(0) : 0}%</span>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Ingredient value table */}
            <div className="card">
                <div className="card-header"><span className="card-title">Стоимость ингредиентов на складе</span></div>
                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Ингредиент</th><th>Кол-во</th><th>Цена/ед.</th><th>Итого</th><th>Доля</th></tr></thead>
                        <tbody>
                            {ingValue.map((ing, i) => {
                                const total = ingredients.reduce((s, x) => s + x.quantity * x.price_per_unit, 0)
                                const orig = ing._orig
                                return (
                                    <tr key={i}>
                                        <td className="font-medium">{orig?.name || ing.name}</td>
                                        <td className="td-muted">{orig?.quantity} {orig?.unit}</td>
                                        <td className="td-muted">{fmt(orig?.price_per_unit)}</td>
                                        <td className="font-medium">{fmt(ing.value)}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <div className="progress-bar" style={{ flex: 1 }}>
                                                    <div className="progress-fill accent" style={{ width: `${total > 0 ? (ing.value / total * 100) : 0}%` }} />
                                                </div>
                                                <span className="text-muted text-xs">{total > 0 ? (ing.value / total * 100).toFixed(1) : 0}%</span>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

import { useState } from 'react'
import { useIngredients } from '../store/useIngredients'
import { useProducts } from '../store/useProducts'
import { useCounterparties } from '../store/useCounterparties'
import { useEmployees } from '../store/useEmployees'
import { useCashRegister } from '../store/useCashRegister'
import { fmt } from '../utils/format'
import { Link } from 'react-router-dom'
import {
    Wheat, Box, TrendingDown, TrendingUp, Wallet,
    Factory, Users, AlertTriangle, CheckCircle2,
    ChevronRight, Calendar
} from 'lucide-react'

const PRESETS = [
    { label: 'Сегодня', days: 0 },
    { label: '7 дней', days: 7 },
    { label: '30 дней', days: 30 },
    { label: '90 дней', days: 90 },
]

function getPresetRange(days) {
    const to = new Date(); to.setHours(23, 59, 59, 999)
    if (days === 0) {
        const from = new Date(); from.setHours(0, 0, 0, 0)
        return { from, to }
    }
    const from = new Date(to - days * 86400000); from.setHours(0, 0, 0, 0)
    return { from, to }
}

function inRange(dateStr, from, to) {
    if (!from && !to) return true
    const d = new Date(dateStr)
    if (from && d < from) return false
    if (to && d > to) return false
    return true
}

export default function Dashboard() {
    const { ingredients, totalValue: rawValue } = useIngredients()
    const { finishedStock } = useProducts(ingredients)
    const { totalDebt } = useCounterparties()
    const { employees, totalPayroll } = useEmployees()
    const { transactions, productionLog } = useCashRegister()

    const [preset, setPreset] = useState(null)
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')

    let rangeFrom = null, rangeTo = null
    if (preset !== null) {
        const r = getPresetRange(preset)
        rangeFrom = r.from; rangeTo = r.to
    } else {
        if (dateFrom) { rangeFrom = new Date(dateFrom); rangeFrom.setHours(0, 0, 0, 0) }
        if (dateTo) { rangeTo = new Date(dateTo); rangeTo.setHours(23, 59, 59, 999) }
    }

    const hasFilter = rangeFrom || rangeTo
    const filterLabel = hasFilter
        ? (rangeFrom ? rangeFrom.toLocaleDateString('ru-KZ') : '∞') + ' — ' + (rangeTo ? rangeTo.toLocaleDateString('ru-KZ') : '∞')
        : 'Все время'

    const filteredTx = transactions.filter(t => inRange(t.date, rangeFrom, rangeTo))
    const filteredProd = productionLog.filter(l => inRange(l.date, rangeFrom, rangeTo))

    const filteredIncome = filteredTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const filteredExpenses = filteredTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const filteredBalance = filteredIncome - filteredExpenses
    const filteredProduction = filteredProd.reduce((s, l) => s + l.quantity, 0)

    const today = new Date()
    const todayProduction = productionLog.filter(l =>
        new Date(l.date).toDateString() === today.toDateString()
    ).reduce((s, l) => s + l.quantity, 0)

    const finishedValue = finishedStock.reduce((s, f) => s + f.quantity * (f.selling_price || 0), 0)
    const totalItems = finishedStock.reduce((s, f) => s + f.quantity, 0)
    const lowStock = ingredients.filter(i => i.quantity < 5)

    const clearFilter = () => { setPreset(null); setDateFrom(''); setDateTo('') }

    return (
        <div>
            {/* Date filter bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 16px', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                    <Calendar size={15} /> Период:
                </span>
                {PRESETS.map(p => (
                    <button
                        key={p.days}
                        className={`btn btn-sm ${preset === p.days ? 'btn-primary' : 'btn-secondary'}`}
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
                {hasFilter && (
                    <button className="btn btn-secondary btn-sm" onClick={clearFilter}>✕ Сбросить</button>
                )}
            </div>

            {/* KPI Cards */}
            <div className="stat-grid">
                <StatCard icon={<Wheat size={20} />} color="#16a34a" label="Сырьё на складе" value={fmt(rawValue)} sub={`${ingredients.length} позиций`} />
                <StatCard icon={<Box size={20} />} color="#4f46e5" label="Готовая продукция" value={fmt(finishedValue)} sub={`${totalItems} единиц`} />
                <StatCard icon={<TrendingDown size={20} />} color="#ef4444" label="Долги контрагентов" value={fmt(totalDebt)} sub="Общая задолженность" valueClass="text-danger" />
                <StatCard icon={<TrendingUp size={20} />} color="#16a34a" label="Доходы за период" value={fmt(filteredIncome)} sub={filterLabel} valueClass="text-success" />
                <StatCard icon={<TrendingDown size={20} />} color="#ef4444" label="Расходы за период" value={fmt(filteredExpenses)} sub={filterLabel} valueClass="text-danger" />
                <StatCard icon={<Wallet size={20} />} color="#16a34a" label="Прибыль за период" value={fmt(filteredBalance)} sub={filterLabel} valueClass={filteredBalance >= 0 ? 'text-success' : 'text-danger'} />
                <StatCard icon={<Factory size={20} />} color="#3b82f6" label={hasFilter ? "Произведено за период" : "Произведено сегодня"} value={hasFilter ? filteredProduction : todayProduction} sub={hasFilter ? filterLabel : 'единиц за сегодня'} />
                <StatCard icon={<Users size={20} />} color="#f59e0b" label="Сотрудников" value={employees.length} sub={`Выплачено: ${fmt(totalPayroll)}`} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20, marginTop: 20 }}>
                {/* Quick Links */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Быстрый доступ</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        {[
                            { to: '/production', label: 'Производство', desc: 'Запустить партию', icon: <Factory size={18} /> },
                            { to: '/counterparties', label: 'Контрагенты', desc: 'Долговая книга', icon: <Users size={18} /> },
                            { to: '/ingredients', label: 'Склад сырья', desc: 'Управление запасами', icon: <Wheat size={18} /> },
                            { to: '/cash', label: 'Касса', desc: 'Доходы и расходы', icon: <Wallet size={18} /> },
                        ].map(q => (
                            <Link key={q.to} to={q.to} style={{ textDecoration: 'none' }}>
                                <div className="card" style={{ cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                                    <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }}>{q.icon}</span>
                                    <div>
                                        <div style={{ fontWeight: 600, marginBottom: 2, fontSize: 13 }}>{q.label}</div>
                                        <div className="text-muted text-xs">{q.desc}</div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <AlertTriangle size={16} style={{ color: 'var(--warning)' }} /> Заканчивается сырьё
                        </span>
                        <Link to="/ingredients" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                            Открыть <ChevronRight size={13} />
                        </Link>
                    </div>
                    {lowStock.length === 0 ? (
                        <div className="empty-state" style={{ padding: '20px 0' }}>
                            <CheckCircle2 size={32} style={{ color: 'var(--success)', margin: '0 auto 8px' }} />
                            <p>Все запасы в норме</p>
                        </div>
                    ) : (
                        lowStock.map(i => (
                            <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                                <span style={{ fontSize: 13 }}>{i.name}</span>
                                <span className="badge badge-danger">{i.quantity} {i.unit}</span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Recent transactions */}
            <div className="card">
                <div className="card-header">
                    <span className="card-title">Транзакции за период</span>
                    <Link to="/cash" style={{ fontSize: 12, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                        Все транзакции <ChevronRight size={13} />
                    </Link>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Тип</th><th>Описание</th><th>Сумма</th></tr>
                        </thead>
                        <tbody>
                            {[...filteredTx].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8).map(t => (
                                <tr key={t.id}>
                                    <td>
                                        {t.type === 'income'
                                            ? <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><TrendingUp size={11} /> Доход</span>
                                            : <span className="badge badge-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><TrendingDown size={11} /> Расход</span>}
                                    </td>
                                    <td>{t.description}</td>
                                    <td className={t.type === 'income' ? 'text-success font-bold' : 'text-danger font-bold'}>
                                        {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                                    </td>
                                </tr>
                            ))}
                            {filteredTx.length === 0 && (
                                <tr><td colSpan="3"><div className="empty-state" style={{ padding: 20 }}><h3>Нет транзакций за период</h3></div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

function StatCard({ icon, label, value, sub, color, valueClass = '' }) {
    return (
        <div className="stat-card">
            <div className="stat-icon" style={{ background: color + '18', color }}>
                {icon}
            </div>
            <div className={`stat-value ${valueClass}`}>{value}</div>
            <div className="stat-label">{label}</div>
            {sub && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{sub}</div>}
        </div>
    )
}

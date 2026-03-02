import { useState } from 'react'
import { useCashRegister } from '../store/useCashRegister'
import Modal from '../components/Modal'
import { fmt, fmtDate } from '../utils/format'
import { Wallet, TrendingUp, TrendingDown, ClipboardList, Plus, Minus } from 'lucide-react'

export default function CashRegister() {
    const { transactions, addTransaction, totalIncome, totalExpenses, balance } = useCashRegister()
    const [filter, setFilter] = useState('all') // all | income | expense
    const [showModal, setShowModal] = useState(null) // 'income' | 'expense'
    const [txForm, setTxForm] = useState({ amount: '', description: '' })
    const [dateFrom, setDateFrom] = useState('')
    const [dateTo, setDateTo] = useState('')

    const handleAdd = () => {
        if (!txForm.amount) return
        addTransaction(showModal, parseFloat(txForm.amount), txForm.description || (showModal === 'income' ? 'Доход' : 'Расход'))
        setTxForm({ amount: '', description: '' })
        setShowModal(null)
    }

    const filtered = transactions
        .filter(t => filter === 'all' || t.type === filter)
        .filter(t => {
            if (dateFrom && new Date(t.date) < new Date(dateFrom)) return false
            if (dateTo && new Date(t.date) > new Date(dateTo + 'T23:59:59')) return false
            return true
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date))

    const sourceLabels = { manual: 'Вручную', counterparty: 'Контрагент', payroll: 'Зарплата', production: 'Производство' }

    return (
        <div>
            <div className="page-header">
                <div><h2>Касса</h2><p>Движение денежных средств</p></div>
                <div className="flex gap-2">
                    <button className="btn btn-success" onClick={() => setShowModal('income')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Plus size={15} /> Доход</button>
                    <button className="btn btn-danger" onClick={() => setShowModal('expense')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Minus size={15} /> Расход</button>
                </div>
            </div>

            <div className="stat-grid" style={{ marginBottom: 20 }}>
                {[
                    { icon: <Wallet size={20} />, color: balance >= 0 ? '#16a34a' : '#dc2626', label: 'Баланс кассы', value: fmt(balance), cls: balance >= 0 ? 'text-success' : 'text-danger' },
                    { icon: <TrendingUp size={20} />, color: '#16a34a', label: 'Всего доходов', value: fmt(totalIncome), cls: 'text-success' },
                    { icon: <TrendingDown size={20} />, color: '#dc2626', label: 'Всего расходов', value: fmt(totalExpenses), cls: 'text-danger' },
                    { icon: <ClipboardList size={20} />, color: '#8b5cf6', label: 'Транзакций', value: transactions.length },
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
                    <span className="card-title">Транзакции ({filtered.length})</span>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        <div className="tabs" style={{ marginBottom: 0 }}>
                            {[['all', 'Все'], ['income', 'Доходы'], ['expense', 'Расходы']].map(([v, l]) => (
                                <button key={v} className={`tab-btn${filter === v ? ' active' : ''}`} onClick={() => setFilter(v)}>{l}</button>
                            ))}
                        </div>
                        <input type="date" className="form-control" style={{ width: 160 }} value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                        <input type="date" className="form-control" style={{ width: 160 }} value={dateTo} onChange={e => setDateTo(e.target.value)} />
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th>Дата</th><th>Тип</th><th>Описание</th><th>Источник</th><th>Сумма</th></tr>
                        </thead>
                        <tbody>
                            {filtered.map(t => (
                                <tr key={t.id}>
                                    <td className="td-muted">{fmtDate(t.date)}</td>
                                    <td>
                                        {t.type === 'income'
                                            ? <span className="badge badge-success">Доход</span>
                                            : <span className="badge badge-danger">Расход</span>}
                                    </td>
                                    <td>{t.description}</td>
                                    <td className="td-muted text-xs">{sourceLabels[t.source] || t.source}</td>
                                    <td className={t.type === 'income' ? 'amount-positive' : 'amount-negative'}>
                                        {t.type === 'income' ? '+' : '-'}{fmt(t.amount)}
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr><td colSpan="5"><div className="empty-state"><h3>Нет транзакций</h3></div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <Modal
                    title={showModal === 'income' ? '+ Добавить доход' : '- Добавить расход'}
                    onClose={() => setShowModal(null)}
                    footer={
                        <>
                            <button className="btn btn-secondary" onClick={() => setShowModal(null)}>Отмена</button>
                            <button className={showModal === 'income' ? 'btn btn-success' : 'btn btn-danger'} onClick={handleAdd}>
                                Добавить
                            </button>
                        </>
                    }
                >
                    <div className="form-group">
                        <label className="form-label">Сумма (₸)</label>
                        <input type="number" min="0" className="form-control" autoFocus value={txForm.amount}
                            onChange={e => setTxForm(f => ({ ...f, amount: e.target.value }))} placeholder="Введите сумму" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Описание</label>
                        <input className="form-control" value={txForm.description}
                            onChange={e => setTxForm(f => ({ ...f, description: e.target.value }))}
                            placeholder={showModal === 'income' ? 'Продажа наличными...' : 'Закупка сырья...'} />
                    </div>
                </Modal>
            )}
        </div>
    )
}

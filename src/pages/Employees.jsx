import { useEmployees } from '../store/useEmployees'
import { useIngredients } from '../store/useIngredients'
import { useProducts } from '../store/useProducts'
import { useCashRegister } from '../store/useCashRegister'
import { useState } from 'react'
import Modal from '../components/Modal'
import { fmt, fmtDate } from '../utils/format'
import { Link } from 'react-router-dom'
import { Users, DollarSign, ClipboardList, TrendingDown, Phone, Mail, Settings, Wallet } from 'lucide-react'

export default function Employees() {
    const { employees, payroll, recordPayroll, totalPayroll } = useEmployees()
    const { ingredients } = useIngredients()
    const { products } = useProducts(ingredients)
    const { addTransaction } = useCashRegister()

    const [showPayroll, setShowPayroll] = useState(false)
    const [payForm, setPayForm] = useState({ product_id: '', quantity: '', rate_per_unit: '' })

    const handlePayroll = () => {
        const qty = parseInt(payForm.quantity)
        const rate = parseFloat(payForm.rate_per_unit)
        if (!payForm.product_id || !qty || !rate) return
        const p = products.find(x => x.id === payForm.product_id)
        const entry = recordPayroll({
            product_id: payForm.product_id,
            product_name: p?.name || '',
            quantity: qty,
            rate_per_unit: rate,
            employee_count: employees.length,
        })
        addTransaction('expense', entry.total_amount, `Зарплата: ${p?.name} × ${qty} шт @ ${fmt(rate)}/шт`, 'payroll')
        setPayForm({ product_id: '', quantity: '', rate_per_unit: '' })
        setShowPayroll(false)
    }

    const sortedPayroll = [...payroll].sort((a, b) => new Date(b.date) - new Date(a.date))

    const roleColors = {
        'Кондитер': '#16a34a',
        'Пекарь': '#3b82f6',
        'Декоратор': '#8b5cf6',
        'Упаковщик': '#f59e0b',
        'Технолог': '#0369a1',
        'Помощник': '#6b7280',
    }

    return (
        <div>
            <div className="page-header">
                <div><h2>Сотрудники</h2><p>Персонал цеха и расчёт зарплаты</p></div>
                <div className="flex gap-2">
                    <Link to="/system" className="btn btn-secondary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Settings size={15} /> Управление
                    </Link>
                    <button className="btn btn-success" onClick={() => setShowPayroll(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Wallet size={15} /> Начислить зарплату
                    </button>
                </div>
            </div>

            <div className="stat-grid" style={{ marginBottom: 20 }}>
                {[
                    { icon: <Users size={20} />, color: '#16a34a', label: 'Сотрудников', value: employees.length },
                    { icon: <TrendingDown size={20} />, color: '#dc2626', label: 'Всего выплачено', value: fmt(totalPayroll), cls: 'text-danger' },
                    { icon: <ClipboardList size={20} />, color: '#3b82f6', label: 'Начислений', value: payroll.length },
                    { icon: <DollarSign size={20} />, color: '#f59e0b', label: 'Ср. выплата на сотр.', value: employees.length > 0 ? fmt(totalPayroll / employees.length) : '—' },
                ].map((s, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color + '18', color: s.color }}>{s.icon}</div>
                        <div className={`stat-value ${s.cls || ''}`}>{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Employee cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14, marginBottom: 20 }}>
                {employees.map(emp => {
                    const roleColor = roleColors[emp.role] || '#6b7280'
                    return (
                        <div key={emp.id} className="card" style={{ padding: 16 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                                <div style={{
                                    width: 46, height: 46, borderRadius: 12,
                                    background: roleColor + '15', border: `2px solid ${roleColor}30`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: roleColor, flexShrink: 0
                                }}>
                                    <Users size={22} />
                                </div>
                                <div>
                                    <div className="font-bold" style={{ fontSize: 14 }}>{emp.name}</div>
                                    <span className="badge" style={{ background: roleColor + '18', color: roleColor, marginTop: 3 }}>{emp.role}</span>
                                </div>
                            </div>
                            {emp.phone && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>
                                    <Phone size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                                    <a href={`tel:${emp.phone}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>{emp.phone}</a>
                                </div>
                            )}
                            {emp.email && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                                    <Mail size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                                    <a href={`mailto:${emp.email}`} style={{ color: 'var(--accent)', textDecoration: 'none' }}>{emp.email}</a>
                                </div>
                            )}
                        </div>
                    )
                })}
                {employees.length === 0 && (
                    <div className="card"><div className="empty-state"><h3>Нет сотрудников</h3><p>Добавьте через раздел «Система»</p></div></div>
                )}
            </div>

            {/* Payroll history */}
            <div className="card">
                <div className="card-header"><span className="card-title">История начислений</span></div>
                {sortedPayroll.length === 0 ? (
                    <div className="empty-state"><h3>Нет начислений</h3><p>Нажмите «Начислить зарплату»</p></div>
                ) : (
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>Дата</th><th>Продукт</th><th>Произведено</th><th>Ставка/шт</th><th>Итого</th><th>На сотрудника</th></tr></thead>
                            <tbody>
                                {sortedPayroll.map(p => (
                                    <tr key={p.id}>
                                        <td className="td-muted">{fmtDate(p.date)}</td>
                                        <td className="font-medium">{p.product_name}</td>
                                        <td>{p.quantity} шт</td>
                                        <td>{fmt(p.rate_per_unit)}</td>
                                        <td className="text-danger font-bold">{fmt(p.total_amount)}</td>
                                        <td className="text-warning">{fmt(p.per_employee)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showPayroll && (
                <Modal title="Начислить зарплату" onClose={() => setShowPayroll(false)}
                    footer={<><button className="btn btn-secondary" onClick={() => setShowPayroll(false)}>Отмена</button><button className="btn btn-success" onClick={handlePayroll}>Начислить</button></>}>
                    <div className="form-group">
                        <label className="form-label">Продукт</label>
                        <select className="form-control" value={payForm.product_id} onChange={e => setPayForm(f => ({ ...f, product_id: e.target.value }))}>
                            <option value="">Выберите продукт...</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Количество произведено, шт</label>
                            <input type="number" min="1" className="form-control" value={payForm.quantity} onChange={e => setPayForm(f => ({ ...f, quantity: e.target.value }))} placeholder="1000" />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Ставка за единицу (₸)</label>
                            <input type="number" min="0" className="form-control" value={payForm.rate_per_unit} onChange={e => setPayForm(f => ({ ...f, rate_per_unit: e.target.value }))} placeholder="50" />
                        </div>
                    </div>
                    {payForm.quantity && payForm.rate_per_unit && employees.length > 0 && (
                        <div className="alert alert-success">
                            Итого: <strong>{fmt(parseInt(payForm.quantity) * parseFloat(payForm.rate_per_unit))}</strong>
                            &nbsp;|&nbsp; На {employees.length} сотрудников по: <strong>{fmt(parseInt(payForm.quantity) * parseFloat(payForm.rate_per_unit) / employees.length)}</strong>
                        </div>
                    )}
                </Modal>
            )}
        </div>
    )
}

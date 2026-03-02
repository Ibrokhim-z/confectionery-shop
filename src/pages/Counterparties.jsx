import { useState } from 'react'
import { useCounterparties } from '../store/useCounterparties'
import { useIngredients } from '../store/useIngredients'
import { useProducts } from '../store/useProducts'
import { useCashRegister } from '../store/useCashRegister'
import Modal from '../components/Modal'
import { fmt, fmtDate, fmtDateOnly } from '../utils/format'
import { Link } from 'react-router-dom'
import { Users, TrendingDown, AlertTriangle, Truck, Wallet, RotateCcw, Package, ClipboardList, CheckCircle2, Calendar, Settings } from 'lucide-react'

export default function Counterparties() {
    const { ingredients } = useIngredients()
    const { products, finishedStock, consumeFinished } = useProducts(ingredients)
    const { counterparties, addCounterparty, updateCounterparty, deleteCounterparty,
        addLedgerEntry, getBalance, getLedgerForCp, totalDebt } = useCounterparties()
    const { addTransaction } = useCashRegister()

    const [selected, setSelected] = useState(null)
    const [showAddCp, setShowAddCp] = useState(false)
    const [showShipment, setShowShipment] = useState(false)
    const [showPayment, setShowPayment] = useState(false)
    const [showReturn, setShowReturn] = useState(false)
    const [cpForm, setCpForm] = useState({ name: '', phone: '', address: '' })
    const [editingCp, setEditingCp] = useState(null)
    const [filterFrom, setFilterFrom] = useState('')
    const [filterTo, setFilterTo] = useState('')

    // Shipment form
    const [shipItems, setShipItems] = useState([{ product_id: '', quantity: '', unit_price: '' }])
    // Payment form
    const [payAmount, setPayAmount] = useState('')
    const [payNote, setPayNote] = useState('')
    // Return form
    const [retItems, setRetItems] = useState([{ product_id: '', quantity: '', unit_price: '' }])

    const currentCp = counterparties.find(c => c.id === selected)
    const ledger = selected ? getLedgerForCp(selected) : []

    // Running balance per ledger entry
    let running = 0
    const ledgerWithBalance = ledger.map(e => {
        if (e.type === 'shipment') running += e.total_amount || 0
        else if (e.type === 'payment') running -= e.cash_amount || 0
        else if (e.type === 'return') running -= e.total_amount || 0
        return { ...e, running_balance: running }
    })

    const addShipItem = () => setShipItems(prev => [...prev, { product_id: '', quantity: '', unit_price: '' }])
    const updateShipItem = (i, field, val) => setShipItems(prev => prev.map((x, idx) => idx === i ? { ...x, [field]: val } : x))
    const removeShipItem = (i) => setShipItems(prev => prev.filter((_, idx) => idx !== i))

    const handleShipment = () => {
        const items = shipItems.filter(x => x.product_id && x.quantity)
            .map(x => {
                const p = products.find(pr => pr.id === x.product_id)
                return {
                    product_id: x.product_id,
                    product_name: p?.name || '',
                    quantity: parseInt(x.quantity),
                    unit_price: parseFloat(x.unit_price) || p?.selling_price || 0,
                }
            })
        if (!items.length) return
        const total = items.reduce((s, x) => s + x.quantity * x.unit_price, 0)
        addLedgerEntry(selected, 'shipment', { products: items, total_amount: total })
        // Deduct from finished goods
        items.forEach(x => consumeFinished(x.product_id, x.quantity))
        setShipItems([{ product_id: '', quantity: '', unit_price: '' }])
        setShowShipment(false)
    }

    const handlePayment = () => {
        const amount = parseFloat(payAmount)
        if (!amount) return
        addLedgerEntry(selected, 'payment', { cash_amount: amount, note: payNote })
        addTransaction('income', amount, `Оплата от ${currentCp?.name}`, 'counterparty')
        setPayAmount(''); setPayNote('')
        setShowPayment(false)
    }

    const handleReturn = () => {
        const items = retItems.filter(x => x.product_id && x.quantity)
            .map(x => {
                const p = products.find(pr => pr.id === x.product_id)
                return {
                    product_id: x.product_id,
                    product_name: p?.name || '',
                    quantity: parseInt(x.quantity),
                    unit_price: parseFloat(x.unit_price) || p?.selling_price || 0,
                }
            })
        if (!items.length) return
        const total = items.reduce((s, x) => s + x.quantity * x.unit_price, 0)
        addLedgerEntry(selected, 'return', { products: items, total_amount: total })
        setRetItems([{ product_id: '', quantity: '', unit_price: '' }]); setShowReturn(false)
    }

    const handleAddCp = (e) => {
        e.preventDefault()
        if (editingCp) {
            updateCounterparty(editingCp.id, cpForm)
        } else {
            addCounterparty(cpForm)
        }
        setCpForm({ name: '', phone: '', address: '' }); setEditingCp(null); setShowAddCp(false)
    }

    if (selected && currentCp) {
        const balance = getBalance(selected)
        return (
            <div>
                <div className="detail-header">
                    <button className="back-btn" onClick={() => setSelected(null)}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" /></svg>
                    </button>
                    <div style={{ flex: 1 }}>
                        <h2 style={{ fontSize: 18, fontWeight: 700 }}>{currentCp.name}</h2>
                        <div className="text-muted text-sm">{currentCp.phone} · {currentCp.address}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-primary" onClick={() => setShowShipment(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Truck size={15} /> Отгрузка</button>
                        <button className="btn btn-success" onClick={() => setShowPayment(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Wallet size={15} /> Оплата</button>
                        <button className="btn btn-secondary" onClick={() => setShowReturn(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><RotateCcw size={15} /> Возврат</button>
                    </div>
                </div>

                <div className="stat-grid" style={{ marginBottom: 20 }}>
                    {[
                        { icon: balance > 0 ? <TrendingDown size={20} /> : <CheckCircle2 size={20} />, color: balance > 0 ? '#dc2626' : '#16a34a', label: 'Текущий долг', value: fmt(balance), cls: balance > 0 ? 'text-danger' : 'text-success' },
                        { icon: <ClipboardList size={20} />, color: '#8b5cf6', label: 'Транзакций', value: ledger.length, cls: '' },
                        { icon: <Package size={20} />, color: '#3b82f6', label: 'Всего отгружено', value: fmt(ledger.filter(e => e.type === 'shipment').reduce((s, e) => s + (e.total_amount || 0), 0)), cls: '' },
                        { icon: <Wallet size={20} />, color: '#16a34a', label: 'Всего оплачено', value: fmt(ledger.filter(e => e.type === 'payment').reduce((s, e) => s + (e.cash_amount || 0), 0)), cls: 'text-success' },
                    ].map((s, i) => (
                        <div key={i} className="stat-card">
                            <div className="stat-icon" style={{ background: s.color + '18', color: s.color }}>{s.icon}</div>
                            <div className={`stat-value ${s.cls}`}>{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    ))}
                </div>

                <div className="card">
                    <div className="card-header"><span className="card-title">История долгов</span></div>
                    {ledgerWithBalance.length === 0 ? (
                        <div className="empty-state"><h3>Нет записей</h3><p>Добавьте отгрузку или оплату</p></div>
                    ) : (
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Дата</th>
                                        <th>Тип</th>
                                        <th>Детали</th>
                                        <th>Сумма</th>
                                        <th>Баланс</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...ledgerWithBalance].reverse().map(e => (
                                        <tr key={e.id}>
                                            <td className="td-muted">{fmtDateOnly(e.date)}</td>
                                            <td>
                                                {e.type === 'shipment' && <span className="badge badge-info" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Truck size={11} /> Отгрузка</span>}
                                                {e.type === 'payment' && <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Wallet size={11} /> Оплата</span>}
                                                {e.type === 'return' && <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><RotateCcw size={11} /> Возврат</span>}
                                            </td>
                                            <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                                                {e.type === 'payment' && `Оплата ${fmt(e.cash_amount)}`}
                                                {(e.type === 'shipment' || e.type === 'return') && e.products?.map(p =>
                                                    `${p.product_name} × ${p.quantity} шт (${fmt(p.unit_price)}/шт)`
                                                ).join(', ')}
                                                {e.note && <> · <i>{e.note}</i></>}
                                            </td>
                                            <td>
                                                {e.type === 'shipment' && <span className="amount-negative">+{fmt(e.total_amount)}</span>}
                                                {e.type === 'payment' && <span className="amount-positive">-{fmt(e.cash_amount)}</span>}
                                                {e.type === 'return' && <span className="amount-positive">-{fmt(e.total_amount)}</span>}
                                            </td>
                                            <td className={e.running_balance > 0 ? 'text-danger font-bold' : 'text-success font-bold'}>
                                                {fmt(e.running_balance)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Shipment modal */}
                {showShipment && (
                    <Modal title="Новая отгрузка" onClose={() => setShowShipment(false)} size="lg"
                        footer={<><button className="btn btn-secondary" onClick={() => setShowShipment(false)}>Отмена</button><button className="btn btn-primary" onClick={handleShipment}>Записать отгрузку</button></>}>
                        {shipItems.map((item, i) => {
                            const p = products.find(pr => pr.id === item.product_id)
                            const total = (parseInt(item.quantity) || 0) * (parseFloat(item.unit_price) || p?.selling_price || 0)
                            return (
                                <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12, marginBottom: 12 }}>
                                    <div className="form-row">
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <label className="form-label">Продукт</label>
                                            <select className="form-control" value={item.product_id} onChange={e => {
                                                const pr = products.find(p => p.id === e.target.value)
                                                updateShipItem(i, 'product_id', e.target.value)
                                                updateShipItem(i, 'unit_price', pr?.selling_price || '')
                                            }}>
                                                <option value="">Выберите...</option>
                                                {products.map(p => <option key={p.id} value={p.id}>{p.name} (склад: {finishedStock.find(f => f.product_id === p.id)?.quantity || 0} шт)</option>)}
                                            </select>
                                        </div>
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <label className="form-label">Кол-во, шт</label>
                                            <input type="number" min="1" className="form-control" value={item.quantity} onChange={e => updateShipItem(i, 'quantity', e.target.value)} placeholder="100" />
                                        </div>
                                    </div>
                                    <div className="form-row" style={{ marginTop: 8 }}>
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <label className="form-label">Цена за шт (₸)</label>
                                            <input type="number" min="0" className="form-control" value={item.unit_price} onChange={e => updateShipItem(i, 'unit_price', e.target.value)} />
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                                            <div style={{ flex: 1, padding: '9px 0', fontSize: 14, color: 'var(--text-secondary)' }}>
                                                Итого: <strong>{fmt(total)}</strong>
                                            </div>
                                            {shipItems.length > 1 && <button className="btn btn-danger btn-sm" onClick={() => removeShipItem(i)}>×</button>}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                        <button className="btn btn-secondary" onClick={addShipItem}>+ Добавить позицию</button>
                        <div style={{ marginTop: 12, fontWeight: 700, fontSize: 15 }}>
                            Итого к долгу: {fmt(shipItems.reduce((s, x) => {
                                const p = products.find(pr => pr.id === x.product_id)
                                return s + (parseInt(x.quantity) || 0) * (parseFloat(x.unit_price) || p?.selling_price || 0)
                            }, 0))}
                        </div>
                    </Modal>
                )}

                {/* Payment modal */}
                {showPayment && (
                    <Modal title="Запись оплаты" onClose={() => setShowPayment(false)}
                        footer={<><button className="btn btn-secondary" onClick={() => setShowPayment(false)}>Отмена</button><button className="btn btn-success" onClick={handlePayment}>Записать оплату</button></>}>
                        <div className="alert alert-warning">Текущий долг: <strong>{fmt(balance)}</strong></div>
                        <div className="form-group">
                            <label className="form-label">Сумма оплаты (₸)</label>
                            <input type="number" min="0" className="form-control" value={payAmount} onChange={e => setPayAmount(e.target.value)} placeholder="300000" autoFocus />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Примечание</label>
                            <input className="form-control" value={payNote} onChange={e => setPayNote(e.target.value)} placeholder="Наличные / перевод..." />
                        </div>
                        {payAmount && (
                            <div className="alert alert-info">
                                После оплаты долг будет: <strong>{fmt(balance - parseFloat(payAmount))}</strong>
                            </div>
                        )}
                    </Modal>
                )}

                {/* Return modal */}
                {showReturn && (
                    <Modal title="Возврат от контрагента" onClose={() => setShowReturn(false)} size="lg"
                        footer={<><button className="btn btn-secondary" onClick={() => setShowReturn(false)}>Отмена</button><button className="btn btn-warning" onClick={handleReturn}>Записать возврат</button></>}>
                        {retItems.map((item, i) => {
                            const p = products.find(pr => pr.id === item.product_id)
                            return (
                                <div key={i} className="form-row" style={{ marginBottom: 12 }}>
                                    <select className="form-control" value={item.product_id} onChange={e => setRetItems(prev => prev.map((x, idx) => idx === i ? { ...x, product_id: e.target.value, unit_price: products.find(pr => pr.id === e.target.value)?.selling_price || '' } : x))}>
                                        <option value="">Продукт...</option>
                                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                    <input type="number" min="1" className="form-control" value={item.quantity} onChange={e => setRetItems(prev => prev.map((x, idx) => idx === i ? { ...x, quantity: e.target.value } : x))} placeholder="Кол-во" />
                                    <input type="number" min="0" className="form-control" value={item.unit_price} onChange={e => setRetItems(prev => prev.map((x, idx) => idx === i ? { ...x, unit_price: e.target.value } : x))} placeholder="Цена" />
                                </div>
                            )
                        })}
                        <button className="btn btn-secondary btn-sm" onClick={() => setRetItems(prev => [...prev, { product_id: '', quantity: '', unit_price: '' }])}>+ Добавить</button>
                    </Modal>
                )}
            </div>
        )
    }

    // List view
    return (
        <div>
            <div className="page-header">
                <div><h2>Контрагенты</h2><p>Оптовые покупатели и долговая книга</p></div>
                <Link to="/system" className="btn btn-secondary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}><Settings size={15} /> Управление</Link>
            </div>

            {/* Date filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}><Calendar size={15} /> Фильтр по дате:</span>
                <input type="date" className="form-control" style={{ width: 160 }} value={filterFrom} onChange={e => setFilterFrom(e.target.value)} />
                <span className="text-muted">—</span>
                <input type="date" className="form-control" style={{ width: 160 }} value={filterTo} onChange={e => setFilterTo(e.target.value)} />
                {(filterFrom || filterTo) && <button className="btn btn-secondary btn-sm" onClick={() => { setFilterFrom(''); setFilterTo('') }}>✕ Сбросить</button>}
            </div>

            <div className="stat-grid" style={{ marginBottom: 20 }}>
                {[
                    { icon: <Users size={20} />, color: '#16a34a', label: 'Контрагентов', value: counterparties.length, cls: '' },
                    { icon: <TrendingDown size={20} />, color: '#dc2626', label: 'Общий долг', value: fmt(totalDebt), cls: 'text-danger' },
                    { icon: <AlertTriangle size={20} />, color: '#d97706', label: 'С задолженностью', value: counterparties.filter(c => getBalance(c.id) > 0).length, cls: '' },
                ].map((s, i) => (
                    <div key={i} className="stat-card">
                        <div className="stat-icon" style={{ background: s.color + '18', color: s.color }}>{s.icon}</div>
                        <div className={`stat-value ${s.cls}`}>{s.value}</div>
                        <div className="stat-label">{s.label}</div>
                    </div>
                ))}
            </div>

            <div className="card">
                <div className="card-header"><span className="card-title">Все контрагенты</span></div>
                <div className="table-wrap">
                    <table>
                        <thead><tr><th>Наименование</th><th>Телефон</th><th>Адрес</th><th>Долг</th><th>Статус</th></tr></thead>
                        <tbody>
                            {counterparties.map(cp => {
                                const bal = getBalance(cp.id)
                                return (
                                    <tr key={cp.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(cp.id)}>
                                        <td className="font-medium">{cp.name}</td>
                                        <td className="td-muted">{cp.phone}</td>
                                        <td className="td-muted">{cp.address}</td>
                                        <td className={bal > 0 ? 'text-danger font-bold' : 'text-success'}>{fmt(bal)}</td>
                                        <td>
                                            {bal <= 0 ? <span className="badge badge-success">Без долгов</span>
                                                : bal < 500000 ? <span className="badge badge-warning">Долг</span>
                                                    : <span className="badge badge-danger">Большой долг</span>}
                                        </td>
                                    </tr>
                                )
                            })}
                            {counterparties.length === 0 && (
                                <tr><td colSpan="5"><div className="empty-state"><h3>Нет контрагентов</h3><p>Добавьте через раздел «Система»</p></div></td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

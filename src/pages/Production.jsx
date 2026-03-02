import { useState } from 'react'
import { useIngredients } from '../store/useIngredients'
import { useProducts } from '../store/useProducts'
import { useEmployees } from '../store/useEmployees'
import { useCashRegister } from '../store/useCashRegister'
import Modal from '../components/Modal'
import { fmt, fmtDate } from '../utils/format'
import { Cake, CheckCircle2, Factory, ChevronRight, ChevronLeft, Check } from 'lucide-react'

const STEPS = ['Выбор продукта', 'Количество', 'Ингредиенты', 'Подтверждение']

export default function Production() {
    const { ingredients, consumeIngredients } = useIngredients()
    const { products, addFinishedBatch, computeCostPrice } = useProducts(ingredients)
    const { employees, recordPayroll } = useEmployees()
    const { addTransaction, addProductionLog } = useCashRegister()

    const [step, setStep] = useState(0)
    const [selectedProduct, setSelectedProduct] = useState(null)
    const [quantity, setQuantity] = useState('')
    const [payrollRate, setPayrollRate] = useState('')
    const [showPayroll, setShowPayroll] = useState(false)
    const [done, setDone] = useState(false)

    const product = products.find(p => p.id === selectedProduct)
    const qty = parseInt(quantity) || 0
    const costPrice = product ? computeCostPrice(product.recipe) : 0

    const requiredIngredients = product?.recipe?.map(r => {
        const ing = ingredients.find(i => i.id === r.ingredient_id)
        const required = r.amount * qty
        return {
            ...r,
            ing,
            required,
            available: ing ? ing.quantity : 0,
            enough: ing ? ing.quantity >= required : false,
        }
    }) || []

    const allEnough = requiredIngredients.every(r => r.enough)
    const canProduce = selectedProduct && qty > 0 && allEnough

    const resetWizard = () => {
        setStep(0); setSelectedProduct(null); setQuantity(''); setPayrollRate(''); setDone(false)
    }

    const handleProduce = () => {
        if (!canProduce) return
        // Deduct ingredients
        consumeIngredients(requiredIngredients.map(r => ({ ingredient_id: r.ingredient_id, amount: r.required })))
        // Add to finished goods
        addFinishedBatch(product.id, qty, costPrice)
        // Log production
        addProductionLog({ product_id: product.id, product_name: product.name, quantity: qty, cost_price: costPrice })
        setDone(true)
        setStep(3)

        // Record payroll if rate given
        if (payrollRate && parseFloat(payrollRate) > 0 && employees.length > 0) {
            const entry = recordPayroll({
                product_id: product.id,
                product_name: product.name,
                quantity: qty,
                rate_per_unit: parseFloat(payrollRate),
                employee_count: employees.length,
            })
            addTransaction('expense', entry.total_amount, `Зарплата: ${product.name} × ${qty} шт`, 'payroll')
        }
    }

    return (
        <div>
            <div className="page-header">
                <div><h2>Производство</h2><p>Запуск партии изделий</p></div>
            </div>

            {/* Steps */}
            <div className="steps">
                {STEPS.map((s, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
                        <div className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="step-circle">
                                {i < step ? <Check size={14} /> : i + 1}
                            </div>
                            <span className="step-label">{s}</span>
                        </div>
                        {i < STEPS.length - 1 && <div style={{ flex: 1, height: 1, background: i < step ? 'var(--accent)' : 'var(--border)', margin: '0 12px', minWidth: 20 }} />}
                    </div>
                ))}
            </div>

            {/* Step 0 — Select Product */}
            {step === 0 && (
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Выберите продукт для производства</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                        {products.map(p => (
                            <div key={p.id}
                                onClick={() => setSelectedProduct(p.id)}
                                className="card"
                                style={{
                                    cursor: 'pointer',
                                    border: selectedProduct === p.id ? '2px solid var(--accent)' : '1px solid var(--border)',
                                    background: selectedProduct === p.id ? 'rgba(124,58,237,0.1)' : 'var(--bg-card)',
                                    transition: 'all 0.15s',
                                }}
                            >
                                <div style={{
                                    width: 48, height: 48, borderRadius: 12,
                                    background: selectedProduct === p.id ? 'var(--accent-light)' : '#f7faf7',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: selectedProduct === p.id ? 'var(--accent)' : 'var(--text-muted)',
                                    marginBottom: 10, transition: 'all 0.15s'
                                }}>
                                    <Cake size={24} />
                                </div>
                                <div className="font-medium" style={{ marginBottom: 4 }}>{p.name}</div>
                                <div className="text-muted text-xs">Цена: {fmt(p.selling_price)}</div>
                                <div className="text-muted text-xs">Состав: {p.recipe?.length || 0} ингр.</div>
                            </div>
                        ))}
                        {products.length === 0 && (
                            <div className="empty-state"><h3>Нет продуктов</h3><p>Добавьте продукты в разделе "Готовая продукция"</p></div>
                        )}
                    </div>
                    <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                        <button className="btn btn-primary" disabled={!selectedProduct} onClick={() => setStep(1)}>
                            Далее →
                        </button>
                    </div>
                </div>
            )}

            {/* Step 1 — Quantity */}
            {step === 1 && product && (
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Укажите количество: <span className="gradient-text">{product.name}</span></div>
                    <div className="form-group" style={{ maxWidth: 300 }}>
                        <label className="form-label">Количество единиц</label>
                        <input type="number" min="1" className="form-control" style={{ fontSize: 24, textAlign: 'center', padding: '12px' }}
                            value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="100" autoFocus />
                    </div>
                    <div className="form-group" style={{ maxWidth: 300 }}>
                        <label className="form-label">Ставка за единицу (₸) — для расчёта зарплаты</label>
                        <input type="number" min="0" className="form-control"
                            value={payrollRate} onChange={e => setPayrollRate(e.target.value)} placeholder="50" />
                        {payrollRate && qty > 0 && employees.length > 0 && (
                            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                                Итого: {fmt(qty * parseFloat(payrollRate))} | По {fmt(qty * parseFloat(payrollRate) / employees.length)} на {employees.length} сотрудников
                            </div>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary" onClick={() => setStep(0)}>← Назад</button>
                        <button className="btn btn-primary" disabled={!qty || qty < 1} onClick={() => setStep(2)}>Далее →</button>
                    </div>
                </div>
            )}

            {/* Step 2 — Ingredients check */}
            {step === 2 && (
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Проверка ингредиентов — <span className="gradient-text">{qty} шт {product?.name}</span></div>
                    {requiredIngredients.length === 0 ? (
                        <div className="alert alert-info">У этого продукта нет рецептуры. Производство всё равно будет запущено.</div>
                    ) : (
                        <div className="table-wrap" style={{ marginBottom: 16 }}>
                            <table>
                                <thead><tr><th>Ингредиент</th><th>Требуется</th><th>На складе</th><th>Статус</th></tr></thead>
                                <tbody>
                                    {requiredIngredients.map((r, i) => (
                                        <tr key={i}>
                                            <td className="font-medium">{r.ing?.name || '—'}</td>
                                            <td>{r.required} {r.ing?.unit}</td>
                                            <td>{r.available} {r.ing?.unit}</td>
                                            <td>
                                                {r.enough
                                                    ? <span className="badge badge-success">Достаточно</span>
                                                    : <span className="badge badge-danger">Нехватка {(r.required - r.available).toFixed(2)} {r.ing?.unit}</span>
                                                }
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {!allEnough && requiredIngredients.length > 0 && (
                        <div className="alert alert-danger">❌ Недостаточно ингредиентов для производства!</div>
                    )}
                    <div style={{ padding: '12px 0', borderTop: '1px solid var(--border)', marginTop: 8 }}>
                        <div style={{ display: 'flex', gap: 24 }}>
                            <span>Себестоимость 1 шт: <strong>{fmt(costPrice)}</strong></span>
                            <span>Итого себестоимость: <strong>{fmt(costPrice * qty)}</strong></span>
                            <span>Итого выручка: <strong className="text-success">{fmt(product?.selling_price * qty)}</strong></span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                        <button className="btn btn-secondary" onClick={() => setStep(1)}>← Назад</button>
                        <button className="btn btn-primary" onClick={() => setStep(3)}>Далее →</button>
                    </div>
                </div>
            )}

            {/* Step 3 — Confirm */}
            {step === 3 && !done && (
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 16 }}>Подтверждение производства</div>
                    <div style={{ background: 'var(--accent-light)', border: '1px solid #bbf7d0', borderRadius: 10, padding: 20, marginBottom: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                            <Cake size={20} style={{ color: 'var(--accent)' }} /> {product?.name}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 14 }}>
                            <div>Количество: <strong>{qty} шт</strong></div>
                            <div>Себестоимость ед.: <strong>{fmt(costPrice)}</strong></div>
                            <div>Итого себестоимость: <strong>{fmt(costPrice * qty)}</strong></div>
                            <div>Потенц. выручка: <strong className="text-success">{fmt((product?.selling_price || 0) * qty)}</strong></div>
                            {payrollRate && <div>Зарплата всего: <strong>{fmt(qty * parseFloat(payrollRate))}</strong></div>}
                            {payrollRate && <div>На сотрудника: <strong>{fmt(qty * parseFloat(payrollRate) / employees.length)}</strong></div>}
                        </div>
                    </div>
                    {!canProduce && (
                        <div className="alert alert-danger" style={{ marginBottom: 16 }}>Недостаточно ингредиентов!</div>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-secondary" onClick={() => setStep(2)} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><ChevronLeft size={15} /> Назад</button>
                        <button className="btn btn-primary" disabled={!canProduce} onClick={handleProduce} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            <CheckCircle2 size={15} /> Запустить производство
                        </button>
                    </div>
                </div>
            )}

            {/* Done */}
            {done && (
                <div className="card" style={{ textAlign: 'center', padding: 48 }}>
                    <CheckCircle2 size={56} style={{ color: 'var(--success)', margin: '0 auto 16px' }} />
                    <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: 'var(--success)' }}>Партия произведена!</div>
                    <div style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>
                        {qty} шт &laquo;{product?.name}&raquo; добавлены на склад готовой продукции
                    </div>
                    <button className="btn btn-primary" onClick={resetWizard} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Factory size={16} /> Новая партия
                    </button>
                </div>
            )}

            {/* Production History */}
            <ProductionHistory />
        </div>
    )
}

function ProductionHistory() {
    const { productionLog } = useCashRegister()
    const sorted = [...productionLog].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 20)
    if (sorted.length === 0) return null
    return (
        <div className="card" style={{ marginTop: 20 }}>
            <div className="card-header"><span className="card-title">История производства</span></div>
            <div className="table-wrap">
                <table>
                    <thead><tr><th>Дата</th><th>Продукт</th><th>Кол-во</th><th>Себестоимость</th><th>Итого</th></tr></thead>
                    <tbody>
                        {sorted.map(log => (
                            <tr key={log.id}>
                                <td className="td-muted">{fmtDate(log.date)}</td>
                                <td className="font-medium">{log.product_name}</td>
                                <td>{log.quantity} шт</td>
                                <td>{fmt(log.cost_price)}</td>
                                <td className="font-medium">{fmt(log.cost_price * log.quantity)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

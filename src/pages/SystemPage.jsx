import { useState } from 'react'
import { useIngredients } from '../store/useIngredients'
import { useProducts } from '../store/useProducts'
import { useCounterparties } from '../store/useCounterparties'
import { useEmployees } from '../store/useEmployees'
import Modal from '../components/Modal'
import { fmt } from '../utils/format'
import { Wheat, Cake, Users, User, Plus, Pencil, Trash2 } from 'lucide-react'

export default function SystemPage() {
    const { ingredients, addIngredient, updateIngredient, deleteIngredient } = useIngredients()
    const { products, addProduct, updateProduct, deleteProduct, computeCostPrice } = useProducts(ingredients)
    const { counterparties, addCounterparty, updateCounterparty, deleteCounterparty } = useCounterparties()
    const { employees, addEmployee, updateEmployee, deleteEmployee } = useEmployees()

    const [activeTab, setActiveTab] = useState('ingredients')

    // Ingredient modal
    const [showIngModal, setShowIngModal] = useState(false)
    const [editingIng, setEditingIng] = useState(null)
    const [ingForm, setIngForm] = useState({ name: '', unit: 'кг', quantity: '', price_per_unit: '' })

    // Product modal
    const [showProdModal, setShowProdModal] = useState(false)
    const [editingProd, setEditingProd] = useState(null)
    const [prodForm, setProdForm] = useState({ name: '', selling_price: '', recipe: [] })
    const [recipeRow, setRecipeRow] = useState({ ingredient_id: '', amount: '' })

    // Counterparty modal
    const [showCpModal, setShowCpModal] = useState(false)
    const [editingCp, setEditingCp] = useState(null)
    const [cpForm, setCpForm] = useState({ name: '', phone: '', address: '' })

    // Employee modal
    const [showEmpModal, setShowEmpModal] = useState(false)
    const [editingEmp, setEditingEmp] = useState(null)
    const [empForm, setEmpForm] = useState({ name: '', role: 'Кондитер', phone: '', email: '' })

    // Ingredient handlers
    const openAddIng = () => { setEditingIng(null); setIngForm({ name: '', unit: 'кг', quantity: '', price_per_unit: '' }); setShowIngModal(true) }
    const openEditIng = (i) => { setEditingIng(i); setIngForm({ name: i.name, unit: i.unit, quantity: i.quantity, price_per_unit: i.price_per_unit }); setShowIngModal(true) }
    const handleIngSubmit = (e) => {
        e.preventDefault()
        const d = { name: ingForm.name, unit: ingForm.unit, quantity: parseFloat(ingForm.quantity) || 0, price_per_unit: parseFloat(ingForm.price_per_unit) || 0 }
        editingIng ? updateIngredient(editingIng.id, d) : addIngredient(d)
        setShowIngModal(false)
    }

    // Product handlers
    const openAddProd = () => { setEditingProd(null); setProdForm({ name: '', selling_price: '', recipe: [] }); setShowProdModal(true) }
    const openEditProd = (p) => { setEditingProd(p); setProdForm({ name: p.name, selling_price: p.selling_price, recipe: p.recipe || [] }); setShowProdModal(true) }
    const addRecipeRow = () => {
        if (!recipeRow.ingredient_id || !recipeRow.amount) return
        setProdForm(f => ({ ...f, recipe: [...f.recipe, { ingredient_id: recipeRow.ingredient_id, amount: parseFloat(recipeRow.amount) }] }))
        setRecipeRow({ ingredient_id: '', amount: '' })
    }
    const handleProdSubmit = (e) => {
        e.preventDefault()
        const d = { name: prodForm.name, selling_price: parseFloat(prodForm.selling_price) || 0, recipe: prodForm.recipe }
        editingProd ? updateProduct(editingProd.id, d) : addProduct(d)
        setShowProdModal(false)
    }

    // Counterparty handlers
    const openAddCp = () => { setEditingCp(null); setCpForm({ name: '', phone: '', address: '' }); setShowCpModal(true) }
    const openEditCp = (c) => { setEditingCp(c); setCpForm({ name: c.name, phone: c.phone, address: c.address }); setShowCpModal(true) }
    const handleCpSubmit = (e) => {
        e.preventDefault()
        editingCp ? updateCounterparty(editingCp.id, cpForm) : addCounterparty(cpForm)
        setShowCpModal(false)
    }

    // Employee handlers
    const openAddEmp = () => { setEditingEmp(null); setEmpForm({ name: '', role: 'Кондитер', phone: '', email: '' }); setShowEmpModal(true) }
    const openEditEmp = (emp) => { setEditingEmp(emp); setEmpForm({ name: emp.name, role: emp.role, phone: emp.phone || '', email: emp.email || '' }); setShowEmpModal(true) }
    const handleEmpSubmit = (e) => {
        e.preventDefault()
        editingEmp ? updateEmployee(editingEmp.id, empForm) : addEmployee(empForm)
        setShowEmpModal(false)
    }

    const tabs = [
        { id: 'ingredients', icon: <Wheat size={15} />, label: 'Ингредиенты', count: ingredients.length },
        { id: 'products', icon: <Cake size={15} />, label: 'Продукты', count: products.length },
        { id: 'counterparties', icon: <Users size={15} />, label: 'Контрагенты', count: counterparties.length },
        { id: 'employees', icon: <User size={15} />, label: 'Сотрудники', count: employees.length },
    ]

    return (
        <div>
            <div className="page-header">
                <div>
                    <h2>Система</h2>
                    <p>Управление справочниками — добавление и редактирование всех записей</p>
                </div>
            </div>

            {/* Summary cards */}
            <div className="stat-grid" style={{ marginBottom: 20 }}>
                {[
                    { icon: <Wheat size={20} />, color: '#16a34a', label: 'Ингредиентов', value: ingredients.length, tab: 'ingredients' },
                    { icon: <Cake size={20} />, color: '#4f46e5', label: 'Продуктов', value: products.length, tab: 'products' },
                    { icon: <Users size={20} />, color: '#0369a1', label: 'Контрагентов', value: counterparties.length, tab: 'counterparties' },
                    { icon: <User size={20} />, color: '#f59e0b', label: 'Сотрудников', value: employees.length, tab: 'employees' },
                ].map(c => (
                    <div key={c.tab} className="stat-card" style={{ cursor: 'pointer' }} onClick={() => setActiveTab(c.tab)}>
                        <div className="stat-icon" style={{ background: c.color + '18', color: c.color }}>{c.icon}</div>
                        <div className="stat-value">{c.value}</div>
                        <div className="stat-label">{c.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="tabs">
                {tabs.map(t => (
                    <button key={t.id} className={`tab-btn${activeTab === t.id ? ' active' : ''}`} onClick={() => setActiveTab(t.id)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {t.icon} {t.label} <span style={{ opacity: 0.7, fontSize: 11 }}>({t.count})</span>
                    </button>
                ))}
            </div>

            {/* INGREDIENTS */}
            {activeTab === 'ingredients' && (
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Ингредиенты и сырьё</span>
                        <button className="btn btn-primary" onClick={openAddIng} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Plus size={15} /> Добавить ингредиент</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>#</th><th>Наименование</th><th>Ед.изм.</th><th>Количество</th><th>Цена за ед.</th><th>Итого</th><th>Действия</th></tr></thead>
                            <tbody>
                                {ingredients.map((i, idx) => (
                                    <tr key={i.id}>
                                        <td className="td-muted">{idx + 1}</td>
                                        <td className="font-medium">{i.name}</td>
                                        <td className="td-muted">{i.unit}</td>
                                        <td>{i.quantity} {i.unit}</td>
                                        <td>{fmt(i.price_per_unit)}</td>
                                        <td className="font-medium">{fmt(i.quantity * i.price_per_unit)}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button className="btn btn-secondary btn-sm" onClick={() => openEditIng(i)} style={{ display: 'inline-flex', alignItems: 'center' }}><Pencil size={13} /></button>
                                                <button className="btn btn-danger btn-sm" onClick={() => { if (confirm(`Удалить "${i.name}"?`)) deleteIngredient(i.id) }} style={{ display: 'inline-flex', alignItems: 'center' }}><Trash2 size={13} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {ingredients.length === 0 && <tr><td colSpan="7"><div className="empty-state"><h3>Нет ингредиентов</h3></div></td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* PRODUCTS */}
            {activeTab === 'products' && (
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Готовые продукты</span>
                        <button className="btn btn-primary" onClick={openAddProd} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Plus size={15} /> Добавить продукт</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>#</th><th>Название</th><th>Цена продажи</th><th>Себестоимость</th><th>Наценка</th><th>Рецепт (ингр.)</th><th>Действия</th></tr></thead>
                            <tbody>
                                {products.map((p, idx) => {
                                    const cost = computeCostPrice(p.recipe)
                                    return (
                                        <tr key={p.id}>
                                            <td className="td-muted">{idx + 1}</td>
                                            <td className="font-medium">{p.name}</td>
                                            <td>{fmt(p.selling_price)}</td>
                                            <td className="td-muted">{fmt(cost)}</td>
                                            <td className={p.selling_price - cost > 0 ? 'text-success font-medium' : 'text-danger'}>{fmt(p.selling_price - cost)}</td>
                                            <td className="td-muted" style={{ fontSize: 12 }}>
                                                {p.recipe?.length > 0 ? p.recipe.map(r => {
                                                    const ing = ingredients.find(i => i.id === r.ingredient_id)
                                                    return ing ? `${ing.name} ${r.amount}${ing.unit}` : ''
                                                }).filter(Boolean).join(', ') : '—'}
                                            </td>
                                            <td>
                                                <div className="flex gap-2">
                                                    <button className="btn btn-secondary btn-sm" onClick={() => openEditProd(p)} style={{ display: 'inline-flex', alignItems: 'center' }}><Pencil size={13} /></button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => { if (confirm(`Удалить "${p.name}"?`)) deleteProduct(p.id) }} style={{ display: 'inline-flex', alignItems: 'center' }}><Trash2 size={13} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                                {products.length === 0 && <tr><td colSpan="7"><div className="empty-state"><h3>Нет продуктов</h3></div></td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* COUNTERPARTIES */}
            {activeTab === 'counterparties' && (
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Контрагенты</span>
                        <button className="btn btn-primary" onClick={openAddCp} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Plus size={15} /> Добавить контрагента</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>#</th><th>Наименование</th><th>Телефон</th><th>Адрес</th><th>Действия</th></tr></thead>
                            <tbody>
                                {counterparties.map((c, idx) => (
                                    <tr key={c.id}>
                                        <td className="td-muted">{idx + 1}</td>
                                        <td className="font-medium">{c.name}</td>
                                        <td className="td-muted">{c.phone}</td>
                                        <td className="td-muted">{c.address}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button className="btn btn-secondary btn-sm" onClick={() => openEditCp(c)} style={{ display: 'inline-flex', alignItems: 'center' }}><Pencil size={13} /></button>
                                                <button className="btn btn-danger btn-sm" onClick={() => { if (confirm(`Удалить "${c.name}"?`)) deleteCounterparty(c.id) }} style={{ display: 'inline-flex', alignItems: 'center' }}><Trash2 size={13} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {counterparties.length === 0 && <tr><td colSpan="5"><div className="empty-state"><h3>Нет контрагентов</h3></div></td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* EMPLOYEES */}
            {activeTab === 'employees' && (
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Сотрудники</span>
                        <button className="btn btn-primary" onClick={openAddEmp} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Plus size={15} /> Добавить сотрудника</button>
                    </div>
                    <div className="table-wrap">
                        <table>
                            <thead><tr><th>#</th><th>ФИО</th><th>Должность</th><th>Телефон</th><th>Email</th><th>Действия</th></tr></thead>
                            <tbody>
                                {employees.map((emp, idx) => (
                                    <tr key={emp.id}>
                                        <td className="td-muted">{idx + 1}</td>
                                        <td className="font-medium">{emp.name}</td>
                                        <td><span className="badge badge-green">{emp.role}</span></td>
                                        <td className="td-muted">{emp.phone || '—'}</td>
                                        <td className="td-muted">{emp.email || '—'}</td>
                                        <td>
                                            <div className="flex gap-2">
                                                <button className="btn btn-secondary btn-sm" onClick={() => openEditEmp(emp)} style={{ display: 'inline-flex', alignItems: 'center' }}><Pencil size={13} /></button>
                                                <button className="btn btn-danger btn-sm" onClick={() => { if (confirm(`Удалить ${emp.name}?`)) deleteEmployee(emp.id) }} style={{ display: 'inline-flex', alignItems: 'center' }}><Trash2 size={13} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {employees.length === 0 && <tr><td colSpan="6"><div className="empty-state"><h3>Нет сотрудников</h3></div></td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* MODALS */}
            {showIngModal && (
                <Modal title={editingIng ? 'Редактировать ингредиент' : 'Добавить ингредиент'} onClose={() => setShowIngModal(false)}
                    footer={<><button className="btn btn-secondary" onClick={() => setShowIngModal(false)}>Отмена</button><button className="btn btn-primary" onClick={handleIngSubmit}>{editingIng ? 'Сохранить' : 'Добавить'}</button></>}>
                    <form onSubmit={handleIngSubmit}>
                        <div className="form-group"><label className="form-label">Наименование *</label><input className="form-control" required value={ingForm.name} onChange={e => setIngForm(f => ({ ...f, name: e.target.value }))} placeholder="Мука пшеничная" /></div>
                        <div className="form-row">
                            <div className="form-group"><label className="form-label">Ед. измерения</label>
                                <select className="form-control" value={ingForm.unit} onChange={e => setIngForm(f => ({ ...f, unit: e.target.value }))}>
                                    {['кг', 'г', 'л', 'мл', 'шт', 'уп'].map(u => <option key={u}>{u}</option>)}
                                </select>
                            </div>
                            <div className="form-group"><label className="form-label">Количество</label><input type="number" step="0.001" min="0" className="form-control" value={ingForm.quantity} onChange={e => setIngForm(f => ({ ...f, quantity: e.target.value }))} placeholder="50" /></div>
                        </div>
                        <div className="form-group"><label className="form-label">Цена за единицу (₸)</label><input type="number" min="0" className="form-control" value={ingForm.price_per_unit} onChange={e => setIngForm(f => ({ ...f, price_per_unit: e.target.value }))} placeholder="280" /></div>
                    </form>
                </Modal>
            )}

            {showProdModal && (
                <Modal title={editingProd ? 'Редактировать продукт' : 'Добавить продукт'} onClose={() => setShowProdModal(false)} size="lg"
                    footer={<><button className="btn btn-secondary" onClick={() => setShowProdModal(false)}>Отмена</button><button className="btn btn-primary" onClick={handleProdSubmit}>{editingProd ? 'Сохранить' : 'Добавить'}</button></>}>
                    <form onSubmit={handleProdSubmit}>
                        <div className="form-row">
                            <div className="form-group"><label className="form-label">Название продукта *</label><input className="form-control" required value={prodForm.name} onChange={e => setProdForm(f => ({ ...f, name: e.target.value }))} placeholder="Торт Наполеон" /></div>
                            <div className="form-group"><label className="form-label">Цена продажи (₸) *</label><input type="number" min="0" className="form-control" required value={prodForm.selling_price} onChange={e => setProdForm(f => ({ ...f, selling_price: e.target.value }))} placeholder="4500" /></div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Рецептура (на 1 единицу)</label>
                            {prodForm.recipe.map((r, idx) => {
                                const ing = ingredients.find(i => i.id === r.ingredient_id)
                                return <div key={idx} className="recipe-row"><span className="badge badge-green" style={{ flex: 1 }}>{ing?.name || '?'} — {r.amount} {ing?.unit}</span><button type="button" className="btn btn-danger btn-sm" onClick={() => setProdForm(f => ({ ...f, recipe: f.recipe.filter((_, i) => i !== idx) }))}>×</button></div>
                            })}
                            <div className="recipe-row">
                                <select className="form-control" value={recipeRow.ingredient_id} onChange={e => setRecipeRow(r => ({ ...r, ingredient_id: e.target.value }))}>
                                    <option value="">Выберите ингредиент</option>
                                    {ingredients.map(i => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}
                                </select>
                                <input type="number" step="0.001" min="0" className="form-control" style={{ width: 110 }} placeholder="Кол-во" value={recipeRow.amount} onChange={e => setRecipeRow(r => ({ ...r, amount: e.target.value }))} />
                                <button type="button" className="btn btn-success btn-sm" onClick={addRecipeRow}>+ Добавить</button>
                            </div>
                        </div>
                        {prodForm.recipe.length > 0 && (
                            <div className="alert alert-success">Себестоимость: <strong>{fmt(computeCostPrice(prodForm.recipe))}</strong> | Наценка: <strong>{fmt((parseFloat(prodForm.selling_price) || 0) - computeCostPrice(prodForm.recipe))}</strong></div>
                        )}
                    </form>
                </Modal>
            )}

            {showCpModal && (
                <Modal title={editingCp ? 'Редактировать контрагента' : 'Новый контрагент'} onClose={() => setShowCpModal(false)}
                    footer={<><button className="btn btn-secondary" onClick={() => setShowCpModal(false)}>Отмена</button><button className="btn btn-primary" onClick={handleCpSubmit}>{editingCp ? 'Сохранить' : 'Добавить'}</button></>}>
                    <form onSubmit={handleCpSubmit}>
                        <div className="form-group"><label className="form-label">Наименование *</label><input className="form-control" required value={cpForm.name} onChange={e => setCpForm(f => ({ ...f, name: e.target.value }))} placeholder="ТОО «Кондитер»" /></div>
                        <div className="form-group"><label className="form-label">Телефон</label><input className="form-control" value={cpForm.phone} onChange={e => setCpForm(f => ({ ...f, phone: e.target.value }))} placeholder="+7 7XX XXX-XX-XX" /></div>
                        <div className="form-group"><label className="form-label">Адрес</label><input className="form-control" value={cpForm.address} onChange={e => setCpForm(f => ({ ...f, address: e.target.value }))} placeholder="Город, улица" /></div>
                    </form>
                </Modal>
            )}

            {showEmpModal && (
                <Modal title={editingEmp ? 'Редактировать сотрудника' : 'Новый сотрудник'} onClose={() => setShowEmpModal(false)}
                    footer={<><button className="btn btn-secondary" onClick={() => setShowEmpModal(false)}>Отмена</button><button className="btn btn-primary" onClick={handleEmpSubmit}>{editingEmp ? 'Сохранить' : 'Добавить'}</button></>}>
                    <form onSubmit={handleEmpSubmit}>
                        <div className="form-group"><label className="form-label">ФИО *</label><input className="form-control" required value={empForm.name} onChange={e => setEmpForm(f => ({ ...f, name: e.target.value }))} placeholder="Иванов Иван" /></div>
                        <div className="form-group"><label className="form-label">Должность</label>
                            <select className="form-control" value={empForm.role} onChange={e => setEmpForm(f => ({ ...f, role: e.target.value }))}>
                                {['Кондитер', 'Пекарь', 'Декоратор', 'Упаковщик', 'Технолог', 'Помощник'].map(r => <option key={r}>{r}</option>)}
                            </select>
                        </div>
                        <div className="form-row">
                            <div className="form-group"><label className="form-label">Телефон</label><input className="form-control" value={empForm.phone} onChange={e => setEmpForm(f => ({ ...f, phone: e.target.value }))} placeholder="+7 7XX XXX-XX-XX" /></div>
                            <div className="form-group"><label className="form-label">Email</label><input type="email" className="form-control" value={empForm.email} onChange={e => setEmpForm(f => ({ ...f, email: e.target.value }))} placeholder="name@example.com" /></div>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    )
}

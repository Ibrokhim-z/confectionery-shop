import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const KEY_EMP = 'kc_employees'
const KEY_PAY = 'kc_payroll'

const defaultEmployees = [
    { id: uuidv4(), name: 'Айгерим Сатова', role: 'Кондитер', phone: '+7 701 234-56-78', email: 'aigerim@example.com' },
    { id: uuidv4(), name: 'Бауыржан Кенжеев', role: 'Пекарь', phone: '+7 702 345-67-89', email: 'baur@example.com' },
    { id: uuidv4(), name: 'Динара Жумабаева', role: 'Декоратор', phone: '+7 703 456-78-90', email: 'dinara@example.com' },
    { id: uuidv4(), name: 'Ерлан Мусаев', role: 'Пекарь', phone: '+7 704 567-89-01', email: 'erlan@example.com' },
    { id: uuidv4(), name: 'Жанар Темирова', role: 'Упаковщик', phone: '+7 705 678-90-12', email: 'zhanar@example.com' },
]

function loadEmp() {
    try { const d = localStorage.getItem(KEY_EMP); return d ? JSON.parse(d) : defaultEmployees } catch { return defaultEmployees }
}
function loadPay() {
    try { const d = localStorage.getItem(KEY_PAY); return d ? JSON.parse(d) : [] } catch { return [] }
}
function saveEmp(d) { localStorage.setItem(KEY_EMP, JSON.stringify(d)) }
function savePay(d) { localStorage.setItem(KEY_PAY, JSON.stringify(d)) }

export function useEmployees() {
    const [employees, setEmployees] = useState(loadEmp)
    const [payroll, setPayroll] = useState(loadPay)

    useEffect(() => { saveEmp(employees) }, [employees])
    useEffect(() => { savePay(payroll) }, [payroll])

    const addEmployee = (item) => {
        const emp = { ...item, id: uuidv4() }
        setEmployees(prev => [...prev, emp])
        return emp
    }

    const updateEmployee = (id, updates) => {
        setEmployees(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e))
    }

    const deleteEmployee = (id) => {
        setEmployees(prev => prev.filter(e => e.id !== id))
    }

    // Record payroll for a production run
    // product_id, product_name, quantity, rate_per_unit => distributes equally
    const recordPayroll = (data) => {
        const { product_id, product_name, quantity, rate_per_unit, employee_count } = data
        const total = quantity * rate_per_unit
        const per_employee = employee_count > 0 ? total / employee_count : 0
        const entry = {
            id: uuidv4(),
            date: new Date().toISOString(),
            product_id,
            product_name,
            quantity,
            rate_per_unit,
            total_amount: total,
            per_employee,
            employee_count,
        }
        setPayroll(prev => [...prev, entry])
        return entry
    }

    const totalPayroll = payroll.reduce((s, p) => s + p.total_amount, 0)

    return {
        employees, payroll,
        addEmployee, updateEmployee, deleteEmployee,
        recordPayroll, totalPayroll
    }
}

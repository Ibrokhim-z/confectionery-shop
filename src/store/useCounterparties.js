import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const KEY_CP = 'kc_counterparties'
const KEY_LEDGER = 'kc_ledger'

const defaultCPs = [
    { id: uuidv4(), name: 'ТОО "Алматы Сладости"', phone: '+7 727 234-56-78', address: 'Алматы, ул. Абая 12' },
    { id: uuidv4(), name: 'ИП Касымов', phone: '+7 701 345-67-89', address: 'Шымкент, пр. Байтерек 5' },
    { id: uuidv4(), name: 'Магазин "Вкусняшка"', phone: '+7 702 456-78-90', address: 'Астана, ул. Туран 8' },
    { id: uuidv4(), name: 'ТОО "Кондитер Плюс"', phone: '+7 705 567-89-01', address: 'Алматы, ул. Гагарина 44' },
]

function loadCPs() {
    try { const d = localStorage.getItem(KEY_CP); return d ? JSON.parse(d) : defaultCPs } catch { return defaultCPs }
}
function loadLedger() {
    try { const d = localStorage.getItem(KEY_LEDGER); return d ? JSON.parse(d) : [] } catch { return [] }
}
function saveCPs(d) { localStorage.setItem(KEY_CP, JSON.stringify(d)) }
function saveLedger(d) { localStorage.setItem(KEY_LEDGER, JSON.stringify(d)) }

export function useCounterparties() {
    const [counterparties, setCounterparties] = useState(loadCPs)
    const [ledger, setLedger] = useState(loadLedger)

    useEffect(() => { saveCPs(counterparties) }, [counterparties])
    useEffect(() => { saveLedger(ledger) }, [ledger])

    const addCounterparty = (item) => {
        const cp = { ...item, id: uuidv4() }
        setCounterparties(prev => [...prev, cp])
        return cp
    }

    const updateCounterparty = (id, updates) => {
        setCounterparties(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c))
    }

    const deleteCounterparty = (id) => {
        setCounterparties(prev => prev.filter(c => c.id !== id))
        setLedger(prev => prev.filter(l => l.counterparty_id !== id))
    }

    // Add a ledger entry
    // type: 'shipment' | 'payment' | 'return'
    // For shipment: { products: [{product_id, product_name, quantity, unit_price}], total_amount }
    // For payment: { cash_amount }
    // For return: { products: [...], total_amount }
    const addLedgerEntry = (counterparty_id, type, data) => {
        const entry = {
            id: uuidv4(),
            counterparty_id,
            type,
            date: new Date().toISOString(),
            note: data.note || '',
            ...data
        }
        setLedger(prev => [...prev, entry])
        return entry
    }

    // Get balance for a counterparty (positive = they owe us)
    const getBalance = (counterparty_id) => {
        return ledger
            .filter(e => e.counterparty_id === counterparty_id)
            .reduce((bal, e) => {
                if (e.type === 'shipment') return bal + (e.total_amount || 0)
                if (e.type === 'payment') return bal - (e.cash_amount || 0)
                if (e.type === 'return') return bal - (e.total_amount || 0)
                return bal
            }, 0)
    }

    const getLedgerForCp = (counterparty_id) => {
        return ledger
            .filter(e => e.counterparty_id === counterparty_id)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
    }

    const totalDebt = counterparties.reduce((s, cp) => s + Math.max(0, getBalance(cp.id)), 0)

    return {
        counterparties, ledger,
        addCounterparty, updateCounterparty, deleteCounterparty,
        addLedgerEntry, getBalance, getLedgerForCp,
        totalDebt
    }
}

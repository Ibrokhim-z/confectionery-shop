import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const KEY = 'kc_cash'
const KEY_PROD = 'kc_production_log'

function loadCash() {
    try { const d = localStorage.getItem(KEY); return d ? JSON.parse(d) : [] } catch { return [] }
}
function loadProdLog() {
    try { const d = localStorage.getItem(KEY_PROD); return d ? JSON.parse(d) : [] } catch { return [] }
}
function saveCash(d) { localStorage.setItem(KEY, JSON.stringify(d)) }
function saveProdLog(d) { localStorage.setItem(KEY_PROD, JSON.stringify(d)) }

export function useCashRegister() {
    const [transactions, setTransactions] = useState(loadCash)
    const [productionLog, setProductionLog] = useState(loadProdLog)

    useEffect(() => { saveCash(transactions) }, [transactions])
    useEffect(() => { saveProdLog(productionLog) }, [productionLog])

    const addTransaction = (type, amount, description, source = 'manual') => {
        const tx = {
            id: uuidv4(),
            date: new Date().toISOString(),
            type, // 'income' | 'expense'
            amount,
            description,
            source
        }
        setTransactions(prev => [...prev, tx])
        return tx
    }

    const addProductionLog = (entry) => {
        const log = { ...entry, id: uuidv4(), date: new Date().toISOString() }
        setProductionLog(prev => [...prev, log])
        return log
    }

    const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const balance = totalIncome - totalExpenses

    return {
        transactions, productionLog,
        addTransaction, addProductionLog,
        totalIncome, totalExpenses, balance
    }
}

import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const KEY_PRODUCTS = 'kc_products'
const KEY_FINISHED = 'kc_finished_goods'

const defaultProducts = [
    {
        id: uuidv4(), name: 'Торт Наполеон', selling_price: 4500,
        recipe: []
    },
    {
        id: uuidv4(), name: 'Пирог с яблоком', selling_price: 1800,
        recipe: []
    },
    {
        id: uuidv4(), name: 'Печенье песочное', selling_price: 800,
        recipe: []
    },
    {
        id: uuidv4(), name: 'Кекс шоколадный', selling_price: 600,
        recipe: []
    },
]

function loadProducts() {
    try {
        const d = localStorage.getItem(KEY_PRODUCTS)
        return d ? JSON.parse(d) : defaultProducts
    } catch { return defaultProducts }
}

function loadFinished() {
    try {
        const d = localStorage.getItem(KEY_FINISHED)
        return d ? JSON.parse(d) : []
    } catch { return [] }
}

function saveProducts(data) { localStorage.setItem(KEY_PRODUCTS, JSON.stringify(data)) }
function saveFinished(data) { localStorage.setItem(KEY_FINISHED, JSON.stringify(data)) }

export function useProducts(ingredients) {
    const [products, setProducts] = useState(loadProducts)
    const [finishedGoods, setFinishedGoods] = useState(loadFinished)

    useEffect(() => { saveProducts(products) }, [products])
    useEffect(() => { saveFinished(finishedGoods) }, [finishedGoods])

    const computeCostPrice = (recipe) => {
        if (!ingredients || !recipe) return 0
        return recipe.reduce((sum, r) => {
            const ing = ingredients.find(i => i.id === r.ingredient_id)
            if (!ing) return sum
            return sum + (ing.price_per_unit * r.amount)
        }, 0)
    }

    const addProduct = (item) => {
        const newItem = { ...item, id: uuidv4() }
        setProducts(prev => [...prev, newItem])
        return newItem
    }

    const updateProduct = (id, updates) => {
        setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
    }

    const deleteProduct = (id) => {
        setProducts(prev => prev.filter(p => p.id !== id))
    }

    // Add a production batch to finished goods
    const addFinishedBatch = (product_id, quantity, cost_price) => {
        const entry = {
            id: uuidv4(),
            product_id,
            quantity,
            cost_price,
            produced_at: new Date().toISOString(),
        }
        setFinishedGoods(prev => [...prev, entry])
        return entry
    }

    // Remove qty from finished goods (when shipped to counterparty)
    const consumeFinished = (product_id, qty) => {
        setFinishedGoods(prev => {
            let remaining = qty
            return prev.map(batch => {
                if (batch.product_id !== product_id || remaining <= 0) return batch
                const take = Math.min(batch.quantity, remaining)
                remaining -= take
                return { ...batch, quantity: batch.quantity - take }
            }).filter(b => b.quantity > 0)
        })
    }

    // Aggregate stock by product
    const finishedStock = products.map(p => {
        const batches = finishedGoods.filter(b => b.product_id === p.id)
        const qty = batches.reduce((s, b) => s + b.quantity, 0)
        const costPrice = computeCostPrice(p.recipe)
        return {
            product_id: p.id,
            product_name: p.name,
            quantity: qty,
            cost_price: costPrice,
            selling_price: p.selling_price,
            margin: p.selling_price - costPrice,
        }
    })

    return {
        products, finishedGoods, finishedStock,
        addProduct, updateProduct, deleteProduct,
        addFinishedBatch, consumeFinished,
        computeCostPrice
    }
}

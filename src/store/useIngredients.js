import { useState, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'

const KEY = 'kc_ingredients'

const defaults = [
    { id: uuidv4(), name: 'Мука пшеничная', unit: 'кг', quantity: 50, price_per_unit: 280 },
    { id: uuidv4(), name: 'Сахар', unit: 'кг', quantity: 30, price_per_unit: 350 },
    { id: uuidv4(), name: 'Яйца', unit: 'шт', quantity: 200, price_per_unit: 45 },
    { id: uuidv4(), name: 'Сливочное масло', unit: 'кг', quantity: 15, price_per_unit: 2800 },
    { id: uuidv4(), name: 'Молоко', unit: 'л', quantity: 20, price_per_unit: 280 },
    { id: uuidv4(), name: 'Какао порошок', unit: 'кг', quantity: 5, price_per_unit: 1800 },
    { id: uuidv4(), name: 'Разрыхлитель', unit: 'кг', quantity: 2, price_per_unit: 900 },
    { id: uuidv4(), name: 'Ваниль', unit: 'кг', quantity: 0.5, price_per_unit: 5000 },
]

function load() {
    try {
        const d = localStorage.getItem(KEY)
        return d ? JSON.parse(d) : defaults
    } catch { return defaults }
}

function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data))
}

export function useIngredients() {
    const [ingredients, setIngredients] = useState(load)

    useEffect(() => { save(ingredients) }, [ingredients])

    const addIngredient = (item) => {
        const newItem = { ...item, id: uuidv4() }
        setIngredients(prev => [...prev, newItem])
        return newItem
    }

    const updateIngredient = (id, updates) => {
        setIngredients(prev => prev.map(i => i.id === id ? { ...i, ...updates } : i))
    }

    const deleteIngredient = (id) => {
        setIngredients(prev => prev.filter(i => i.id !== id))
    }

    const consumeIngredients = (consumptions) => {
        // consumptions: [{ ingredient_id, amount }]
        setIngredients(prev => prev.map(ing => {
            const c = consumptions.find(x => x.ingredient_id === ing.id)
            if (!c) return ing
            return { ...ing, quantity: Math.max(0, ing.quantity - c.amount) }
        }))
    }

    const totalValue = ingredients.reduce((s, i) => s + i.quantity * i.price_per_unit, 0)

    return { ingredients, addIngredient, updateIngredient, deleteIngredient, consumeIngredients, totalValue }
}

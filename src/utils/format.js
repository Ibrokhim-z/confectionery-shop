export function fmt(num) {
    if (num === undefined || num === null) return '—'
    return new Intl.NumberFormat('ru-KZ', { maximumFractionDigits: 0 }).format(num) + ' ₸'
}

export function fmtNum(num) {
    if (num === undefined || num === null) return '—'
    return new Intl.NumberFormat('ru-KZ', { maximumFractionDigits: 2 }).format(num)
}

export function fmtDate(iso) {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString('ru-KZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function fmtDateOnly(iso) {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString('ru-KZ', { day: '2-digit', month: 'long', year: 'numeric' })
}

import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'
import {
    LayoutDashboard, Package, Box, Factory,
    Users, User, CreditCard, BarChart2, Settings
} from 'lucide-react'

const navItems = [
    {
        group: 'Главное',
        items: [
            { to: '/', label: 'Дашборд', icon: <LayoutDashboard size={17} /> },
        ]
    },
    {
        group: 'Склады',
        items: [
            { to: '/ingredients', label: 'Склад сырья', icon: <Package size={17} /> },
            { to: '/finished-goods', label: 'Готовая продукция', icon: <Box size={17} /> },
        ]
    },
    {
        group: 'Производство',
        items: [
            { to: '/production', label: 'Производство', icon: <Factory size={17} /> },
        ]
    },
    {
        group: 'Бизнес',
        items: [
            { to: '/counterparties', label: 'Контрагенты', icon: <Users size={17} /> },
            { to: '/employees', label: 'Сотрудники', icon: <User size={17} /> },
            { to: '/cash', label: 'Касса', icon: <CreditCard size={17} /> },
            { to: '/analytics', label: 'Аналитика', icon: <BarChart2 size={17} /> },
        ]
    },
    {
        group: 'Настройки',
        items: [
            { to: '/system', label: 'Система', icon: <Settings size={17} /> },
        ]
    },
]

const PAGE_TITLES = {
    '/': 'Дашборд',
    '/ingredients': 'Склад сырья',
    '/finished-goods': 'Готовая продукция',
    '/production': 'Производство',
    '/counterparties': 'Контрагенты',
    '/employees': 'Сотрудники',
    '/cash': 'Касса',
    '/analytics': 'Аналитика',
    '/system': 'Система',
}

const PAGE_ICONS = {
    '/': <LayoutDashboard size={18} />,
    '/ingredients': <Package size={18} />,
    '/finished-goods': <Box size={18} />,
    '/production': <Factory size={18} />,
    '/counterparties': <Users size={18} />,
    '/employees': <User size={18} />,
    '/cash': <CreditCard size={18} />,
    '/analytics': <BarChart2 size={18} />,
    '/system': <Settings size={18} />,
}

export default function Layout() {
    const location = useLocation()
    const now = new Date()
    const pageTitle = PAGE_TITLES[location.pathname] || 'Кондитерский Цех'
    const pageIcon = PAGE_ICONS[location.pathname]

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo">
                    <h1>Кондитерский Цех</h1>
                    <span>Система управления</span>
                </div>
                <nav className="sidebar-nav">
                    {navItems.map(group => (
                        <div key={group.group}>
                            <div className="sidebar-group-label">{group.group}</div>
                            {group.items.map(item => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    end={item.to === '/'}
                                    className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    {item.label}
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </nav>
            </aside>
            <div className="main-content">
                <div className="top-bar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ color: 'var(--accent)', display: 'flex' }}>{pageIcon}</span>
                        <h2>{pageTitle}</h2>
                    </div>
                    <span className="top-bar-date">
                        {format(now, 'EEEE, d MMMM yyyy', { locale: ru })}
                    </span>
                </div>
                <div className="page-content">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}

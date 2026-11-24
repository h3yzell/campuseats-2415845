import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'

function todayAt(time) {
    const [hours, minutes] = time.split(':').map(Number)
    const end = new Date()
    end.setHours(hours, minutes, 0, 0)
    return end
}

function formatTime(ms) {
    const total = Math.floor(ms / 1000)
    const h = String(Math.floor(total / 3600)).padStart(2, '0')
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
    const s = String(total % 60).padStart(2, '0')
    return `${h}:${m}:${s}`
}

function SpecialBanner({ item }) {
    const { user, loading } = useAuth()
    const location = useLocation()

    if (loading) return null

    if (!user) {
        return (
            <div className="card special-banner">
                <p className="tag">Today's special</p>
                <p className="muted">
                    <Link to="/login" state={{ from: location.pathname }}>Log in to see today's special</Link>
                </p>
            </div>
        )
    }

    return <MemberSpecial item={item} name={user.displayName || user.email} />
}

function MemberSpecial({ item, name }) {
    const [now, setNow] = useState(() => Date.now())
    const { addToCart } = useCart()

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(id)
    }, [])

    const msLeft = todayAt(item.specialEndsAt) - now
    const ended = msLeft <= 0

    return (
        <div className="card special-banner">
            <p className="tag">Today's special for {name}</p>
            <h3>{item.name}</h3>
            <p className="price">RM {item.price.toFixed(2)}</p>
            <p className="muted">
                {ended ? 'This special has ended for today.' : `Ends in ${formatTime(msLeft)}`}
            </p>
            <button className="btn" disabled={ended || item.available === false} onClick={() => addToCart(item)}>
                {ended ? 'Ended' : 'Add to cart'}
            </button>
        </div>
    )
}

export default SpecialBanner

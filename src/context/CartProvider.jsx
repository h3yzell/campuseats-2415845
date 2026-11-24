import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

function matchesItem(line, item) {
    return line.item.id === item.id && line.item.vendorId === item.vendorId
}

export function CartProvider({ children }) {
    const [cart, setCart] = useLocalStorage('campuseats-cart', [])

    const count = cart.reduce((sum, line) => sum + line.qty, 0)
    const total = cart.reduce((sum, line) => sum + line.qty * line.item.price, 0)

    function addToCart(item){
        setCart((prev) => {
            const exists = prev.some((line) => matchesItem(line, item))
            if (exists) {
                return prev.map((line) =>
                matchesItem(line, item) ? { ...line, qty: line.qty + 1 } : line)
            }
            return [...prev, { item, qty: 1 }]
        })
    }

    function changeQty(item, delta){
        setCart((prev) => prev
            .map((line) => matchesItem(line, item) ? { ...line, qty: line.qty + delta } : line)
            .filter((line) => line.qty > 0))
    }

    function removeFromCart(item){
        setCart((prev) => prev.filter((line) => !matchesItem(line, item)))
    }

    function clearCart(){
        setCart([])
    }

    const value = { cart, count, total, addToCart, changeQty, removeFromCart, clearCart }

    return <CartContext value={value}>{children}</CartContext>
}

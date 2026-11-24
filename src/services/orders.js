import {
    collection, deleteDoc, doc, onSnapshot, query, serverTimestamp,
    updateDoc, where, writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'
import { loadLegacyCartVendors } from './vendors.js'

export async function placeOrders(user, cart, details) {
    const legacyVendors = cart.some(({ item }) => !item.vendorId)
        ? await loadLegacyCartVendors()
        : null
    const byVendor = new Map()
    for (const { item, qty } of cart) {
        const vendor = item.vendorId ? item : legacyVendors.get(item.id)
        if (!vendor) {
            throw new Error(`Remove "${item.name}" from your cart and add it again from the menu.`)
        }
        const { vendorId, vendorName } = vendor
        if (!byVendor.has(vendorId)) byVendor.set(vendorId, { vendorName, items: [] })
        byVendor.get(vendorId).items.push({ itemId: item.id, name: item.name, price: item.price, qty })
    }

    const batch = writeBatch(db)
    const orders = collection(db, 'orders')
    for (const [vendorId, { vendorName, items }] of byVendor) {
        batch.set(doc(orders), {
            studentUid: user.uid,
            studentName: details.name,
            mahallah: details.mahallah,
            pickupTime: details.pickupTime,
            vendorId,
            vendorName,
            items,
            total: items.reduce((sum, item) => sum + item.price * item.qty, 0),
            status: 'Received',
            createdAt: serverTimestamp(),
        })
    }
    await batch.commit()
}

export function subscribeToMyOrders(uid, onData, onError) {
    const ordersQuery = query(collection(db, 'orders'), where('studentUid', '==', uid))
    return onSnapshot(ordersQuery, (snapshot) => {
        const orders = snapshot.docs.map((order) => ({
            ...order.data({ serverTimestamps: 'estimate' }),
            id: order.id,
        }))
        orders.sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0))
        onData(orders)
    }, onError)
}

export function changePickupTime(orderId, pickupTime) {
    return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

export function cancelOrder(orderId) {
    return deleteDoc(doc(db, 'orders', orderId))
}

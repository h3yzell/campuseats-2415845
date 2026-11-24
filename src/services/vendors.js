import { collection, doc, getDocs, onSnapshot, Timestamp, writeBatch } from 'firebase/firestore'
import { db } from '../firebase.js'

function readDocument(snapshot) {
    return { ...snapshot.data(), id: snapshot.id }
}

export function subscribeToVendors(onData, onError) {
    return onSnapshot(
        collection(db, 'vendors'),
        (snapshot) => onData(snapshot.docs.map(readDocument)),
        onError,
    )
}

export function subscribeToVendor(vendorId, onData, onError) {
    return onSnapshot(
        doc(db, 'vendors', vendorId),
        (snapshot) => onData(snapshot.exists() ? readDocument(snapshot) : null),
        onError,
    )
}

export function subscribeToMenu(vendorId, onData, onError) {
    return onSnapshot(
        collection(db, 'vendors', vendorId, 'menu'),
        (snapshot) => onData(snapshot.docs.map((item) => ({ ...readDocument(item), vendorId }))),
        onError,
    )
}

export async function loadLegacyCartVendors() {
    const vendors = await getDocs(collection(db, 'vendors'))
    const menus = await Promise.all(vendors.docs.map(async (vendor) => {
        const menu = await getDocs(collection(vendor.ref, 'menu'))
        return menu.docs.map((item) => [item.id, {
            vendorId: vendor.id,
            vendorName: vendor.data().name,
        }])
    }))
    return new Map(menus.flat())
}

export async function seedDemoData(vendors) {
    const malaysiaDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' })
        .format(new Date())
    const batch = writeBatch(db)

    for (const { id, menu, ...vendor } of vendors) {
        batch.set(doc(db, 'vendors', id), vendor)
        for (const { id: itemId, specialEndsAt, ...item } of menu) {
            if (specialEndsAt) {
                item.specialEndsAt = Timestamp.fromDate(new Date(`${malaysiaDate}T${specialEndsAt}:00+08:00`))
            }
            batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
        }
    }

    await batch.commit()
}

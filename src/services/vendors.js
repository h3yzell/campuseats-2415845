import { collection, doc, onSnapshot, query, where, addDoc, setDoc, updateDoc, deleteDoc, writeBatch, runTransaction, serverTimestamp, getDocs, Timestamp } from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))
const malaysiaDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kuala_Lumpur' })

function readDocument(snapshot) {
    return { ...snapshot.data(), id: snapshot.id }
}

// Students only see approved stalls (and the rules only allow that query).
export function subscribeToVendors(onData, onError) {
    const q = query(collection(db, 'vendors'), where('approved', '==', true))
    return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function subscribeToMyVendor(uid, onData, onError) {
    const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
    return onSnapshot(q, (s) => onData(list(s)[0] ?? null), onError)
}

export function subscribeToPendingVendors(onData, onError) {
    const q = query(collection(db, 'vendors'), where('approved', '==', false))
    return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
    return addDoc(collection(db, 'vendors'), {
        name, location, openHours, isOpen: false,
        approved: false, ownerUid: user.uid, createdAt: serverTimestamp(),
    })
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
    const batch = writeBatch(db)
    batch.update(doc(db, 'vendors', vendor.id), { approved: true })
    batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
    await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) => updateDoc(doc(db, 'vendors', vendorId), { isOpen })

export async function addMenuItem(vendorId, item) {
    const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
    await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}
export const setItemAvailable = (vendorId, itemId, available) =>
    updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })
export const deleteMenuItem = (vendorId, itemId) => deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

export async function setDailySpecial(vendorId, itemId, endTime, previousSpecialIds) {
    const now = new Date()
    const endsAt = new Date(`${malaysiaDate.format(now)}T${endTime}:00+08:00`)
    if (!(endsAt > now)) throw new Error('Choose an end time later today in Malaysia.')

    const vendorRef = doc(db, 'vendors', vendorId)
    const menu = collection(vendorRef, 'menu')
    await runTransaction(db, async (transaction) => {
        const vendor = await transaction.get(vendorRef)
        const oldSpecialIds = new Set(previousSpecialIds)
        const currentItemId = vendor.data()?.dailySpecialItemId
        if (currentItemId) oldSpecialIds.add(currentItemId)
        oldSpecialIds.delete(itemId)

        const oldSpecials = await Promise.all(
            [...oldSpecialIds].map((id) => transaction.get(doc(menu, id))),
        )
        for (const oldSpecial of oldSpecials) {
            if (oldSpecial.exists()) {
                transaction.update(oldSpecial.ref, { special: false, specialEndsAt: null })
            }
        }
        transaction.update(doc(menu, itemId), { special: true, specialEndsAt: Timestamp.fromDate(endsAt) })
        transaction.update(vendorRef, { dailySpecialItemId: itemId })
    })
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
    const snapshot = await getDocs(query(collection(db, 'vendors'), where('approved', '==', true)))
    const menus = await Promise.all(snapshot.docs.map(async (vendor) => {
        const menu = await getDocs(collection(vendor.ref, 'menu'))
        return menu.docs.map((item) => [item.id, {
            vendorId: vendor.id,
            vendorName: vendor.data().name,
            vendorOwnerUid: vendor.data().ownerUid ?? null,
        }])
    }))
    return new Map(menus.flat())
}

export async function seedDemoData(vendors) {
    const today = malaysiaDate.format(new Date())
    const batch = writeBatch(db)

    for (const { id, menu, ...vendor } of vendors) {
        batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
        for (const { id: itemId, specialEndsAt, ...item } of menu) {
            if (specialEndsAt) {
                item.specialEndsAt = Timestamp.fromDate(new Date(`${today}T${specialEndsAt}:00+08:00`))
            }
            batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
        }
    }

    await batch.commit()
}

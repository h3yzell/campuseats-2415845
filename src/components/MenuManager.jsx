import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToMenu, addMenuItem, setItemAvailable, deleteMenuItem, setDailySpecial } from '../services/vendors.js'

const EMPTY = { name: '', description: '', price: '', category: '', photoUrl: '' }

function DailySpecialForm({ vendorId, menu }) {
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const specials = menu.filter((item) => item.special)

  async function handleSave(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSaving(true)
    setMessage('')
    setError('')
    try {
      await setDailySpecial(vendorId, form.get('itemId'), form.get('endTime'), specials.map((item) => item.id))
      setMessage('Daily special saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSave}>
      <h3>Today's special</h3>
      {specials[0] && <p className="muted">Selected special: {specials[0].name}</p>}
      <label htmlFor="special-item">Menu item</label>
      <select id="special-item" name="itemId" defaultValue="" required>
        <option value="" disabled>Choose a menu item</option>
        {menu.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <label htmlFor="special-end-time">End time today (Malaysia time)</label>
      <input id="special-end-time" name="endTime" type="time" required />
      {error && <p className="field-error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <button className="btn" type="submit" disabled={saving || menu.length === 0}>
        {saving ? 'Saving…' : 'Save Changes'}
      </button>
    </form>
  )
}

function MenuManager({ vendorId }) {
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], [])
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const handleChange = (e) => setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  async function handleAdd(e) {
    e.preventDefault()
    const price = Number(values.price)
    if (!values.name.trim() || !(price > 0)) return setError('Name and a price above 0 are required.')
    setError('')
    try { await addMenuItem(vendorId, { ...values, name: values.name.trim(), price }); setValues(EMPTY) }
    catch (err) { setError(err.message) }
  }

  return (
    <>
      <DailySpecialForm vendorId={vendorId} menu={menu} />
      <div className="dash-grid">
        <ul className="card cart-list">
          {menu.map((item) => (
            <li key={item.id} className="cart-line">
              <p className="cart-name">{item.name} · RM {Number(item.price).toFixed(2)}</p>
              <label><input type="checkbox" checked={item.available}
                onChange={(e) => setItemAvailable(vendorId, item.id, e.target.checked)} /> Available</label>
              <button type="button" className="link danger" onClick={() => deleteMenuItem(vendorId, item.id)}>Delete</button>
            </li>
          ))}
        </ul>
        <form className="card form" onSubmit={handleAdd}>
          <h3>Add an item</h3>
          {['name', 'description', 'price', 'category', 'photoUrl'].map((f) => (
            <input key={f} name={f} placeholder={f === 'photoUrl' ? 'Photo link (optional)' : f}
              type={f === 'price' ? 'number' : 'text'} value={values[f]} onChange={handleChange} />
          ))}
          {error && <p className="field-error" role="alert">{error}</p>}
          <button type="submit" className="btn">Add item</button>
        </form>
      </div>
    </>
  )
}

export default MenuManager

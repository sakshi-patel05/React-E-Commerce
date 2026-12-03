import React, { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router'
import api from '../api'
import { useCart } from '../context/CartContext'

const inputCls =
  'w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-black transition-colors text-sm'

const Checkout = () => {
  const { cart, loadCart } = useCart()
  const location = useLocation()
  const navigate = useNavigate()
  const buyNow = location.state?.buyNow // "Buy Now" se aaye to sirf wahi item
  const loggedIn = !!localStorage.getItem('token')
  const savedUser = (() => { try { return JSON.parse(localStorage.getItem('user')) } catch { return null } })()

  const [form, setForm] = useState({
    fullName: savedUser?.name || '', phone: '', street: '', city: '', state: '', pincode: '',
  })
  const [error, setError] = useState('')
  const [placing, setPlacing] = useState(false)

  const items = buyNow
    ? [{ id: buyNow.id, title: buyNow.title, thumbnail: buyNow.thumbnail, quantity: buyNow.quantity, unitPrice: buyNow.unitPrice }]
    : cart.items.map((i) => ({ id: i.product.id, title: i.product.title, thumbnail: i.product.thumbnail, quantity: i.quantity, unitPrice: i.unitPrice }))
  const total = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const placeOrder = async (e) => {
    e.preventDefault()
    setError('')
    setPlacing(true)
    try {
      const payload = { shippingAddress: form, paymentMethod: 'COD' }
      if (buyNow) payload.items = [{ productId: buyNow.id, quantity: buyNow.quantity }]

      const { data } = await api.post('/orders', payload)
      await loadCart()
      navigate('/orders', { state: { placed: data.order.id }, replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Order place nahi ho paya, dobara try karo')
    } finally {
      setPlacing(false)
    }
  }

  if (!loggedIn) {
    return (
      <div className='min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center'>
        <h2 className='text-2xl font-black text-gray-900'>Order karne ke liye login karo</h2>
        <button
          onClick={() => window.dispatchEvent(new Event('open-login'))}
          className='bg-black hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl text-sm cursor-pointer'
        >
          Login
        </button>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className='min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center'>
        <h2 className='text-2xl font-black text-gray-900'>Checkout ke liye koi item nahi hai</h2>
        <Link to='/products' className='bg-black text-white font-semibold px-6 py-3 rounded-xl text-sm'>Products dekho</Link>
      </div>
    )
  }

  return (
    <section className='max-w-5xl mx-auto px-3 sm:px-5 py-8 sm:py-12'>
      <h2 className='text-2xl sm:text-3xl font-black text-gray-900 mb-6'>Checkout</h2>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <form onSubmit={placeOrder} className='lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 space-y-4'>
          <h3 className='font-black text-lg text-gray-900'>Delivery Address</h3>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <input name='fullName' value={form.fullName} onChange={onChange} required placeholder='Full name' className={inputCls} />
            <input name='phone' value={form.phone} onChange={onChange} required placeholder='Phone number' className={inputCls} />
          </div>
          <input name='street' value={form.street} onChange={onChange} required placeholder='House no, street, area' className={inputCls} />
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
            <input name='city' value={form.city} onChange={onChange} required placeholder='City' className={inputCls} />
            <input name='state' value={form.state} onChange={onChange} required placeholder='State' className={inputCls} />
            <input name='pincode' value={form.pincode} onChange={onChange} required placeholder='Pincode' className={inputCls} />
          </div>

          <div className='bg-[#F3ECE4] rounded-xl p-4 text-sm'>
            <p className='font-bold text-gray-900'>Payment: Cash on Delivery</p>
            <p className='text-gray-600 text-xs mt-0.5'>Saaman milne par payment karo.</p>
          </div>

          {error && <p className='text-sm font-semibold text-red-600'>{error}</p>}

          <button
            type='submit'
            disabled={placing}
            className='w-full bg-black hover:bg-amber-600 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl text-sm transition-all cursor-pointer'
          >
            {placing ? 'Order ho raha hai...' : `Place Order • ₹${total}`}
          </button>
        </form>

        <div className='bg-white rounded-2xl border border-gray-100 shadow-sm p-5 h-fit space-y-3'>
          <h3 className='font-black text-lg text-gray-900'>Your Items</h3>
          {items.map((i) => (
            <div key={i.id} className='flex gap-3 items-center'>
              <img src={i.thumbnail} alt={i.title} className='w-14 h-14 rounded-lg object-cover bg-gray-50' />
              <div className='flex-1 min-w-0'>
                <p className='text-sm font-semibold text-gray-900 truncate'>{i.title}</p>
                <p className='text-xs text-gray-500'>{i.quantity} × ₹{i.unitPrice}</p>
              </div>
              <span className='text-sm font-bold'>₹{i.unitPrice * i.quantity}</span>
            </div>
          ))}
          <div className='flex justify-between font-black text-gray-900 text-lg border-t border-gray-100 pt-3'>
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Checkout

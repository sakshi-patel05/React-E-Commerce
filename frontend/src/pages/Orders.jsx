import React, { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router'
import api from '../api'
import { useCart } from '../context/CartContext'

const statusColor = {
  placed: 'bg-blue-50 text-blue-700',
  confirmed: 'bg-indigo-50 text-indigo-700',
  shipped: 'bg-amber-50 text-amber-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-700',
}

const Orders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const location = useLocation()
  const { showToast } = useCart()
  const loggedIn = !!localStorage.getItem('token')

  const fetchOrders = () =>
    api.get('/orders/my')
      .then((res) => setOrders(res.data.orders))
      .catch((err) => console.log(err))
      .finally(() => setLoading(false))

  useEffect(() => {
    if (loggedIn) fetchOrders()
    else setLoading(false)
  }, [loggedIn])

  const cancelOrder = async (id) => {
    if (!window.confirm('Ye order cancel karna hai?')) return
    try {
      await api.put(`/orders/${id}/cancel`)
      showToast('Order cancel ho gaya')
      fetchOrders()
    } catch (err) {
      showToast(err.response?.data?.message || 'Cancel nahi ho paya', 'error')
    }
  }

  if (!loggedIn) {
    return (
      <div className='min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center'>
        <h2 className='text-2xl font-black text-gray-900'>Orders dekhne ke liye login karo</h2>
        <button
          onClick={() => window.dispatchEvent(new Event('open-login'))}
          className='bg-black hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl text-sm cursor-pointer'
        >
          Login
        </button>
      </div>
    )
  }

  return (
    <section className='max-w-4xl mx-auto px-3 sm:px-5 py-8 sm:py-12 min-h-[60vh]'>
      {location.state?.placed && (
        <div className='bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-4 mb-6 text-sm font-semibold'>
          🎉 Order place ho gaya! Order ID: {location.state.placed}
        </div>
      )}

      <h2 className='text-2xl sm:text-3xl font-black text-gray-900 mb-6'>My Orders</h2>

      {loading && <p className='text-gray-500'>Loading...</p>}
      {!loading && orders.length === 0 && (
        <div className='text-center py-10'>
          <p className='text-gray-500 mb-4'>Abhi tak koi order nahi hai.</p>
          <Link to='/products' className='bg-black text-white font-semibold px-6 py-3 rounded-xl text-sm'>Shopping shuru karo</Link>
        </div>
      )}

      <div className='space-y-4'>
        {orders.map((o) => (
          <div key={o.id} className='bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5'>
            <div className='flex flex-wrap items-center justify-between gap-2 mb-3'>
              <div>
                <p className='text-xs text-gray-400'>#{o.id}</p>
                <p className='text-xs text-gray-500'>{new Date(o.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${statusColor[o.status] || ''}`}>{o.status}</span>
            </div>

            <div className='space-y-2'>
              {o.items.map((i) => (
                <div key={i.product} className='flex gap-3 items-center'>
                  <img src={i.thumbnail} alt={i.title} className='w-12 h-12 rounded-lg object-cover bg-gray-50' />
                  <p className='flex-1 text-sm font-semibold text-gray-900 truncate'>{i.title}</p>
                  <p className='text-xs text-gray-500'>{i.quantity} × ₹{i.unitPrice}</p>
                </div>
              ))}
            </div>

            <div className='flex items-center justify-between border-t border-gray-100 mt-4 pt-3'>
              <span className='font-black text-gray-900'>Total: ₹{o.totalAmount}</span>
              {['placed', 'confirmed'].includes(o.status) && (
                <button onClick={() => cancelOrder(o.id)} className='text-xs font-semibold text-red-600 hover:underline cursor-pointer'>
                  Cancel order
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Orders

import React from 'react'
import { Link, useNavigate } from 'react-router'
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi'
import { useCart } from '../context/CartContext'

const Cart = () => {
  const { cart, updateQty, removeItem } = useCart()
  const navigate = useNavigate()
  const loggedIn = !!localStorage.getItem('token')

  if (!loggedIn) {
    return (
      <div className='min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center'>
        <h2 className='text-2xl font-black text-gray-900'>Cart dekhne ke liye login karo</h2>
        <button
          onClick={() => window.dispatchEvent(new Event('open-login'))}
          className='bg-black hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl text-sm cursor-pointer'
        >
          Login
        </button>
      </div>
    )
  }

  if (cart.items.length === 0) {
    return (
      <div className='min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center'>
        <h2 className='text-2xl font-black text-gray-900'>Tumhara cart khali hai</h2>
        <Link to='/products' className='bg-black hover:bg-amber-600 text-white font-semibold px-6 py-3 rounded-xl text-sm'>
          Shopping shuru karo
        </Link>
      </div>
    )
  }

  return (
    <section className='max-w-5xl mx-auto px-3 sm:px-5 py-8 sm:py-12 min-h-[60vh]'>
      <h2 className='text-2xl sm:text-3xl font-black text-gray-900 mb-6'>
        Shopping Cart <span className='text-gray-400 text-lg'>({cart.totalItems} items)</span>
      </h2>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
        <div className='lg:col-span-2 space-y-3'>
          {cart.items.map(({ product, quantity, unitPrice, lineTotal }) => (
            <div key={product.id} className='bg-white rounded-2xl border border-gray-100 shadow-sm p-3 sm:p-4 flex gap-3 sm:gap-4'>
              <img src={product.thumbnail} alt={product.title} className='w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover bg-gray-50' />
              <div className='flex-1 min-w-0'>
                <h3 className='font-bold text-gray-900 text-sm sm:text-base truncate'>{product.title}</h3>
                <p className='text-gray-500 text-xs mt-0.5'>₹{unitPrice} each</p>

                <div className='flex items-center justify-between mt-3'>
                  <div className='flex items-center gap-3 bg-gray-100 rounded-lg px-2 py-1'>
                    <button
                      disabled={quantity <= 1}
                      onClick={() => updateQty(product.id, quantity - 1)}
                      className='p-1 disabled:opacity-30 cursor-pointer'
                    >
                      <FiMinus />
                    </button>
                    <span className='text-sm font-bold w-5 text-center'>{quantity}</span>
                    <button onClick={() => updateQty(product.id, quantity + 1)} className='p-1 cursor-pointer'>
                      <FiPlus />
                    </button>
                  </div>
                  <span className='font-black text-gray-900'>₹{lineTotal}</span>
                </div>
              </div>
              <button onClick={() => removeItem(product.id)} className='text-gray-400 hover:text-red-600 self-start p-1 cursor-pointer'>
                <FiTrash2 />
              </button>
            </div>
          ))}
        </div>

        <div className='bg-white rounded-2xl border border-gray-100 shadow-sm p-5 h-fit space-y-4'>
          <h3 className='font-black text-lg text-gray-900'>Order Summary</h3>
          <div className='flex justify-between text-sm text-gray-600'>
            <span>Subtotal ({cart.totalItems} items)</span>
            <span>₹{cart.subtotal}</span>
          </div>
          <div className='flex justify-between text-sm text-gray-600'>
            <span>Delivery</span>
            <span className='text-emerald-600 font-semibold'>Free</span>
          </div>
          <div className='flex justify-between font-black text-gray-900 text-lg border-t border-gray-100 pt-4'>
            <span>Total</span>
            <span>₹{cart.subtotal}</span>
          </div>
          <button
            onClick={() => navigate('/checkout')}
            className='w-full bg-black hover:bg-amber-600 text-white font-semibold py-3 rounded-xl text-sm transition-all cursor-pointer'
          >
            Checkout
          </button>
        </div>
      </div>
    </section>
  )
}

export default Cart

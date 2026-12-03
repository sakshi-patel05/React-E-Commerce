import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router'
import api from '../api'

const EMPTY = { items: [], totalItems: 0, subtotal: 0 }
const CartContext = createContext(null)

export const useCart = () => useContext(CartContext)

export const CartProvider = ({ children }) => {
  const navigate = useNavigate()
  const [cart, setCart] = useState(EMPTY)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 2500)
  }, [])

  const loadCart = useCallback(async () => {
    if (!localStorage.getItem('token')) return setCart(EMPTY)
    try {
      const { data } = await api.get('/cart')
      setCart(data.cart)
    } catch (err) {
      console.log(err)
    }
  }, [])

  // Page load par aur login/logout hone par cart dobara lao
  useEffect(() => {
    loadCart()
    window.addEventListener('auth-changed', loadCart)
    return () => window.removeEventListener('auth-changed', loadCart)
  }, [loadCart])

  // Login nahi hai to login popup kholo
  const requireLogin = () => {
    if (localStorage.getItem('token')) return true
    showToast('Pehle login karo', 'error')
    window.dispatchEvent(new Event('open-login'))
    return false
  }

  const addToCart = async (product, quantity = 1) => {
    if (!requireLogin()) return
    try {
      const { data } = await api.post('/cart', { productId: product.id, quantity })
      setCart(data.cart)
      showToast(`"${product.title}" cart me add ho gaya`)
    } catch (err) {
      showToast(err.response?.data?.message || 'Cart me add nahi ho paya', 'error')
    }
  }

  const buyNow = (product) => {
    if (!requireLogin()) return
    navigate('/checkout', {
      state: {
        buyNow: {
          id: product.id,
          title: product.title,
          thumbnail: product.thumbnail,
          unitPrice: Math.round(product.price * 80), // frontend jaise hi price * 80
          quantity: 1,
        },
      },
    })
  }

  const updateQty = async (productId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity })
      setCart(data.cart)
    } catch (err) {
      showToast(err.response?.data?.message || 'Update nahi ho paya', 'error')
    }
  }

  const removeItem = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`)
      setCart(data.cart)
    } catch (err) {
      showToast(err.response?.data?.message || 'Remove nahi ho paya', 'error')
    }
  }

  return (
    <CartContext.Provider value={{ cart, loadCart, addToCart, buyNow, updateQty, removeItem, showToast }}>
      {children}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] px-5 py-3 rounded-xl text-sm font-semibold text-white shadow-2xl ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-black'
          }`}
        >
          {toast.message}
        </div>
      )}
    </CartContext.Provider>
  )
}

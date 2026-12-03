import React, { useState, useRef, useEffect } from 'react'
import { CiMenuBurger } from "react-icons/ci";
import { IoMdClose } from "react-icons/io";
import { FiShoppingBag, FiSearch, FiUser, FiX, FiLogOut, FiShoppingCart } from "react-icons/fi";
import { Link, useNavigate } from 'react-router';
import api from '../api';
import { useCart } from '../context/CartContext';

const Navbar = () => {
    const [menubar, setManBar] = useState(false)
    const [showSearch, setShowSearch] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [showLoginModal, setShowLoginModal] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [status, setStatus] = useState("")
    const [mode, setMode] = useState("login") // 'login' ya 'register'
    const [fullName, setFullName] = useState("")
    const [user, setUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('user')) } catch { return null }
    })
    
    const loginFormRef = useRef();
    const { cart } = useCart();
    const navigate = useNavigate();

    // Scroll karne ke liye function
    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
        setManBar(false);
    }

    // Search handle karne ke liye function
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
            setShowSearch(false);
            setSearchQuery("");
        }
    }

    const openModal = (m) => {
        setMode(m);
        setStatus("");
        setShowLoginModal(true);
    }

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        window.dispatchEvent(new Event('auth-changed'));
    }

    // Login / Register - backend API se
    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setStatus("");

        try {
            const isRegister = mode === 'register';
            const { data } = await api.post(
                isRegister ? '/auth/register' : '/auth/login',
                isRegister ? { name: fullName, email, password } : { email, password }
            );

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            setUser(data.user);
            window.dispatchEvent(new Event('auth-changed'));
            setStatus(isRegister ? "Account ban gaya!" : "Login successful!");

            setTimeout(() => {
                setShowLoginModal(false);
                setStatus("");
                setFullName("");
                setEmail("");
                setPassword("");
            }, 1000);
        } catch (err) {
            setStatus(err.response?.data?.message || "Server se connect nahi ho paya, dobara try karo");
        }
    }

    useEffect(() => {
        const onOpen = () => openModal('login');
        const onAuth = () => {
            try { setUser(JSON.parse(localStorage.getItem('user'))) } catch { setUser(null) }
        };
        window.addEventListener('open-login', onOpen);
        window.addEventListener('auth-changed', onAuth);
        return () => {
            window.removeEventListener('open-login', onOpen);
            window.removeEventListener('auth-changed', onAuth);
        };
    }, []);

    const cartLink = (
        <Link
            to="/cart"
            className='relative p-2.5 rounded-full bg-[#EFE7DE] hover:bg-[#E5DCD2] text-gray-800 transition-colors'
        >
            <FiShoppingCart className='text-lg' />
            {cart.totalItems > 0 && (
                <span className='absolute -top-1 -right-1 bg-amber-600 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1'>
                    {cart.totalItems}
                </span>
            )}
        </Link>
    );

    return (
        <nav className='bg-[#F7F2EC] shadow-sm sticky top-0 z-50'>
            <div className='max-w-7xl mx-auto px-5'>
                <div className='grid grid-cols-3 md:grid-cols-[auto_1fr_auto] items-center h-20 gap-4'>

                    {/* Brand Logo */}
                    <div onClick={() => scrollToSection('home')} className='flex items-center gap-2.5 cursor-pointer justify-start'>
                        <div className='bg-black text-white p-2.5 rounded-xl flex items-center justify-center shadow-md'>
                            <FiShoppingBag className='text-xl' />
                        </div>
                        <h1 className='text-2xl font-black tracking-tight text-gray-900'>
                            Shop-store<span className='text-amber-600'>.</span>
                        </h1>
                    </div>

                    {/* Desktop Menu with Smooth Scroll */}
                    <ul className='hidden md:flex justify-center gap-4 lg:gap-8 font-medium text-gray-700 text-xs lg:text-sm tracking-wide'>
                        <Link to="/">
                            <li className='hover:text-black transition-colors cursor-pointer'>HOME
                            </li>
                        </Link>
                        <Link to="/categories">
                            <li className='hover:text-black transition-colors cursor-pointer'>Categories
                            </li>
                        </Link>
                        <Link to="/products">
                            <li className='hover:text-black transition-colors cursor-pointer'>Products
                            </li>
                        </Link>
                        <Link to="/about">
                            <li className='hover:text-black transition-colors cursor-pointer'> About
                            </li>
                        </Link>
                        <Link to="/contact">
                            <li className='hover:text-black transition-colors cursor-pointer'>Contact
                            </li>
                        </Link>
                        {user && (
                            <Link to="/orders">
                                <li className='hover:text-black transition-colors cursor-pointer'>Orders
                                </li>
                            </Link>
                        )}
                    </ul>

                    {/* Right Actions */}
                    <div className='hidden md:flex items-center justify-end gap-3 lg:gap-5'>
                        {cartLink}
                        <button 
                            onClick={() => setShowSearch(!showSearch)}
                            className='p-2.5 rounded-full bg-[#EFE7DE] hover:bg-[#E5DCD2] text-gray-800 transition-colors cursor-pointer'
                        >
                            <FiSearch className='text-lg' />
                        </button>

                        <button 
                            onClick={() => (user ? handleLogout() : openModal('login'))}
                            className='flex items-center gap-4 bg-black hover:bg-gray-800 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all shadow-md cursor-pointer'
                        >
                            {user ? <FiLogOut className='text-base' /> : <FiUser className='text-base' />}
                            {user ? `Logout (${user.name.split(' ')[0]})` : 'Login'}
                        </button>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className='flex items-center justify-end md:hidden col-span-2 gap-3'>
                        {cartLink}
                        <button 
                            onClick={() => setShowSearch(!showSearch)}
                            className='p-2 rounded-full bg-[#EFE7DE] text-gray-800'
                        >
                            <FiSearch className='text-lg' />
                        </button>
                        <button
                            className='text-2xl text-gray-900 focus:outline-none'
                            onClick={() => setManBar(!menubar)}
                        >
                            {menubar ? <IoMdClose /> : <CiMenuBurger />}
                        </button>
                    </div>

                </div>

                {/* Collapsible Search Bar Section */}
                {showSearch && (
                    <div className='py-3 px-4 bg-[#F3ECE4] border-t border-gray-200 transition-all duration-300'>
                        <form onSubmit={handleSearch} className='max-w-xl mx-auto flex items-center gap-2'>
                            <input 
                                type="text"
                                placeholder="Search products, categories..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className='w-full px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs focus:outline-none focus:border-black shadow-sm'
                            />
                            <button 
                                type="submit"
                                className='bg-black text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-amber-600 transition-colors cursor-pointer'
                            >
                                Search
                            </button>
                        </form>
                    </div>
                )}

                {/* Mobile Menu Links */}
                {menubar && (
                    <ul className="md:hidden flex flex-col items-center gap-4 pb-6 font-medium bg-[#F3ECE4] w-full absolute left-0 shadow-lg transition-all duration-300 border-b border-gray-200">
                        <Link to="/">
                            <li className='hover:text-black transition-colors cursor-pointer'>HOME
                            </li>
                        </Link>
                        <Link to="/categories">
                            <li className='hover:text-black transition-colors cursor-pointer'>Categories
                            </li>
                        </Link>
                        <Link to="/products">
                            <li className='hover:text-black transition-colors cursor-pointer'>Products
                            </li>
                        </Link>
                        <Link to="/about">
                            <li className='hover:text-black transition-colors cursor-pointer'> About
                            </li>
                        </Link>
                        <Link to="/contact">
                            <li className='hover:text-black transition-colors cursor-pointer'>Contact
                            </li>
                        </Link>
                        {user && (
                            <Link to="/orders">
                                <li className='hover:text-black transition-colors cursor-pointer'>Orders
                                </li>
                            </Link>
                        )}
                        <div className='pt-2 w-3/4'>
                            <button 
                                onClick={() => { if (user) handleLogout(); else openModal('login'); setManBar(false); }}
                                className='w-full flex items-center justify-center gap-2 bg-black text-white font-medium py-2.5 rounded-xl text-sm shadow-md'
                            >
                                <FiUser /> {user ? `Logout (${user.name.split(' ')[0]})` : 'Login'}
                            </button>
                        </div>
                    </ul>
                )}
            </div>

            {/* Login Pop-up Modal */}
            {showLoginModal && (
                <div className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4'>
                    <div className='bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in duration-200'>
                        
                        {/* Close Button */}
                        <button 
                            onClick={() => setShowLoginModal(false)}
                            className='absolute top-5 right-5 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer'
                        >
                            <FiX className='text-lg' />
                        </button>

                        <div className='mb-6 text-center'>
                            <h3 className='text-2xl font-black text-gray-900'>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h3>
                            <p className='text-xs text-gray-500 mt-1'>{mode === 'login' ? 'Please enter your details to sign in' : 'Fill in your details to create an account'}</p>
                        </div>

                        {/* EmailJS Form */}
                        <form ref={loginFormRef} onSubmit={handleLoginSubmit} className='space-y-4'>
                            {mode === 'register' && (
                                <div>
                                    <label className='block text-xs font-bold text-gray-700 mb-1'>Full Name</label>
                                    <input
                                        type='text'
                                        required
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder='Enter your name'
                                        className='w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:border-black'
                                    />
                                </div>
                            )}
                            <div>
                                <label className='block text-xs font-bold text-gray-700 mb-1'>Email Address</label>
                                <input 
                                    type='email'
                                    name='from_email'
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder='Enter your email'
                                    className='w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:border-black'
                                />
                            </div>

                            <div>
                                <label className='block text-xs font-bold text-gray-700 mb-1'>Password</label>
                                <input 
                                    type='password'
                                    name='message'
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder='Enter your password'
                                    className='w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-xs focus:outline-none focus:border-black'
                                />
                            </div>

                            <button 
                                type='submit'
                                className='w-full bg-black hover:bg-amber-600 text-white font-semibold py-3 rounded-xl text-xs transition-all shadow-md cursor-pointer mt-2'
                            >
                                {mode === 'login' ? 'Sign In' : 'Create Account'}
                            </button>

                            {status && (
                                <p className='text-center text-xs font-semibold mt-2 text-amber-700'>
                                    {status}
                                </p>
                            )}

                            <p className='text-center text-xs text-gray-500 pt-1'>
                                {mode === 'login' ? "Account nahi hai? " : "Pehle se account hai? "}
                                <button
                                    type='button'
                                    onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setStatus(""); }}
                                    className='font-bold text-amber-700 hover:underline cursor-pointer'
                                >
                                    {mode === 'login' ? 'Register karo' : 'Login karo'}
                                </button>
                            </p>
                        </form>
                    </div>
                </div>
            )}
        </nav>
    )
}

export default Navbar
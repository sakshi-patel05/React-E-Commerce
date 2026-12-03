import React, { useRef, useState } from 'react'
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi'
import emailjs from '@emailjs/browser'
import api from '../api'

const Contact = () => {
    const form = useRef();
    const [status, setStatus] = useState("");

    const sendEmail = async (e) => {
        e.preventDefault();
        const fd = new FormData(form.current);
        setStatus("Sending...");

        let saved = false;
        let emailSent = false;

        // 1) Backend: database me save + tumhare Gmail par mail
        try {
            const { data } = await api.post('/contact', {
                name: fd.get('from_name'),
                email: fd.get('from_email'),
                message: fd.get('message'),
            });
            saved = true;
            emailSent = !!data.emailSent;
        } catch (err) {
            console.log('Backend error:', err);
        }

        // 2) Backend se mail nahi gayi to EmailJS backup try karo
        if (!emailSent) {
            try {
                await emailjs.sendForm('service_ngb8xhf', 'template_cx79zre', form.current, 'FG8hztFPVF3dVEe1D');
                emailSent = true;
            } catch (err) {
                console.log('EmailJS error:', err?.status, err?.text);
            }
        }

        if (saved || emailSent) {
            setStatus("Message sent successfully!");
            form.current.reset();
        } else {
            setStatus("Failed to send message, please try again.");
        }
    };

    return (
        <div className='bg-[#F7F2EC] py-16'
        id='contact'
        >
            <div className='max-w-7xl mx-auto px-5'>
                
                {/* Header */}
                <div className='text-center max-w-2xl mx-auto mb-16'>
                    <span className='text-xs font-bold tracking-widest text-amber-700 uppercase bg-[#EFE7DE] px-3 py-1 rounded-full'>
                        Get In Touch
                    </span>
                    <h2 className='text-3xl md:text-5xl font-black text-gray-900 mt-4 tracking-tight'>
                        We’d Love To Hear From You
                    </h2>
                    <p className='text-gray-600 text-base mt-4'>
                        Have a question about an order, products, or just want to say hello? Drop us a message below.
                    </p>
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-start'>
                    
                    {/* Left Side: Contact Info */}
                    <div className='bg-[#F3ECE4] p-8 md:p-12 rounded-3xl border border-[#E8DDD1] space-y-8'>
                        <h3 className='text-2xl font-bold text-gray-900'>Contact Information</h3>
                        
                        <div className='flex items-start gap-4'>
                            <div className='bg-black text-white p-3 rounded-xl text-xl'>
                                <FiMapPin />
                            </div>
                            <div>
                                <h4 className='font-bold text-gray-900'>Our Office Location</h4>
                                <p className='text-sm text-gray-600 mt-1'>123 Fashion Street, Market Road, New Delhi, India</p>
                            </div>
                        </div>

                        <div className='flex items-start gap-4'>
                            <div className='bg-black text-white p-3 rounded-xl text-xl'>
                                <FiPhone />
                            </div>
                            <div>
                                <h4 className='font-bold text-gray-900'>Phone Number</h4>
                                <p className='text-sm text-gray-600 mt-1'>+91 98765 43210</p>
                            </div>
                        </div>

                        <div className='flex items-start gap-4'>
                            <div className='bg-black text-white p-3 rounded-xl text-xl'>
                                <FiMail />
                            </div>
                            <div>
                                <h4 className='font-bold text-gray-900'>Email Address</h4>
                                <p className='text-sm text-gray-600 mt-1'>support@shopstore.com</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Contact Form */}
                    <div className='bg-white p-8 md:p-12 rounded-3xl shadow-lg border border-gray-100'>
                        <form ref={form} onSubmit={sendEmail} className='space-y-6'>
                            <div>
                                <label className='block text-sm font-semibold text-gray-700 mb-2'>Your Name</label>
                                <input 
                                    type='text' 
                                    name='from_name'
                                    required
                                    placeholder='Enter your name' 
                                    className='w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-black transition-colors text-sm'
                                />
                            </div>

                            <div>
                                <label className='block text-sm font-semibold text-gray-700 mb-2'>Your Email</label>
                                <input 
                                    type='email' 
                                    name='from_email'
                                    required
                                    placeholder='Enter your email' 
                                    className='w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-black transition-colors text-sm'
                                />
                            </div>

                            <div>
                                <label className='block text-sm font-semibold text-gray-700 mb-2'>Your Message</label>
                                <textarea 
                                    name='message'
                                    rows='4' 
                                    required
                                    placeholder='Type your message here...' 
                                    className='w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:outline-none focus:border-black transition-colors text-sm resize-none'
                                ></textarea>
                            </div>

                            <button 
                                type='submit' 
                                className='w-full bg-black hover:bg-gray-800 text-white font-medium py-3.5 rounded-xl text-sm transition-all shadow-md cursor-pointer'
                            >
                                Send Message
                            </button>

                            {status && (
                                <p className='text-center text-xs font-semibold mt-2 text-amber-700'>
                                    {status}
                                </p>
                            )}
                        </form>
                    </div>

                </div>

            </div>
        </div>
    )
}

export default Contact
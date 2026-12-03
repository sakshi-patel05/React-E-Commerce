import Contact from '../models/Contact.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { isEmail } from '../middleware/validate.js';
import { sendMail } from '../utils/mailer.js';

// POST /api/contact  { name, email, message }   (public)
// Frontend ke EmailJS fields: from_name, from_email, message - dono naam chalenge
export const createContact = asyncHandler(async (req, res) => {
  const name = req.body.name ?? req.body.from_name;
  const email = req.body.email ?? req.body.from_email;
  const { message } = req.body;

  if (!name || !String(name).trim()) throw new ApiError(400, 'Name zaroori hai');
  if (!isEmail(email)) throw new ApiError(400, 'Valid email do');
  if (!message || !String(message).trim()) throw new ApiError(400, 'Message zaroori hai');

  const contact = await Contact.create({ name, email, message });

  // Tumhare inbox me email (agar MAIL_USER/MAIL_PASS set hain)
  const emailSent = await sendMail({
    subject: `Shop-store: new message from ${name}`,
    replyTo: email,
    text: `Naam: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
  });

  res.status(201).json({ success: true, message: 'Message bhej diya gaya', id: contact._id, emailSent });
});

// GET /api/contact (admin)
export const getContacts = asyncHandler(async (req, res) => {
  const contacts = await Contact.find().sort({ createdAt: -1 });
  res.json({ success: true, count: contacts.length, contacts });
});

// PUT /api/contact/:id/read (admin)
export const markRead = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
  if (!contact) throw new ApiError(404, 'Message nahi mila');
  res.json({ success: true, contact });
});

// DELETE /api/contact/:id (admin)
export const deleteContact = asyncHandler(async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) throw new ApiError(404, 'Message nahi mila');
  res.json({ success: true, message: 'Message delete ho gaya' });
});

import nodemailer from 'nodemailer';

let transporter;

// .env me MAIL_USER aur MAIL_PASS set na ho to email silently skip hota hai
const getTransporter = () => {
  const { MAIL_USER, MAIL_PASS } = process.env;
  if (!MAIL_USER || !MAIL_PASS) return null;

  if (!transporter) {
    const port = Number(process.env.MAIL_PORT) || 465;
    transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: { user: MAIL_USER, pass: MAIL_PASS },
    });
  }
  return transporter;
};

const oneLine = (s = '') => String(s).replace(/[\r\n]+/g, ' ').trim();

// true = mail chali gayi, false = nahi gayi (error server crash nahi karega)
export const sendMail = async ({ subject, text, replyTo }) => {
  const t = getTransporter();
  if (!t) {
    console.warn('Mail skip: MAIL_USER / MAIL_PASS .env me set nahi hain');
    return false;
  }
  try {
    await t.sendMail({
      from: `"Shop-store" <${process.env.MAIL_USER}>`,
      to: process.env.MAIL_TO || process.env.MAIL_USER,
      replyTo: replyTo ? oneLine(replyTo) : undefined,
      subject: oneLine(subject),
      text,
    });
    return true;
  } catch (err) {
    console.error('Mail bhejne me error:', err.message);
    return false;
  }
};

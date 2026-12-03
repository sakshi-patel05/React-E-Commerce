# E-websaite Backend (Node.js + Express + MongoDB)

## Setup

```bash
cd backend
npm install
cp .env.example .env     # phir .env me MONGO_URI aur JWT_SECRET set karo
npm run seed             # dummyjson se products + categories import, admin user bana dega
npm run dev              # http://localhost:5000
```

Pehle MongoDB chalu hona chahiye (local `mongod`) ya Atlas ka URI `MONGO_URI` me daalo.
Seed ke baad admin login: `.env` wala `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

## API

Auth wale routes me header: `Authorization: Bearer <token>`

| Method | Route | Access | Kaam |
|---|---|---|---|
| POST | `/api/auth/register` | public | `{name,email,password,phone?}` -> token + user |
| POST | `/api/auth/login` | public | `{email,password}` -> token + user |
| GET | `/api/auth/me` | login | apna profile |
| PUT | `/api/auth/me` | login | name / phone / addresses update |
| PUT | `/api/auth/change-password` | login | `{currentPassword,newPassword}` |
| GET | `/api/products` | public | `?search=&category=&minPrice=&maxPrice=&sortBy=price&order=asc&page=1&limit=30` |
| GET | `/api/products/category/:slug` | public | category ke products (dummyjson jaisa) |
| GET | `/api/products/:id` | public | single product |
| POST/PUT/DELETE | `/api/products[/:id]` | admin | product add / edit / delete |
| GET | `/api/categories` | public | saari categories |
| POST/PUT/DELETE | `/api/categories[/:slug]` | admin | category manage |
| GET | `/api/cart` | login | cart (INR prices + subtotal ke saath) |
| POST | `/api/cart` | login | `{productId, quantity}` add |
| PUT | `/api/cart/:productId` | login | `{quantity}` set |
| DELETE | `/api/cart/:productId` | login | ek item hatao |
| DELETE | `/api/cart` | login | cart khali |
| POST | `/api/orders` | login | `{shippingAddress, paymentMethod?, items?}` |
| GET | `/api/orders/my` | login | mere orders |
| GET | `/api/orders/:id` | login | order detail (apna / admin) |
| PUT | `/api/orders/:id/cancel` | login | cancel (placed/confirmed par), stock wapas |
| GET | `/api/orders` | admin | saare orders `?status=` |
| PUT | `/api/orders/:id/status` | admin | `{status, paymentStatus}` |
| POST | `/api/contact` | public | `{name,email,message}` (`from_name`/`from_email` bhi chalega) |
| GET/PUT/DELETE | `/api/contact` | admin | messages dekho / read mark / delete |

**Order:** `items` nahi doge to poora cart order hoga. "Buy Now" ke liye
`items: [{ "productId": "...", "quantity": 1 }]` bhejo.
`shippingAddress` me `fullName, phone, street, city, state, pincode` zaroori hain.

Saare responses `{ success: true/false, ... }` format me aate hain; error me `message` hota hai.

## Frontend me kya badalna hai

Frontend abhi `dummyjson.com` use karta hai. `Products` ka response key `products` hi hai, isliye sirf URL badlo:

```js
// Products.jsx
axios.get("http://localhost:5000/api/products")                    // response.data.products same

// ProductsDetails.jsx
axios.get(`http://localhost:5000/api/products/category/${id}`)     // response.data.products same

// SearchCategory.jsx  (yahan key badli hai)
axios.get("http://localhost:5000/api/categories")
  .then((res) => setCategories(res.data.categories))               // pehle res.data tha

// Navbar search: /products?search=xyz par jaata hai, Products.jsx me use pass karo
// const [params] = useSearchParams();
// axios.get(url, { params: { search: params.get("search") } })
```

**Login (Navbar.jsx):** abhi login form EmailJS se email/password *mail* kar raha hai - password
plain text me email hota hai, ye insecure hai. EmailJS hata ke ye karo:

```js
const { data } = await axios.post("http://localhost:5000/api/auth/login", { email, password });
localStorage.setItem("token", data.token);
// aage ke requests: headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
```

**Contact form:** `emailjs.sendForm(...)` ki jagah
`axios.post("http://localhost:5000/api/contact", { name, email, message })`.

Prices: frontend `price * 80` (INR) dikhata hai, isliye cart/order bhi same `INR_RATE=80` use karte hain.
Agar baad me DB me seedha INR price rakhna ho to `.env` me `INR_RATE=1` kar do aur frontend se `* 80` hata do.

## Folder structure

```
server.js            entry point
src/app.js           express app, middleware, routes
src/config/db.js     mongo connection
src/models/          User, Product, Category, Cart, Order, Contact
src/controllers/     business logic
src/routes/          route files
src/middleware/      auth (JWT), error handler, validation
src/seed/seed.js     data import
```

## Security jo already laga hai
bcrypt password hashing, JWT auth, admin-only routes, helmet, CORS (sirf `CLIENT_URL`),
rate limiting (login/register/contact par strict), mass-assignment se bachav (sirf allowed fields save hote hain),
regex-escape in search, aur order me price server par se calculate hota hai (client ke bheje price par bharosa nahi).

## Production notes
- `JWT_SECRET` lamba random rakho, `NODE_ENV=production` set karo, `CLIENT_URL` me asli frontend domain daalo.
- Online payment (Razorpay etc.) abhi integrate nahi hai - `paymentMethod: "ONLINE"` sirf field hai, COD kaam karta hai.

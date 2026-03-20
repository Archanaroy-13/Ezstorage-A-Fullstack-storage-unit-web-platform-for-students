# 📦 EZStorage — Luggage Storage Platform for Students

A full-stack web application to book, track, and manage luggage storage.  
Built with **React + Tailwind** on the frontend and **Node.js + Express + MongoDB** on the backend.

---

## 🚀 Tech Stack

| Layer       | Technology                                  |
|-------------|---------------------------------------------|
| Frontend    | React 18, Tailwind CSS, Recharts, Axios     |
| Backend     | Node.js, Express.js                         |
| Database    | MongoDB (Mongoose)                          |
| Auth        | JWT + bcrypt                                |
| Uploads     | Cloudinary                                  |
| Payments    | Razorpay                                    |
| QR Codes    | qrcode npm package                          |
| Deployment  | Vercel (client) + Render (server) + Atlas   |

---

## 📁 Project Structure

```
ezstorage/
├── server/                    # Express backend
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── paymentController.js
│   │   └── adminController.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Booking.js
│   │   ├── Payment.js
│   │   └── AdminLog.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── bookings.js
│   │   ├── upload.js
│   │   ├── payment.js
│   │   └── admin.js
│   ├── middlewares/
│   │   └── auth.js            # JWT protect + adminOnly
│   ├── utils/
│   │   ├── cloudinary.js      # Cloudinary + multer config
│   │   ├── pricing.js         # Price calculation logic
│   │   └── qrcode.js          # QR code generator
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── client/                    # React frontend
    ├── src/
    │   ├── components/
    │   │   └── common/
    │   │       ├── Navbar.jsx
    │   │       └── StatusBadge.jsx
    │   ├── pages/
    │   │   ├── HomePage.jsx        # Landing page
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── BookingPage.jsx     # 3-step booking wizard
    │   │   ├── UserDashboard.jsx   # User booking history
    │   │   ├── BookingDetailPage.jsx # QR, extend, pay
    │   │   ├── AdminDashboard.jsx  # Admin panel + charts
    │   │   └── NotFoundPage.jsx
    │   ├── services/
    │   │   └── api.js             # Axios + all API calls
    │   ├── context/
    │   │   └── AuthContext.jsx    # Global auth state
    │   ├── App.jsx
    │   ├── index.js
    │   └── index.css
    ├── tailwind.config.js
    └── package.json
```

---

## ⚙️ Setup & Installation

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/ezstorage.git
cd ezstorage
```

### 2. Install all dependencies
```bash
npm run install-all
```

### 3. Configure environment variables

**Backend** — copy and fill in `/server/.env.example` → `/server/.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/ezstorage
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

CLIENT_URL=http://localhost:3000
```

**Frontend** — copy and fill in `/client/.env.example` → `/client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 4. Run in development
```bash
npm run dev
```
This starts both the backend (port 5000) and frontend (port 3000) concurrently.

---

## 🔌 API Reference

### Auth
| Method | Route                  | Access  |
|--------|------------------------|---------|
| POST   | /api/auth/register     | Public  |
| POST   | /api/auth/login        | Public  |
| GET    | /api/auth/me           | Private |

### Bookings
| Method | Route                        | Access       |
|--------|------------------------------|--------------|
| POST   | /api/bookings/create         | User         |
| GET    | /api/bookings/user/:id       | User         |
| GET    | /api/bookings/all            | Admin        |
| PUT    | /api/bookings/update/:id     | User + Admin |
| DELETE | /api/bookings/delete/:id     | User + Admin |
| GET    | /api/bookings/qr/:data       | Admin        |

### Upload
| Method | Route              | Access  |
|--------|--------------------|---------|
| POST   | /api/upload/image  | Private |

### Payments
| Method | Route                       | Access  |
|--------|-----------------------------|---------|
| POST   | /api/payment/create-order   | Private |
| POST   | /api/payment/verify         | Private |

### Admin
| Method | Route                          | Access |
|--------|--------------------------------|--------|
| GET    | /api/admin/dashboard           | Admin  |
| GET    | /api/admin/analytics           | Admin  |
| GET    | /api/admin/users               | Admin  |
| PUT    | /api/admin/users/:id/toggle    | Admin  |

---

## 💰 Pricing Logic

```
price = baseRate × days × weightFactor

Base Rates:
  small       = ₹20/day
  medium      = ₹35/day
  large       = ₹55/day
  extra-large = ₹80/day

Weight Factors:
  < 5 kg   → 1.0x
  5–15 kg  → 1.2x
  15–30 kg → 1.5x
  > 30 kg  → 2.0x
```

---

## 🧩 Features

- ✅ JWT Authentication (register/login/me)
- ✅ Role-based access (user / admin)
- ✅ 3-step booking wizard with luggage details
- ✅ Image upload via Cloudinary (up to 5 photos)
- ✅ Automatic QR code generation per booking
- ✅ Dynamic price calculation
- ✅ Razorpay payment integration
- ✅ Booking extension
- ✅ Admin dashboard with Chart.js analytics
- ✅ Booking status management (pending → stored → retrieved)
- ✅ User reward points system
- ✅ Digital agreement checkbox
- ✅ Admin log trail
- ✅ Rate limiting & input validation (Joi)

---

## 🚀 Deployment

### Frontend → Vercel
```bash
cd client
npm run build
# Deploy /build folder to Vercel
```

### Backend → Render / Railway
```bash
# Set environment variables in Render dashboard
# Start command: node server.js
```

### Database → MongoDB Atlas
- Create free cluster at mongodb.com/atlas
- Whitelist your IP
- Copy connection string to MONGO_URI

---

## 📱 Future Roadmap

- [ ] React Native mobile app
- [ ] RFID hardware integration
- [ ] WebSocket real-time status updates
- [ ] Google Maps storage location picker
- [ ] Email/SMS booking reminders (Nodemailer/Twilio)
- [ ] Redis caching layer
- [ ] Microservices architecture

---

## 🛡️ Security

- Passwords hashed with **bcrypt** (12 rounds)
- Routes protected by **JWT middleware**
- Role-based access control (user / admin)
- Input validation via **Joi**
- Rate limiting on all `/api/` routes
- Cloudinary upload restrictions (image-only, 5MB max)

---

## 📄 License

MIT — free to use and modify.

---

Built with ❤️ for students who travel light (or not so light).

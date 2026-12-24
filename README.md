# RateNest – Store Rating System

RateNest is a full-stack web application that allows users to discover stores, submit ratings, and view feedback. It provides role-based dashboards for System Administrators, Normal Users, and Store Owners.

## Features

### 1. System Administrator
- View dashboard statistics, including total users, stores, and ratings.
- Add new users and stores.
- View, search, filter, and sort users and stores.
- View individual user details.
- View store owners' ratings and store information.

### 2. Normal User
- Register and log in securely.
- Browse and search registered stores.
- View store details and overall ratings.
- Submit ratings from 1 to 5.
- Update previously submitted ratings.
- Change account password.

### 3. Store Owner
- Access a dedicated dashboard.
- View stores and their average ratings.
- View users who submitted ratings.
- View individual ratings and rating dates.
- Change account password.

Demo Credentials

System Administrator

- Email: admin@ratenest.com
- Password: Admin@123

Note: The System Administrator can create new Administrator, Normal User, and Store Owner accounts through the Admin Dashboard. Store Owners can log in using the credentials assigned to them by the Administrator.Normal User can be created from Sign up page
## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcryptjs |
| API Communication | Axios, REST API |
| Development Tools | VS Code, Postman, pgAdmin, Git, GitHub |

## Project Structure

```text
RateNest/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.js
│   ├── middleware/
│   ├── routes/
│   ├── validators/
│   ├── .env.example
│   ├── app.js
│   └── server.js
│
└── .gitignore
```

## Installation and Setup

### Prerequisites
- Node.js
- PostgreSQL
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sanket-warole-tech/RateNest.git
cd RateNest
```

### 2. Database Setup

1. Create a PostgreSQL database named `ratenest_db`.
2. Execute the SQL commands from `server/database/schema.sql`.
3. Configure your database credentials in the backend environment file.

### 3. Backend Setup

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=ratenest_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Run the database seed script:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 4. Frontend Setup

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Validation and Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based route authorization.
- Input validation for registration and login.
- Password requirements enforced during registration.
- Unique user-store rating constraint.
- Rating values restricted to 1–5.
- Environment variables used for sensitive configuration.

## Database Design

The application uses three main PostgreSQL tables:

- **users** – Stores user information, credentials, and roles.
- **stores** – Stores registered store details and owner references.
- **ratings** – Stores user ratings associated with stores.

A user can submit one rating per store and update that rating later.

## Future Enhancements

- Improved dashboard analytics.
- Store search enhancements.
- More advanced rating visualizations.
- Deployment to a cloud hosting platform.

## Author

**Sanket Warole**

GitHub: [sanket-warole-tech](https://github.com/sanket-warole-tech)

---

*RateNest – A Full Stack Store Rating System built using React, Node.js, Express.js, and PostgreSQL.*

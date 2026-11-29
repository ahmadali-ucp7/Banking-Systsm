# Banking System API

A RESTful banking backend built using **Node.js, Express.js, and MongoDB**. This application provides user authentication, bank account management, financial transactions, and transaction history with security and reliability features.

## Features

- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Email OTP verification
- User profile updates
- Bank account creation
- Deposit and withdrawal operations
- Account-to-account money transfers
- Transaction history with pagination
- Daily transaction limits
- Idempotency keys for transaction requests
- Login attempt restrictions
- Email notifications for transactions
- MongoDB indexes for optimized database queries
- Admin API for retrieving users

## Tech Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Password Security:** bcrypt
- **Email Services:** Nodemailer

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ahmadali-ucp7/Banking-Systsm.git
cd Banking-Systsm
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file using `.env.example` as a reference and provide your own configuration values.

Required environment variables may include:

```env
PORT=3000
MONGO_URI=
JWT_SECRET=
EMAIL_USER=
EMAIL_PASSWORD=
```

Use the exact variable names required by your application.

### 4. Run the application

```bash
npm start
```

The backend will run on:

```text
http://localhost:3000
```

---

## API Documentation

**Base URL:** `http://localhost:3000`

Authentication is handled using JWT stored in cookies. Protected endpoints require a valid authentication cookie.

### 1. Authentication APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Not required | Register a new user |
| POST | `/api/auth/verify` | Token required | Verify account using email OTP |
| POST | `/api/auth/login` | Token required | Login to an existing account |
| GET | `/api/auth/me` | Required | Verify authenticated user |
| POST | `/api/auth/update` | Required | Update user information |
| POST | `/api/auth/logout` | Required | Logout the authenticated user |

#### Register User

**Endpoint:** `POST /api/auth/register`

Request Body:

```json
{
  "fullname": "ahmadali",
  "email": "user@example.com",
  "password": "your-password"
}
```

#### Verify Account

**Endpoint:** `POST /api/auth/verify`

An OTP is sent to the registered user's email address.

Request Body:

```json
{
  "otp": "oG81"
}
```

#### Login

**Endpoint:** `POST /api/auth/login`

Request Body:

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

#### Authenticate Me

**Endpoint:** `GET /api/auth/me`

No request body required.

Returns the authenticated user's information.

#### Update User Information

**Endpoint:** `POST /api/auth/update`

A user can update their fullname, email, and password.

Example Request Body:

```json
{
  "fullname": "ahmadai"
}
```

#### Logout

**Endpoint:** `POST /api/auth/logout`

No request body required.

---

### 2. Account Management APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/account/create-account` | Required | Create a bank account |
| GET | `/api/account/get-balance` | Required | Retrieve account balance |
| GET | `/api/account/` | Required | Retrieve all users (Admin API) |

#### Create Bank Account

**Endpoint:** `POST /api/account/create-account`

No request body required.

#### Get Account Balance

**Endpoint:** `GET /api/account/get-balance`

No request body required.

#### Get All Users (Admin)

**Endpoint:** `GET /api/account/`

No request body required.

---

### 3. Financial Transaction APIs

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| POST | `/api/account/deposit` | Required | Deposit money into an account |
| POST | `/api/account/withdraw` | Required | Withdraw money from an account |
| POST | `/api/account/transfer` | Required | Transfer money between accounts |
| GET | `/api/account/history` | Required | Retrieve transaction history |

#### Deposit Money

**Endpoint:** `POST /api/account/deposit`

Required Header:

```http
Idempotency-Key: unique-request-123
```

Request Body:

```json
{
  "amount": 5
}
```

#### Withdraw Money

**Endpoint:** `POST /api/account/withdraw`

Required Header:

```http
Idempotency-Key: unique-request-456
```

Request Body:

```json
{
  "amount": 33
}
```

#### Transfer Money

**Endpoint:** `POST /api/account/transfer`

Required Header:

```http
Idempotency-Key: unique-request-789
```

Request Body:

```json
{
  "receiverAccount": "ZBKXW9k",
  "amount": 9
}
```

#### Transaction History

**Endpoint:** `GET /api/account/history`

No request body required.

Supports pagination using query parameters.

Example:

```http
GET /api/account/history?page=1&limit=10
```

---

## Security and Transaction Handling

- Passwords are hashed using bcrypt before storage.
- Protected routes use JWT authentication middleware.
- Email OTP verification is used for account verification.
- Login attempts are restricted after repeated failures.
- Idempotency keys are required for deposit, withdrawal, and transfer requests.
- Daily transaction limits are implemented.
- MongoDB indexes are used to optimize database queries.
- Financial operations use MongoDB transaction sessions for database operations.

## Project Status

Completed for the current development phase. Further improvements may be added in future versions.

## Disclaimer

This project is developed for educational and portfolio purposes. It is not intended for handling real financial transactions or storing actual banking funds.

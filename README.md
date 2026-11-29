# Banking System API

A RESTful banking backend built using Node.js, Express.js, and MongoDB. The application provides user authentication, bank account management, financial transactions, and transaction history.

## Features

- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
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
- MongoDB indexes for optimized queries

## Tech Stack

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- Nodemailer

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/ahmadali97143/Banking-Systsm.git
cd banking-System
```

### 2. Install dependencies

```bash
npm install 
```

### 3. Configure environment variables

Create a `.env` file using `.env.example` as a reference and provide your own configuration values.

### 4. Run the application

```bash
npm start
```

## API Documentation

Add your API endpoints, HTTP methods, authentication requirements, and example request/response bodies here.

## Security

- Passwords are hashed before storage.
- Protected routes use JWT authentication.
- Transaction requests support idempotency keys.
- Login attempts are restricted after repeated failures.

## Project Status

Completed for the current development phase. Further improvements may be added in future versions.

## Disclaimer

This project is an educational portfolio project and is not intended for handling real financial transactions.

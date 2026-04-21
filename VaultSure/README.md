# VaultSure – Full Stack Setup Guide

## Step 1: Setup Database
  mysql -u root -p < vaultsure-backend/config/schema.sql

## Step 2: Start Backend (Terminal 1)
  cd vaultsure-backend
  npm install
  npm run dev
  → Runs at http://localhost:5000

## Step 3: Start Frontend (Terminal 2)
  cd vaultsure-frontend
  npm install
  npm start
  → Runs at http://localhost:3000

## Demo Login
  Customer : customer@demo.com / demo123
  Staff    : staff@demo.com    / demo123

## MySQL Config (.env)
  Copy `vaultsure-backend/.env.example` to `vaultsure-backend/.env` and fill in your local DB credentials.
  Example:
  DB_PASSWORD=your_mysql_password
  DB_NAME=vaultsure_db

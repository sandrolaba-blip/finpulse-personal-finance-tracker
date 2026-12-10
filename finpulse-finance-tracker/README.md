# FinPulse — Personal Finance Tracker

A full-stack Personal Finance Tracker web application built with **Node.js**, **Express**, **PostgreSQL**, and **Chart.js**.

## Features
- **Executive Dashboard:** Live Net Balance, Total Income, Total Expenses, Total Savings, Recent Transactions, and interactive visualizations.
- **Transaction Management:** Create, edit, and delete income and expense transactions with category tagging and notes.
- **Advanced Filtering & Sorting:** Search by keyword, filter by type, category, or date range, and sort by date or amount.
- **Savings Goals:** Create savings targets, track percentage completion with progress bars, and log deposits.
- **Interactive Analytics:** Monthly Income vs. Expenses, Spending by Category, Cumulative Balance Over Time, and Monthly Spending Trends.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Chart.js
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL (`pg`)
- **Hosting:** Render

## Local Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/finpulse-personal-finance-tracker.git
   cd finpulse-personal-finance-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create a PostgreSQL database**
   Open pgAdmin or `psql` and create a database named `finpulse_db`:
   ```sql
   CREATE DATABASE finpulse_db;
   ```

4. **Configure environment variables**
   Copy `.env.example` to `.env` and update `DATABASE_URL` with your PostgreSQL username and password:
   ```bash
   cp .env.example .env
   ```

5. **Initialize and seed the database**
   ```bash
   npm run db:init
   ```

6. **Start the application**
   ```bash
   npm start
   ```
   Visit `http://localhost:3000` in your browser.

-- Seed Default Categories
INSERT INTO categories (name, type, color) VALUES
    ('Salary', 'income', '#10b981'),
    ('Freelance / Side Hustle', 'income', '#06b6d4'),
    ('Food', 'expense', '#f59e0b'),
    ('Transportation', 'expense', '#3b82f6'),
    ('Shopping', 'expense', '#ec4899'),
    ('Entertainment', 'expense', '#8b5cf6'),
    ('Education', 'expense', '#6366f1'),
    ('Housing', 'expense', '#ef4444'),
    ('Other', 'both', '#64748b')
ON CONFLICT (name) DO NOTHING;

-- Seed Realistic Sample Transactions (Past 4 Months)
INSERT INTO transactions (title, amount, type, category_id, transaction_date, description) VALUES
    ('Monthly Salary Deposit', 4200.00, 'income', (SELECT id FROM categories WHERE name = 'Salary'), CURRENT_DATE - INTERVAL '95 days', 'Primary paycheck'),
    ('Apartment Rent', 1450.00, 'expense', (SELECT id FROM categories WHERE name = 'Housing'), CURRENT_DATE - INTERVAL '92 days', 'Monthly apartment lease'),
    ('Whole Foods Groceries', 142.50, 'expense', (SELECT id FROM categories WHERE name = 'Food'), CURRENT_DATE - INTERVAL '88 days', 'Weekly meal prep groceries'),
    ('Metro Pass & Gas', 95.00, 'expense', (SELECT id FROM categories WHERE name = 'Transportation'), CURRENT_DATE - INTERVAL '80 days', 'Commuter transit refill'),

    ('Monthly Salary Deposit', 4200.00, 'income', (SELECT id FROM categories WHERE name = 'Salary'), CURRENT_DATE - INTERVAL '65 days', 'Primary paycheck'),
    ('Apartment Rent', 1450.00, 'expense', (SELECT id FROM categories WHERE name = 'Housing'), CURRENT_DATE - INTERVAL '62 days', 'Monthly apartment lease'),
    ('Online CS Course & Books', 120.00, 'expense', (SELECT id FROM categories WHERE name = 'Education'), CURRENT_DATE - INTERVAL '55 days', 'Algorithms reference textbook'),
    ('Concert & Dinner', 165.00, 'expense', (SELECT id FROM categories WHERE name = 'Entertainment'), CURRENT_DATE - INTERVAL '48 days', 'Weekend concert tickets'),

    ('Monthly Salary Deposit', 4350.00, 'income', (SELECT id FROM categories WHERE name = 'Salary'), CURRENT_DATE - INTERVAL '35 days', 'Primary paycheck + bonus'),
    ('Web Design Freelance', 650.00, 'income', (SELECT id FROM categories WHERE name = 'Freelance / Side Hustle'), CURRENT_DATE - INTERVAL '30 days', 'Client landing page build'),
    ('Apartment Rent', 1450.00, 'expense', (SELECT id FROM categories WHERE name = 'Housing'), CURRENT_DATE - INTERVAL '28 days', 'Monthly apartment lease'),
    ('Winter Jacket & Sneakers', 210.00, 'expense', (SELECT id FROM categories WHERE name = 'Shopping'), CURRENT_DATE - INTERVAL '22 days', 'Seasonal wardrobe update'),
    ('Trader Joe''s Run', 118.40, 'expense', (SELECT id FROM categories WHERE name = 'Food'), CURRENT_DATE - INTERVAL '15 days', 'Groceries and snacks'),

    ('Monthly Salary Deposit', 4350.00, 'income', (SELECT id FROM categories WHERE name = 'Salary'), CURRENT_DATE - INTERVAL '5 days', 'Current month paycheck'),
    ('Apartment Rent', 1450.00, 'expense', (SELECT id FROM categories WHERE name = 'Housing'), CURRENT_DATE - INTERVAL '3 days', 'Current month rent'),
    ('Sushi Dinner with Friends', 68.50, 'expense', (SELECT id FROM categories WHERE name = 'Food'), CURRENT_DATE - INTERVAL '2 days', 'Friday night dinner'),
    ('Uber & Fuel', 54.25, 'expense', (SELECT id FROM categories WHERE name = 'Transportation'), CURRENT_DATE - INTERVAL '1 day', 'City travel');

-- Seed Sample Savings Goals
INSERT INTO savings_goals (name, target_amount, current_amount, deadline, color) VALUES
    ('Emergency Fund (6 Months)', 10000.00, 6450.00, CURRENT_DATE + INTERVAL '180 days', '#10b981'),
    ('New MacBook Pro', 2200.00, 1550.00, CURRENT_DATE + INTERVAL '90 days', '#6366f1'),
    ('Summer Europe Trip', 3500.00, 1200.00, CURRENT_DATE + INTERVAL '210 days', '#06b6d4');

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    auto_order_enabled BOOLEAN NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    plan_id VARCHAR(40) NOT NULL,
    plan_name VARCHAR(120) NOT NULL,
    cycle VARCHAR(20) NOT NULL DEFAULT 'monthly',
    duration_months INTEGER NOT NULL DEFAULT 1,
    base_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    gst_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    coupon_code VARCHAR(40),
    discount_amount NUMERIC(12, 2),
    company_name VARCHAR(255) NOT NULL DEFAULT 'Default Workspace',
    utr VARCHAR(120) NOT NULL DEFAULT '',
    started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ends_at TIMESTAMP NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    auto_debit_enabled BOOLEAN NOT NULL DEFAULT 0,
    auto_debit_day INTEGER NOT NULL DEFAULT 5,
    upi_id VARCHAR(120) NOT NULL DEFAULT '9372169983@upi',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_plan_id ON subscriptions(plan_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);

CREATE TABLE IF NOT EXISTS intake_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL DEFAULT '',
    offering_type VARCHAR(40) NOT NULL DEFAULT 'product',
    category VARCHAR(255) NOT NULL DEFAULT '',
    origin_region VARCHAR(255) NOT NULL DEFAULT '',
    target_region VARCHAR(255) NOT NULL DEFAULT '',
    monthly_budget VARCHAR(120) NOT NULL DEFAULT '',
    preferred_format VARCHAR(40) NOT NULL DEFAULT 'hybrid',
    has_owned_plot VARCHAR(10) NOT NULL DEFAULT 'no',
    plot_area_sqft VARCHAR(120) NOT NULL DEFAULT '',
    rental_budget VARCHAR(120) NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    company_intel_summary TEXT NOT NULL DEFAULT '',
    company_intel_source VARCHAR(512) NOT NULL DEFAULT '',
    company_intel_industry VARCHAR(255) NOT NULL DEFAULT '',
    company_intel_products TEXT NOT NULL DEFAULT '',
    company_intel_revenue_streams TEXT NOT NULL DEFAULT '',
    company_intel_positioning TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_intake_submissions_user_id ON intake_submissions(user_id);

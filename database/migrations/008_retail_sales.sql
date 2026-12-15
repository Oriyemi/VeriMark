
BEGIN;

-- Products available for sale in each retail store.
CREATE TABLE retail_products (
    id TEXT PRIMARY KEY,

    store_id TEXT NOT NULL
        REFERENCES retail_stores(id) ON DELETE RESTRICT,

    barcode TEXT NOT NULL,
    product_name TEXT NOT NULL,

    unit_price NUMERIC(12, 2) NOT NULL
        CHECK (unit_price >= 0),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (store_id, barcode)
);

CREATE INDEX retail_products_store_idx
ON retail_products(store_id);

-- Completed checkout transactions.
CREATE TABLE retail_sales (
    id TEXT PRIMARY KEY,

    store_id TEXT NOT NULL
        REFERENCES retail_stores(id) ON DELETE RESTRICT,

    cashier_user_id TEXT NOT NULL
        REFERENCES "user"("id") ON DELETE RESTRICT,

    receipt_number TEXT NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
    total NUMERIC(12, 2) NOT NULL CHECK (total >= 0),

    status TEXT NOT NULL DEFAULT 'completed'
        CHECK (status IN ('completed', 'voided')),

    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (store_id, receipt_number)
);

CREATE INDEX retail_sales_store_date_idx
ON retail_sales(store_id, completed_at DESC);

-- Products included in each sale.
CREATE TABLE retail_sale_items (
    id TEXT PRIMARY KEY,

    sale_id TEXT NOT NULL
        REFERENCES retail_sales(id) ON DELETE RESTRICT,

    product_id TEXT
        REFERENCES retail_products(id) ON DELETE RESTRICT,

    barcode TEXT NOT NULL,
    product_name TEXT NOT NULL,

    quantity INTEGER NOT NULL CHECK (quantity > 0),

    unit_price NUMERIC(12, 2) NOT NULL
        CHECK (unit_price >= 0),

    line_total NUMERIC(12, 2) NOT NULL
        CHECK (line_total >= 0)
);

CREATE INDEX retail_sale_items_sale_idx
ON retail_sale_items(sale_id);

COMMIT;

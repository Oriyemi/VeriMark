
BEGIN;

-- Supermarkets and retail shops using VeriMark POS.
CREATE TABLE retail_stores (
    id TEXT PRIMARY KEY,

    store_name TEXT NOT NULL,
    store_code TEXT NOT NULL UNIQUE,

    registration_number TEXT UNIQUE,
    phone TEXT,
    email TEXT,
    address TEXT,

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended', 'closed')),

    created_by_user_id TEXT NOT NULL
        REFERENCES "user"("id") ON DELETE RESTRICT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Users who can access each store's POS.
CREATE TABLE retail_store_members (
    id TEXT PRIMARY KEY,

    store_id TEXT NOT NULL
        REFERENCES retail_stores(id) ON DELETE RESTRICT,

    user_id TEXT NOT NULL
        REFERENCES "user"("id") ON DELETE RESTRICT,

    role TEXT NOT NULL
        CHECK (role IN ('owner', 'manager', 'cashier')),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (store_id, user_id)
);

-- A store can have only one owner.
CREATE UNIQUE INDEX retail_store_one_owner_idx
ON retail_store_members(store_id)
WHERE role = 'owner';

CREATE INDEX retail_store_members_user_idx
ON retail_store_members(user_id);

CREATE INDEX retail_store_members_store_idx
ON retail_store_members(store_id);

COMMIT;

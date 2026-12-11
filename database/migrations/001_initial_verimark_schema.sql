
BEGIN;

-- =====================================================
-- 1. ADMIN USERS
-- Separate VeriMark administrators from company users.
-- =====================================================

CREATE TABLE admin_users (
    user_id TEXT PRIMARY KEY
        REFERENCES "user"("id") ON DELETE RESTRICT,

    admin_role TEXT NOT NULL DEFAULT 'admin'
        CHECK (admin_role IN ('super_admin', 'admin')),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),

    created_by_admin_user_id TEXT
        REFERENCES admin_users(user_id) ON DELETE RESTRICT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 2. COMPANY APPLICATIONS
-- Applications are entered internally by VeriMark.
-- =====================================================

CREATE TABLE company_applications (
    id TEXT PRIMARY KEY,

    registered_name TEXT NOT NULL,
    registration_number TEXT NOT NULL,
    industry TEXT NOT NULL,

    contact_name TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    phone TEXT,

    documents JSONB NOT NULL DEFAULT '[]'::JSONB,
    internal_notes TEXT,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (
            status IN (
                'pending',
                'more_info',
                'approved',
                'rejected'
            )
        ),

    reviewed_by_admin_user_id TEXT
        REFERENCES admin_users(user_id) ON DELETE RESTRICT,

    reviewed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 3. COMPANIES
-- Created after an application is approved.
-- =====================================================

CREATE TABLE companies (
    id TEXT PRIMARY KEY,

    application_id TEXT NOT NULL UNIQUE
        REFERENCES company_applications(id) ON DELETE RESTRICT,

    registered_name TEXT NOT NULL,
    registration_number TEXT NOT NULL UNIQUE,

    company_code TEXT NOT NULL UNIQUE,

    industry TEXT NOT NULL,
    phone TEXT,

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (
            status IN ('active', 'suspended', 'closed')
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- =====================================================
-- 4. COMPANY MEMBERS
-- Connects owners, managers and employees to companies.
-- =====================================================

CREATE TABLE company_members (
    id TEXT PRIMARY KEY,

    company_id TEXT NOT NULL
        REFERENCES companies(id) ON DELETE RESTRICT,

    user_id TEXT NOT NULL
        REFERENCES "user"("id") ON DELETE RESTRICT,

    role TEXT NOT NULL
        CHECK (role IN ('owner', 'manager', 'employee')),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'suspended')),

    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (company_id, user_id)
);

-- Each company can have only one owner.
CREATE UNIQUE INDEX company_members_one_owner_idx
ON company_members(company_id)
WHERE role = 'owner';

CREATE INDEX company_members_user_idx
ON company_members(user_id);


-- =====================================================
-- 5. COMPANY INVITATIONS
--
-- company_owner: invitation issued by VeriMark admin.
-- employee: invitation issued by a company owner.
--
-- Only token hashes are stored in the database.
-- =====================================================

CREATE TABLE company_invitations (
    id TEXT PRIMARY KEY,

    company_id TEXT NOT NULL
        REFERENCES companies(id) ON DELETE RESTRICT,

    application_id TEXT
        REFERENCES company_applications(id) ON DELETE RESTRICT,

    email TEXT NOT NULL,

    invitation_type TEXT NOT NULL
        CHECK (
            invitation_type IN ('company_owner', 'employee')
        ),

    role TEXT NOT NULL
        CHECK (role IN ('owner', 'manager', 'employee')),

    token_hash TEXT NOT NULL UNIQUE,

    invited_by_user_id TEXT
        REFERENCES "user"("id") ON DELETE RESTRICT,

    created_by_admin_user_id TEXT
        REFERENCES admin_users(user_id) ON DELETE RESTRICT,

    expires_at TIMESTAMPTZ NOT NULL,

    accepted_at TIMESTAMPTZ,
    accepted_by_user_id TEXT
        REFERENCES "user"("id") ON DELETE RESTRICT,

    revoked_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (expires_at > created_at),

    CHECK (
        (
            invitation_type = 'company_owner'
            AND role = 'owner'
            AND application_id IS NOT NULL
            AND invited_by_user_id IS NULL
            AND created_by_admin_user_id IS NOT NULL
        )
        OR
        (
            invitation_type = 'employee'
            AND role IN ('manager', 'employee')
            AND application_id IS NULL
            AND invited_by_user_id IS NOT NULL
            AND created_by_admin_user_id IS NULL
        )
    ),

    CHECK (
        (accepted_at IS NULL AND accepted_by_user_id IS NULL)
        OR
        (accepted_at IS NOT NULL AND accepted_by_user_id IS NOT NULL)
    )
);

CREATE INDEX company_invitations_company_idx
ON company_invitations(company_id);

CREATE INDEX company_invitations_email_idx
ON company_invitations(email);


-- =====================================================
-- 6. BATCHES
-- Product batches registered by company members.
-- =====================================================

CREATE TABLE batches (
    id TEXT PRIMARY KEY,

    company_id TEXT NOT NULL
        REFERENCES companies(id) ON DELETE RESTRICT,

    created_by_user_id TEXT NOT NULL
        REFERENCES "user"("id") ON DELETE RESTRICT,

    product_name TEXT NOT NULL,
    product_category TEXT NOT NULL,

    batch_number TEXT NOT NULL,

    manufacture_date DATE,
    expiry_date DATE,

    quantity NUMERIC(14, 2) NOT NULL
        CHECK (quantity > 0),

    quantity_unit TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (
            status IN ('draft', 'active', 'recalled', 'expired')
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (company_id, batch_number),

    CHECK (
        manufacture_date IS NULL
        OR expiry_date IS NULL
        OR expiry_date >= manufacture_date
    )
);

CREATE INDEX batches_company_idx
ON batches(company_id);

CREATE INDEX batches_created_by_idx
ON batches(created_by_user_id);


-- =====================================================
-- 7. AUDIT LOGS
-- Records important actions across VeriMark.
-- =====================================================

CREATE TABLE audit_logs (
    id TEXT PRIMARY KEY,

    actor_type TEXT NOT NULL
        CHECK (
            actor_type IN ('platform_admin', 'company_user', 'system')
        ),

    actor_user_id TEXT
        REFERENCES "user"("id") ON DELETE RESTRICT,

    actor_admin_user_id TEXT
        REFERENCES admin_users(user_id) ON DELETE RESTRICT,

    company_id TEXT
        REFERENCES companies(id) ON DELETE RESTRICT,

    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,

    details JSONB NOT NULL DEFAULT '{}'::JSONB,

    ip_address TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (
        (
            actor_type = 'platform_admin'
            AND actor_admin_user_id IS NOT NULL
            AND actor_user_id IS NULL
        )
        OR
        (
            actor_type = 'company_user'
            AND actor_user_id IS NOT NULL
            AND actor_admin_user_id IS NULL
        )
        OR
        (
            actor_type = 'system'
            AND actor_user_id IS NULL
            AND actor_admin_user_id IS NULL
        )
    )
);

CREATE INDEX audit_logs_company_idx
ON audit_logs(company_id);

CREATE INDEX audit_logs_actor_idx
ON audit_logs(actor_user_id);

CREATE INDEX audit_logs_admin_idx
ON audit_logs(actor_admin_user_id);

CREATE INDEX audit_logs_created_at_idx
ON audit_logs(created_at DESC);


COMMIT;

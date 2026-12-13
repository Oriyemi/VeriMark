
BEGIN;

-- Each physical product gets its own unique QR token.
CREATE TABLE product_units (
    id TEXT PRIMARY KEY,
    batch_id TEXT NOT NULL REFERENCES batches(id) ON DELETE RESTRICT,
    serial_number TEXT NOT NULL UNIQUE,
    qr_token_hash TEXT NOT NULL UNIQUE,
    pin_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'revoked', 'recalled')),
    pin_verified_at TIMESTAMPTZ,
    first_scanned_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX product_units_batch_idx
ON product_units(batch_id);

-- Record every QR scan and verification attempt.
CREATE TABLE product_scans (
    id TEXT PRIMARY KEY,
    product_unit_id TEXT REFERENCES product_units(id) ON DELETE RESTRICT,
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    verification_status TEXT NOT NULL
        CHECK (verification_status IN (
            'qr_valid',
            'pin_verified',
            'invalid_qr',
            'invalid_pin',
            'suspicious',
            'revoked'
        )),
    ip_hash TEXT,
    device_hash TEXT,
    country_code TEXT,
    user_agent TEXT
);

CREATE INDEX product_scans_unit_time_idx
ON product_scans(product_unit_id, scanned_at DESC);

CREATE INDEX product_scans_time_idx
ON product_scans(scanned_at DESC);

COMMIT;

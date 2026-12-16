
BEGIN;

-- Give every physical product its own retail barcode.
ALTER TABLE product_units
ADD COLUMN retail_barcode TEXT;

-- Backfill barcodes for products generated before this migration.
UPDATE product_units
SET retail_barcode =
    'VMR-' || UPPER(REPLACE(gen_random_uuid()::TEXT, '-', ''))
WHERE retail_barcode IS NULL;

-- Every product must have a barcode.
ALTER TABLE product_units
ALTER COLUMN retail_barcode SET NOT NULL;

-- Prevent two product units from sharing a retail barcode.
ALTER TABLE product_units
ADD CONSTRAINT product_units_retail_barcode_unique
UNIQUE (retail_barcode);

COMMIT;

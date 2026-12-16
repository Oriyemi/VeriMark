
BEGIN;

ALTER TABLE retail_sale_items
ADD COLUMN product_unit_id TEXT;

ALTER TABLE retail_sale_items
ADD CONSTRAINT retail_sale_items_product_unit_fk
FOREIGN KEY (product_unit_id)
REFERENCES product_units(id)
ON DELETE RESTRICT;

CREATE UNIQUE INDEX retail_sale_items_product_unit_unique
ON retail_sale_items(product_unit_id)
WHERE product_unit_id IS NOT NULL;

ALTER TABLE retail_sale_items
ADD CONSTRAINT retail_sale_items_product_unit_quantity_check
CHECK (
    product_unit_id IS NULL OR quantity = 1
);

COMMIT;

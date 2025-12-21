-- Migration: Add variant_id to product_images table to support variant-specific images
-- This allows each product variant to have its own set of images

-- Add variant_id column (nullable to support backward compatibility)
ALTER TABLE product_images 
ADD COLUMN variant_id INTEGER NULL;

-- Add foreign key constraint
ALTER TABLE product_images 
ADD CONSTRAINT fk_product_images_variant 
FOREIGN KEY (variant_id) REFERENCES product_variants(variant_id) 
ON DELETE CASCADE;

-- Add index for better query performance
CREATE INDEX idx_product_images_variant_id ON product_images(variant_id);

-- Optional: Migrate existing images to variants if needed
-- This assumes each product's first variant gets the existing images
-- Uncomment and adjust if you want to migrate existing data:
/*
UPDATE product_images pi
SET variant_id = (
    SELECT pv.variant_id 
    FROM product_variants pv 
    WHERE pv.product_id = pi.product_id 
    ORDER BY pv.variant_id 
    LIMIT 1
)
WHERE variant_id IS NULL;
*/


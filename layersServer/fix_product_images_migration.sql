-- Migration script to fix product_images table
-- This script handles the case where product_id column needs to be added as NOT NULL
-- but existing rows have null values

-- Step 1: Check if product_id column exists
DO $$
BEGIN
    -- If column doesn't exist, add it as nullable first
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'product_images' AND column_name = 'product_id'
    ) THEN
        ALTER TABLE product_images ADD COLUMN product_id INTEGER;
        RAISE NOTICE 'Added product_id column as nullable';
    END IF;
END $$;

-- Step 2: Delete orphaned rows (rows with null product_id)
DELETE FROM product_images WHERE product_id IS NULL;

-- Step 3: If there are still rows without product_id, you may need to link them manually
-- For now, we'll delete them to allow the NOT NULL constraint
-- Uncomment the line below if you want to keep orphaned rows (not recommended)
-- UPDATE product_images SET product_id = (SELECT MIN(product_id) FROM products) WHERE product_id IS NULL;

-- Step 4: Make the column NOT NULL
DO $$
BEGIN
    -- Check if column is already NOT NULL
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'product_images' 
        AND column_name = 'product_id' 
        AND is_nullable = 'YES'
    ) THEN
        ALTER TABLE product_images ALTER COLUMN product_id SET NOT NULL;
        RAISE NOTICE 'Set product_id to NOT NULL';
    END IF;
END $$;

-- Step 5: Add foreign key constraint if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'fk_product_images_product'
    ) THEN
        ALTER TABLE product_images 
        ADD CONSTRAINT fk_product_images_product 
        FOREIGN KEY (product_id) REFERENCES products(product_id);
        RAISE NOTICE 'Added foreign key constraint';
    END IF;
END $$;

-- Verification: Check the final state
SELECT 
    column_name, 
    data_type, 
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'product_images' 
AND column_name = 'product_id';


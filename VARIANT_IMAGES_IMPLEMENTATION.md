# Variant-Specific Images Implementation

## Overview
This implementation allows each product variant to have its own set of images. When a user selects a variant (size/color), they see images specific to that variant.

## Database Changes

### Migration Script
Run the SQL script: `layersServer/src/main/resources/db/migration/add_variant_images.sql`

This script:
- Adds `variant_id` column to `product_images` table (nullable for backward compatibility)
- Adds foreign key constraint
- Creates index for performance

## Backend Changes

### 1. Model Updates
- **ProductImage.java**: Added `variant` relationship (ManyToOne, nullable)
- **ProductVariant.java**: Added `images` relationship (OneToMany)

### 2. Repository Updates
- **ProductImageRepository.java**: Added methods:
  - `findByVariantVariantId()` - Get images for a specific variant
  - `findByProductProductIdAndVariantIsNull()` - Get product-level images
  - `deleteByVariantVariantId()` - Delete variant images
  - `deleteByProductProductIdAndVariantIsNull()` - Delete product-level images

### 3. DTO Updates
- **ProductVariantRequest.java**: Added `imageUrls` field (List<String>)

### 4. Service Updates
- **AdminService.java**:
  - `createProduct()`: Creates variant-specific images when provided
  - `updateProduct()`: Updates variant images when variants are updated
- **ProductService.java**:
  - `getProductWithDetails()`: Loads variant images for each variant

## Frontend Changes

### 1. Admin Panel - ProductManagement
- Added image input fields for each variant
- Each variant can have multiple images
- Variant images are sent in the `imageUrls` field of each variant

### 2. Product Details Page
- Automatically shows variant-specific images when variant is selected
- Falls back to product-level images if variant has no images
- Updates images when user changes variant selection

## How to Use

### Adding Products with Variant Images (Admin Panel)
1. Go to Admin Dashboard → Products
2. Click "Add Product"
3. Fill in product details
4. For each variant:
   - Enter Size, Color, Price, Stock
   - Click "Add Image" under the variant
   - Enter image URLs (one per field)
   - Add more images as needed
5. Submit the form

### Viewing Variant Images (Customer)
1. Navigate to a product page
2. Select a variant (size)
3. Images automatically update to show variant-specific images
4. If variant has no images, product-level images are shown

## Database Schema

```sql
-- product_images table structure
image_id (PK)
product_id (FK, NOT NULL)
variant_id (FK, NULLABLE) -- NEW
image_url (TEXT, NOT NULL)
is_primary (BOOLEAN)
created_at (TIMESTAMP)
```

## API Changes

### ProductVariantRequest
```json
{
  "size": "M",
  "color": "Blue",
  "price": 1999.00,
  "stock": 50,
  "imageUrls": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.jpg"
  ]
}
```

## Testing Checklist

1. ✅ Create product with variant images
2. ✅ Update product with variant images
3. ✅ View product and select different variants
4. ✅ Verify images change based on variant
5. ✅ Verify fallback to product images when variant has no images
6. ✅ Test with multiple variants, each with different images


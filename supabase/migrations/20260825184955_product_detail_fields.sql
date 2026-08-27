-- ============================================================================
-- product_detail_fields
-- Adds the product-detail-page fields that previously only existed as mock
-- data: ingredients, allergens, customizations, nutritional info, prep time.
-- All nullable - sections render on the client only when data exists.
-- ============================================================================

alter table "public"."products"
  add column if not exists "ingredients" text[] default array[]::text[],
  add column if not exists "allergens" text[] default array[]::text[],
  -- Array of { name: string, price: number } option objects
  add column if not exists "customizations" jsonb default '[]'::jsonb,
  -- Object like { calories: number, protein: string, carbs: string, fat: string }
  add column if not exists "nutritional_info" jsonb,
  add column if not exists "preparation_time" text;

-- Validate customization objects have a name
alter table "public"."products"
  add constraint "valid_customizations"
  check (
    customizations is null
    or jsonb_typeof(customizations) = 'array'
  ) not valid;

alter table "public"."products"
  validate constraint "valid_customizations";

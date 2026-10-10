-- Clamp pre-existing outliers so the CHECK constraint can be added.
UPDATE public.products
SET price = 999999.99
WHERE price > 999999.99;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'valid_price_upper_bound'
      AND conrelid = 'public.products'::regclass
  ) THEN
    ALTER TABLE public.products
      ADD CONSTRAINT valid_price_upper_bound CHECK (price <= 999999.99);
  END IF;
END $$;

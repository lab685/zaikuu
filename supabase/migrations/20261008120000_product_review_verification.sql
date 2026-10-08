ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS is_verified_purchase boolean NOT NULL DEFAULT false;

UPDATE public.reviews
SET is_verified_purchase = true
WHERE product_id IS NOT NULL
  AND is_verified_purchase = false
  AND EXISTS (
    SELECT 1
    FROM public.order_items oi
    WHERE oi.order_id = reviews.order_id
      AND oi.product_id = reviews.product_id
  );

CREATE OR REPLACE FUNCTION public.set_review_verified_purchase()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.product_id IS NULL THEN
    NEW.is_verified_purchase := false;
  ELSE
    NEW.is_verified_purchase := EXISTS (
      SELECT 1
      FROM public.order_items
      WHERE order_id = NEW.order_id
        AND product_id = NEW.product_id
    );
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_review_verified_purchase() FROM PUBLIC, anon, authenticated, service_role;

DROP TRIGGER IF EXISTS set_review_verified_purchase_trigger ON public.reviews;

CREATE TRIGGER set_review_verified_purchase_trigger
  BEFORE INSERT ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.set_review_verified_purchase();

CREATE UNIQUE INDEX IF NOT EXISTS uq_reviews_buyer_product
  ON public.reviews (buyer_id, product_id)
  WHERE product_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_reviews_product_verified_recent
  ON public.reviews (product_id, is_verified_purchase DESC, created_at DESC);

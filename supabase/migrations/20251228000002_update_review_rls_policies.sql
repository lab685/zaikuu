-- Update RLS policy to allow store reviews (without order_id requirement)
-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Buyers can create reviews for delivered orders" ON public.reviews;

-- Create new policy that allows:
-- 1. Product reviews (with order_id and product_id) for delivered orders
-- 2. Store reviews (with store_id, no order_id required)
CREATE POLICY "Users can create product and store reviews"
ON public.reviews
AS PERMISSIVE
FOR INSERT
TO authenticated
WITH CHECK (
  -- User must be the buyer
  buyer_id = auth.uid()
  AND
  (
    -- CASE 1: Product review - must have delivered order
    (
      product_id IS NOT NULL
      AND order_id IS NOT NULL
      AND store_id IS NULL
      AND EXISTS (
        SELECT 1
        FROM public.orders
        WHERE orders.id = reviews.order_id
          AND orders.buyer_id = auth.uid()
          AND orders.order_status = 4  -- Delivered
      )
    )
    OR
    -- CASE 2: Store review - no order required, just needs to be authenticated
    (
      store_id IS NOT NULL
      AND product_id IS NULL
      AND EXISTS (
        SELECT 1
        FROM public.stores
        WHERE stores.id = reviews.store_id
      )
    )
  )
);

-- Add comment explaining the policy
COMMENT ON POLICY "Users can create product and store reviews" ON public.reviews IS
  'Allows authenticated users to create two types of reviews:
   1. Product reviews: Requires a delivered order (order_status = 4)
   2. Store reviews: No order required, user can review any store';

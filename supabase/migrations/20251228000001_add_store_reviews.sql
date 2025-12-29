-- Add store_id column to reviews table to support store reviews
-- This allows reviews to be for either products OR stores

-- Add store_id column with foreign key to stores table
ALTER TABLE public.reviews 
ADD COLUMN store_id uuid REFERENCES public.stores(id) ON DELETE CASCADE;

-- Create index for performance when fetching store reviews
CREATE INDEX idx_reviews_store_id ON public.reviews(store_id);

-- Add index for product reviews (if not exists)
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);

-- Add index for buyer reviews
CREATE INDEX IF NOT EXISTS idx_reviews_buyer_id ON public.reviews(buyer_id);

-- Add constraint to ensure a review is either for a product OR a store (not both, not neither)
ALTER TABLE public.reviews 
ADD CONSTRAINT review_target_type 
CHECK (
  (product_id IS NOT NULL AND store_id IS NULL) OR  -- Product review (linked to order)
  (product_id IS NULL AND store_id IS NOT NULL)     -- Store review (standalone)
);

-- Update the valid_rating constraint comment for clarity
COMMENT ON CONSTRAINT valid_rating ON public.reviews IS 
  'Rating must be between 0 and 10 (0-10 scale)';

-- Add comment on store_id column
COMMENT ON COLUMN public.reviews.store_id IS 
  'Reference to store being reviewed. Mutually exclusive with product_id - a review is either for a product or a store.';

-- Add comment on product_id column  
COMMENT ON COLUMN public.reviews.product_id IS 
  'Reference to product being reviewed. Mutually exclusive with store_id - a review is either for a product or a store. Product reviews must be linked to an order.';

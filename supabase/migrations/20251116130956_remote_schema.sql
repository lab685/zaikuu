create extension if not exists "pg_cron" with schema "pg_catalog";


  create table "public"."admin_support_tickets" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "subject" text not null,
    "description" text,
    "status" integer default 0,
    "priority" integer default 1,
    "category" integer not null,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."admin_support_tickets" enable row level security;


  create table "public"."cart_baskets" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "store_id" uuid,
    "status" integer default 0,
    "subtotal" numeric(10,2) default 0,
    "delivery_fee" numeric(10,2) default 0,
    "tax_amount" numeric(10,2) default 0,
    "total_amount" numeric(10,2) default 0,
    "delivery_address_id" uuid,
    "custom_instructions" text,
    "expires_at" timestamp with time zone default (now() + '7 days'::interval),
    "last_activity_at" timestamp with time zone default now(),
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."cart_baskets" enable row level security;


  create table "public"."cart_items" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "cart_id" uuid,
    "product_id" uuid,
    "quantity" integer not null,
    "unit_price" numeric(10,2) not null,
    "discounted_price" numeric(10,2),
    "item_total" numeric(10,2) generated always as (((quantity)::numeric * COALESCE(discounted_price, unit_price))) stored,
    "special_instructions" text,
    "added_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."cart_items" enable row level security;


  create table "public"."chat_messages" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "room_id" uuid,
    "sender_id" uuid,
    "sender_type" integer not null,
    "message" text not null,
    "message_type" integer not null,
    "image_url" text,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."chat_messages" enable row level security;


  create table "public"."chat_rooms" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "order_id" uuid,
    "student_id" uuid,
    "vendor_id" uuid,
    "is_active" boolean default true,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."chat_rooms" enable row level security;


  create table "public"."delivery_addresses" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "address_name" text not null,
    "full_address" text not null,
    "latitude" numeric(10,8),
    "longitude" numeric(11,8),
    "is_default" boolean default false,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."delivery_addresses" enable row level security;


  create table "public"."notification_preferences" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "push_notifications" boolean default true,
    "email_notifications" boolean default true,
    "order_updates" boolean default true,
    "new_orders" boolean default true,
    "chat_messages" boolean default true,
    "system_announcements" boolean default true,
    "store_updates" boolean default true,
    "payment_updates" boolean default true,
    "sound_enabled" boolean default true,
    "vibration_enabled" boolean default true,
    "quiet_hours_enabled" boolean default false,
    "quiet_hours_start" time without time zone,
    "quiet_hours_end" time without time zone,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."notification_preferences" enable row level security;


  create table "public"."notifications" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "type" integer not null,
    "title" text not null,
    "body" text not null,
    "data" jsonb,
    "status" integer default 0,
    "read_at" timestamp with time zone,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."notifications" enable row level security;


  create table "public"."order_items" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "order_id" uuid,
    "product_id" uuid,
    "quantity" integer not null,
    "unit_price" numeric(10,2) not null,
    "item_total" numeric(10,2) generated always as (((quantity)::numeric * unit_price)) stored,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."order_items" enable row level security;


  create table "public"."order_status_history" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "order_id" uuid,
    "status" integer not null,
    "notes" text,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."order_status_history" enable row level security;


  create table "public"."orders" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "buyer_id" uuid,
    "seller_id" uuid,
    "store_id" uuid,
    "delivery_address_id" uuid,
    "subtotal" numeric(10,2) not null,
    "delivery_fee" numeric(10,2) default 0,
    "tax_amount" numeric(10,2) default 0,
    "total_amount" numeric(10,2) not null,
    "custom_instructions" text,
    "order_status" integer default 0,
    "rejection_reason" text,
    "estimated_delivery_time" timestamp with time zone,
    "actual_delivery_time" timestamp with time zone,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."orders" enable row level security;


  create table "public"."products" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid,
    "name" text not null,
    "description" text,
    "category" integer,
    "product_images" text[] default ARRAY[]::text[],
    "price" numeric(10,2) not null,
    "discount_percentage" numeric(5,2) default 0,
    "discounted_price" numeric(10,2) generated always as ((price * ((1)::numeric - (discount_percentage / (100)::numeric)))) stored,
    "trending_score" integer default 0,
    "is_promoted" boolean default false,
    "is_available" boolean default true,
    "is_active" boolean default true,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."products" enable row level security;


  create table "public"."profiles" (
    "id" uuid not null,
    "user_id" uuid not null,
    "email" text not null,
    "user_type" integer not null,
    "status" integer default 0,
    "first_name" text,
    "last_name" text,
    "phone_no" text,
    "profile_image" text,
    "is_email_verified" boolean default false,
    "is_active" boolean default true,
    "vendor_business_name" text,
    "vendor_license_number" text,
    "last_login_at" timestamp with time zone,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."profiles" enable row level security;


  create table "public"."push_notification_tokens" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "token" text not null,
    "platform" text not null,
    "is_active" boolean default true,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."push_notification_tokens" enable row level security;


  create table "public"."reviews" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "order_id" uuid,
    "product_id" uuid,
    "buyer_id" uuid,
    "seller_id" uuid,
    "rating" integer not null,
    "review_text" text,
    "seller_response" text,
    "helpful_votes" integer default 0,
    "is_active" boolean default true,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."reviews" enable row level security;


  create table "public"."special_deals" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "store_id" uuid,
    "product_id" uuid,
    "deal_title" text not null,
    "deal_description" text,
    "original_price" numeric(10,2) not null,
    "special_price" numeric(10,2) not null,
    "discount_percentage" numeric(5,2) generated always as ((((original_price - special_price) / original_price) * (100)::numeric)) stored,
    "start_date" timestamp with time zone not null,
    "end_date" timestamp with time zone not null,
    "is_active" boolean default true,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."special_deals" enable row level security;


  create table "public"."stores" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "name" text not null,
    "description" text,
    "address" text not null,
    "latitude" numeric(10,8),
    "longitude" numeric(11,8),
    "social_links" jsonb default '[]'::jsonb,
    "category" integer not null,
    "opening_time" time without time zone not null,
    "closing_time" time without time zone not null,
    "active_days" integer[] default ARRAY[]::integer[],
    "store_images" text[] default ARRAY[]::text[],
    "average_rating" numeric(3,2) default 0.0,
    "total_reviews" integer default 0,
    "is_verified" boolean default false,
    "is_active" boolean default true,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."stores" enable row level security;


  create table "public"."support_messages" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "ticket_id" uuid,
    "sender_id" uuid,
    "sender_type" integer not null,
    "message" text not null,
    "attachments" text[],
    "created_at" timestamp with time zone default now()
      );


alter table "public"."support_messages" enable row level security;


  create table "public"."user_favorites" (
    "id" uuid not null default extensions.uuid_generate_v4(),
    "user_id" uuid,
    "store_id" uuid,
    "product_id" uuid,
    "created_at" timestamp with time zone default now()
      );


alter table "public"."user_favorites" enable row level security;


  create table "public"."users" (
    "id" uuid not null,
    "user_id" uuid not null,
    "email" text not null,
    "user_type" integer not null,
    "status" integer default 0,
    "first_name" text,
    "last_name" text,
    "phone_no" text,
    "profile_image" text,
    "is_email_verified" boolean default false,
    "is_active" boolean default true,
    "student_id" text,
    "vendor_business_name" text,
    "vendor_license_number" text,
    "last_login_at" timestamp with time zone,
    "email_verified_at" timestamp with time zone,
    "phone_verified_at" timestamp with time zone,
    "google_id" text,
    "google_access_token" text,
    "google_refresh_token" text,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
      );


alter table "public"."users" enable row level security;

CREATE UNIQUE INDEX admin_support_tickets_pkey ON public.admin_support_tickets USING btree (id);

CREATE UNIQUE INDEX cart_baskets_pkey ON public.cart_baskets USING btree (id);

CREATE UNIQUE INDEX cart_items_cart_id_product_id_key ON public.cart_items USING btree (cart_id, product_id);

CREATE UNIQUE INDEX cart_items_pkey ON public.cart_items USING btree (id);

CREATE UNIQUE INDEX chat_messages_pkey ON public.chat_messages USING btree (id);

CREATE UNIQUE INDEX chat_rooms_order_id_key ON public.chat_rooms USING btree (order_id);

CREATE UNIQUE INDEX chat_rooms_pkey ON public.chat_rooms USING btree (id);

CREATE UNIQUE INDEX delivery_addresses_pkey ON public.delivery_addresses USING btree (id);

CREATE INDEX idx_cart_baskets_expires_at ON public.cart_baskets USING btree (expires_at);

CREATE INDEX idx_cart_baskets_last_activity ON public.cart_baskets USING btree (last_activity_at);

CREATE INDEX idx_cart_baskets_status ON public.cart_baskets USING btree (status);

CREATE INDEX idx_cart_baskets_store_id ON public.cart_baskets USING btree (store_id);

CREATE INDEX idx_cart_baskets_user_id ON public.cart_baskets USING btree (user_id);

CREATE INDEX idx_cart_items_cart_id ON public.cart_items USING btree (cart_id);

CREATE INDEX idx_cart_items_product_id ON public.cart_items USING btree (product_id);

CREATE INDEX idx_delivery_addresses_user_id ON public.delivery_addresses USING btree (user_id);

CREATE INDEX idx_orders_buyer_id ON public.orders USING btree (buyer_id);

CREATE INDEX idx_orders_seller_id ON public.orders USING btree (seller_id);

CREATE INDEX idx_orders_status ON public.orders USING btree (order_status);

CREATE INDEX idx_products_active ON public.products USING btree (is_active, is_available);

CREATE INDEX idx_products_category ON public.products USING btree (category);

CREATE INDEX idx_products_store_id ON public.products USING btree (store_id);

CREATE INDEX idx_profiles_email ON public.users USING btree (email);

CREATE INDEX idx_profiles_user_type ON public.users USING btree (user_type);

CREATE INDEX idx_stores_active ON public.stores USING btree (is_active);

CREATE INDEX idx_stores_category ON public.stores USING btree (category);

CREATE INDEX idx_stores_location ON public.stores USING btree (latitude, longitude);

CREATE INDEX idx_stores_user_id ON public.stores USING btree (user_id);

CREATE UNIQUE INDEX notification_preferences_pkey ON public.notification_preferences USING btree (id);

CREATE UNIQUE INDEX notification_preferences_user_id_key ON public.notification_preferences USING btree (user_id);

CREATE UNIQUE INDEX notifications_pkey ON public.notifications USING btree (id);

CREATE UNIQUE INDEX order_items_pkey ON public.order_items USING btree (id);

CREATE UNIQUE INDEX order_status_history_pkey ON public.order_status_history USING btree (id);

CREATE UNIQUE INDEX orders_pkey ON public.orders USING btree (id);

CREATE UNIQUE INDEX products_pkey ON public.products USING btree (id);

CREATE INDEX profiles_email_idx ON public.profiles USING btree (email);

CREATE UNIQUE INDEX profiles_email_key ON public.users USING btree (email);

CREATE UNIQUE INDEX profiles_email_key1 ON public.profiles USING btree (email);

CREATE UNIQUE INDEX profiles_pkey ON public.users USING btree (id);

CREATE UNIQUE INDEX profiles_pkey1 ON public.profiles USING btree (id);

CREATE INDEX profiles_user_type_idx ON public.profiles USING btree (user_type);

CREATE UNIQUE INDEX push_notification_tokens_pkey ON public.push_notification_tokens USING btree (id);

CREATE UNIQUE INDEX push_notification_tokens_token_key ON public.push_notification_tokens USING btree (token);

CREATE UNIQUE INDEX reviews_pkey ON public.reviews USING btree (id);

CREATE UNIQUE INDEX special_deals_pkey ON public.special_deals USING btree (id);

CREATE UNIQUE INDEX stores_id_key ON public.stores USING btree (id);

CREATE UNIQUE INDEX stores_pkey ON public.stores USING btree (id);

CREATE UNIQUE INDEX support_messages_pkey ON public.support_messages USING btree (id);

CREATE UNIQUE INDEX user_favorites_pkey ON public.user_favorites USING btree (id);

CREATE UNIQUE INDEX ux_user_product_fav ON public.user_favorites USING btree (user_id, product_id) WHERE (product_id IS NOT NULL);

CREATE UNIQUE INDEX ux_user_store_fav ON public.user_favorites USING btree (user_id, store_id) WHERE (store_id IS NOT NULL);

alter table "public"."admin_support_tickets" add constraint "admin_support_tickets_pkey" PRIMARY KEY using index "admin_support_tickets_pkey";

alter table "public"."cart_baskets" add constraint "cart_baskets_pkey" PRIMARY KEY using index "cart_baskets_pkey";

alter table "public"."cart_items" add constraint "cart_items_pkey" PRIMARY KEY using index "cart_items_pkey";

alter table "public"."chat_messages" add constraint "chat_messages_pkey" PRIMARY KEY using index "chat_messages_pkey";

alter table "public"."chat_rooms" add constraint "chat_rooms_pkey" PRIMARY KEY using index "chat_rooms_pkey";

alter table "public"."delivery_addresses" add constraint "delivery_addresses_pkey" PRIMARY KEY using index "delivery_addresses_pkey";

alter table "public"."notification_preferences" add constraint "notification_preferences_pkey" PRIMARY KEY using index "notification_preferences_pkey";

alter table "public"."notifications" add constraint "notifications_pkey" PRIMARY KEY using index "notifications_pkey";

alter table "public"."order_items" add constraint "order_items_pkey" PRIMARY KEY using index "order_items_pkey";

alter table "public"."order_status_history" add constraint "order_status_history_pkey" PRIMARY KEY using index "order_status_history_pkey";

alter table "public"."orders" add constraint "orders_pkey" PRIMARY KEY using index "orders_pkey";

alter table "public"."products" add constraint "products_pkey" PRIMARY KEY using index "products_pkey";

alter table "public"."profiles" add constraint "profiles_pkey1" PRIMARY KEY using index "profiles_pkey1";

alter table "public"."push_notification_tokens" add constraint "push_notification_tokens_pkey" PRIMARY KEY using index "push_notification_tokens_pkey";

alter table "public"."reviews" add constraint "reviews_pkey" PRIMARY KEY using index "reviews_pkey";

alter table "public"."special_deals" add constraint "special_deals_pkey" PRIMARY KEY using index "special_deals_pkey";

alter table "public"."stores" add constraint "stores_pkey" PRIMARY KEY using index "stores_pkey";

alter table "public"."support_messages" add constraint "support_messages_pkey" PRIMARY KEY using index "support_messages_pkey";

alter table "public"."user_favorites" add constraint "user_favorites_pkey" PRIMARY KEY using index "user_favorites_pkey";

alter table "public"."users" add constraint "profiles_pkey" PRIMARY KEY using index "profiles_pkey";

alter table "public"."admin_support_tickets" add constraint "admin_support_tickets_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."admin_support_tickets" validate constraint "admin_support_tickets_user_id_fkey";

alter table "public"."cart_baskets" add constraint "cart_baskets_delivery_address_id_fkey" FOREIGN KEY (delivery_address_id) REFERENCES public.delivery_addresses(id) ON DELETE SET NULL not valid;

alter table "public"."cart_baskets" validate constraint "cart_baskets_delivery_address_id_fkey";

alter table "public"."cart_baskets" add constraint "cart_baskets_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."cart_baskets" validate constraint "cart_baskets_store_id_fkey";

alter table "public"."cart_baskets" add constraint "cart_baskets_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE not valid;

alter table "public"."cart_baskets" validate constraint "cart_baskets_user_id_fkey";

alter table "public"."cart_baskets" add constraint "valid_amounts" CHECK (((subtotal >= (0)::numeric) AND (delivery_fee >= (0)::numeric) AND (tax_amount >= (0)::numeric) AND (total_amount >= (0)::numeric))) not valid;

alter table "public"."cart_baskets" validate constraint "valid_amounts";

alter table "public"."cart_baskets" add constraint "valid_cart_status" CHECK (((status >= 0) AND (status <= 3))) not valid;

alter table "public"."cart_baskets" validate constraint "valid_cart_status";

alter table "public"."cart_baskets" add constraint "valid_expiry" CHECK ((expires_at > created_at)) not valid;

alter table "public"."cart_baskets" validate constraint "valid_expiry";

alter table "public"."cart_items" add constraint "cart_items_cart_id_fkey" FOREIGN KEY (cart_id) REFERENCES public.cart_baskets(id) ON DELETE CASCADE not valid;

alter table "public"."cart_items" validate constraint "cart_items_cart_id_fkey";

alter table "public"."cart_items" add constraint "cart_items_cart_id_product_id_key" UNIQUE using index "cart_items_cart_id_product_id_key";

alter table "public"."cart_items" add constraint "cart_items_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE not valid;

alter table "public"."cart_items" validate constraint "cart_items_product_id_fkey";

alter table "public"."cart_items" add constraint "valid_discounted_price" CHECK (((discounted_price IS NULL) OR (discounted_price > (0)::numeric))) not valid;

alter table "public"."cart_items" validate constraint "valid_discounted_price";

alter table "public"."cart_items" add constraint "valid_quantity" CHECK ((quantity > 0)) not valid;

alter table "public"."cart_items" validate constraint "valid_quantity";

alter table "public"."cart_items" add constraint "valid_unit_price" CHECK ((unit_price > (0)::numeric)) not valid;

alter table "public"."cart_items" validate constraint "valid_unit_price";

alter table "public"."chat_messages" add constraint "chat_messages_room_id_fkey" FOREIGN KEY (room_id) REFERENCES public.chat_rooms(id) ON DELETE CASCADE not valid;

alter table "public"."chat_messages" validate constraint "chat_messages_room_id_fkey";

alter table "public"."chat_messages" add constraint "chat_messages_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."chat_messages" validate constraint "chat_messages_sender_id_fkey";

alter table "public"."chat_rooms" add constraint "chat_rooms_order_id_fkey" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE not valid;

alter table "public"."chat_rooms" validate constraint "chat_rooms_order_id_fkey";

alter table "public"."chat_rooms" add constraint "chat_rooms_order_id_key" UNIQUE using index "chat_rooms_order_id_key";

alter table "public"."chat_rooms" add constraint "chat_rooms_student_id_fkey" FOREIGN KEY (student_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."chat_rooms" validate constraint "chat_rooms_student_id_fkey";

alter table "public"."chat_rooms" add constraint "chat_rooms_vendor_id_fkey" FOREIGN KEY (vendor_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."chat_rooms" validate constraint "chat_rooms_vendor_id_fkey";

alter table "public"."delivery_addresses" add constraint "delivery_addresses_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."delivery_addresses" validate constraint "delivery_addresses_user_id_fkey";

alter table "public"."notification_preferences" add constraint "notification_preferences_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."notification_preferences" validate constraint "notification_preferences_user_id_fkey";

alter table "public"."notification_preferences" add constraint "notification_preferences_user_id_key" UNIQUE using index "notification_preferences_user_id_key";

alter table "public"."notifications" add constraint "notifications_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."notifications" validate constraint "notifications_user_id_fkey";

alter table "public"."order_items" add constraint "order_items_order_id_fkey" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE not valid;

alter table "public"."order_items" validate constraint "order_items_order_id_fkey";

alter table "public"."order_items" add constraint "order_items_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE not valid;

alter table "public"."order_items" validate constraint "order_items_product_id_fkey";

alter table "public"."order_items" add constraint "valid_quantity" CHECK ((quantity > 0)) not valid;

alter table "public"."order_items" validate constraint "valid_quantity";

alter table "public"."order_items" add constraint "valid_unit_price" CHECK ((unit_price > (0)::numeric)) not valid;

alter table "public"."order_items" validate constraint "valid_unit_price";

alter table "public"."order_status_history" add constraint "order_status_history_order_id_fkey" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE not valid;

alter table "public"."order_status_history" validate constraint "order_status_history_order_id_fkey";

alter table "public"."orders" add constraint "orders_buyer_id_fkey" FOREIGN KEY (buyer_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."orders" validate constraint "orders_buyer_id_fkey";

alter table "public"."orders" add constraint "orders_delivery_address_id_fkey" FOREIGN KEY (delivery_address_id) REFERENCES public.delivery_addresses(id) not valid;

alter table "public"."orders" validate constraint "orders_delivery_address_id_fkey";

alter table "public"."orders" add constraint "orders_seller_id_fkey" FOREIGN KEY (seller_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."orders" validate constraint "orders_seller_id_fkey";

alter table "public"."orders" add constraint "orders_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."orders" validate constraint "orders_store_id_fkey";

alter table "public"."orders" add constraint "valid_amounts" CHECK (((subtotal > (0)::numeric) AND (delivery_fee >= (0)::numeric) AND (tax_amount >= (0)::numeric) AND (total_amount > (0)::numeric))) not valid;

alter table "public"."orders" validate constraint "valid_amounts";

alter table "public"."products" add constraint "products_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."products" validate constraint "products_store_id_fkey";

alter table "public"."products" add constraint "valid_discount" CHECK (((discount_percentage >= (0)::numeric) AND (discount_percentage <= (100)::numeric))) not valid;

alter table "public"."products" validate constraint "valid_discount";

alter table "public"."products" add constraint "valid_price" CHECK ((price > (0)::numeric)) not valid;

alter table "public"."products" validate constraint "valid_price";

alter table "public"."profiles" add constraint "profiles_email_key1" UNIQUE using index "profiles_email_key1";

alter table "public"."profiles" add constraint "profiles_id_fkey1" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."profiles" validate constraint "profiles_id_fkey1";

alter table "public"."profiles" add constraint "profiles_id_user_id_match" CHECK ((id = user_id)) not valid;

alter table "public"."profiles" validate constraint "profiles_id_user_id_match";

alter table "public"."profiles" add constraint "profiles_user_id_fkey1" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."profiles" validate constraint "profiles_user_id_fkey1";

alter table "public"."push_notification_tokens" add constraint "push_notification_tokens_token_key" UNIQUE using index "push_notification_tokens_token_key";

alter table "public"."push_notification_tokens" add constraint "push_notification_tokens_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."push_notification_tokens" validate constraint "push_notification_tokens_user_id_fkey";

alter table "public"."reviews" add constraint "reviews_buyer_id_fkey" FOREIGN KEY (buyer_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."reviews" validate constraint "reviews_buyer_id_fkey";

alter table "public"."reviews" add constraint "reviews_order_id_fkey" FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE not valid;

alter table "public"."reviews" validate constraint "reviews_order_id_fkey";

alter table "public"."reviews" add constraint "reviews_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE not valid;

alter table "public"."reviews" validate constraint "reviews_product_id_fkey";

alter table "public"."reviews" add constraint "reviews_seller_id_fkey" FOREIGN KEY (seller_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."reviews" validate constraint "reviews_seller_id_fkey";

alter table "public"."reviews" add constraint "valid_helpful_votes" CHECK ((helpful_votes >= 0)) not valid;

alter table "public"."reviews" validate constraint "valid_helpful_votes";

alter table "public"."reviews" add constraint "valid_rating" CHECK (((rating >= 0) AND (rating <= 10))) not valid;

alter table "public"."reviews" validate constraint "valid_rating";

alter table "public"."special_deals" add constraint "special_deals_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE not valid;

alter table "public"."special_deals" validate constraint "special_deals_product_id_fkey";

alter table "public"."special_deals" add constraint "special_deals_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."special_deals" validate constraint "special_deals_store_id_fkey";

alter table "public"."special_deals" add constraint "valid_deal_dates" CHECK ((start_date < end_date)) not valid;

alter table "public"."special_deals" validate constraint "valid_deal_dates";

alter table "public"."special_deals" add constraint "valid_original_price" CHECK ((original_price > (0)::numeric)) not valid;

alter table "public"."special_deals" validate constraint "valid_original_price";

alter table "public"."special_deals" add constraint "valid_special_price" CHECK ((special_price > (0)::numeric)) not valid;

alter table "public"."special_deals" validate constraint "valid_special_price";

alter table "public"."stores" add constraint "stores_id_key" UNIQUE using index "stores_id_key";

alter table "public"."stores" add constraint "stores_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."stores" validate constraint "stores_user_id_fkey";

alter table "public"."stores" add constraint "valid_rating" CHECK (((average_rating >= (0)::numeric) AND (average_rating <= (5)::numeric))) not valid;

alter table "public"."stores" validate constraint "valid_rating";

alter table "public"."stores" add constraint "valid_time" CHECK ((opening_time <> closing_time)) not valid;

alter table "public"."stores" validate constraint "valid_time";

alter table "public"."support_messages" add constraint "support_messages_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."support_messages" validate constraint "support_messages_sender_id_fkey";

alter table "public"."support_messages" add constraint "support_messages_ticket_id_fkey" FOREIGN KEY (ticket_id) REFERENCES public.admin_support_tickets(id) ON DELETE CASCADE not valid;

alter table "public"."support_messages" validate constraint "support_messages_ticket_id_fkey";

alter table "public"."user_favorites" add constraint "store_or_product" CHECK ((((store_id IS NOT NULL) AND (product_id IS NULL)) OR ((store_id IS NULL) AND (product_id IS NOT NULL)))) not valid;

alter table "public"."user_favorites" validate constraint "store_or_product";

alter table "public"."user_favorites" add constraint "user_favorites_product_id_fkey" FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE not valid;

alter table "public"."user_favorites" validate constraint "user_favorites_product_id_fkey";

alter table "public"."user_favorites" add constraint "user_favorites_store_id_fkey" FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE not valid;

alter table "public"."user_favorites" validate constraint "user_favorites_store_id_fkey";

alter table "public"."user_favorites" add constraint "user_favorites_user_id_fkey" FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE not valid;

alter table "public"."user_favorites" validate constraint "user_favorites_user_id_fkey";

alter table "public"."users" add constraint "profiles_email_key" UNIQUE using index "profiles_email_key";

alter table "public"."users" add constraint "profiles_id_fkey" FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."users" validate constraint "profiles_id_fkey";

alter table "public"."users" add constraint "profiles_id_user_id_match" CHECK ((id = user_id)) not valid;

alter table "public"."users" validate constraint "profiles_id_user_id_match";

alter table "public"."users" add constraint "profiles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."users" validate constraint "profiles_user_id_fkey";

set check_function_bodies = off;

create or replace view "public"."cart_items_detailed" as  SELECT ci.id,
    ci.cart_id,
    ci.product_id,
    p.name AS product_name,
    p.product_images[1] AS product_image,
    p.category AS product_category,
    ci.quantity,
    ci.unit_price,
    ci.discounted_price,
    ci.item_total,
    ci.special_instructions,
    ci.added_at,
    ci.updated_at,
    p.is_available,
    p.is_active
   FROM (public.cart_items ci
     JOIN public.products p ON ((ci.product_id = p.id)));


create or replace view "public"."cart_summary" as  SELECT cb.id,
    cb.user_id,
    cb.store_id,
    s.name AS store_name,
    s.store_images[1] AS store_image,
    cb.status,
    cb.subtotal,
    cb.delivery_fee,
    cb.tax_amount,
    cb.total_amount,
    cb.delivery_address_id,
    da.address_name AS delivery_address_name,
    da.full_address AS delivery_address,
    count(ci.id) AS items_count,
    cb.expires_at,
    cb.last_activity_at,
    cb.created_at
   FROM (((public.cart_baskets cb
     JOIN public.stores s ON ((cb.store_id = s.id)))
     LEFT JOIN public.delivery_addresses da ON ((cb.delivery_address_id = da.id)))
     LEFT JOIN public.cart_items ci ON ((cb.id = ci.cart_id)))
  GROUP BY cb.id, s.name, s.store_images, da.address_name, da.full_address;


CREATE OR REPLACE FUNCTION public.cleanup_expired_carts()
 RETURNS void
 LANGUAGE plpgsql
AS $function$
BEGIN
    -- Mark expired active carts as expired
    UPDATE cart_baskets 
    SET status = 3 -- expired
    WHERE status = 0 -- active
    AND expires_at < NOW();
    
    -- Delete very old expired/abandoned carts (older than 30 days)
    DELETE FROM cart_baskets 
    WHERE status IN (1, 3) -- abandoned, expired
    AND updated_at < NOW() - INTERVAL '30 days';
END;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$BEGIN
  INSERT INTO public.users (id, user_id, email, user_type)
  VALUES (NEW.id, NEW.id, NEW.email, 0);
  -- ON CONFLICT (id) DO NOTHING;


  RETURN NEW;
EXCEPTION
  WHEN others THEN
    RAISE WARNING 'Failed to create profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;$function$
;

CREATE OR REPLACE FUNCTION public.merge_user_carts(p_user_id uuid, p_store_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
AS $function$
DECLARE
    primary_cart_id UUID;
    secondary_cart_id UUID;
    item_record RECORD;
BEGIN
    -- Find the most recent active cart for this user and store
    SELECT id INTO primary_cart_id
    FROM cart_baskets
    WHERE user_id = p_user_id 
    AND store_id = p_store_id 
    AND status = 0 -- active
    ORDER BY last_activity_at DESC
    LIMIT 1;
    
    -- If no active cart exists, create one
    IF primary_cart_id IS NULL THEN
        INSERT INTO cart_baskets (user_id, store_id, status)
        VALUES (p_user_id, p_store_id, 0) -- active
        RETURNING id INTO primary_cart_id;
    END IF;
    
    -- Move items from other active carts to the primary cart
    FOR secondary_cart_id IN 
        SELECT id FROM cart_baskets
        WHERE user_id = p_user_id 
        AND store_id = p_store_id 
        AND status = 0 -- active
        AND id != primary_cart_id
    LOOP
        -- Move items, handling duplicates by updating quantities
        FOR item_record IN 
            SELECT product_id, quantity, unit_price, discounted_price, special_instructions
            FROM cart_items 
            WHERE cart_id = secondary_cart_id
        LOOP
            INSERT INTO cart_items (cart_id, product_id, quantity, unit_price, discounted_price, special_instructions)
            VALUES (primary_cart_id, item_record.product_id, item_record.quantity, item_record.unit_price, item_record.discounted_price, item_record.special_instructions)
            ON CONFLICT (cart_id, product_id) 
            DO UPDATE SET 
                quantity = cart_items.quantity + EXCLUDED.quantity,
                unit_price = EXCLUDED.unit_price, -- Use latest price
                discounted_price = EXCLUDED.discounted_price,
                special_instructions = COALESCE(EXCLUDED.special_instructions, cart_items.special_instructions),
                updated_at = NOW();
        END LOOP;
        
        -- Mark the secondary cart as abandoned
        UPDATE cart_baskets SET status = 1 WHERE id = secondary_cart_id; -- abandoned
    END LOOP;
    
    RETURN primary_cart_id;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.orders_notifications_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
  pref_exists boolean;
  seller_allows boolean := true;
  buyer_allows boolean := true;
BEGIN
  -- On INSERT: notify the seller about new order if they allow new_orders
  IF TG_OP = 'INSERT' THEN
    IF NEW.seller_id IS NOT NULL THEN
      -- Check seller preferences: default to true if no row exists
      SELECT true INTO seller_allows
      FROM public.notification_preferences p
      WHERE p.user_id = NEW.seller_id
      AND coalesce(p.new_orders, true) = true
      LIMIT 1;

      IF seller_allows IS NULL THEN
        -- No pref row found, default allow
        seller_allows := true;
      END IF;

      IF seller_allows THEN
        INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
        VALUES (
          NEW.seller_id,
          1, -- 1 = New Order
          'New order received',
          'You have a new order: ' || NEW.id::text,
          jsonb_build_object('order_id', NEW.id, 'kind', 'new_order'),
          now()
        );
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  -- On UPDATE: notify buyer if order_status changed and buyer allows order_updates
  IF TG_OP = 'UPDATE' THEN
    IF (OLD.order_status IS DISTINCT FROM NEW.order_status) THEN
      IF NEW.buyer_id IS NOT NULL THEN
        -- Check buyer preferences: default to true if no row exists
        SELECT true INTO buyer_allows
        FROM public.notification_preferences p
        WHERE p.user_id = NEW.buyer_id
        AND coalesce(p.order_updates, true) = true
        LIMIT 1;

        IF buyer_allows IS NULL THEN
          buyer_allows := true;
        END IF;

        IF buyer_allows THEN
          INSERT INTO public.notifications (user_id, type, title, body, data, created_at)
          VALUES (
            NEW.buyer_id,
            2, -- 2 = Order Status Update
            'Order status updated',
            'Your order ' || NEW.id::text || ' status changed.',
            jsonb_build_object(
              'order_id', NEW.id,
              'old_status', OLD.order_status,
              'new_status', NEW.order_status,
              'kind', 'status_update'
            ),
            now()
          );
        END IF;
      END IF;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.sync_profiles_from_users()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
begin
  if (TG_OP = 'INSERT') then
    insert into public.profiles (id, user_id, email, user_type, status, first_name, last_name, phone_no, profile_image, is_email_verified, is_active, vendor_business_name, vendor_license_number, last_login_at, created_at, updated_at)
    values (NEW.id, NEW.user_id, NEW.email, NEW.user_type, NEW.status, NEW.first_name, NEW.last_name, NEW.phone_no, NEW.profile_image, NEW.is_email_verified, NEW.is_active, NEW.vendor_business_name, NEW.vendor_license_number, NEW.last_login_at, NEW.created_at, NEW.updated_at)
    on conflict (id) do update set
      user_id = EXCLUDED.user_id,
      email = EXCLUDED.email,
      user_type = EXCLUDED.user_type,
      status = EXCLUDED.status,
      first_name = EXCLUDED.first_name,
      last_name = EXCLUDED.last_name,
      phone_no = EXCLUDED.phone_no,
      profile_image = EXCLUDED.profile_image,
      is_email_verified = EXCLUDED.is_email_verified,
      is_active = EXCLUDED.is_active,
      vendor_business_name = EXCLUDED.vendor_business_name,
      vendor_license_number = EXCLUDED.vendor_license_number,
      last_login_at = EXCLUDED.last_login_at,
      updated_at = EXCLUDED.updated_at;
    return NEW;
  elsif (TG_OP = 'UPDATE') then
    update public.profiles set
      user_id = NEW.user_id,
      email = NEW.email,
      user_type = NEW.user_type,
      status = NEW.status,
      first_name = NEW.first_name,
      last_name = NEW.last_name,
      phone_no = NEW.phone_no,
      profile_image = NEW.profile_image,
      is_email_verified = NEW.is_email_verified,
      is_active = NEW.is_active,
      vendor_business_name = NEW.vendor_business_name,
      vendor_license_number = NEW.vendor_license_number,
      last_login_at = NEW.last_login_at,
      updated_at = NEW.updated_at
    where id = NEW.id;
    return NEW;
  elsif (TG_OP = 'DELETE') then
    delete from public.profiles where id = OLD.id;
    return OLD;
  end if;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.update_cart_totals()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
    cart_subtotal DECIMAL(10, 2);
    cart_delivery_fee DECIMAL(10, 2) := 0; 
    cart_tax_rate DECIMAL(5, 4) := 0.05; 
    cart_tax_amount DECIMAL(10, 2);
    cart_total DECIMAL(10, 2);
    target_cart_id UUID;
BEGIN
    -- Determine which cart to update
    IF TG_OP = 'DELETE' THEN
        target_cart_id := OLD.cart_id;
    ELSE
        target_cart_id := NEW.cart_id;
    END IF;
    
    -- Calculate subtotal from all cart items
    SELECT COALESCE(SUM(item_total), 0) INTO cart_subtotal
    FROM cart_items 
    WHERE cart_id = target_cart_id;
    
    -- Calculate delivery fee based on store policy (simplified logic)
    SELECT CASE 
        WHEN cart_subtotal >= 500 THEN 0  -- Free delivery over ₹500
        ELSE 50  -- ₹50 delivery fee
    END INTO cart_delivery_fee;
    
    -- Calculate tax
    cart_tax_amount := cart_subtotal * cart_tax_rate;
    cart_total := cart_subtotal + cart_delivery_fee + cart_tax_amount;
    
    -- Update the cart totals and last activity
    UPDATE cart_baskets SET
        subtotal = cart_subtotal,
        delivery_fee = cart_delivery_fee,
        tax_amount = cart_tax_amount,
        total_amount = cart_total,
        last_activity_at = NOW()
    WHERE id = target_cart_id;
    
    RETURN COALESCE(NEW, OLD);
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_store_rating()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
    seller_user_id uuid := COALESCE(NEW.seller_id, OLD.seller_id);
BEGIN
    IF seller_user_id IS NULL THEN
        RETURN COALESCE(NEW, OLD);
    END IF;

    UPDATE stores SET
        average_rating = (
            SELECT (AVG(rating::DECIMAL) / 2)::DECIMAL(3,2) FROM reviews  -- Convert 0-10 to 0-5 scale
            WHERE seller_id = seller_user_id AND is_active = true
        ),
        total_reviews = (
            SELECT COUNT(*) FROM reviews 
            WHERE seller_id = seller_user_id AND is_active = true
        )
    WHERE user_id = seller_user_id;
    
    RETURN COALESCE(NEW, OLD);
END;
$function$
;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$function$
;

grant delete on table "public"."admin_support_tickets" to "anon";

grant insert on table "public"."admin_support_tickets" to "anon";

grant references on table "public"."admin_support_tickets" to "anon";

grant select on table "public"."admin_support_tickets" to "anon";

grant trigger on table "public"."admin_support_tickets" to "anon";

grant truncate on table "public"."admin_support_tickets" to "anon";

grant update on table "public"."admin_support_tickets" to "anon";

grant delete on table "public"."admin_support_tickets" to "authenticated";

grant insert on table "public"."admin_support_tickets" to "authenticated";

grant references on table "public"."admin_support_tickets" to "authenticated";

grant select on table "public"."admin_support_tickets" to "authenticated";

grant trigger on table "public"."admin_support_tickets" to "authenticated";

grant truncate on table "public"."admin_support_tickets" to "authenticated";

grant update on table "public"."admin_support_tickets" to "authenticated";

grant delete on table "public"."admin_support_tickets" to "service_role";

grant insert on table "public"."admin_support_tickets" to "service_role";

grant references on table "public"."admin_support_tickets" to "service_role";

grant select on table "public"."admin_support_tickets" to "service_role";

grant trigger on table "public"."admin_support_tickets" to "service_role";

grant truncate on table "public"."admin_support_tickets" to "service_role";

grant update on table "public"."admin_support_tickets" to "service_role";

grant delete on table "public"."cart_baskets" to "anon";

grant insert on table "public"."cart_baskets" to "anon";

grant references on table "public"."cart_baskets" to "anon";

grant select on table "public"."cart_baskets" to "anon";

grant trigger on table "public"."cart_baskets" to "anon";

grant truncate on table "public"."cart_baskets" to "anon";

grant update on table "public"."cart_baskets" to "anon";

grant delete on table "public"."cart_baskets" to "authenticated";

grant insert on table "public"."cart_baskets" to "authenticated";

grant references on table "public"."cart_baskets" to "authenticated";

grant select on table "public"."cart_baskets" to "authenticated";

grant trigger on table "public"."cart_baskets" to "authenticated";

grant truncate on table "public"."cart_baskets" to "authenticated";

grant update on table "public"."cart_baskets" to "authenticated";

grant delete on table "public"."cart_baskets" to "service_role";

grant insert on table "public"."cart_baskets" to "service_role";

grant references on table "public"."cart_baskets" to "service_role";

grant select on table "public"."cart_baskets" to "service_role";

grant trigger on table "public"."cart_baskets" to "service_role";

grant truncate on table "public"."cart_baskets" to "service_role";

grant update on table "public"."cart_baskets" to "service_role";

grant delete on table "public"."cart_items" to "anon";

grant insert on table "public"."cart_items" to "anon";

grant references on table "public"."cart_items" to "anon";

grant select on table "public"."cart_items" to "anon";

grant trigger on table "public"."cart_items" to "anon";

grant truncate on table "public"."cart_items" to "anon";

grant update on table "public"."cart_items" to "anon";

grant delete on table "public"."cart_items" to "authenticated";

grant insert on table "public"."cart_items" to "authenticated";

grant references on table "public"."cart_items" to "authenticated";

grant select on table "public"."cart_items" to "authenticated";

grant trigger on table "public"."cart_items" to "authenticated";

grant truncate on table "public"."cart_items" to "authenticated";

grant update on table "public"."cart_items" to "authenticated";

grant delete on table "public"."cart_items" to "service_role";

grant insert on table "public"."cart_items" to "service_role";

grant references on table "public"."cart_items" to "service_role";

grant select on table "public"."cart_items" to "service_role";

grant trigger on table "public"."cart_items" to "service_role";

grant truncate on table "public"."cart_items" to "service_role";

grant update on table "public"."cart_items" to "service_role";

grant delete on table "public"."chat_messages" to "anon";

grant insert on table "public"."chat_messages" to "anon";

grant references on table "public"."chat_messages" to "anon";

grant select on table "public"."chat_messages" to "anon";

grant trigger on table "public"."chat_messages" to "anon";

grant truncate on table "public"."chat_messages" to "anon";

grant update on table "public"."chat_messages" to "anon";

grant delete on table "public"."chat_messages" to "authenticated";

grant insert on table "public"."chat_messages" to "authenticated";

grant references on table "public"."chat_messages" to "authenticated";

grant select on table "public"."chat_messages" to "authenticated";

grant trigger on table "public"."chat_messages" to "authenticated";

grant truncate on table "public"."chat_messages" to "authenticated";

grant update on table "public"."chat_messages" to "authenticated";

grant delete on table "public"."chat_messages" to "service_role";

grant insert on table "public"."chat_messages" to "service_role";

grant references on table "public"."chat_messages" to "service_role";

grant select on table "public"."chat_messages" to "service_role";

grant trigger on table "public"."chat_messages" to "service_role";

grant truncate on table "public"."chat_messages" to "service_role";

grant update on table "public"."chat_messages" to "service_role";

grant delete on table "public"."chat_rooms" to "anon";

grant insert on table "public"."chat_rooms" to "anon";

grant references on table "public"."chat_rooms" to "anon";

grant select on table "public"."chat_rooms" to "anon";

grant trigger on table "public"."chat_rooms" to "anon";

grant truncate on table "public"."chat_rooms" to "anon";

grant update on table "public"."chat_rooms" to "anon";

grant delete on table "public"."chat_rooms" to "authenticated";

grant insert on table "public"."chat_rooms" to "authenticated";

grant references on table "public"."chat_rooms" to "authenticated";

grant select on table "public"."chat_rooms" to "authenticated";

grant trigger on table "public"."chat_rooms" to "authenticated";

grant truncate on table "public"."chat_rooms" to "authenticated";

grant update on table "public"."chat_rooms" to "authenticated";

grant delete on table "public"."chat_rooms" to "service_role";

grant insert on table "public"."chat_rooms" to "service_role";

grant references on table "public"."chat_rooms" to "service_role";

grant select on table "public"."chat_rooms" to "service_role";

grant trigger on table "public"."chat_rooms" to "service_role";

grant truncate on table "public"."chat_rooms" to "service_role";

grant update on table "public"."chat_rooms" to "service_role";

grant delete on table "public"."delivery_addresses" to "anon";

grant insert on table "public"."delivery_addresses" to "anon";

grant references on table "public"."delivery_addresses" to "anon";

grant select on table "public"."delivery_addresses" to "anon";

grant trigger on table "public"."delivery_addresses" to "anon";

grant truncate on table "public"."delivery_addresses" to "anon";

grant update on table "public"."delivery_addresses" to "anon";

grant delete on table "public"."delivery_addresses" to "authenticated";

grant insert on table "public"."delivery_addresses" to "authenticated";

grant references on table "public"."delivery_addresses" to "authenticated";

grant select on table "public"."delivery_addresses" to "authenticated";

grant trigger on table "public"."delivery_addresses" to "authenticated";

grant truncate on table "public"."delivery_addresses" to "authenticated";

grant update on table "public"."delivery_addresses" to "authenticated";

grant delete on table "public"."delivery_addresses" to "service_role";

grant insert on table "public"."delivery_addresses" to "service_role";

grant references on table "public"."delivery_addresses" to "service_role";

grant select on table "public"."delivery_addresses" to "service_role";

grant trigger on table "public"."delivery_addresses" to "service_role";

grant truncate on table "public"."delivery_addresses" to "service_role";

grant update on table "public"."delivery_addresses" to "service_role";

grant delete on table "public"."notification_preferences" to "anon";

grant insert on table "public"."notification_preferences" to "anon";

grant references on table "public"."notification_preferences" to "anon";

grant select on table "public"."notification_preferences" to "anon";

grant trigger on table "public"."notification_preferences" to "anon";

grant truncate on table "public"."notification_preferences" to "anon";

grant update on table "public"."notification_preferences" to "anon";

grant delete on table "public"."notification_preferences" to "authenticated";

grant insert on table "public"."notification_preferences" to "authenticated";

grant references on table "public"."notification_preferences" to "authenticated";

grant select on table "public"."notification_preferences" to "authenticated";

grant trigger on table "public"."notification_preferences" to "authenticated";

grant truncate on table "public"."notification_preferences" to "authenticated";

grant update on table "public"."notification_preferences" to "authenticated";

grant delete on table "public"."notification_preferences" to "service_role";

grant insert on table "public"."notification_preferences" to "service_role";

grant references on table "public"."notification_preferences" to "service_role";

grant select on table "public"."notification_preferences" to "service_role";

grant trigger on table "public"."notification_preferences" to "service_role";

grant truncate on table "public"."notification_preferences" to "service_role";

grant update on table "public"."notification_preferences" to "service_role";

grant delete on table "public"."notifications" to "anon";

grant insert on table "public"."notifications" to "anon";

grant references on table "public"."notifications" to "anon";

grant select on table "public"."notifications" to "anon";

grant trigger on table "public"."notifications" to "anon";

grant truncate on table "public"."notifications" to "anon";

grant update on table "public"."notifications" to "anon";

grant delete on table "public"."notifications" to "authenticated";

grant insert on table "public"."notifications" to "authenticated";

grant references on table "public"."notifications" to "authenticated";

grant select on table "public"."notifications" to "authenticated";

grant trigger on table "public"."notifications" to "authenticated";

grant truncate on table "public"."notifications" to "authenticated";

grant update on table "public"."notifications" to "authenticated";

grant delete on table "public"."notifications" to "service_role";

grant insert on table "public"."notifications" to "service_role";

grant references on table "public"."notifications" to "service_role";

grant select on table "public"."notifications" to "service_role";

grant trigger on table "public"."notifications" to "service_role";

grant truncate on table "public"."notifications" to "service_role";

grant update on table "public"."notifications" to "service_role";

grant delete on table "public"."order_items" to "anon";

grant insert on table "public"."order_items" to "anon";

grant references on table "public"."order_items" to "anon";

grant select on table "public"."order_items" to "anon";

grant trigger on table "public"."order_items" to "anon";

grant truncate on table "public"."order_items" to "anon";

grant update on table "public"."order_items" to "anon";

grant delete on table "public"."order_items" to "authenticated";

grant insert on table "public"."order_items" to "authenticated";

grant references on table "public"."order_items" to "authenticated";

grant select on table "public"."order_items" to "authenticated";

grant trigger on table "public"."order_items" to "authenticated";

grant truncate on table "public"."order_items" to "authenticated";

grant update on table "public"."order_items" to "authenticated";

grant delete on table "public"."order_items" to "service_role";

grant insert on table "public"."order_items" to "service_role";

grant references on table "public"."order_items" to "service_role";

grant select on table "public"."order_items" to "service_role";

grant trigger on table "public"."order_items" to "service_role";

grant truncate on table "public"."order_items" to "service_role";

grant update on table "public"."order_items" to "service_role";

grant delete on table "public"."order_status_history" to "anon";

grant insert on table "public"."order_status_history" to "anon";

grant references on table "public"."order_status_history" to "anon";

grant select on table "public"."order_status_history" to "anon";

grant trigger on table "public"."order_status_history" to "anon";

grant truncate on table "public"."order_status_history" to "anon";

grant update on table "public"."order_status_history" to "anon";

grant delete on table "public"."order_status_history" to "authenticated";

grant insert on table "public"."order_status_history" to "authenticated";

grant references on table "public"."order_status_history" to "authenticated";

grant select on table "public"."order_status_history" to "authenticated";

grant trigger on table "public"."order_status_history" to "authenticated";

grant truncate on table "public"."order_status_history" to "authenticated";

grant update on table "public"."order_status_history" to "authenticated";

grant delete on table "public"."order_status_history" to "service_role";

grant insert on table "public"."order_status_history" to "service_role";

grant references on table "public"."order_status_history" to "service_role";

grant select on table "public"."order_status_history" to "service_role";

grant trigger on table "public"."order_status_history" to "service_role";

grant truncate on table "public"."order_status_history" to "service_role";

grant update on table "public"."order_status_history" to "service_role";

grant delete on table "public"."orders" to "anon";

grant insert on table "public"."orders" to "anon";

grant references on table "public"."orders" to "anon";

grant select on table "public"."orders" to "anon";

grant trigger on table "public"."orders" to "anon";

grant truncate on table "public"."orders" to "anon";

grant update on table "public"."orders" to "anon";

grant delete on table "public"."orders" to "authenticated";

grant insert on table "public"."orders" to "authenticated";

grant references on table "public"."orders" to "authenticated";

grant select on table "public"."orders" to "authenticated";

grant trigger on table "public"."orders" to "authenticated";

grant truncate on table "public"."orders" to "authenticated";

grant update on table "public"."orders" to "authenticated";

grant delete on table "public"."orders" to "service_role";

grant insert on table "public"."orders" to "service_role";

grant references on table "public"."orders" to "service_role";

grant select on table "public"."orders" to "service_role";

grant trigger on table "public"."orders" to "service_role";

grant truncate on table "public"."orders" to "service_role";

grant update on table "public"."orders" to "service_role";

grant delete on table "public"."products" to "anon";

grant insert on table "public"."products" to "anon";

grant references on table "public"."products" to "anon";

grant select on table "public"."products" to "anon";

grant trigger on table "public"."products" to "anon";

grant truncate on table "public"."products" to "anon";

grant update on table "public"."products" to "anon";

grant delete on table "public"."products" to "authenticated";

grant insert on table "public"."products" to "authenticated";

grant references on table "public"."products" to "authenticated";

grant select on table "public"."products" to "authenticated";

grant trigger on table "public"."products" to "authenticated";

grant truncate on table "public"."products" to "authenticated";

grant update on table "public"."products" to "authenticated";

grant delete on table "public"."products" to "service_role";

grant insert on table "public"."products" to "service_role";

grant references on table "public"."products" to "service_role";

grant select on table "public"."products" to "service_role";

grant trigger on table "public"."products" to "service_role";

grant truncate on table "public"."products" to "service_role";

grant update on table "public"."products" to "service_role";

grant delete on table "public"."profiles" to "anon";

grant insert on table "public"."profiles" to "anon";

grant references on table "public"."profiles" to "anon";

grant select on table "public"."profiles" to "anon";

grant trigger on table "public"."profiles" to "anon";

grant truncate on table "public"."profiles" to "anon";

grant update on table "public"."profiles" to "anon";

grant delete on table "public"."profiles" to "authenticated";

grant insert on table "public"."profiles" to "authenticated";

grant references on table "public"."profiles" to "authenticated";

grant select on table "public"."profiles" to "authenticated";

grant trigger on table "public"."profiles" to "authenticated";

grant truncate on table "public"."profiles" to "authenticated";

grant update on table "public"."profiles" to "authenticated";

grant delete on table "public"."profiles" to "service_role";

grant insert on table "public"."profiles" to "service_role";

grant references on table "public"."profiles" to "service_role";

grant select on table "public"."profiles" to "service_role";

grant trigger on table "public"."profiles" to "service_role";

grant truncate on table "public"."profiles" to "service_role";

grant update on table "public"."profiles" to "service_role";

grant delete on table "public"."push_notification_tokens" to "anon";

grant insert on table "public"."push_notification_tokens" to "anon";

grant references on table "public"."push_notification_tokens" to "anon";

grant select on table "public"."push_notification_tokens" to "anon";

grant trigger on table "public"."push_notification_tokens" to "anon";

grant truncate on table "public"."push_notification_tokens" to "anon";

grant update on table "public"."push_notification_tokens" to "anon";

grant delete on table "public"."push_notification_tokens" to "authenticated";

grant insert on table "public"."push_notification_tokens" to "authenticated";

grant references on table "public"."push_notification_tokens" to "authenticated";

grant select on table "public"."push_notification_tokens" to "authenticated";

grant trigger on table "public"."push_notification_tokens" to "authenticated";

grant truncate on table "public"."push_notification_tokens" to "authenticated";

grant update on table "public"."push_notification_tokens" to "authenticated";

grant delete on table "public"."push_notification_tokens" to "service_role";

grant insert on table "public"."push_notification_tokens" to "service_role";

grant references on table "public"."push_notification_tokens" to "service_role";

grant select on table "public"."push_notification_tokens" to "service_role";

grant trigger on table "public"."push_notification_tokens" to "service_role";

grant truncate on table "public"."push_notification_tokens" to "service_role";

grant update on table "public"."push_notification_tokens" to "service_role";

grant delete on table "public"."reviews" to "anon";

grant insert on table "public"."reviews" to "anon";

grant references on table "public"."reviews" to "anon";

grant select on table "public"."reviews" to "anon";

grant trigger on table "public"."reviews" to "anon";

grant truncate on table "public"."reviews" to "anon";

grant update on table "public"."reviews" to "anon";

grant delete on table "public"."reviews" to "authenticated";

grant insert on table "public"."reviews" to "authenticated";

grant references on table "public"."reviews" to "authenticated";

grant select on table "public"."reviews" to "authenticated";

grant trigger on table "public"."reviews" to "authenticated";

grant truncate on table "public"."reviews" to "authenticated";

grant update on table "public"."reviews" to "authenticated";

grant delete on table "public"."reviews" to "service_role";

grant insert on table "public"."reviews" to "service_role";

grant references on table "public"."reviews" to "service_role";

grant select on table "public"."reviews" to "service_role";

grant trigger on table "public"."reviews" to "service_role";

grant truncate on table "public"."reviews" to "service_role";

grant update on table "public"."reviews" to "service_role";

grant delete on table "public"."special_deals" to "anon";

grant insert on table "public"."special_deals" to "anon";

grant references on table "public"."special_deals" to "anon";

grant select on table "public"."special_deals" to "anon";

grant trigger on table "public"."special_deals" to "anon";

grant truncate on table "public"."special_deals" to "anon";

grant update on table "public"."special_deals" to "anon";

grant delete on table "public"."special_deals" to "authenticated";

grant insert on table "public"."special_deals" to "authenticated";

grant references on table "public"."special_deals" to "authenticated";

grant select on table "public"."special_deals" to "authenticated";

grant trigger on table "public"."special_deals" to "authenticated";

grant truncate on table "public"."special_deals" to "authenticated";

grant update on table "public"."special_deals" to "authenticated";

grant delete on table "public"."special_deals" to "service_role";

grant insert on table "public"."special_deals" to "service_role";

grant references on table "public"."special_deals" to "service_role";

grant select on table "public"."special_deals" to "service_role";

grant trigger on table "public"."special_deals" to "service_role";

grant truncate on table "public"."special_deals" to "service_role";

grant update on table "public"."special_deals" to "service_role";

grant delete on table "public"."stores" to "anon";

grant insert on table "public"."stores" to "anon";

grant references on table "public"."stores" to "anon";

grant select on table "public"."stores" to "anon";

grant trigger on table "public"."stores" to "anon";

grant truncate on table "public"."stores" to "anon";

grant update on table "public"."stores" to "anon";

grant delete on table "public"."stores" to "authenticated";

grant insert on table "public"."stores" to "authenticated";

grant references on table "public"."stores" to "authenticated";

grant select on table "public"."stores" to "authenticated";

grant trigger on table "public"."stores" to "authenticated";

grant truncate on table "public"."stores" to "authenticated";

grant update on table "public"."stores" to "authenticated";

grant delete on table "public"."stores" to "service_role";

grant insert on table "public"."stores" to "service_role";

grant references on table "public"."stores" to "service_role";

grant select on table "public"."stores" to "service_role";

grant trigger on table "public"."stores" to "service_role";

grant truncate on table "public"."stores" to "service_role";

grant update on table "public"."stores" to "service_role";

grant delete on table "public"."support_messages" to "anon";

grant insert on table "public"."support_messages" to "anon";

grant references on table "public"."support_messages" to "anon";

grant select on table "public"."support_messages" to "anon";

grant trigger on table "public"."support_messages" to "anon";

grant truncate on table "public"."support_messages" to "anon";

grant update on table "public"."support_messages" to "anon";

grant delete on table "public"."support_messages" to "authenticated";

grant insert on table "public"."support_messages" to "authenticated";

grant references on table "public"."support_messages" to "authenticated";

grant select on table "public"."support_messages" to "authenticated";

grant trigger on table "public"."support_messages" to "authenticated";

grant truncate on table "public"."support_messages" to "authenticated";

grant update on table "public"."support_messages" to "authenticated";

grant delete on table "public"."support_messages" to "service_role";

grant insert on table "public"."support_messages" to "service_role";

grant references on table "public"."support_messages" to "service_role";

grant select on table "public"."support_messages" to "service_role";

grant trigger on table "public"."support_messages" to "service_role";

grant truncate on table "public"."support_messages" to "service_role";

grant update on table "public"."support_messages" to "service_role";

grant delete on table "public"."user_favorites" to "anon";

grant insert on table "public"."user_favorites" to "anon";

grant references on table "public"."user_favorites" to "anon";

grant select on table "public"."user_favorites" to "anon";

grant trigger on table "public"."user_favorites" to "anon";

grant truncate on table "public"."user_favorites" to "anon";

grant update on table "public"."user_favorites" to "anon";

grant delete on table "public"."user_favorites" to "authenticated";

grant insert on table "public"."user_favorites" to "authenticated";

grant references on table "public"."user_favorites" to "authenticated";

grant select on table "public"."user_favorites" to "authenticated";

grant trigger on table "public"."user_favorites" to "authenticated";

grant truncate on table "public"."user_favorites" to "authenticated";

grant update on table "public"."user_favorites" to "authenticated";

grant delete on table "public"."user_favorites" to "service_role";

grant insert on table "public"."user_favorites" to "service_role";

grant references on table "public"."user_favorites" to "service_role";

grant select on table "public"."user_favorites" to "service_role";

grant trigger on table "public"."user_favorites" to "service_role";

grant truncate on table "public"."user_favorites" to "service_role";

grant update on table "public"."user_favorites" to "service_role";

grant delete on table "public"."users" to "anon";

grant insert on table "public"."users" to "anon";

grant references on table "public"."users" to "anon";

grant select on table "public"."users" to "anon";

grant trigger on table "public"."users" to "anon";

grant truncate on table "public"."users" to "anon";

grant update on table "public"."users" to "anon";

grant delete on table "public"."users" to "authenticated";

grant insert on table "public"."users" to "authenticated";

grant references on table "public"."users" to "authenticated";

grant select on table "public"."users" to "authenticated";

grant trigger on table "public"."users" to "authenticated";

grant truncate on table "public"."users" to "authenticated";

grant update on table "public"."users" to "authenticated";

grant delete on table "public"."users" to "service_role";

grant insert on table "public"."users" to "service_role";

grant references on table "public"."users" to "service_role";

grant select on table "public"."users" to "service_role";

grant trigger on table "public"."users" to "service_role";

grant truncate on table "public"."users" to "service_role";

grant update on table "public"."users" to "service_role";


  create policy "Users can manage their own support tickets"
  on "public"."admin_support_tickets"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Store owners can view carts for their stores"
  on "public"."cart_baskets"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.stores
  WHERE ((stores.id = cart_baskets.store_id) AND (stores.user_id = auth.uid())))));



  create policy "Users can manage their own carts"
  on "public"."cart_baskets"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Store owners can view cart items for their products"
  on "public"."cart_items"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM (public.products p
     JOIN public.stores s ON ((p.store_id = s.id)))
  WHERE ((p.id = cart_items.product_id) AND (s.user_id = auth.uid())))));



  create policy "Users can manage their own cart items"
  on "public"."cart_items"
  as permissive
  for all
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.cart_baskets
  WHERE ((cart_baskets.id = cart_items.cart_id) AND (cart_baskets.user_id = auth.uid())))));



  create policy "Chat participants can send messages"
  on "public"."chat_messages"
  as permissive
  for insert
  to authenticated
with check (((sender_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.chat_rooms
  WHERE ((chat_rooms.id = chat_messages.room_id) AND ((chat_rooms.student_id = auth.uid()) OR (chat_rooms.vendor_id = auth.uid())))))));



  create policy "Chat participants can view messages"
  on "public"."chat_messages"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.chat_rooms
  WHERE ((chat_rooms.id = chat_messages.room_id) AND ((chat_rooms.student_id = auth.uid()) OR (chat_rooms.vendor_id = auth.uid()))))));



  create policy "Chat participants can create rooms"
  on "public"."chat_rooms"
  as permissive
  for insert
  to authenticated
with check (((student_id = auth.uid()) OR (vendor_id = auth.uid())));



  create policy "Chat participants can view rooms"
  on "public"."chat_rooms"
  as permissive
  for select
  to authenticated
using (((student_id = auth.uid()) OR (vendor_id = auth.uid())));



  create policy "Users can manage their own delivery addresses"
  on "public"."delivery_addresses"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Users can manage their notification preferences"
  on "public"."notification_preferences"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Users can manage their own notifications"
  on "public"."notifications"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Order items inserted with orders"
  on "public"."order_items"
  as permissive
  for insert
  to authenticated
with check ((EXISTS ( SELECT 1
   FROM public.orders
  WHERE ((orders.id = order_items.order_id) AND (orders.buyer_id = auth.uid())))));



  create policy "Users can view order items for their orders"
  on "public"."order_items"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.orders
  WHERE ((orders.id = order_items.order_id) AND ((orders.buyer_id = auth.uid()) OR (orders.seller_id = auth.uid()))))));



  create policy "Sellers can add status updates"
  on "public"."order_status_history"
  as permissive
  for insert
  to authenticated
with check ((EXISTS ( SELECT 1
   FROM public.orders
  WHERE ((orders.id = order_status_history.order_id) AND (orders.seller_id = auth.uid())))));



  create policy "Users can view status history for their orders"
  on "public"."order_status_history"
  as permissive
  for select
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.orders
  WHERE ((orders.id = order_status_history.order_id) AND ((orders.buyer_id = auth.uid()) OR (orders.seller_id = auth.uid()))))));



  create policy "Buyers can create orders"
  on "public"."orders"
  as permissive
  for insert
  to authenticated
with check ((buyer_id = auth.uid()));



  create policy "Sellers can update order status"
  on "public"."orders"
  as permissive
  for update
  to authenticated
using ((seller_id = auth.uid()));



  create policy "Users can view their own orders"
  on "public"."orders"
  as permissive
  for select
  to authenticated
using (((buyer_id = auth.uid()) OR (seller_id = auth.uid())));



  create policy "Anyone can view active products"
  on "public"."products"
  as permissive
  for select
  to public
using (((is_active = true) AND (is_available = true)));



  create policy "Store owners can manage their products"
  on "public"."products"
  as permissive
  for all
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.stores
  WHERE ((stores.id = products.store_id) AND (stores.user_id = auth.uid())))));



  create policy "Enable delete for users based on user_id"
  on "public"."profiles"
  as permissive
  for delete
  to public
using ((( SELECT auth.uid() AS uid) = user_id));



  create policy "Enable insert for authenticated users only"
  on "public"."profiles"
  as permissive
  for insert
  to authenticated
with check (true);



  create policy "Enable insert for users based on user_id"
  on "public"."profiles"
  as permissive
  for insert
  to public
with check ((( SELECT auth.uid() AS uid) = user_id));



  create policy "Enable read access for all users"
  on "public"."profiles"
  as permissive
  for select
  to public
using (true);



  create policy "Users can manage their push tokens"
  on "public"."push_notification_tokens"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Anyone can view active reviews"
  on "public"."reviews"
  as permissive
  for select
  to public
using ((is_active = true));



  create policy "Buyers can create reviews for delivered orders"
  on "public"."reviews"
  as permissive
  for insert
  to authenticated
with check (((buyer_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM public.orders
  WHERE ((orders.id = reviews.order_id) AND (orders.buyer_id = auth.uid()) AND (orders.order_status = 4))))));



  create policy "Buyers can update their reviews"
  on "public"."reviews"
  as permissive
  for update
  to authenticated
using ((buyer_id = auth.uid()));



  create policy "Sellers can respond to reviews"
  on "public"."reviews"
  as permissive
  for update
  to authenticated
using ((seller_id = auth.uid()));



  create policy "Anyone can view active deals"
  on "public"."special_deals"
  as permissive
  for select
  to public
using (((is_active = true) AND (end_date > now())));



  create policy "Store owners can manage their deals"
  on "public"."special_deals"
  as permissive
  for all
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.stores
  WHERE ((stores.id = special_deals.store_id) AND (stores.user_id = auth.uid())))));



  create policy "Anyone can view active stores"
  on "public"."stores"
  as permissive
  for select
  to public
using ((is_active = true));



  create policy "Enable insert for authenticated users only"
  on "public"."stores"
  as permissive
  for insert
  to authenticated
with check (true);



  create policy "Store owners can manage their stores"
  on "public"."stores"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Users can manage their own support messages"
  on "public"."support_messages"
  as permissive
  for all
  to authenticated
using ((EXISTS ( SELECT 1
   FROM public.admin_support_tickets
  WHERE ((admin_support_tickets.id = support_messages.ticket_id) AND (admin_support_tickets.user_id = auth.uid())))));



  create policy "Users can manage their own favorites"
  on "public"."user_favorites"
  as permissive
  for all
  to authenticated
using ((user_id = auth.uid()));



  create policy "Enable users to view their own data only"
  on "public"."users"
  as permissive
  for select
  to authenticated
using ((( SELECT auth.uid() AS uid) = user_id));



  create policy "Users can insert their own profile"
  on "public"."users"
  as permissive
  for insert
  to authenticated
with check ((id = auth.uid()));



  create policy "Users can update their own profile"
  on "public"."users"
  as permissive
  for update
  to authenticated
using ((id = auth.uid()));



  create policy "Users can view their own profile"
  on "public"."users"
  as permissive
  for select
  to authenticated
using ((id = auth.uid()));


CREATE TRIGGER update_admin_support_tickets_updated_at BEFORE UPDATE ON public.admin_support_tickets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cart_baskets_updated_at BEFORE UPDATE ON public.cart_baskets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cart_items_updated_at BEFORE UPDATE ON public.cart_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cart_totals_trigger AFTER INSERT OR DELETE OR UPDATE ON public.cart_items FOR EACH ROW EXECUTE FUNCTION public.update_cart_totals();

CREATE TRIGGER update_chat_rooms_updated_at BEFORE UPDATE ON public.chat_rooms FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_delivery_addresses_updated_at BEFORE UPDATE ON public.delivery_addresses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_notification_preferences_updated_at BEFORE UPDATE ON public.notification_preferences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER "send push notifications" AFTER INSERT ON public.notifications FOR EACH ROW EXECUTE FUNCTION supabase_functions.http_request('https://wnjxxekxcbcvhxfhreht.supabase.co/functions/v1/push', 'POST', '{"Content-type":"application/json","Authorization":"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Induanh4ZWt4Y2Jjdmh4ZmhyZWh0Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1ODEzNTQ0NywiZXhwIjoyMDczNzExNDQ3fQ.W56d6lHjDigClf5jMkQ3ObJL86pOlMOh2Qc53E3NK3Y"}', '{}', '5000');

CREATE TRIGGER update_notifications_updated_at BEFORE UPDATE ON public.notifications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER orders_notifications_after_insert AFTER INSERT ON public.orders FOR EACH ROW EXECUTE FUNCTION public.orders_notifications_trigger();

CREATE TRIGGER orders_notifications_after_update AFTER UPDATE ON public.orders FOR EACH ROW WHEN ((old.order_status IS DISTINCT FROM new.order_status)) EXECUTE FUNCTION public.orders_notifications_trigger();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_push_notification_tokens_updated_at BEFORE UPDATE ON public.push_notification_tokens FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_store_rating_trigger AFTER INSERT OR DELETE OR UPDATE ON public.reviews FOR EACH ROW EXECUTE FUNCTION public.update_store_rating();

CREATE TRIGGER update_special_deals_updated_at BEFORE UPDATE ON public.special_deals FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_stores_updated_at BEFORE UPDATE ON public.stores FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_sync_profiles AFTER INSERT OR DELETE OR UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.sync_profiles_from_users();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


  create policy "Anyone can view product images"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'product-images'::text));



  create policy "Anyone can view profile images"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'user-profiles'::text));



  create policy "Anyone can view store images"
  on "storage"."objects"
  as permissive
  for select
  to public
using ((bucket_id = 'store-images'::text));



  create policy "Chat members can upload images"
  on "storage"."objects"
  as permissive
  for insert
  to authenticated
with check (((bucket_id = 'chat-images'::text) AND (EXISTS ( SELECT 1
   FROM public.chat_rooms
  WHERE (((chat_rooms.id)::text = split_part(objects.name, '/'::text, 1)) AND ((chat_rooms.student_id = auth.uid()) OR (chat_rooms.vendor_id = auth.uid())))))));



  create policy "Chat members can view chat images"
  on "storage"."objects"
  as permissive
  for select
  to authenticated
using (((bucket_id = 'chat-images'::text) AND (EXISTS ( SELECT 1
   FROM public.chat_rooms
  WHERE (((chat_rooms.id)::text = split_part(objects.name, '/'::text, 1)) AND ((chat_rooms.student_id = auth.uid()) OR (chat_rooms.vendor_id = auth.uid())))))));



  create policy "Product owners can delete their product images"
  on "storage"."objects"
  as permissive
  for delete
  to authenticated
using (((bucket_id = 'product-images'::text) AND (EXISTS ( SELECT 1
   FROM (public.products p
     JOIN public.stores s ON ((p.store_id = s.id)))
  WHERE ((s.user_id = auth.uid()) AND ((p.id)::text = split_part(objects.name, '/'::text, 1)))))));



  create policy "Product owners can update their product images"
  on "storage"."objects"
  as permissive
  for update
  to authenticated
using (((bucket_id = 'product-images'::text) AND (EXISTS ( SELECT 1
   FROM (public.products p
     JOIN public.stores s ON ((p.store_id = s.id)))
  WHERE ((s.user_id = auth.uid()) AND ((p.id)::text = split_part(objects.name, '/'::text, 1)))))));



  create policy "Product owners can upload images"
  on "storage"."objects"
  as permissive
  for insert
  to authenticated
with check (((bucket_id = 'product-images'::text) AND (EXISTS ( SELECT 1
   FROM (public.products p
     JOIN public.stores s ON ((p.store_id = s.id)))
  WHERE ((s.user_id = auth.uid()) AND ((p.id)::text = split_part(objects.name, '/'::text, 1)))))));



  create policy "Store owners can delete their store images"
  on "storage"."objects"
  as permissive
  for delete
  to authenticated
using (((bucket_id = 'store-images'::text) AND (EXISTS ( SELECT 1
   FROM public.stores
  WHERE ((stores.user_id = auth.uid()) AND ((stores.id)::text = split_part(objects.name, '/'::text, 1)))))));



  create policy "Store owners can update their store images"
  on "storage"."objects"
  as permissive
  for update
  to authenticated
using (((bucket_id = 'store-images'::text) AND (EXISTS ( SELECT 1
   FROM public.stores
  WHERE ((stores.user_id = auth.uid()) AND ((stores.id)::text = split_part(objects.name, '/'::text, 1)))))));



  create policy "Store owners can upload images"
  on "storage"."objects"
  as permissive
  for insert
  to authenticated
with check (((bucket_id = 'store-images'::text) AND (EXISTS ( SELECT 1
   FROM public.stores
  WHERE ((stores.user_id = auth.uid()) AND ((stores.id)::text = split_part(objects.name, '/'::text, 1)))))));



  create policy "Users can delete their own profile images"
  on "storage"."objects"
  as permissive
  for delete
  to authenticated
using (((bucket_id = 'user-profiles'::text) AND ((auth.uid())::text = split_part(name, '/'::text, 1))));



  create policy "Users can update their own profile images"
  on "storage"."objects"
  as permissive
  for update
  to authenticated
using (((bucket_id = 'user-profiles'::text) AND ((auth.uid())::text = split_part(name, '/'::text, 1))));



  create policy "Users can upload their own profile images"
  on "storage"."objects"
  as permissive
  for insert
  to authenticated
with check (((bucket_id = 'user-profiles'::text) AND ((auth.uid())::text = split_part(name, '/'::text, 1))));




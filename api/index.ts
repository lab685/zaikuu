// ==================================================================
// API EXPORTS
// ==================================================================

// Auth
export { authClient } from "./auth/client";
export * from "./auth/IAuthClient";

// Users
export { usersClient } from "./users/client";
export * from "./users/interfaces";

// Stores
export { storesClient } from "./stores/client";
export * from "./stores/interfaces";

// Products
export { productsClient } from "./products/client";
export * from "./products/interfaces";

// Orders
export { ordersClient } from "./orders/client";
export * from "./orders/interfaces";

// Chat
export { chatClient } from "./chat/client";
export * from "./chat/interfaces";

// Deals
export { dealsClient } from "./deals/client";
export * from "./deals/interfaces";

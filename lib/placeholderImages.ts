// Reliable placeholder images that don't depend on external services
export const PLACEHOLDER_IMAGES = {
  food: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0xNTAgMTAwQzE1MCA4Ni4xOTI5IDE2MC4xOTMgNzQgMTczIDc0QzE4NS44MDcgNzQgMTk2IDg2LjE5MjkgMTk2IDEwMEMxOTYgMTEzLjgwNyAxODUuODA3IDEyNiAxNzMgMTI2QzE2MC4xOTMgMTI2IDE1MCAxMTMuODA3IDE1MCAxMDBaIiBmaWxsPSIjOUNBM0FGIi8+CjxwYXRoIGQ9Ik0xMjAgMTMwSDE4MFYxNDBIMTIwVjEzMFoiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+",
  beverage:
    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRUZGNkZGIi8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEwMCIgcj0iNDAiIGZpbGw9IiM2MzY2RjEiLz4KPHJlY3QgeD0iMTQwIiB5PSI2MCIgd2lkdGg9IjIwIiBoZWlnaHQ9IjgwIiBmaWxsPSIjNjM2NkYxIi8+Cjwvc3ZnPg==",
  snack:
    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRkVGM0UyIi8+CjxjaXJjbGUgY3g9IjE1MCIgY3k9IjEwMCIgcj0iMzAiIGZpbGw9IiNGNTlFMEIiLz4KPGNpcmNsZSBjeD0iMTMwIiBjeT0iODAiIHI9IjE1IiBmaWxsPSIjRjU5RTBCIi8+CjxjaXJjbGUgY3g9IjE3MCIgY3k9IjEyMCIgcj0iMTAiIGZpbGw9IiNGNTlFMEIiLz4KPC9zdmc+",
  meal: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjBGREY0Ii8+CjxlbGxpcHNlIGN4PSIxNTAiIGN5PSIxMjAiIHJ4PSI2MCIgcnk9IjIwIiBmaWxsPSIjMTBCOTgxIi8+CjxjaXJjbGUgY3g9IjEzMCIgY3k9IjkwIiByPSIxNSIgZmlsbD0iIzEwQjk4MSIvPgo8Y2lyY2xlIGN4PSIxNzAiIGN5PSI5MCIgcj0iMTUiIGZpbGw9IiMxMEI5ODEiLz4KPC9zdmc+",
  default:
    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjlGQUZCIi8+CjxyZWN0IHg9IjEyNSIgeT0iODUiIHdpZHRoPSI1MCIgaGVpZ2h0PSIzMCIgcng9IjQiIGZpbGw9IiM5Q0EzQUYiLz4KPGNpcmNsZSBjeD0iMTM1IiBjeT0iOTUiIHI9IjMiIGZpbGw9IiNGOUZBRkIiLz4KPGNpcmNsZSBjeD0iMTY1IiBjeT0iMTA1IiByPSIzIiBmaWxsPSIjRjlGQUZCIi8+Cjwvc3ZnPg==",
};

export function getPlaceholderImage(category?: string): string {
  const normalizedCategory = category?.toLowerCase();

  if (
    normalizedCategory?.includes("beverage") ||
    normalizedCategory?.includes("drink") ||
    normalizedCategory?.includes("juice") ||
    normalizedCategory?.includes("chai")
  ) {
    return PLACEHOLDER_IMAGES.beverage;
  }

  if (
    normalizedCategory?.includes("snack") ||
    normalizedCategory?.includes("street")
  ) {
    return PLACEHOLDER_IMAGES.snack;
  }

  if (
    normalizedCategory?.includes("meal") ||
    normalizedCategory?.includes("thali") ||
    normalizedCategory?.includes("biryani")
  ) {
    return PLACEHOLDER_IMAGES.meal;
  }

  if (normalizedCategory?.includes("food")) {
    return PLACEHOLDER_IMAGES.food;
  }

  return PLACEHOLDER_IMAGES.default;
}

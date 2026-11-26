export function isCategoryAllowed(category: { isRestricted: boolean }, isStudent: boolean): boolean {
  return !(category.isRestricted && isStudent);
}

/**
 * Convert a name to a URL-safe slug
 * - Lowercase
 * - Trim whitespace
 * - Replace spaces and underscores with hyphens
 * - Strip non-alphanumeric characters (except hyphens)
 * - Collapse multiple hyphens
 */
export function slugify(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replace(/[\s_]+/g, '-')      // spaces and underscores → hyphens
        .replace(/[^a-z0-9-]/g, '')   // remove non-alphanumeric except hyphens
        .replace(/-+/g, '-')          // collapse multiple hyphens
        .replace(/^-|-$/g, '');       // trim leading/trailing hyphens
}

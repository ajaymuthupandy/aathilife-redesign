/**
 * Policy keys in data/policies.json:
 *   "page:<handle>"  → rich footer policy pages at /pages/<handle>
 *   "<handle>"       → Shopify legal pages at /policies/<handle>
 */
export const policyPath = (key: string) => (key.startsWith('page:') ? `/pages/${key.slice(5)}` : `/policies/${key}`);

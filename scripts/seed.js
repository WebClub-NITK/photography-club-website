// Strapi bootstraps editorial sample events/categories on first run. This script verifies it is reachable.
const base = (process.env.STRAPI_URL || "http://localhost:1337").replace(/\/$/, "");
const token = process.env.SEED_API_TOKEN || process.env.STRAPI_API_TOKEN;
if (!token) throw new Error("Set SEED_API_TOKEN (or STRAPI_API_TOKEN) before running the seed check.");
const response = await fetch(`${base}/api/events?pagination[pageSize]=1`, { headers: { Authorization: `Bearer ${token}` } });
if (!response.ok) throw new Error(`Strapi responded ${response.status}: ${await response.text()}`);
console.log("Strapi seed data is available. Upload images in the Media Library and add approved Event Photos to complete gallery samples.");

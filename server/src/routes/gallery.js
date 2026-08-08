import { Router } from "express";
import { strapi, records, record, entityId, attributes } from "../lib/strapi.js";
import { photoDto } from "../lib/normalizers.js";

const router = Router(); const populate = "image,category,event";
router.get("/event-photos", listPhotos); router.get("/gallery", listPhotos);
async function listPhotos(req, res, next) {
  try {
    const { eventId, category, search, sort = "newest", page = 1, pageSize = 30 } = req.query;
    const sortMap = { newest: "uploadDate:desc", oldest: "uploadDate:asc", liked: "likes:desc", popular: "likes:desc" };
    const params = { populate, sort: sortMap[sort] || sort, "pagination[page]": page, "pagination[pageSize]": Math.min(Number(pageSize), 100), "filters[isApproved][$eq]": true, "filters[isPublic][$eq]": true };
    if (eventId) params["filters[event][documentId][$eq]"] = eventId;
    if (category) params["filters[category][slug][$eq]"] = category;
    if (search) params["filters[$or][0][caption][$containsi]"] = search, params["filters[$or][1][photographerName][$containsi]"] = search;
    const response = await strapi.get("/event-photos", { params });
    res.json({ success: true, data: records(response).map(photoDto), meta: response.data.meta });
  } catch (error) { next(error); }
}
router.get("/photos/:id", async (req, res, next) => { try { const response = await strapi.get(`/event-photos/${req.params.id}`, { params: { populate } }); res.json({ success: true, data: photoDto(record(response)) }); } catch (e) { next(e); } });
async function increment(field, req, res, next) {
  try { const existing = record(await strapi.get(`/event-photos/${req.params.id}`, { params: { populate } })); if (!existing) { const e = new Error("Photo not found"); e.status = 404; throw e; } const data = attributes(existing); const response = await strapi.put(`/event-photos/${req.params.id}`, { data: { [field]: (data[field] || 0) + 1 } }); const photo = photoDto(record(response)); res.json({ success: true, data: field === "downloads" ? { photo, downloadUrl: photo.src } : photo }); } catch (e) { next(e); }
}
router.post("/photos/:id/view", (req, res, next) => increment("views", req, res, next));
router.post("/photos/:id/like", (req, res, next) => increment("likes", req, res, next));
router.post("/photos/:id/download", (req, res, next) => increment("downloads", req, res, next));
router.get("/photo-categories", async (_req, res, next) => { try { const response = await strapi.get("/photo-categories", { params: { "filters[isActive][$eq]": true, sort: "name:asc" } }); res.json({ success: true, data: records(response).map((x) => ({ id: entityId(x), ...attributes(x) })) }); } catch (e) { next(e); } });
export default router;

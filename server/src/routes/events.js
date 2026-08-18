import { Router } from "express";
import sanitizeHtml from "sanitize-html";
import { strapi, records, record, entityId, attributes } from "../lib/strapi.js";
import { eventDto, commentDto } from "../lib/normalizers.js";

const router = Router();
const populate = "category,bannerImage,eventPhotos.image,eventPhotos.category";
const clean = (value) => sanitizeHtml(String(value || ""), { allowedTags: [], allowedAttributes: {} }).trim();
const parseId = (value) => { if (!value) { const e = new Error("An event id is required"); e.status = 400; throw e; } return value; };

router.get("/events", async (req, res, next) => {
  try {
    const { eventType, category, search, status, sort = "startDateTime:desc", page = 1, pageSize = 20 } = req.query;
    const params = { populate, sort, "pagination[page]": page, "pagination[pageSize]": Math.min(Number(pageSize), 100) };
    if (eventType) params["filters[eventType][$eq]"] = eventType;
    if (category) params["filters[category][slug][$eq]"] = category;
    if (search) params["filters[$or][0][title][$containsi]"] = search, params["filters[$or][1][shortDescription][$containsi]"] = search;
    if (status === "upcoming") params["filters[startDateTime][$gte]"] = new Date().toISOString();
    if (status === "past") params["filters[startDateTime][$lt]"] = new Date().toISOString();
    const response = await strapi.get("/events", { params });
    res.json({ success: true, data: records(response).map(eventDto), meta: response.data.meta });
  } catch (error) { next(error); }
});

async function getEvent(id) {
  const response = await strapi.get(`/events/${encodeURIComponent(id)}`, { params: { populate } });
  const value = record(response); if (!value) { const e = new Error("Event not found"); e.status = 404; throw e; } return value;
}
router.get("/events/:id", async (req, res, next) => { try { res.json({ success: true, data: eventDto(await getEvent(req.params.id)) }); } catch (e) { next(e); } });

router.get("/events/:id/related", async (req, res, next) => {
  try {
    const current = await getEvent(req.params.id); const e = attributes(current); const categoryId = entityId(e.category?.data || e.category);
    const params = { populate: "category,bannerImage", sort: "startDateTime:desc", "pagination[pageSize]": 6, "filters[documentId][$ne]": entityId(current) };
    if (categoryId) params["filters[category][documentId][$eq]"] = categoryId;
    if (e.eventType) params["filters[eventType][$eq]"] = e.eventType;
    const response = await strapi.get("/events", { params });
    res.json({ success: true, data: records(response).map(eventDto) });
  } catch (error) { next(error); }
});

router.get("/events/:id/statistics", async (req, res, next) => {
  try {
    const eventId = parseId(req.params.id); await getEvent(eventId);
    const response = await strapi.get("/event-photos", { params: { "filters[event][documentId][$eq]": eventId, "pagination[pageSize]": 1000, fields: "photographerName,views,likes,downloads" } });
    const photos = records(response).map(attributes);
    const totals = photos.reduce((all, photo) => ({ views: all.views + (photo.views || 0), likes: all.likes + (photo.likes || 0), downloads: all.downloads + (photo.downloads || 0) }), { views: 0, likes: 0, downloads: 0 });
    res.json({ success: true, data: { photosUploaded: photos.length, photographers: new Set(photos.map((p) => p.photographerName).filter(Boolean)).size, ...totals } });
  } catch (error) { next(error); }
});

router.get("/events/:id/comments", async (req, res, next) => {
  try { const response = await strapi.get("/comments", { params: { "filters[event][documentId][$eq]": req.params.id, "filters[isApproved][$eq]": true, sort: "createdAt:desc" } }); res.json({ success: true, data: records(response).map(commentDto) }); } catch (error) { next(error); }
});
router.post("/events/:id/comments", async (req, res, next) => {
  try {
    await getEvent(req.params.id); const name = clean(req.body.name), text = clean(req.body.text);
    if (!name || !text || name.length > 80 || text.length > 800) { const e = new Error("Name and a comment of up to 800 characters are required"); e.status = 400; throw e; }
    const response = await strapi.post("/comments", { data: { name, text, event: req.params.id, isApproved: false } });
    res.status(201).json({ success: true, message: "Comment submitted for moderation", data: commentDto(record(response)) });
  } catch (error) { next(error); }
});
export default router;

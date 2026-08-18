import { Router } from "express";
import { strapi, records, record, attributes } from "../lib/strapi.js";
import { eventDto, photoDto } from "../lib/normalizers.js";
const router = Router();
router.get("/home", async (_req, res, next) => {
  try {
    const [hero, featured, recent, photos] = await Promise.all([
      strapi.get("/hero-section", { params: { populate: "image" } }).catch(() => ({ data: {} })),
      strapi.get("/events", { params: { populate: "category,bannerImage", "filters[isFeatured][$eq]": true, sort: "startDateTime:desc", "pagination[pageSize]": 6 } }),
      strapi.get("/events", { params: { populate: "category,bannerImage", sort: "startDateTime:desc", "pagination[pageSize]": 6 } }),
      strapi.get("/event-photos", { params: { populate: "image,category,event", "filters[isApproved][$eq]": true, "filters[isPublic][$eq]": true, sort: "likes:desc", "pagination[pageSize]": 8 } })
    ]);
    const h = attributes(record(hero));
    res.json({ success: true, data: { hero: h?.title ? h : null, featuredEvents: records(featured).map(eventDto), recentEvents: records(recent).map(eventDto), featuredPhotos: records(photos).map(photoDto) } });
  } catch (error) { next(error); }
});
export default router;

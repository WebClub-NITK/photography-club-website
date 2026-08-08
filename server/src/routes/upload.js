import { Router } from "express";
import multer from "multer";
import FormData from "form-data";
import sanitizeHtml from "sanitize-html";
import { config } from "../config.js";
import { strapi, record, entityId } from "../lib/strapi.js";
import { photoDto } from "../lib/normalizers.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxUploadBytes, files: 10 }, fileFilter: (_req, file, done) => done(null, ["image/jpeg", "image/png"].includes(file.mimetype)) });
router.post("/photos/upload", upload.array("files", 10), async (req, res, next) => {
  try {
    const { eventId, categoryId, photographerName = "PClub member" } = req.body;
    const caption = sanitizeHtml(String(req.body.caption || ""), { allowedTags: [], allowedAttributes: {} }).trim();
    if (!eventId || !categoryId || !req.files?.length) { const e = new Error("files, eventId, and categoryId are required"); e.status = 400; throw e; }
    if (caption.length > 300 || photographerName.length > 100) { const e = new Error("Caption or photographer name is too long"); e.status = 400; throw e; }
    await Promise.all([strapi.get(`/events/${eventId}`), strapi.get(`/photo-categories/${categoryId}`)]);
    const photos = [];
    for (const file of req.files) {
      const form = new FormData(); form.append("files", file.buffer, { filename: file.originalname, contentType: file.mimetype });
      const uploaded = await strapi.post("/upload", form, { headers: form.getHeaders() }); const media = uploaded.data?.[0];
      const created = await strapi.post("/event-photos", { data: { caption, photographerName, event: eventId, category: categoryId, image: media.id, uploadDate: new Date().toISOString(), likes: 0, views: 0, downloads: 0, isApproved: false, isPublic: false } });
      photos.push(photoDto(record(created)));
    }
    res.status(201).json({ success: true, message: "Photo upload submitted for moderation", data: photos, photo: photos[0] });
  } catch (error) { next(error); }
});
export default router;

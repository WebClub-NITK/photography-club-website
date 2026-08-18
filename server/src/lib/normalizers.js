import { attributes, entityId, mediaUrl } from "./strapi.js";

const relation = (value) => attributes(value?.data || value);
const imageHeight = ["h-72", "h-56", "h-80", "h-60", "h-64"];

export function eventDto(entity) {
  const e = attributes(entity); const category = relation(e.category);
  const start = e.startDateTime || e.date;
  return { id: entityId(entity), title: e.title, slug: e.slug, category: category?.name || null,
    date: e.date || (start ? new Date(start).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null),
    dateTime: e.endDateTime ? `${e.startDateTime}/${e.endDateTime}` : start, time: e.time, venue: e.venue,
    organizer: e.organizer, eventType: e.eventType, registrationStatus: e.registrationStatus,
    contactPerson: e.contactPerson, bannerImage: mediaUrl(e.bannerImage), thumbnailColor: e.thumbnailColor || "#2D72D9",
    shortDescription: e.shortDescription, fullDescription: e.fullDescription || "", objectives: e.objectives || [],
    highlights: e.highlights || [], participants: e.participants || 0, isFeatured: Boolean(e.isFeatured) };
}
export function photoDto(entity, index = 0) {
  const p = attributes(entity); const category = relation(p.category); const event = p.event?.data || p.event;
  return { id: entityId(entity), src: mediaUrl(p.image), caption: p.caption || "Untitled photo",
    photographer: p.photographerName || "PClub member", uploadDate: p.uploadDate || p.createdAt,
    category: category?.name || null, likes: p.likes || 0, views: p.views || 0, downloads: p.downloads || 0,
    eventId: entityId(event), heightClass: imageHeight[index % imageHeight.length] };
}
export function commentDto(entity) { const c = attributes(entity); return { id: entityId(entity), name: c.name, text: c.text, createdAt: c.createdAt }; }

// Copy this service to the frontend's services/eventsService.js (or import it directly).
// VITE_API_URL defaults to the Express custom API, never to Strapi's admin API.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) throw new Error(payload.message || "Request failed");
  return payload.data;
}

export async function getEvents(filters = {}) {
  const params = new URLSearchParams(filters);
  return request(`/events${params.size ? `?${params}` : ""}`);
}
export async function getEventById(eventId) { return request(`/events/${encodeURIComponent(eventId)}`); }
export async function getGallery(eventId, filters = {}) {
  return request(`/gallery?${new URLSearchParams({ eventId, ...filters })}`);
}
export async function uploadPhoto({ files, caption, categoryId, eventId, photographerName }) {
  const body = new FormData();
  Array.from(files).forEach((file) => body.append("files", file));
  body.append("caption", caption); body.append("categoryId", categoryId); body.append("eventId", eventId);
  if (photographerName) body.append("photographerName", photographerName);
  return request("/photos/upload", { method: "POST", body });
}
export async function getCategories() { return request("/photo-categories"); }
export async function getRelatedEvents(eventId) { return request(`/events/${encodeURIComponent(eventId)}/related`); }
export async function getComments(eventId) { return request(`/events/${encodeURIComponent(eventId)}/comments`); }
export async function postComment(eventId, comment) { return request(`/events/${encodeURIComponent(eventId)}/comments`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(comment) }); }
export async function getStatistics(eventId) { return request(`/events/${encodeURIComponent(eventId)}/statistics`); }
export async function likePhoto(photoId) { return request(`/photos/${encodeURIComponent(photoId)}/like`, { method: "POST" }); }
export async function recordPhotoView(photoId) { return request(`/photos/${encodeURIComponent(photoId)}/view`, { method: "POST" }); }
export async function downloadPhoto(photoId) { return request(`/photos/${encodeURIComponent(photoId)}/download`, { method: "POST" }); }
export async function getHome() { return request("/home"); }

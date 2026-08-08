import axios from "axios";
import { config } from "../config.js";

export const strapi = axios.create({ baseURL: `${config.strapiUrl}/api`, timeout: 15000 });
strapi.interceptors.request.use((request) => {
  if (config.strapiToken) request.headers.Authorization = `Bearer ${config.strapiToken}`;
  return request;
});

export function records(response) {
  return Array.isArray(response.data?.data) ? response.data.data : [];
}
export function record(response) { return response.data?.data || null; }
export function entityId(entity) { return entity?.documentId || entity?.id; }
export function attributes(entity) { return entity?.attributes || entity || {}; }
export function mediaUrl(media) {
  const item = media?.data || media;
  const value = Array.isArray(item) ? item[0] : item;
  const data = attributes(value);
  if (!data?.url) return null;
  return data.url.startsWith("http") ? data.url : `${config.strapiUrl}${data.url}`;
}

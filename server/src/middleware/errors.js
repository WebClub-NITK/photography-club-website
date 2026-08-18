export function notFound(_req, res) { res.status(404).json({ success: false, message: "Endpoint not found" }); }
export function errorHandler(error, _req, res, _next) {
  const status = error.status || error.response?.status || 500;
  const message = error.response?.data?.error?.message || error.message || "Internal server error";
  if (status >= 500) console.error(error.response?.data || error);
  res.status(status).json({ success: false, message });
}

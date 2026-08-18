"use strict";

// Creates a small, restart-safe editorial dataset for immediate local testing.
module.exports = {
  async bootstrap({ strapi }) {
    const eventCategories = strapi.documents("api::event-category.event-category");
    const photoCategories = strapi.documents("api::photo-category.photo-category");
    const events = strapi.documents("api::event.event");

    async function ensurePublished(service, data) {
      const existing = await service.findFirst({ status: "draft", filters: { slug: { $eq: data.slug } } });
      if (existing) {
        if (!existing.publishedAt) return service.publish({ documentId: existing.documentId });
        return existing;
      }
      return service.create({ data, status: "published" });
    }

    const categoryByName = {};
    for (const name of ["Campus", "Workshop", "Competition", "Festival", "Photography", "Other"]) {
      categoryByName[name] = await ensurePublished(eventCategories, { name, slug: name.toLowerCase(), isActive: true });
    }
    for (const name of ["PClub Photos", "Campus", "Events", "Nature", "Portrait", "Others", "Competition", "Workshop", "Street"]) {
      await ensurePublished(photoCategories, { name, slug: name.toLowerCase().replace(/\s+/g, "-"), isActive: true });
    }

    const seedEvents = [
      ["Incident '25", "incident-25", "Campus", "PClub", "2025-03-04T10:00:00.000Z", "Open"],
      ["Incident '26", "incident-26", "Campus", "PClub", "2026-03-08T10:00:00.000Z", "Open"],
      ["Engineer '24", "engineer-24", "Workshop", "External", "2027-01-01T10:00:00.000Z", "Coming Soon"],
      ["Photography '24", "photography-24", "Competition", "PClub", "2024-01-01T10:00:00.000Z", "Closed"]
    ];
    for (const [title, slug, categoryName, eventType, startDateTime, registrationStatus] of seedEvents) {
      await ensurePublished(events, { title, slug, category: categoryByName[categoryName].documentId, date: startDateTime.slice(0, 10), startDateTime, time: "10:00 AM", venue: "NITK Campus", organizer: "Photography Club NITK", eventType, registrationStatus, contactPerson: "Event Coordinator", shortDescription: `Photography Club coverage for ${title}.`, fullDescription: `A curated visual archive for ${title}.`, objectives: ["Document campus stories", "Celebrate student photography"], highlights: ["Visual storytelling", "Student submissions"], participants: 100, isFeatured: true });
    }
  }
};

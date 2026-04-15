import { createClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

type SanityImageRef = {
  asset?: {
    _ref?: string;
    _type?: string;
  };
};

export type BeforeAfterItem = {
  _id: string;
  title: string;
  slug: string;
  area?: string;
  location?: string;
  description?: string;
  beforeImage?: SanityImageRef;
  afterImage?: SanityImageRef;
  projectDate?: string;
};

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01";

export const hasSanityConfig = Boolean(projectId && dataset);

const client = hasSanityConfig
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      perspective: "published",
    })
  : null;

const imageBuilder = client ? createImageUrlBuilder(client) : null;

export function getSanityImageUrl(image?: SanityImageRef, width = 1000) {
  if (!image || !imageBuilder) return null;
  return imageBuilder.image(image).width(width).fit("max").auto("format").url();
}

const beforeAfterQuery = `*[_type in ["beforeAfter", "recentProject"] && !(_id in path("drafts.**"))] | order(coalesce(projectDate, completedAt, _createdAt) desc) {
  _id,
  "title": coalesce(title, projectTitle, "Concrete Project"),
  "slug": coalesce(slug.current, _id),
  "area": coalesce(area, location),
  location,
  "description": coalesce(description, details),
  "projectDate": coalesce(projectDate, completedAt),
  "beforeImage": coalesce(beforeImage, before.image, beforePhoto),
  "afterImage": coalesce(afterImage, after.image, afterPhoto)
}`;

export async function getBeforeAfterItems() {
  if (!client) return [];

  const items = await client.fetch<BeforeAfterItem[]>(beforeAfterQuery);
  return items.filter((item) => item.beforeImage || item.afterImage);
}

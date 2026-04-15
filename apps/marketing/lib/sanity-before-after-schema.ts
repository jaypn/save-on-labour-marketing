export const beforeAfterSchema = {
  name: "beforeAfter",
  title: "Recent Project",
  type: "document",
  fields: [
    {
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule: { required: () => unknown }) => Rule.required(),
    },
    {
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
    },
    {
      name: "area",
      title: "Area",
      type: "string",
      description: "Example: Edmonton, Alberta or Sherwood Park, Alberta",
    },
    {
      name: "description",
      title: "Description",
      type: "text",
      rows: 4,
    },
    {
      name: "beforeImage",
      title: "Before Image",
      type: "image",
      options: { hotspot: true },
    },
    {
      name: "afterImage",
      title: "After Image",
      type: "image",
      options: { hotspot: true },
    },
    {
      name: "projectDate",
      title: "Project Date",
      type: "date",
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "area",
      media: "afterImage",
    },
  },
};
import {defineField, defineType} from 'sanity'

export const beforeAfterType = defineType({
  name: 'beforeAfter',
  title: 'Recent Project',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
    }),
    defineField({
      name: 'area',
      title: 'Area',
      type: 'string',
      description: 'Example: Edmonton, Alberta',
      validation: (Rule) => Rule.required().error('Area is required'),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required().error('Description is required'),
    }),
    defineField({
      name: 'beforeImage',
      title: 'Before Image',
      type: 'image',
      options: {hotspot: true},
      validation: (Rule) => Rule.required().error('Before image is required'),
    }),
    defineField({
      name: 'afterImage',
      title: 'After Image',
      type: 'image',
      options: {hotspot: true},
      validation: (Rule) => Rule.required().error('After image is required'),
    }),
    defineField({
      name: 'projectDate',
      title: 'Project Date',
      type: 'date',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'area',
      media: 'afterImage',
    },
  },
})
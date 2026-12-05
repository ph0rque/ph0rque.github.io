import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'data',
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Short copy for the card on the home page. */
      summary: z.string(),
      /** Opening line on the project page. */
      lede: z.string(),
      /** Meta description for the project page. */
      description: z.string(),
      week: z.number().int(),
      sections: z
        .array(z.object({ heading: z.string(), body: z.string() }))
        .length(3),
      technologies: z.array(z.string()),
      url: z.string().url(),
      urlType: z.enum(['video', 'presentation']),
      cover: z.object({
        src: image(),
        alt: z.string(),
        /** wide: a desktop or browser screenshot; tall: a phone or a narrow dialog. */
        shape: z.enum(['wide', 'tall']),
        glow: z.enum(['amber', 'violet']),
      }),
      order: z.number(),
      publishedAt: z.string().transform((str) => new Date(`${str}T12:00:00Z`)),
    }),
});

export const collections = { projects };

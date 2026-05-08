import { defineCollection, z } from 'astro:content';

const citas = defineCollection({
  type: 'content',
  schema: z.object({
    tipo: z.enum(['libro', 'poema', 'canción']).default('libro'),
    libro: z.string(),
    autor: z.string(),
    pagina: z.number().optional(),
    etiquetas: z.array(z.string()).default([]),
    fecha: z.coerce.date().optional(),
  }),
});

export const collections = { citas };

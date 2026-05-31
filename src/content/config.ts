import { defineCollection, z } from 'astro:content';

const citas = defineCollection({
  type: 'content',
  schema: z.object({
    tipo:     z.enum(['fragmento', 'cita', 'poema', 'canción', 'viñeta', 'post', 'película', 'serie']).default('fragmento'),
    titulo:   z.string().optional(),
    libro:    z.string().optional(),
    autor:    z.string(),
    pagina:   z.number().optional(),
    etiquetas:z.array(z.string()).default([]),
    fecha:    z.coerce.date().optional(),
    portada:  z.string().optional(),  // URL portada del libro
    imagen:   z.string().optional(),  // Imagen adjunta a esta entrada
    video:    z.string().optional(),  // URL YouTube / Vimeo
  }),
});

export const collections = { citas };

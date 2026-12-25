import Art from './Art'

const base = import.meta.env.BASE_URL
const covers = new Set(['ktu-digital-twin', 'ktu-cad-to-bim', 'hanger-placer', 'sleeve-opening', 'airflow-arrows', 'view-purger', 'tag-align', 'smart-annotate', 'unplaced-views', 'unplaced-legends', 'theater-study'])

// Rendered project image, with the line drawing as a fallback.
export default function Cover({ slug, alt = '', eager = false }: { slug: string; alt?: string; eager?: boolean }) {
  if (!covers.has(slug)) return <Art slug={slug} />
  return <img className="cover" src={`${base}img/work/${slug}.webp?v=${__BUILD__}`} alt={alt} width="1600" height="900" loading={eager ? 'eager' : 'lazy'} draggable={false} />
}

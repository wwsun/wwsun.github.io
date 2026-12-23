import { QuartzComponent, QuartzComponentConstructor } from "./types"
import repositories from "../../scripts/featured-projects.json"

interface FeaturedRepository {
  nameWithOwner: string
  description: string | null
  url: string
  homepageUrl: string | null
  isArchived: boolean
  primaryLanguage: {
    name: string
  } | null
}

const projects = repositories as FeaturedRepository[]

const FeaturedProjects: QuartzComponent = () => {
  return (
    <div class="featured-projects">
      {projects.map((project) => (
        <article class="featured-project">
          <h3 class="featured-project-name">
            <a href={project.url} target="_blank" rel="noopener noreferrer">
              {project.nameWithOwner}
            </a>
          </h3>
          {project.description && <p class="featured-project-description">{project.description}</p>}
          <p class="featured-project-meta">
            {project.primaryLanguage && <span>{project.primaryLanguage.name}</span>}
            {project.isArchived && <span>Archived</span>}
            {project.homepageUrl && (
              <a href={project.homepageUrl} target="_blank" rel="noopener noreferrer">
                Visit project
              </a>
            )}
          </p>
        </article>
      ))}
    </div>
  )
}

FeaturedProjects.css = `
.featured-projects {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin: 1.5rem 0 2rem;
}

.featured-project {
  display: flex;
  flex-direction: column;
  min-width: 0;
  margin: 0;
  padding: 1.1rem 1.2rem;
  border: 1px solid var(--ds-color-border-default);
  border-radius: var(--ds-radius-lg);
  background: var(--ds-color-bg-surface);
}

.featured-project-name {
  margin: 0 0 0.5rem !important;
  font-size: 1.05rem !important;
  line-height: 1.4 !important;
  overflow-wrap: anywhere;
}

.featured-project-description {
  flex: 1;
  margin: 0 0 0.8rem !important;
  color: var(--ds-color-text-secondary);
  font-size: 0.9rem;
  line-height: 1.65 !important;
}

.featured-project-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 0.8rem;
  margin: 0 !important;
  color: var(--ds-color-text-muted);
  font-size: 0.8rem;
  line-height: 1.4 !important;
}

@media all and (max-width: 600px) {
  .featured-projects {
    grid-template-columns: 1fr;
  }
}
`

export default (() => FeaturedProjects) satisfies QuartzComponentConstructor

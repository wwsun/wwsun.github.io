import type { JSX } from "preact"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

interface HeaderLink {
  label: string
  href: string
  icon: "github" | "twitter" | "email" | "rss"
  external?: boolean
}

interface Options {
  links?: HeaderLink[]
}

const defaultLinks: HeaderLink[] = [
  {
    label: "GitHub",
    href: "https://github.com/wwsun",
    icon: "github",
    external: true,
  },
  {
    label: "Twitter",
    href: "https://twitter.com/welles_sun",
    icon: "twitter",
    external: true,
  },
  {
    label: "Email",
    href: "mailto:ww.sun@outlook.com",
    icon: "email",
  },
  {
    label: "RSS",
    href: "/index.xml",
    icon: "rss",
  },
]

const icons: Record<HeaderLink["icon"], () => JSX.Element> = {
  github: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3Z"
      />
    </svg>
  ),
  twitter: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"
      />
    </svg>
  ),
  email: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M3 6.5h18v11H3zM3.5 7l8.5 6 8.5-6"
      />
    </svg>
  ),
  rss: () => (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M6.2 17.8a2.2 2.2 0 1 1-4.4 0 2.2 2.2 0 0 1 4.4 0ZM1.8 8.7v3.3a10.1 10.1 0 0 1 10.1 10.1h3.3A13.4 13.4 0 0 0 1.8 8.7ZM1.8 2v3.3c10.2 0 18.4 8.2 18.4 18.4h3.3C23.5 11.7 13.8 2 1.8 2Z"
      />
    </svg>
  ),
}

export default ((opts?: Options) => {
  const links = opts?.links ?? defaultLinks

  const HeaderLinks: QuartzComponent = ({ displayClass }: QuartzComponentProps) => {
    return (
      <div class={classNames(displayClass, "header-links")}>
        {links.map((link) => (
          <a
            class="header-link"
            href={link.href}
            aria-label={link.label}
            title={link.label}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noopener noreferrer" : undefined}
          >
            {icons[link.icon]()}
          </a>
        ))}
      </div>
    )
  }

  return HeaderLinks
}) satisfies QuartzComponentConstructor<Options>

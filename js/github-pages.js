/**
 * fettahpolat.dev — GitHub Pages Live Hub & Smart Route Resolver
 *
 * 1) Alan adı duyarlı yönlendirme:
 *    - fettahpolat.dev veya fettahpolat.github.io üzerinde "/<repo>/" yolunu kullanır.
 *    - Yerel önizlemede (localhost) doğrudan https://fettahpolat.github.io/<repo>/ açar.
 * 2) Canlı keşif:
 *    - GitHub API üzerinden has_pages=true olan yeni projeleri otomatik algılar
 *      ve çekirdek sitedeki modül listesiyle birleştirir.
 */

const GITHUB_USER = 'fettahpolat';
const PAGES_HOSTS = new Set(['fettahpolat.dev', 'www.fettahpolat.dev', 'fettahpolat.github.io']);

export function resolveModuleUrl(mod) {
  if (mod.url) return mod.url; // kendi alan adı olan uygulama
  if (!mod.path && !mod.repo) return null;
  const host = window.location.hostname;
  const slugPath = mod.path || `/${mod.repo}/`;

  if (PAGES_HOSTS.has(host)) {
    return slugPath;
  }
  if (mod.repo) {
    return `https://${GITHUB_USER}.github.io/${mod.repo}/`;
  }
  return slugPath;
}

export function formatRelativeDate(iso) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export async function syncGitHubPages(curatedItems) {
  const endpoint = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`;
  try {
    const res = await fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const repos = await res.json();

    const pagesRepos = repos.filter(
      (r) => r.has_pages && !r.archived && r.name.toLowerCase() !== `${GITHUB_USER}.github.io`
    );

    const curatedByRepo = new Map(
      curatedItems.filter((m) => m.repo).map((m) => [m.repo.toLowerCase(), m])
    );

    const extraPages = [];
    for (const repo of pagesRepos) {
      const existing = curatedByRepo.get(repo.name.toLowerCase());
      if (existing) {
        existing.pushed_at = repo.pushed_at;
        existing.primary_language = repo.language;
      } else {
        extraPages.push({
          slug: repo.name,
          repo: repo.name,
          title: repo.name
            .replace(/[-_]+/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          subtitle: 'Canlı Web Uygulaması',
          category: 'pages',
          is_github_pages: true,
          featured: false,
          year: String(new Date(repo.pushed_at).getFullYear()),
          status: 'Yayında',
          path: `/${repo.name}/`,
          github_url: repo.html_url,
          summary: repo.description || 'GitHub Pages üzerinde yayında olan web uygulaması.',
          details: [
            repo.description || 'GitHub Pages üzerinde barındırılan web uygulaması.',
            `Birincil dil: ${repo.language || 'Web'}`,
          ],
          stack: [repo.language || 'Web', 'GitHub Pages'],
          pushed_at: repo.pushed_at,
          laravel_module: `Modules\\${repo.name.replace(/(^\w|[-_]\w)/g, (m) => m.replace(/[-_]/, '').toUpperCase())}`,
        });
      }
    }

    return {
      synced: true,
      totalPages: pagesRepos.length,
      extraPages,
    };
  } catch {
    return {
      synced: false,
      totalPages: curatedItems.filter((m) => m.is_github_pages).length,
      extraPages: [],
    };
  }
}

/**
 * fettahpolat.dev — Data Model Repository Layer
 *
 * Statik modda ./data/*.json modellerini yükler.
 * Laravel CMS geçişinde yalnızca DATA_BASE '/api/v1' olarak değiştirilerek
 * Eloquent API kaynaklarına doğrudan bağlanabilir.
 */

const DATA_BASE = window.FP_API_BASE || './data';

async function fetchModel(resource) {
  const suffix = DATA_BASE.startsWith('./') ? '.json' : '';
  const url = `${DATA_BASE}/${resource}${suffix}`;
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`Model yüklenemedi: ${resource} (${response.status})`);
  }
  return response.json();
}

export const Models = {
  loadAll() {
    return Promise.all([
      fetchModel('profile'),
      fetchModel('modules'),
      fetchModel('experiences'),
      fetchModel('skills'),
      fetchModel('credentials'),
    ]).then(([profile, modules, experiences, skills, credentials]) => ({
      profile,
      modules,
      experiences,
      skills,
      credentials,
    }));
  },
};

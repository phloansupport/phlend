const BASE = "https://psgc.gitlab.io/api";

// One request per list for the whole session: the address pickers share the same lists.
const cache = new Map();

const list = async (path) => {
  if (!cache.has(path)) {
    const request = fetch(`${BASE}${path}`)
      .then((res) => {
        if (!res.ok) throw new Error("Address list unavailable");
        return res.json();
      })
      .then((rows) =>
        rows
          .map((row) => ({ code: row.code, name: row.name }))
          .sort((a, b) => a.name.localeCompare(b.name)),
      )
      .catch((error) => {
        cache.delete(path);
        throw error;
      });
    cache.set(path, request);
  }
  return cache.get(path);
};

export const psgcRegions = () => list("/regions/");

export const psgcProvinces = (regionCode) => list(`/regions/${regionCode}/provinces/`);

export const psgcCities = ({ regionCode, provinceCode }) =>
  list(provinceCode ? `/provinces/${provinceCode}/cities-municipalities/` : `/regions/${regionCode}/cities-municipalities/`);

export const psgcBarangays = (cityCode) => list(`/cities-municipalities/${cityCode}/barangays/`);
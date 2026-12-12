import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { psgcBarangays, psgcCities, psgcProvinces, psgcRegions } from "@/lib/psgc";
import PickerField from "@/components/borrower/apply/wizard/PickerField";

const toOptions = (rows) => rows.map((row) => ({ value: row.code, label: row.name }));

/**
 * Cascading region → province → city → barangay pickers.
 * `prefix` lets the same block drive the present, birth and permanent addresses.
 */
export default function AddressFields({ form, setField, prefix = "" }) {
  const key = (name) => `${prefix}${name}`;

  const [regions, setRegions] = useState([]);
  const [regionCode, setRegionCode] = useState("");
  const [provinces, setProvinces] = useState([]);
  const [provinceCode, setProvinceCode] = useState("");
  const [cities, setCities] = useState([]);
  const [cityCode, setCityCode] = useState("");
  const [barangays, setBarangays] = useState([]);
  const [busy, setBusy] = useState("");
  const [failed, setFailed] = useState(false);

  // Restore the codes behind the saved names when the step is reopened.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const regionRows = await psgcRegions().catch(() => {
        if (!cancelled) setFailed(true);
        return [];
      });
      if (cancelled) return;
      setRegions(regionRows);

      const region = regionRows.find((row) => row.name === form[key("region")]);
      if (!region) return;
      setRegionCode(region.code);

      const provinceRows = await psgcProvinces(region.code).catch(() => []);
      if (cancelled) return;
      setProvinces(provinceRows);

      const province = provinceRows.find((row) => row.name === form[key("province")]);
      let cityRows = [];
      if (province) {
        setProvinceCode(province.code);
        cityRows = await psgcCities({ provinceCode: province.code }).catch(() => []);
      } else if (!provinceRows.length) {
        cityRows = await psgcCities({ regionCode: region.code }).catch(() => []);
      }
      if (cancelled) return;
      setCities(cityRows);

      const city = cityRows.find((row) => row.name === form[key("city")]);
      if (!city) return;
      setCityCode(city.code);

      const barangayRows = await psgcBarangays(city.code).catch(() => []);
      if (!cancelled) setBarangays(barangayRows);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const chooseRegion = async (code) => {
    const region = regions.find((row) => row.code === code);
    setRegionCode(code);
    setProvinceCode("");
    setCityCode("");
    setProvinces([]);
    setCities([]);
    setBarangays([]);
    setField(key("region"), region?.name ?? "");
    setField(key("province"), "");
    setField(key("city"), "");
    setField(key("barangay"), "");
    if (!code) return;

    setBusy("province");
    try {
      const rows = await psgcProvinces(code);
      setProvinces(rows);
      if (!rows.length) {
        setBusy("city");
        setCities(await psgcCities({ regionCode: code }));
      }
    } catch {
      setProvinces([]);
    } finally {
      setBusy("");
    }
  };

  const chooseProvince = async (code) => {
    const province = provinces.find((row) => row.code === code);
    setProvinceCode(code);
    setCityCode("");
    setCities([]);
    setBarangays([]);
    setField(key("province"), province?.name ?? "");
    setField(key("city"), "");
    setField(key("barangay"), "");
    if (!code) return;

    setBusy("city");
    try {
      setCities(await psgcCities({ regionCode, provinceCode: code }));
    } catch {
      setCities([]);
    } finally {
      setBusy("");
    }
  };

  const chooseCity = async (code) => {
    const city = cities.find((row) => row.code === code);
    setCityCode(code);
    setBarangays([]);
    setField(key("city"), city?.name ?? "");
    setField(key("barangay"), "");
    if (!code) return;

    setBusy("barangay");
    try {
      setBarangays(await psgcBarangays(code));
    } catch {
      setBarangays([]);
    } finally {
      setBusy("");
    }
  };

  const chooseBarangay = (code) => {
    const barangay = barangays.find((row) => row.code === code);
    setField(key("barangay"), barangay?.name ?? "");
  };

  return (
    <div className="space-y-4">
      <PickerField
        label="Region"
        value={regionCode}
        onChange={chooseRegion}
        options={toOptions(regions)}
        placeholder={failed ? "Address list unavailable" : "Select region"}
        searchable
      />
      <div className="grid grid-cols-2 gap-3">
        <PickerField
          label="Province"
          value={provinceCode}
          onChange={chooseProvince}
          options={toOptions(provinces)}
          placeholder={provinces.length ? "Select province" : "N/A"}
          searchable
        />
        <PickerField
          label="City / Municipality"
          value={cityCode}
          onChange={chooseCity}
          options={toOptions(cities)}
          placeholder="Select city"
          searchable
        />
      </div>
      <PickerField
        label="Barangay"
        value={barangays.find((row) => row.name === form[key("barangay")])?.code ?? ""}
        onChange={chooseBarangay}
        options={toOptions(barangays)}
        placeholder="Select barangay"
        searchable
      />
      {busy ? (
        <p className="flex items-center gap-1.5 text-[11px] text-[#8A9099]">
          <Loader2 className="h-3 w-3 animate-spin" /> Loading {busy} list…
        </p>
      ) : null}
    </div>
  );
}
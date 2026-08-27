import { useEffect, useState } from 'react';

export type LocationOption = { code: string; name: string };

export type LocationStatus = 'loading' | 'ready' | 'unavailable';

/**
 * Loads PSGC provinces and the cities of the selected province from our own
 * LocationController proxy. Reports `unavailable` when the upstream lookup
 * returns nothing so callers can fall back to free-text entry instead of
 * showing empty dropdowns.
 */
export function usePhilippineLocations(provinceCode: string) {
    const [provinces, setProvinces] = useState<LocationOption[]>([]);
    const [cities, setCities] = useState<LocationOption[]>([]);
    const [status, setStatus] = useState<LocationStatus>('loading');
    const [citiesLoading, setCitiesLoading] = useState(false);

    useEffect(() => {
        let cancelled = false;

        fetch(route('locations.provinces'), { headers: { Accept: 'application/json' } })
            .then((response) => (response.ok ? response.json() : Promise.reject()))
            .then((payload: { data: LocationOption[] }) => {
                if (cancelled) {
                    return;
                }

                if (payload.data.length === 0) {
                    setStatus('unavailable');
                    return;
                }

                setProvinces(payload.data);
                setStatus('ready');
            })
            .catch(() => {
                if (!cancelled) {
                    setStatus('unavailable');
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        if (!provinceCode) {
            setCities([]);
            return;
        }

        let cancelled = false;
        setCitiesLoading(true);

        fetch(route('locations.cities', { province: provinceCode }), { headers: { Accept: 'application/json' } })
            .then((response) => (response.ok ? response.json() : Promise.reject()))
            .then((payload: { data: LocationOption[] }) => {
                if (!cancelled) {
                    setCities(payload.data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setCities([]);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setCitiesLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [provinceCode]);

    return { provinces, cities, status, citiesLoading };
}

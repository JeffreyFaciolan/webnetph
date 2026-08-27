<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * Cached client for the public PSGC API (psgc.gitlab.io), which serves the
 * Philippine Standard Geographic Code hierarchy without an API key. Responses
 * are normalised to `['code' => ..., 'name' => ...]` so callers never depend on
 * the upstream payload shape.
 */
class PhilippineLocationService
{
    private const CACHE_TTL_DAYS = 30;

    /**
     * @return array<int, array{code: string, name: string}>
     */
    public function provinces(): array
    {
        return $this->cached('psgc:provinces', function (): array {
            $provinces = $this->options($this->fetch('/provinces/'));

            if ($provinces === []) {
                return [];
            }

            // NCR is a region rather than a province, so surface it alongside
            // the provinces or Metro Manila cities would be unreachable.
            $provinces[] = ['code' => $this->ncrCode(), 'name' => 'Metro Manila (NCR)'];

            return $this->sorted($provinces);
        });
    }

    /**
     * @return array<int, array{code: string, name: string}>
     */
    public function cities(string $provinceCode): array
    {
        return $this->cached("psgc:cities:{$provinceCode}", function () use ($provinceCode): array {
            $parent = $provinceCode === $this->ncrCode() ? 'regions' : 'provinces';

            return $this->sorted($this->options($this->fetch("/{$parent}/{$provinceCode}/cities-municipalities/")));
        });
    }

    public function provinceName(string $code): ?string
    {
        return $this->nameFor($this->provinces(), $code);
    }

    public function cityName(string $provinceCode, string $code): ?string
    {
        return $this->nameFor($this->cities($provinceCode), $code);
    }

    private function ncrCode(): string
    {
        return (string) config('services.psgc.ncr_code');
    }

    /**
     * @param  array<int, mixed>  $rows
     * @return array<int, array{code: string, name: string}>
     */
    private function options(array $rows): array
    {
        $options = [];

        foreach ($rows as $row) {
            if (! is_array($row)) {
                continue;
            }

            $code = (string) ($row['code'] ?? '');
            $name = (string) ($row['name'] ?? '');

            if ($code !== '' && $name !== '') {
                $options[] = ['code' => $code, 'name' => $name];
            }
        }

        return $options;
    }

    /**
     * @param  array<int, array{code: string, name: string}>  $options
     * @return array<int, array{code: string, name: string}>
     */
    private function sorted(array $options): array
    {
        usort($options, fn (array $a, array $b): int => strcasecmp($a['name'], $b['name']));

        return $options;
    }

    /**
     * @param  array<int, array{code: string, name: string}>  $options
     */
    private function nameFor(array $options, string $code): ?string
    {
        foreach ($options as $option) {
            if ($option['code'] === $code) {
                return $option['name'];
            }
        }

        return null;
    }

    private function cached(string $key, \Closure $resolve): array
    {
        if (Cache::has($key)) {
            return Cache::get($key);
        }

        $result = $resolve();

        // Don't cache empty results — a transient API failure shouldn't lock
        // the dropdowns out for 30 days once the outage clears.
        if ($result !== []) {
            Cache::put($key, $result, now()->addDays(self::CACHE_TTL_DAYS));
        }

        return $result;
    }

    /**
     * @return array<int, mixed>
     */
    private function fetch(string $endpoint): array
    {
        $response = Http::baseUrl(config('services.psgc.base_url'))
            ->timeout(10)
            ->acceptJson()
            ->get($endpoint);

        if ($response->failed()) {
            Log::warning('PSGC API request failed', [
                'endpoint' => $endpoint,
                'status' => $response->status(),
                'body' => str($response->body())->limit(300)->toString(),
            ]);

            return [];
        }

        $data = $response->json();

        return is_array($data) ? $data : [];
    }
}

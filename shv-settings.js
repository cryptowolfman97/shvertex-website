/**
 * SH Vertex — Site Settings Loader v4 (reads the single store_release record)
 * Plain fetch() to Supabase REST — no library dependency, no timing issues.
 */
(async function () {
  const SUPABASE_URL  = 'https://ovdxetyadfsxehwnbyuz.supabase.co';
  const PUBLISHABLE_KEY = 'sb_publishable_3J-H60daCgWdhSvpdXi0zw_QpPax3Dz';
  const FALLBACK_URL  = 'https://github.com/cryptowolfman97/shvertex-website/releases/download/v1.0/app-debug.apk';

  function applyUrl(url) {
    window.SHV_APK_URL = url;
    document.querySelectorAll('[data-shv-apk-link]').forEach(el => { el.href = url; });
  }

  applyUrl(FALLBACK_URL);

  try {
    const res = await fetch(
      SUPABASE_URL + '/rest/v1/store_release?select=apk_url&limit=1',
      { headers: { 'apikey': PUBLISHABLE_KEY } }
    );
    if (res.ok) {
      const data = await res.json();
      if (data && data.length > 0 && data[0].apk_url) applyUrl(data[0].apk_url);
    }
  } catch (e) {}
})();

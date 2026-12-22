/* ============================================================================
   FitCoach v3.8.0 — Self-Hosted OTA Auto-Updater (@capgo/capacitor-updater)
   Checks https://ntp1995.github.io/x5m/ota-version.json & downloads bundle.zip
   from GitHub Releases (ota-latest) — zero third-party account, 100% offline!
   ============================================================================ */

const FC_OTA_VERSION_URL = 'https://ntp1995.github.io/x5m/ota-version.json';
const FC_OTA_DEFAULT_BUNDLE_URL = 'https://github.com/ntp1995/x5m/releases/download/ota-latest/bundle.zip';
let _fcOtaChecking = false;
let _fcOtaPendingBundle = null;

function getCapacitorUpdaterPlugin() {
    try {
        if (typeof window !== 'undefined' && window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) {
            return (window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorUpdater) || null;
        }
    } catch (e) {}
    return null;
}

function isNativeOtaAvailable() {
    return !!getCapacitorUpdaterPlugin();
}

function compareSemver(a, b) {
    const pa = String(a || '0.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    const pb = String(b || '0.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length, 3);
    for (let i = 0; i < len; i++) {
        const na = pa[i] || 0;
        const nb = pb[i] || 0;
        if (na > nb) return 1;
        if (na < nb) return -1;
    }
    return 0;
}

function showOtaToast(text, actionLabel, actionFn) {
    const toast = document.getElementById('appUpdateToast');
    if (!toast) {
        if (typeof msg === 'function') msg(text);
        return;
    }
    toast.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = text;
    span.style.cssText = 'font-weight:700; font-size:12.5px;';
    toast.appendChild(span);

    if (actionLabel && typeof actionFn === 'function') {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = actionLabel;
        btn.style.cssText = 'margin-left:10px; padding:5px 11px; border-radius:99px; border:none; background:#34c759; color:#ffffff; font-size:11.5px; font-weight:800; cursor:pointer;';
        btn.onclick = actionFn;
        toast.appendChild(btn);
    }
    toast.classList.add('show');
}

function hideOtaToast() {
    const toast = document.getElementById('appUpdateToast');
    if (toast) toast.classList.remove('show');
}

async function applyDownloadedOtaBundle() {
    const updater = getCapacitorUpdaterPlugin();
    if (!updater || !_fcOtaPendingBundle) return;
    try {
        try { localStorage.removeItem('fc_ota_pending_version'); } catch (e) {}
        await updater.set(_fcOtaPendingBundle);
    } catch (err) {
        console.warn('[OTA] Failed to apply bundle:', err);
        if (typeof msg === 'function') msg('ไม่สามารถสลับเวอร์ชันใหม่ได้ กรุณาลองรีสตาร์ทแอป');
    }
}

async function checkAndApplyOtaUpdate(isManual) {
    const updater = getCapacitorUpdaterPlugin();
    if (!updater) {
        if (isManual && typeof msg === 'function') msg('โหมดเว็บกำลังรีเฟรชแคชอัตโนมัติ...');
        return false;
    }
    if (_fcOtaChecking) return false;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (isManual && typeof msg === 'function') msg('ออฟไลน์อยู่ — กรุณาเชื่อมต่อเน็ตก่อนตรวจหาอัปเดต');
        return false;
    }

    _fcOtaChecking = true;
    try {
        if (isManual && typeof msg === 'function') msg('กำลังตรวจหาอัปเดต OTA...');
        const res = await fetch(`${FC_OTA_VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const info = await res.json();
        const remoteVer = String(info && info.version ? info.version : '').trim();
        const curVer = (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '0.0.0');
        if (!remoteVer || compareSemver(remoteVer, curVer) <= 0) {
            if (isManual && typeof msg === 'function') msg(`แอปเป็นเวอร์ชันล่าสุดแล้ว (v${curVer})`);
            return false;
        }

        // If already downloaded this exact version, prompt to restart
        if (_fcOtaPendingBundle && _fcOtaPendingBundle.version === remoteVer) {
            showOtaToast(`อัปเดต v${remoteVer} พร้อมใช้งานแล้ว`, 'รีสตาร์ทเลย', applyDownloadedOtaBundle);
            return true;
        }

        const bundleUrl = (info && info.url ? info.url : FC_OTA_DEFAULT_BUNDLE_URL) + `?v=${encodeURIComponent(remoteVer)}&t=${Date.now()}`;
        showOtaToast(`พบอัปเดตใหม่ v${remoteVer} — กำลังดาวน์โหลด...`);

        const bundle = await updater.download({
            url: bundleUrl,
            version: remoteVer
        });
        _fcOtaPendingBundle = bundle;
        try { localStorage.setItem('fc_ota_pending_version', remoteVer); } catch (e) {}

        // Queue for next restart automatically, and offer 1-tap immediate restart
        if (typeof updater.next === 'function') {
            try { await updater.next({ id: bundle.id }); } catch (e) {}
        }
        showOtaToast(`ดาวน์โหลด v${remoteVer} เสร็จแล้ว!`, 'รีสตาร์ทใช้ทันที', applyDownloadedOtaBundle);
        return true;
    } catch (err) {
        console.warn('[OTA] Check/download warning:', err);
        hideOtaToast();
        if (isManual && typeof msg === 'function') msg('ยังไม่พบแพ็กอัปเดตใหม่หรือโหลดไม่สำเร็จ ลองอีกครั้งภายหลังครับ');
        return false;
    } finally {
        _fcOtaChecking = false;
    }
}

(function bootFitCoachOtaUpdater() {
    const updater = getCapacitorUpdaterPlugin();
    if (!updater) return;

    // 1. CRITICAL: Tell @capgo/capacitor-updater immediately that this bundle is healthy (prevents rollback!)
    try {
        updater.notifyAppReady();
    } catch (e) {
        console.warn('[OTA] notifyAppReady warning:', e);
    }

    // 2. Listen for download progress feedback
    try {
        if (typeof updater.addListener === 'function') {
            updater.addListener('download', (evt) => {
                if (evt && typeof evt.percent === 'number' && evt.percent > 0 && evt.percent < 100) {
                    showOtaToast(`กำลังโหลดอัปเดต OTA... ${Math.round(evt.percent)}%`);
                }
            });
        }
    } catch (e) {}

    // 3. Check on startup (after 3.5s) and whenever app returns to foreground
    setTimeout(() => { checkAndApplyOtaUpdate(false); }, 3500);
    if (typeof document !== 'undefined') {
        let lastCheckTs = Date.now();
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && (Date.now() - lastCheckTs > 10 * 60 * 1000)) {
                lastCheckTs = Date.now();
                checkAndApplyOtaUpdate(false);
            }
        });
    }
})();

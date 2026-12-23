/* FitCoach v3.0 — Timezone Engine, Reactive State Store (D) & Session Builder */
/* ============ THAI TIMEZONE (Asia/Bangkok, GMT+7) HELPERS ============ */
function iso(d = new Date()) {
    try {
        // Ensure date string strictly adheres to Thai Local Date (YYYY-MM-DD)
        return new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Bangkok',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).format(d instanceof Date ? d : new Date(d));
    } catch (e) {
        const dt = d instanceof Date ? d : new Date(d);
        const y = dt.getFullYear();
        const m = String(dt.getMonth() + 1).padStart(2, '0');
        const day = String(dt.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    }
}

function formatThaiTime(dateObj = new Date()) {
    try {
        return new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Bangkok',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).format(dateObj instanceof Date ? dateObj : new Date(dateObj));
    } catch (e) {
        const dt = dateObj instanceof Date ? dateObj : new Date(dateObj);
        return String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0');
    }
}

function getThaiDayOfWeek(d = new Date()) {
    try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Bangkok', weekday: 'short' }).format(d instanceof Date ? d : new Date(d));
        const map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
        return map[parts] !== undefined ? map[parts] : d.getDay();
    } catch (e) {
        return d.getDay();
    }
}

function fmt(s) { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0') }
function exOf(k) { return (D.bs && SAFE[k]) ? SAFE[k] : k }
function todayCheck() { return D.checks.find(x => x.d === iso()) || null }

function addDaysThaiIso(baseIso, deltaDays) {
    const dt = new Date(baseIso + 'T12:00:00+07:00');
    dt.setUTCDate(dt.getUTCDate() + deltaDays);
    return iso(dt);
}

function getLatestValidWeight(fallback = 77.1) {
    if (typeof D !== 'undefined' && Array.isArray(D.checks)) {
        for (let i = D.checks.length - 1; i >= 0; i--) {
            const w = Number(D.checks[i] && D.checks[i].w);
            if (w >= 30 && w <= 250) return w;
        }
    }
    const bioW = Number(D?.cfg?.biometrics?.weight || D?.cfg?.bmrInfo?.weight || D?.cfg?.startWeight || 0);
    return bioW >= 30 ? bioW : fallback;
}

function weighStreak() {
    let streak = 0;
    const todayStr = iso();
    const hasWeighOn = (ds) => Array.isArray(D.checks) && D.checks.some(x => x && x.d === ds && Number(x.w) >= 30);
    // Do not drop yesterday's streak to 0 before morning weigh-in today
    const startOffset = hasWeighOn(todayStr) ? 0 : 1;
    for (let i = startOffset; i < 365; i++) {
        const ds = addDaysThaiIso(todayStr, -i);
        if (hasWeighOn(ds)) streak++;
        else break;
    }
    return streak;
}

function daysSinceWeigh() {
    const sorted = (D.checks || []).filter(x => x && Number(x.w) >= 30).sort((a, b) => b.d.localeCompare(a.d));
    if (!sorted.length) return 999;
    const todayMs = new Date(iso() + 'T00:00:00+07:00').getTime();
    const lastMs = new Date(sorted[0].d + 'T00:00:00+07:00').getTime();
    return Math.max(0, Math.floor((todayMs - lastMs) / 864e5));
}

/* Flexible Movement Streak (>= 10 min ANY workout/walk/micro session) + 1 Weekly Grace Card */
function isActiveMovementDate(ds) {
    const minSec = 540; // ~9-10 min threshold so 10-min QW/FB10 finished in 9m15s always counts!
    const daySec = (D.sessions || [])
        .filter(s => s && s.date === ds)
        .reduce((sum, s) => sum + (Number(s.duration_sec) || 600), 0);
    if (daySec >= minSec) return true;
    if (D.morningCardio && D.morningCardio.date === ds && (Number(D.morningCardio.mins) || 0) >= 10) return true;
    const chk = (D.checks || []).find(c => c && c.d === ds);
    const stepTgt = Number(D?.cfg?.stepTarget) || 8000;
    if (chk && Number(chk.steps) >= stepTgt) return true;
    return false;
}

function getIsoWeekBucket(ds) {
    // Monday-anchored week bucket in +07:00 for 1 Grace Card per week
    const dt = new Date(ds + 'T12:00:00+07:00');
    const dowMon0 = (getThaiDayOfWeek(dt) + 6) % 7; // Mon=0 .. Sun=6
    dt.setUTCDate(dt.getUTCDate() - dowMon0);
    return iso(dt);
}

function workoutStreakInfo() {
    const todayStr = iso();
    const startStr = (D && D.start) ? D.start : todayStr;
    const todayDone = isActiveMovementDate(todayStr);
    const graceUsedByWeek = {};
    let activeStreak = 0;
    let graceUsedCount = 0;

    // Walk backward from today (if done) or yesterday (so morning doesn't reset streak to 0)
    const startOffset = todayDone ? 0 : 1;
    for (let i = startOffset; i < 365; i++) {
        const ds = addDaysThaiIso(todayStr, -i);
        if (ds < startStr && !isActiveMovementDate(ds)) break;
        if (isActiveMovementDate(ds)) {
            activeStreak++;
        } else {
            // Only apply weekly grace card if there is at least 1 active day earlier (or already accumulated)
            const wkKey = getIsoWeekBucket(ds);
            const hasEarlierActivity = (D.sessions || []).some(s => s && s.date < ds);
            if (!graceUsedByWeek[wkKey] && (activeStreak > 0 || hasEarlierActivity)) {
                graceUsedByWeek[wkKey] = ds;
                graceUsedCount++;
            } else {
                break;
            }
        }
    }
    const curWeekKey = getIsoWeekBucket(todayStr);
    const graceRemainingThisWeek = graceUsedByWeek[curWeekKey] ? 0 : 1;
    return {
        streak: activeStreak,
        todayDone,
        graceRemainingThisWeek,
        graceUsedThisWeek: !!graceUsedByWeek[curWeekKey],
        graceUsedDateThisWeek: graceUsedByWeek[curWeekKey] || null
    };
}


/* ============ STATE ============ */
const D = JSON.parse(localStorage.getItem('fit') || 'null') || { start: iso(), bs: false, outdoorMode: false, checks: [{ d: iso(), w: 77.3, bf: 25.9, hrv: 73, pain: null }], sessions: [], sets: [], cfg: { url: '', key: '', code: '' } };
if (D.schOffs && !D.schOffsUpdatedAt) { D.schOffsUpdatedAt = Date.now(); }
if (D.outdoorMode === undefined) { D.outdoorMode = false; }
D.cfg = D.cfg || { url: '', key: '', code: '', aiKey: '', aiKeyBackup: '' };
if (!D.cfg.savedFoods || D.cfg.savedFoods.length === 0) {
    D.cfg.savedFoods = [
        { id: 'fav_def_1', name: 'นมโปรตีนพาสเจอร์ไรส์ RTD', portion: '1 ขวด (350 มล.)', cal: 170, pro: 28, carbs: 8, fat: 2.5, sugar: 2, sodium: 160 },
        { id: 'fav_def_2', name: 'กล้วยหอม', portion: '1 ผล', cal: 105, pro: 1, carbs: 27, fat: 0, sugar: 14, sodium: 1 },
        { id: 'fav_def_3', name: 'ไข่ต้ม', portion: '2 ฟอง', cal: 140, pro: 12, carbs: 1, fat: 10, sugar: 0, sodium: 120 },
        { id: 'fav_def_4', name: 'อกไก่นุ่ม 7-Eleven', portion: '1 ชิ้น (100g)', cal: 100, pro: 20, carbs: 1, fat: 1.5, sugar: 1, sodium: 350 },
        { id: 'fav_def_5', name: 'ต้มยำไก่ใส่เห็ดพร้อมข้าวสวย', portion: '1 ชุด', cal: 470, pro: 32, carbs: 58, fat: 10, sugar: 4, sodium: 750 }
    ];
}
let CAL_TARGET = D.cfg.calTarget || 1800;
let PROTEIN_TARGET = D.cfg.proteinTarget || 155;
let FAT_TARGET = D.cfg.fatTarget || 50;
let CARBS_TARGET = D.cfg.carbsTarget || 185;
let SUGAR_TARGET = D.cfg.sugarTarget || 25;
let SODIUM_TARGET = D.cfg.sodiumTarget || 2000;
// Migrate water target & records from glasses (<= 50) to ml (* 250)
if (D.cfg.waterTarget && D.cfg.waterTarget <= 50) {
    D.cfg.waterTarget = D.cfg.waterTarget * 250;
}
let WATER_TARGET = D.cfg.waterTarget || 2700;
(D.checks || []).forEach(c => {
    if (c.water != null && c.water > 0 && c.water <= 50) {
        c.water = Math.round(c.water * 250);
    }
    // Auto-heal cal, protein, carbs, fat, sugar, sodium if meals exist
    if (c.meals && c.meals.length > 0) {
        let mCal = 0, mPro = 0, mCarbs = 0, mFat = 0, mSugar = 0, mSodium = 0;
        c.meals.forEach(m => {
            mCal += Number(m.cal) || 0;
            mPro += Number(m.pro) || 0;
            mCarbs += Number(m.carbs) || 0;
            mFat += Number(m.fat) || 0;
            mSugar += Number(m.sugar) || 0;
            mSodium += Number(m.sodium) || 0;
        });
        c.cal = Math.round(mCal);
        c.protein = Math.round(mPro);
        c.carbs = Math.round(mCarbs);
        c.fat = Math.round(mFat);
        c.sugar = Math.round(mSugar);
        c.sodium = Math.round(mSodium);
    }
});

function isLocalDummyState() {
    if (!D || !D.checks || D.checks.length === 0) return true;
    if (D.checks.length === 1 && D.checks[0].w === 77.3 && D.checks[0].bf === 25.9 && (!D.checks[0].meals || D.checks[0].meals.length === 0)) {
        return true;
    }
    return false;
}

/* ============ BUILD FULL SESSION ============ */
function toggleOutdoorMode() {
    D.outdoorMode = !D.outdoorMode;
    save();
    render();
    if (typeof pushToCloud === 'function') pushToCloud();
    msg(D.outdoorMode ? fcIcon('trees') + ' สลับเป็นโหมดเดินสวนสาธารณะ (ไม่ใช้เสื่อโยคะ)' : fcIcon('home') + ' สลับเป็นโหมดในบ้าน (ใช้เสื่อโยคะ)');
}

function fullItems(k) {
    const w = W[k];
    if (!w) return [];
    const suppMode = (typeof getSuppMode === 'function' && typeof todayCheck === 'function') ? getSuppMode(todayCheck()) : 'workout';
    const isTravelOrSeminar = ['seminar', 'travel'].includes(suppMode);
    const isOutdoor = (!!D.outdoorMode || isTravelOrSeminar) && (['R', 'Z'].includes(k) || w.warm === 'lite');
    const isNoEquipWarmCool = isOutdoor || k === 'T';
    const stageInfo = (typeof getRampUpStageInfo === 'function') ? getRampUpStageInfo() : { stage: 3, active: false };
    const isStagedMain = stageInfo.active && ['A', 'B', 'C'].includes(k);

    let warmSrc = WARM_LITE;
    if (w.warm === 'none') warmSrc = [];
    else if (isNoEquipWarmCool) warmSrc = WARM_OUTDOOR;
    else if (isStagedMain) {
        warmSrc = stageInfo.stage === 1 ? WARM_MICRO : (stageInfo.stage === 2 ? WARM_STAGE2 : WARM_STAGE3);
    } else {
        warmSrc = w.warm === 'full' ? WARM_STAGE3 : WARM_LITE;
    }

    let coolSrc = COOL_MID;
    if (w.cool === 'none') coolSrc = [];
    else if (isNoEquipWarmCool) coolSrc = COOL_OUTDOOR;
    else if (isStagedMain) {
        coolSrc = stageInfo.stage === 1 ? COOL_MICRO : COOL_MID;
    } else {
        coolSrc = ['Z', 'H', 'M', 'R'].includes(k) ? COOL_MICRO : COOL_MID;
    }

    let warm = warmSrc.map(x => ({ ...x, ph: 'warm' }));
    let items = w.items.map(x => ({ ...x }));
    let cool = coolSrc.map(x => ({ ...x, ph: 'cool' }));
    const morningM = getMorningCardioMinutesToday();

    // 3-Stage Progressive Ramp-Up for Main Workouts A / B / C & Zone 2 Z
    if (stageInfo.active) {
        if (stageInfo.stage === 1) {
            // Weeks 1-2 (~20-25 min): 4-5 core moves x 2 sets, snappy 45s rest
            if (k === 'A') {
                items = [
                    { e: 'incline_bench', sets: 2, type: 'reps', r: '10-12 ครั้ง', rest: 45, after: 45, log: 1 },
                    { e: 'press', sets: 2, type: 'reps', r: '10-12 ครั้ง', rest: 45, after: 45, log: 1 },
                    { e: 'lat', sets: 2, type: 'reps', r: '12-15 ครั้ง', rest: 40, after: 45, log: 1 },
                    { e: 'goblet', sets: 2, type: 'reps', r: '10-12 ครั้ง', rest: 45, after: 45, log: 1 },
                    { e: 'rdl', sets: 2, type: 'reps', r: '10-12 ครั้ง', rest: 45, after: 30, log: 1 }
                ];
            } else if (k === 'B') {
                items = [
                    { e: 'row', sets: 2, type: 'reps', r: '10-12 ครั้ง/ข้าง', rest: 40, after: 45, log: 1 },
                    { e: 'csrow', sets: 2, type: 'reps', r: '12 ครั้ง', rest: 45, after: 45, log: 1 },
                    { e: 'lat', sets: 2, type: 'reps', r: '12-15 ครั้ง', rest: 40, after: 45, log: 1 },
                    { e: 'curl', sets: 2, type: 'reps', r: '12 ครั้ง', rest: 40, after: 30, log: 1 }
                ];
            } else if (k === 'C') {
                items = [
                    { e: 'swing', sets: 2, type: 'time', t: 35, rest: 25, after: 25 },
                    { e: 'goblet', sets: 2, type: 'time', t: 35, rest: 25, after: 25 },
                    { e: 'pushup', sets: 2, type: 'time', t: 35, rest: 25, after: 25 },
                    { e: 'mtn', sets: 2, type: 'time', t: 30, rest: 25, after: 25 },
                    { e: 'plank', sets: 2, type: 'time', t: 35, rest: 25, after: 25 }
                ];
            } else if (k === 'Z') {
                items = [
                    { e: 'z2', sets: 1, type: 'time', t: 1200, after: 30 },
                    { e: 'plank', sets: 2, type: 'time', t: 35, rest: 25, after: 20 }
                ];
            }
        } else if (stageInfo.stage === 2) {
            // Weeks 3-6 (~30-35 min): 5 exercises x 3 sets
            if (k === 'A') {
                items = [
                    { e: 'incline_bench', sets: 3, type: 'reps', r: '10-12 ครั้ง', rest: 50, after: 55, log: 1 },
                    { e: 'bench', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 50, after: 55, log: 1 },
                    { e: 'press', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 50, after: 55, log: 1 },
                    { e: 'lat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 40, after: 50, log: 1 },
                    { e: 'goblet', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 50, after: 40, log: 1 }
                ];
            } else if (k === 'B') {
                items = [
                    { e: 'row', sets: 2, type: 'reps', r: '12 ครั้ง/ข้าง', rest: 45, after: 50, log: 1 },
                    { e: 'csrow', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 50, after: 50, log: 1 },
                    { e: 'pullover', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 50, after: 50, log: 1 },
                    { e: 'lat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 40, after: 45, log: 1 },
                    { e: 'curl', sets: 2, type: 'reps', r: '12 ครั้ง', rest: 40, after: 40, log: 1 },
                    { e: 'triceps_ext', sets: 2, type: 'reps', r: '12 ครั้ง', rest: 40, after: 40, log: 1 },
                    { e: 'thrust', sets: 2, type: 'reps', r: '12 ครั้ง', rest: 45, after: 35, log: 1 }
                ];
            } else if (k === 'C') {
                items = [
                    { e: 'swing', sets: 3, type: 'time', t: 35, rest: 20, after: 25 },
                    { e: 'goblet', sets: 3, type: 'time', t: 35, rest: 20, after: 25 },
                    { e: 'pushup', sets: 3, type: 'time', t: 35, rest: 20, after: 25 },
                    { e: 'press', sets: 3, type: 'time', t: 35, rest: 20, after: 25 },
                    { e: 'mtn', sets: 3, type: 'time', t: 30, rest: 30, after: 30 },
                    { e: 'plank', sets: 2, type: 'time', t: 40, rest: 30, after: 25 }
                ];
            } else if (k === 'Z') {
                items = [
                    { e: 'z2', sets: 1, type: 'time', t: 1500, after: 30 },
                    { e: 'w_side', sets: 2, type: 'time', t: 25, rest: 20, after: 30 },
                    { e: 'plank', sets: 2, type: 'time', t: 40, rest: 30, after: 25 }
                ];
            }
        } else {
            // Weeks 7+ (~40-45 min cap, zero 60-min bloat)
            if (k === 'A') {
                items = [
                    { e: 'incline_bench', sets: 3, type: 'reps', r: '10-12 ครั้ง', rest: 55, after: 55, log: 1 },
                    { e: 'bench', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 55, after: 55, log: 1 },
                    { e: 'press', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 55, after: 55, log: 1 },
                    { e: 'lat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 45, after: 50, log: 1 },
                    { e: 'goblet', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 55, after: 55, log: 1 },
                    { e: 'rdl', sets: 3, type: 'reps', r: '10-12 ครั้ง', rest: 55, after: 45, log: 1 }
                ];
            } else if (k === 'B') {
                items = [
                    { e: 'row', sets: 3, type: 'reps', r: '12 ครั้ง/ข้าง', rest: 45, after: 55, log: 1 },
                    { e: 'csrow', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 50, after: 50, log: 1 },
                    { e: 'pullover', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 50, after: 50, log: 1 },
                    { e: 'lat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 40, after: 45, log: 1 },
                    { e: 'curl', sets: 2, type: 'reps', r: '12-15 ครั้ง', rest: 40, after: 40, log: 1 },
                    { e: 'triceps_ext', sets: 2, type: 'reps', r: '12-15 ครั้ง', rest: 40, after: 45, log: 1 },
                    { e: 'thrust', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 40, log: 1 }
                ];
            } else if (k === 'Z') {
                items = [
                    { e: 'z2', sets: 1, type: 'time', t: 1920, after: 30 },
                    { e: 'w_side', sets: 2, type: 'time', t: 30, rest: 25, after: 30 },
                    { e: 'plank', sets: 3, type: 'time', t: 40, rest: 30, after: 25 }
                ];
            }
        }
    }

    // Adapt main workout sets/rest/cardio to physiological goal + active Pro Course specialization
    if (!w.isExtra && !['R', 'QW', 'FB10', 'M'].includes(k) && (!stageInfo.active || stageInfo.stage >= 3) && typeof getGoalTrainingProfile === 'function') {
        const gp = getGoalTrainingProfile();
        const activeCourseId = (typeof D !== 'undefined' && D.cfg && D.cfg.activeCourseId) ? D.cfg.activeCourseId : 'songkran_recomp';
        const compoundKeys = ['incline_bench', 'bench', 'press', 'row', 'csrow', 'goblet', 'rdl', 'thrust', 'bss', 'pushup'];
        const vTaperKeys = ['incline_bench', 'lat', 'row', 'pullover', 'triceps_ext'];
        const isVTaperCourse = ['v_taper_sculpt', 'upper_body_v_sculpt', 'model_physique'].includes(activeCourseId);

        items = items.map(x => {
            const nx = { ...x };
            if (nx.type === 'time' && nx.e === 'z2' && gp.cardioSecDelta && !stageInfo.active) {
                nx.t = Math.max(900, (nx.t || 1800) + gp.cardioSecDelta);
            }
            if (nx.sets && nx.rest && gp.restDelta) {
                nx.rest = Math.max(25, nx.rest + gp.restDelta);
            }
            if (gp.compoundExtraSets > 0 && nx.sets && compoundKeys.includes(nx.e) && !stageInfo.active) {
                nx.sets = Math.min(5, nx.sets + gp.compoundExtraSets);
            }
            if (isVTaperCourse && nx.sets && vTaperKeys.includes(nx.e) && !stageInfo.active) {
                nx.sets = Math.min(5, nx.sets + 1);
            }
            return nx;
        });

        if (activeCourseId === 'spine_core_armor' && ['A', 'B', 'C'].includes(k)) {
            if (!items.some(x => x.e === 'w_bird')) {
                items.push({ e: 'w_bird', sets: 2, type: 'reps', r: '8 ครั้ง/ข้าง', rest: 35, after: 35 });
            }
            if (!items.some(x => x.e === 'w_side')) {
                items.push({ e: 'w_side', sets: 2, type: 'time', t: 25, rest: 30, after: 30 });
            }
        }
    }

    if (isOutdoor && k === 'R') {
        items = [{ e: 'walk', sets: 1, type: 'time', t: 1800, after: 30 }];
    }

    if (morningM > 0) {
        const z2TargetM = Math.round(((items.find(x => x.e === 'z2')?.t) || 1920) / 60);
        if (k === 'Z' && !D.forceFullCardio) {
            if (morningM >= Math.min(30, z2TargetM)) {
                items = items.filter(x => x.e !== 'z2');
                warm = warm.filter(x => x.e !== 'w_walk' && x.e !== 'w_out_walk');
                cool = cool.filter(x => x.e !== 'c_walk' && x.e !== 'c_out_walk');
            } else {
                const remM = Math.max(5, z2TargetM - morningM);
                items = items.map(x => x.e === 'z2' ? { ...x, t: remM * 60 } : x);
                warm = warm.filter(x => x.e !== 'w_walk' && x.e !== 'w_out_walk');
                cool = cool.filter(x => x.e !== 'c_walk' && x.e !== 'c_out_walk');
            }
        } else if (k === 'R' && !D.forceFullCardio) {
            if (morningM >= 20) {
                // Replace redundant walk with gentle lower-back mobility so main is never empty
                items = [{ e: 'w_cat', sets: 1, type: 'time', t: 60, after: 15 }, { e: 'c_legs', sets: 1, type: 'time', t: 120, after: 0 }];
                warm = [];
                cool = cool.filter(x => x.e !== 'c_walk' && x.e !== 'c_out_walk' && x.e !== 'c_legs');
            } else {
                const remM = Math.max(5, (isOutdoor ? 30 : 25) - morningM);
                items = items.map(x => x.e === 'walk' ? { ...x, t: remM * 60 } : x);
                warm = warm.filter(x => x.e !== 'w_walk' && x.e !== 'w_out_walk');
                cool = cool.filter(x => x.e !== 'c_walk' && x.e !== 'c_out_walk');
            }
        } else if (['A', 'B', 'C', 'H'].includes(k)) {
            warm = warm.filter(x => x.e !== 'w_walk' && x.e !== 'w_out_walk');
            cool = cool.filter(x => x.e !== 'c_walk' && x.e !== 'c_out_walk');
        }
    }

    const main = items.map(x => ({ ...x, e: exOf(x.e), ph: 'main' }));
    if (main.length) {
        const lastMain = main[main.length - 1];
        const firstCool = cool[0];
        const isWalkToWalk = ['z2', 'walk'].includes(lastMain.e) && firstCool && ['c_walk', 'c_out_walk'].includes(firstCool.e);
        main[main.length - 1] = { ...lastMain, after: (cool.length === 0 || isWalkToWalk) ? 0 : Math.min(lastMain.after || 30, 45) };
    }
    if (cool.length) {
        cool[cool.length - 1] = { ...cool[cool.length - 1], after: 0 };
    }
    return [...warm, ...main, ...cool];
}
function estMin(k) {
    let s = 0;
    const all = fullItems(k);
    all.forEach((it, idx) => {
        const n = it.sets || 1;
        const ex = EX[it.e] || {};
        const workDur = it.t || 35;
        const perSet = ex.side ? (workDur * 2 + 15) : workDur;
        const isLast = idx === all.length - 1;
        s += n * perSet + (n - 1) * (it.rest || 0) + (isLast ? 0 : (it.after || 0));
    });
    return Math.max(1, Math.round(s / 60));
}

/* ============ AI USAGE & QUOTA ENGINE ============ */
if (!D.aiUsage) { D.aiUsage = {}; }

function recordAiUsage(actionType = 'วิเคราะห์ AI', isSuccess = true) {
    try {
        const today = iso();
        if (!D.aiUsage) D.aiUsage = {};
        if (!D.aiUsage[today]) {
            D.aiUsage[today] = { count: 0, items: [], lastTime: '' };
        }
        D.aiUsage[today].count = (D.aiUsage[today].count || 0) + 1;
        D.aiUsage[today].lastTime = formatThaiTime();
        if (!D.aiUsage[today].items) D.aiUsage[today].items = [];
        D.aiUsage[today].items.unshift({
            time: formatThaiTime(),
            action: actionType,
            success: isSuccess
        });
        if (D.aiUsage[today].items.length > 20) {
            D.aiUsage[today].items = D.aiUsage[today].items.slice(0, 20);
        }
        if (typeof save === 'function') save();
        if (typeof renderAiQuotaWidget === 'function') renderAiQuotaWidget();
    } catch (e) {
        console.warn('recordAiUsage error:', e);
    }
}

function getAiUsageToday() {
    const today = iso();
    const u = (D.aiUsage && D.aiUsage[today]) ? D.aiUsage[today] : { count: 0, items: [], lastTime: '' };
    return {
        today,
        count: u.count || 0,
        dailyLimit: 500,
        rpmLimit: 15,
        tpmLimit: 250000,
        remaining: Math.max(0, 500 - (u.count || 0)),
        lastTime: u.lastTime || '',
        items: u.items || []
    };
}

/* ============================================================================
   FITNESS & MACRO CALCULATION ENGINE (skill.md)
   Anti-YoYo & Plateau Protocol with 4 Dynamic Day Types
   ============================================================================ */

function detectPlateauRaw() {
    if (!D || !D.checks || D.checks.length < 2) {
        return { isPlateau: false, totalDays: 0, totalLoss: 0, lossPerWk: 0, status: 'initial' };
    }
    const sorted = [...D.checks].filter(c => c.w > 0).sort((a, b) => a.d.localeCompare(b.d));
    if (sorted.length < 2) {
        return { isPlateau: false, totalDays: 0, totalLoss: 0, lossPerWk: 0, status: 'initial' };
    }
    const latest = sorted[sorted.length - 1];
    const todayMs = new Date(latest.d).getTime();
    let twoWeeksAgoCheck = sorted[0];
    for (let i = sorted.length - 2; i >= 0; i--) {
        const diffDays = Math.round((todayMs - new Date(sorted[i].d).getTime()) / 864e5);
        if (diffDays >= 12 && diffDays <= 24) {
            twoWeeksAgoCheck = sorted[i];
            break;
        }
    }
    const totalDays = Math.max(1, Math.round((todayMs - new Date(twoWeeksAgoCheck.d).getTime()) / 864e5));
    const totalLoss = twoWeeksAgoCheck.w - latest.w;
    const lossPerWk = (totalLoss / totalDays) * 7;
    const isPlateau = totalDays >= 10 && totalLoss <= 0.2;
    return {
        isPlateau,
        totalDays,
        totalLoss,
        lossPerWk,
        status: isPlateau ? 'plateau' : (lossPerWk > 1.0 ? 'rapid' : 'optimal')
    };
}

function getAutoPlateauRefeedState(rawPlateau) {
    const todayIso = iso();
    if (!D || !D.cfg) return { isPlateau: false, isRefeedActive: false, inCooldown: false, refeedDayNum: 0, cooldownUntil: null };
    if (!D.cfg.plateauRefeed || typeof D.cfg.plateauRefeed !== 'object') {
        D.cfg.plateauRefeed = { activeDates: [], cooldownUntil: null, disabledDate: null };
    }
    const pr = D.cfg.plateauRefeed;
    if (!Array.isArray(pr.activeDates)) pr.activeDates = [];

    if (!rawPlateau || !rawPlateau.isPlateau) {
        // Weight started moving again! Clear active refeed cycle so next plateau starts fresh
        if (pr.activeDates.length > 0 || pr.cooldownUntil) {
            pr.activeDates = [];
            pr.cooldownUntil = null;
        }
        return { isPlateau: false, isRefeedActive: false, inCooldown: false, refeedDayNum: 0, cooldownUntil: null };
    }

    // User manually disabled refeed for today
    if (pr.disabledDate === todayIso) {
        return { isPlateau: true, isRefeedActive: false, inCooldown: false, refeedDayNum: 0, cooldownUntil: pr.cooldownUntil, manuallyPaused: true };
    }

    // Check if in 5-day post-refeed cooldown
    if (pr.cooldownUntil && todayIso <= pr.cooldownUntil) {
        return { isPlateau: true, isRefeedActive: false, inCooldown: true, refeedDayNum: 0, cooldownUntil: pr.cooldownUntil };
    }

    // Cooldown expired -> reset old activeDates to allow a new 2-day refeed cycle
    if (pr.cooldownUntil && todayIso > pr.cooldownUntil) {
        pr.activeDates = [];
        pr.cooldownUntil = null;
    }

    // Activate today if < 2 days used in this cycle
    if (!pr.activeDates.includes(todayIso)) {
        if (pr.activeDates.length < 2) {
            pr.activeDates.push(todayIso);
            if (pr.activeDates.length >= 2) {
                const dObj = new Date(todayIso + 'T12:00:00+07:00');
                dObj.setUTCDate(dObj.getUTCDate() + 5);
                pr.cooldownUntil = iso(dObj);
            }
            try { localStorage.setItem('fit', JSON.stringify(D)); } catch (e) {}
        }
    }

    const idx = pr.activeDates.indexOf(todayIso);
    const isRefeedActive = idx >= 0;
    return {
        isPlateau: true,
        isRefeedActive,
        inCooldown: !isRefeedActive && !!pr.cooldownUntil,
        refeedDayNum: isRefeedActive ? (idx + 1) : 0,
        cooldownUntil: pr.cooldownUntil || null
    };
}

function toggleTodayRefeedOverride() {
    if (!D || !D.cfg) return;
    if (!D.cfg.plateauRefeed) D.cfg.plateauRefeed = { activeDates: [], cooldownUntil: null, disabledDate: null };
    const todayIso = iso();
    const pr = D.cfg.plateauRefeed;
    if (pr.disabledDate === todayIso) {
        pr.disabledDate = null;
        if (!pr.activeDates.includes(todayIso) && pr.activeDates.length < 2) {
            pr.activeDates.push(todayIso);
        }
    } else {
        pr.disabledDate = todayIso;
        pr.activeDates = pr.activeDates.filter(d => d !== todayIso);
    }
    if (typeof save === 'function') save();
    if (typeof render === 'function') render();
    if (typeof renderAntiPlateauModal === 'function') renderAntiPlateauModal();
}

function computeDynamicTDEE(customWeight) {
    const lastWeighedCheck = (D && Array.isArray(D.checks)) ? ([...D.checks].reverse().find(c => c && Number(c.w) >= 30) || {}) : {};
    const bio = (D && D.cfg && D.cfg.biometrics) ? D.cfg.biometrics : {};
    const saved = (D && D.cfg && D.cfg.bmrInfo) ? D.cfg.bmrInfo : {};

    const w = Math.max(40, Number(customWeight || getLatestValidWeight(77.1)));
    const h = Math.max(130, Number(bio.height || saved.height || 168.0));
    const age = Math.max(15, Number(bio.age || saved.age || 31));
    const gender = bio.gender || saved.gender || 'M';

    // NEAT Factor unified with Onboarding Wizard (1.20 / 1.35 / 1.50 / 1.65)
    const wType = (D && D.cfg && D.cfg.workType) || (saved && saved.workType) || 'light';
    const actLevel = Number((saved && saved.activityLevel) || 0);
    const actMultMap = { 1: 1.20, 2: 1.35, 3: 1.50, 4: 1.65 };
    let neat = actMultMap[actLevel] || 1.35;
    if (!actMultMap[actLevel]) {
        if (wType === 'sedentary') neat = 1.20;
        else if (wType === 'moderate') neat = 1.50;
        else if (wType === 'active' || wType === 'very_active') neat = 1.65;
    }

    // 1. BMR: Respect explicit custom scale BMR if provided (>1000), else Katch-McArdle via latest %BF, else Mifflin-St Jeor
    const customBmr = Number(bio.bmrCustom || saved.customBmr || 0);
    const latestBf = Number((lastWeighedCheck && lastWeighedCheck.bf > 0) ? lastWeighedCheck.bf : (bio.bf || 0));
    let bmr = (10 * w) + (6.25 * h) - (5 * age) + (gender === 'M' ? 5 : -161);
    let bmrSource = 'Mifflin-St Jeor';
    if (customBmr >= 1000 && customBmr <= 3500 && D?.cfg?.useCustomBmr) {
        bmr = customBmr;
        bmrSource = `Custom Scale BMR (${Math.round(customBmr)} kcal)`;
    } else if (latestBf > 3 && latestBf < 65) {
        const lbm = w * (1 - (latestBf / 100));
        bmr = 370 + (21.6 * lbm);
        bmrSource = `Katch-McArdle (LBM ${lbm.toFixed(1)}kg)`;
    }

    // 2. Base TDEE (Rest Day)
    const tdeeRest = Math.round(bmr * neat);

    // 3. Exercise Energy additions
    const extraWeightKcal = Math.round(w * 3.5);
    const extraCardioKcal = Math.round(w * 4.0);
    const extraBothKcal = extraWeightKcal + extraCardioKcal;

    // 4. Unified Goal & Deficit / Surplus (~400 kcal default for Songkran 0.4-0.5 kg/wk sustainable fat loss)
    const rawGoal = (D && D.cfg && D.cfg.goalType) || (saved && saved.goalType) || 'recomp';
    let baseDeficit = 400;
    if (rawGoal === 'maintain') baseDeficit = 0;
    else if (rawGoal === 'bulk' || rawGoal === 'lean_bulk') baseDeficit = -250;
    else if (rawGoal === 'fatloss' || rawGoal === 'fastcut' || rawGoal === 'cut') baseDeficit = 500;
    else if (rawGoal === 'slowcut' || rawGoal === 'slow_cut') baseDeficit = 250;
    else if (D && D.cfg && Number(D.cfg.customDeficit) > 0) baseDeficit = Number(D.cfg.customDeficit);

    const rawPlateau = detectPlateauRaw();
    const plateauRefeed = getAutoPlateauRefeedState(rawPlateau);
    const deficit = plateauRefeed.isRefeedActive ? 0 : baseDeficit;

    // 5. Fixed Protein & Fat per kg from skill.md
    const proGrams = Math.round(w * 2.0); // 2.0 g/kg
    const fatGrams = Math.round(w * 0.8); // 0.8 g/kg
    const waterMl = Math.max(2500, Math.round(w * 38));

    function makeDayPlan(typeKey, name, icon, tdeeVal, extraDesc) {
        let rawTarget = tdeeVal - deficit;
        let isClamped = false;
        if (rawTarget < bmr) {
            rawTarget = Math.round(bmr);
            isClamped = true;
        }
        const targetCal = Math.round(rawTarget);
        const proKcal = proGrams * 4;
        const fatKcal = fatGrams * 9;
        const remKcal = Math.max(0, targetCal - proKcal - fatKcal);
        const carbsGrams = Math.max(50, Math.round(remKcal / 4));

        return {
            key: typeKey,
            name,
            icon,
            tdee: tdeeVal,
            targetCal,
            pro: proGrams,
            carbs: carbsGrams,
            fat: fatGrams,
            water: waterMl,
            isClamped,
            isRefeed: plateauRefeed.isRefeedActive,
            extraDesc
        };
    }

    const days = {
        rest: makeDayPlan('rest', 'วันพัก (Rest Day)', fcIcon('bed'), tdeeRest, 'พักฟื้น ฟื้นฟูกล้ามเนื้อและระบบประสาท'),
        weight: makeDayPlan('weight', 'วันเล่นเวท (Weight Day)', fcIcon('dumbbell'), tdeeRest + extraWeightKcal, 'โปรแกรม A / B / C เล่นเวท 45-60 นาที (+ ' + extraWeightKcal + ' kcal)'),
        cardio: makeDayPlan('cardio', 'วันคาร์ดิโอ (Cardio Day)', fcIcon('flame'), tdeeRest + extraCardioKcal, 'โปรแกรม Z (Zone 2) หรือ H (HIIT) (+ ' + extraCardioKcal + ' kcal)'),
        both: makeDayPlan('both', 'วันเวท + คาร์ดิโอ', fcIcon('zap'), tdeeRest + extraBothKcal, 'เล่นเวทพร้อมคาร์ดิโอเบิร์นเข้มข้น (+ ' + extraBothKcal + ' kcal)')
    };

    return {
        weight: w,
        height: h,
        age,
        gender,
        bmr: Math.round(bmr),
        bmrSource,
        neat,
        wType,
        goalType: rawGoal,
        deficit,
        baseDeficit,
        plateauRefeed,
        days
    };
}

function getTodayEffectiveDayType() {
    const todayIso = iso();
    const tc = (D && D.checks) ? D.checks.find(x => x && x.d === todayIso) : null;

    // Post-Procedure Recovery Override (7-day clinic protocol)
    const postProc = (typeof getPostProcedureRecoveryState === 'function') ? getPostProcedureRecoveryState() : null;
    if (postProc && postProc.active) {
        if (postProc.phase === 'REST_STRICT' || postProc.phase === 'MOBILITY_COOL_FAN') return 'rest';
    }

    // Shift-Duty / Late-Duty protection mode takes highest precedence -> Rest Day
    const isShiftMode = (typeof isShiftDutyToday === 'function' && isShiftDutyToday()) || (tc && (tc.suppMode === 'shift' || tc.suppShiftMode));
    if (isShiftMode) {
        return 'rest';
    }

    // Manual override if explicitly set by user (and not 'auto')
    if (tc && tc.dayTypeOverride && tc.dayTypeOverride !== 'auto') {
        return tc.dayTypeOverride;
    }

    // Auto-detect based on current training schedule
    const offs = (D && D.schOffs) || 0;
    const actualD = getThaiDayOfWeek();
    const dow = (actualD - offs + 7) % 7;
    const activeSched = (typeof getActiveSchedule === 'function') ? getActiveSchedule() : (typeof SCHED !== 'undefined' ? SCHED : null);
    const tk = (activeSched && activeSched[dow]) ? activeSched[dow] : 'A';

    const morningM = (typeof getMorningCardioMinutesToday === 'function') ? getMorningCardioMinutesToday() : ((tc && tc.morningCardioMin) || 0);
    const morningDone = morningM > 0 || Boolean(tc && tc.morningCardioDone);

    // A: Strength A (Legs/Push), B: Strength B (Back/Pull), C: Circuit -> Weight Day
    if (tk === 'A' || tk === 'B' || tk === 'C') {
        if (morningDone || morningM >= 20) {
            return 'both';
        }
        return 'weight';
    }
    // Z: Cardio Zone 2, H: HIIT -> Cardio Day (R: Active Recovery counts as Rest Day for accurate fat loss)
    if (tk === 'Z' || tk === 'H') {
        return 'cardio';
    }
    return 'rest';
}

function syncDailyTargetsWithDayType(typeOverride) {
    const curType = typeOverride || getTodayEffectiveDayType();
    const dyn = computeDynamicTDEE();
    const selected = (dyn && dyn.days && dyn.days[curType]) ? dyn.days[curType] : (dyn ? dyn.days.rest : null);
    if (!selected) return null;

    CAL_TARGET = selected.targetCal;
    PROTEIN_TARGET = selected.pro;
    CARBS_TARGET = selected.carbs;
    FAT_TARGET = selected.fat;
    WATER_TARGET = selected.water;

    if (D && D.cfg) {
        D.cfg.todayDayType = curType;
        D.cfg.calTarget = selected.targetCal;
    }
    return selected;
}

function setTodayDayType(typeKey) {
    const todayIso = iso();
    let tc = (D && D.checks) ? D.checks.find(x => x.d === todayIso) : null;
    if (!tc) {
        tc = { d: todayIso, w: null, bf: null, hrv: null, pain: null };
        if (D && D.checks) D.checks.push(tc);
    }
    if (typeKey === 'auto') {
        delete tc.dayTypeOverride;
    } else {
        tc.dayTypeOverride = typeKey;
    }

    // Keep Vitamins & Supplements mode 100% synchronized with today's effective day type
    const effDayTypeNow = getTodayEffectiveDayType();
    if (!['shift', 'seminar', 'travel'].includes(tc.suppMode)) {
        tc.suppMode = effDayTypeNow === 'rest' ? 'rest' : 'workout';
        tc.suppModeManual = false;
    }

    syncDailyTargetsWithDayType(typeKey === 'auto' ? null : typeKey);
    save();
    render();
    if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();
    if (currentUser && fbDb) {
        pushToCloud();
    }
    const curPlan = (computeDynamicTDEE().days[getTodayEffectiveDayType()]);
    if (typeof msg === 'function') {
        const typeLabel = typeKey === 'auto' ? ' ตรวจจับอัตโนมัติตามตาราง' : curPlan.name;
        msg(`${fcIcon('target')} ปรับเป้าหมายเป็น: ${typeLabel} (${curPlan.targetCal} kcal)`);
    }
}

async function openDayTypeSelectorModal() {
    const dyn = computeDynamicTDEE();
    const curType = getTodayEffectiveDayType();
    const todayIso = iso();
    const tc = (D && D.checks) ? D.checks.find(x => x.d === todayIso) : null;
    const isManual = Boolean(tc && tc.dayTypeOverride && tc.dayTypeOverride !== 'auto');

    const html = `
        <div style="text-align:left; font-size:13.5px; line-height:1.5;">
            <div style="margin-bottom:12px; background:var(--card2); border:1px solid var(--line); border-radius:12px; padding:10px 12px;">
                <div style="font-size:12px; color:var(--dim); font-weight:600;">สถานะปัจจุบัน:</div>
                <div style="font-size:15px; font-weight:800; color:var(--acc); margin-top:2px;">
                    ${dyn.days[curType]?.icon || ''} ${dyn.days[curType]?.name || ''} 
                    <span style="font-size:11px; font-weight:700; color:var(--tx); background:rgba(255,255,255,0.08); padding:2px 8px; border-radius:99px; margin-left:4px;">
                        ${isManual ? ' เลือกเอง' : ' ตรวจจับตามตาราง'}
                    </span>
                </div>
                <div style="font-size:11.5px; color:var(--dim); margin-top:4px;">
                    เป้าหมายพลังงาน: <b>${dyn.days[curType]?.targetCal} kcal</b> (Deficit -${dyn.deficit} kcal) • BMR: ${dyn.bmr} kcal
                </div>
            </div>

            <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
                <!-- Auto option -->
                <button type="button" class="btn sm" onclick="setTodayDayType('auto'); fcClose();" style="text-align:left; padding:10px 12px; border-radius:10px; border:${!isManual ? '2px solid var(--acc)' : '1px solid var(--line)'}; background:${!isManual ? 'rgba(234,88,12,0.1)' : 'var(--bg)'}; color:var(--tx); cursor:pointer;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:800; font-size:13px; color:var(--acc);">${fcIcon('zap')} ตรวจจับตามตารางฝึกอัตโนมัติ (แนะนำ)</span>
                        ${!isManual ? '<span style="font-size:11px; font-weight:800; color:var(--acc);"> ใช้งานอยู่</span>' : ''}
                    </div>
                    <div style="font-size:11px; color:var(--dim); margin-top:2px;">ปรับเปลี่ยนแคลอรี่และคาร์บอัตโนมัติตามตารางฝึกของแต่ละวัน</div>
                </button>

                <!-- Rest Day -->
                <button type="button" class="btn sm" onclick="setTodayDayType('rest'); fcClose();" style="text-align:left; padding:10px 12px; border-radius:10px; border:${isManual && curType === 'rest' ? '2px solid var(--acc)' : '1px solid var(--line)'}; background:${isManual && curType === 'rest' ? 'rgba(234,88,12,0.1)' : 'var(--bg)'}; color:var(--tx); cursor:pointer;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:800; font-size:13px;">${fcIcon('bed')} วันพัก (Rest Day)</span>
                        <span style="font-weight:800; font-size:13px; color:var(--acc);">${dyn.days.rest.targetCal} kcal</span>
                    </div>
                    <div style="font-size:11px; color:var(--dim); margin-top:2px;">${fcIcon('drumstick')} P ${dyn.days.rest.pro}g • ${fcIcon('wheat')} C ${dyn.days.rest.carbs}g • ${fcIcon('droplet')} F ${dyn.days.rest.fat}g</div>
                </button>

                <!-- Weight Day -->
                <button type="button" class="btn sm" onclick="setTodayDayType('weight'); fcClose();" style="text-align:left; padding:10px 12px; border-radius:10px; border:${isManual && curType === 'weight' ? '2px solid var(--acc)' : '1px solid var(--line)'}; background:${isManual && curType === 'weight' ? 'rgba(234,88,12,0.1)' : 'var(--bg)'}; color:var(--tx); cursor:pointer;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:800; font-size:13px;">${fcIcon('dumbbell')} วันเล่นเวท (Weight Day)</span>
                        <span style="font-weight:800; font-size:13px; color:var(--acc);">${dyn.days.weight.targetCal} kcal</span>
                    </div>
                    <div style="font-size:11px; color:var(--dim); margin-top:2px;">${fcIcon('drumstick')} P ${dyn.days.weight.pro}g • ${fcIcon('wheat')} C ${dyn.days.weight.carbs}g • ${fcIcon('droplet')} F ${dyn.days.weight.fat}g</div>
                </button>

                <!-- Cardio Day -->
                <button type="button" class="btn sm" onclick="setTodayDayType('cardio'); fcClose();" style="text-align:left; padding:10px 12px; border-radius:10px; border:${isManual && curType === 'cardio' ? '2px solid var(--acc)' : '1px solid var(--line)'}; background:${isManual && curType === 'cardio' ? 'rgba(234,88,12,0.1)' : 'var(--bg)'}; color:var(--tx); cursor:pointer;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:800; font-size:13px;">${fcIcon('footprints')} วันคาร์ดิโอ (Cardio Day)</span>
                        <span style="font-weight:800; font-size:13px; color:var(--acc);">${dyn.days.cardio.targetCal} kcal</span>
                    </div>
                    <div style="font-size:11px; color:var(--dim); margin-top:2px;">${fcIcon('drumstick')} P ${dyn.days.cardio.pro}g • ${fcIcon('wheat')} C ${dyn.days.cardio.carbs}g • ${fcIcon('droplet')} F ${dyn.days.cardio.fat}g</div>
                </button>

                <!-- Both -->
                <button type="button" class="btn sm" onclick="setTodayDayType('both'); fcClose();" style="text-align:left; padding:10px 12px; border-radius:10px; border:${isManual && curType === 'both' ? '2px solid var(--acc)' : '1px solid var(--line)'}; background:${isManual && curType === 'both' ? 'rgba(234,88,12,0.1)' : 'var(--bg)'}; color:var(--tx); cursor:pointer;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:800; font-size:13px;">${fcIcon('zap')} วันเวท + คาร์ดิโอ (Both)</span>
                        <span style="font-weight:800; font-size:13px; color:var(--acc);">${dyn.days.both.targetCal} kcal</span>
                    </div>
                    <div style="font-size:11px; color:var(--dim); margin-top:2px;">${fcIcon('drumstick')} P ${dyn.days.both.pro}g • ${fcIcon('wheat')} C ${dyn.days.both.carbs}g • ${fcIcon('droplet')} F ${dyn.days.both.fat}g</div>
                </button>
            </div>
            <div style="text-align:right;">
                <button type="button" class="btn sm g" onclick="fcClose()" style="padding:6px 16px;">ปิด</button>
            </div>
        </div>
    `;
    fcAlert(html, fcIcon('zap') + ' สลับรูปแบบวัน & งบประมาณแคลอรี่');
}

function diagnoseWeightPlateau() {
    if (!D || !D.checks || D.checks.length < 2) {
        return {
            status: 'initial',
            title: 'ข้อมูลยังไม่เพียงพอสำหรับการประเมิน',
            badge: 'รอข้อมูลบันทึก',
            color: '#64748b',
            message: 'กรุณาชั่งน้ำหนักตอนเช้าติดต่อกันอย่างน้อย 7-14 วัน เพื่อให้ระบบเริ่มวิเคราะห์อัตราการเผาผลาญ',
            lossPerWk: 0
        };
    }

    const sorted = [...D.checks].filter(c => c.w > 0).sort((a, b) => a.d.localeCompare(b.d));
    if (sorted.length < 2) {
        return {
            status: 'initial',
            title: 'ข้อมูลยังไม่เพียงพอสำหรับการประเมิน',
            badge: 'รอข้อมูลบันทึก',
            color: '#64748b',
            message: 'กรุณาชั่งน้ำหนักตอนเช้าติดต่อกันอย่างน้อย 7-14 วัน เพื่อให้ระบบเริ่มวิเคราะห์อัตราการเผาผลาญ',
            lossPerWk: 0
        };
    }

    const latest = sorted[sorted.length - 1];
    const todayMs = new Date(latest.d).getTime();
    let twoWeeksAgoCheck = sorted[0];
    for (let i = sorted.length - 2; i >= 0; i--) {
        const diffDays = Math.round((todayMs - new Date(sorted[i].d).getTime()) / 864e5);
        if (diffDays >= 12 && diffDays <= 24) {
            twoWeeksAgoCheck = sorted[i];
            break;
        }
    }

    const totalDays = Math.max(1, Math.round((todayMs - new Date(twoWeeksAgoCheck.d).getTime()) / 864e5));
    const totalLoss = twoWeeksAgoCheck.w - latest.w; // positive if lost weight
    const lossPerWk = (totalLoss / totalDays) * 7;

    const dyn = computeDynamicTDEE();

    if (totalDays >= 10 && totalLoss <= 0.2) {
        return {
            status: 'plateau',
            title: 'ตรวจพบสัญญาณน้ำหนักค้าง (Plateau)',
            badge: fcIcon('alert-triangle') + ' น้ำหนักคงที่ > 2 สัปดาห์',
            color: '#ea580c',
            bg: '#fff7ed',
            border: '#fdba74',
            lossPerWk: Math.round(lossPerWk * 100) / 100,
            message: 'น้ำหนักตัวไม่ขยับลงมานานกว่า 2 สัปดาห์ ร่างกายอาจเริ่มลดอัตราการเผาผลาญ (Metabolic Adaptation) หรือมีความเครียดสะสม/บวมน้ำ',
            prescription: [
                ' <b>ทำ Refeed Day 1 วัน:</b> ทานแคลอรี่เท่าระดับ TDEE (' + dyn.days.weight.tdee + ' kcal) โดยเพิ่มเฉพาะคาร์โบไฮเดรตที่มีประโยชน์ +60g ถึง +80g เพื่อกระตุ้นฮอร์โมนเลปตินและต่อมไทรอยด์',
                ' <b>ห้ามลดแคลอรี่ต่ำกว่า BMR (' + dyn.bmr + ' kcal):</b> การตัดอาหารเพิ่มในจุดนี้จะยิ่งทำให้น้ำหนักค้างและสูญเสียกล้ามเนื้อ',
                ' <b>นอนหลับให้ครบ 7-8 ชม.:</b> ลดฮอร์โมน Cortisol ซึ่งเป็นสาเหตุหลักของการบวมน้ำสะสมใต้ผิวหนัง'
            ]
        };
    }

    if (lossPerWk > 1.0) {
        return {
            status: 'rapid',
            title: 'น้ำหนักลดเร็วเกินเกณฑ์มาตรฐาน',
            badge: fcIcon('zap') + ' ลดเร็ว > 1 กก./สัปดาห์',
            color: '#f59e0b',
            bg: '#fefce8',
            border: '#fef08a',
            lossPerWk: Math.round(lossPerWk * 100) / 100,
            message: 'อัตราการลดเฉลี่ย ' + lossPerWk.toFixed(2) + ' kg/สัปดาห์ เสี่ยงต่อการสูญเสียมวลกล้ามเนื้อและน้ำในเซลล์',
            prescription: [
                ' <b>เพิ่มโปรตีนให้แตะ ' + (dyn.weight * 2.0).toFixed(0) + ' กรัม/วัน:</b> เพื่อตรึงมวลกล้ามเนื้อ',
                ' <b>เพิ่มคาร์บในวันฝึกซ้อม +30g:</b> เสริมพลังงานและป้องกันกล้ามเนื้อสลายตัว',
                ' <b>ดื่มน้ำให้ได้ ' + (dyn.days.rest.water / 1000).toFixed(1) + ' ลิตร/วัน:</b> รักษาสมดุลเกลือแร่'
            ]
        };
    }

    return {
        status: 'optimal',
        title: 'อัตราการลดไขมันอยู่ในเกณฑ์สมบูรณ์แบบ',
        badge: fcIcon('shield-check') + ' ปลอดภัย & รักษากล้ามเนื้อ',
        color: '#10b981',
        bg: '#ecfdf5',
        border: '#a7f3d0',
        lossPerWk: Math.round(lossPerWk * 100) / 100,
        message: 'น้ำหนักและสัดส่วนลดลงเฉลี่ย ' + Math.max(0, lossPerWk).toFixed(2) + ' kg/สัปดาห์ ปลอดภัยต่ออัตราการเผาผลาญและไม่เสี่ยงโยโย่',
        prescription: [
            ' <b>ทำตามแผน Dynamic TDEE ต่อเนื่อง:</b> ทานคาร์บเพิ่มในวันเล่นเวท และลดในวันพัก',
            ' <b>วัดรอบเอวสัปดาห์ละ 1 ครั้ง:</b> ควบคู่กับการชั่งน้ำหนักตอนเช้า'
        ]
    };
}

function openAntiPlateauModal() {
    renderAntiPlateauModal();
    const m = document.getElementById('antiPlateauModal');
    if (m) m.style.display = 'flex';
}

function closeAntiPlateauModal() {
    const m = document.getElementById('antiPlateauModal');
    if (m) m.style.display = 'none';
}

function renderAntiPlateauModal() {
    const box = document.getElementById('antiPlateauContentBox');
    if (!box) return;

    const dyn = computeDynamicTDEE();
    const curType = getTodayEffectiveDayType();
    const diag = diagnoseWeightPlateau();

    const rowsHtml = Object.values(dyn.days).map(d => {
        const isCur = d.key === curType;
        return `
        <tr class="${isCur ? 'active' : ''}">
            <td style="text-align:left; font-weight:800;">
                <span style="font-size:16px; margin-right:4px;">${d.icon}</span> ${d.name}
                ${isCur ? '<br><span style="font-size:10px; background:#0284c7; color:#fff; padding:1px 6px; border-radius:99px;">วันนี้</span>' : ''}
            </td>
            <td><b>${d.tdee}</b></td>
            <td style="color:#0284c7;"><b>${d.targetCal}</b> ${d.isClamped ? '<span title="ล็อคไม่ให้ต่ำกว่า BMR"></span>' : ''}</td>
            <td style="color:#059669;"><b>${d.pro}g</b></td>
            <td style="color:#d97706;"><b>${d.carbs}g</b></td>
            <td style="color:#e11d48;"><b>${d.fat}g</b></td>
        </tr>
        `;
    }).join('');

    box.innerHTML = `
        <!-- BMR Safety Floor Banner -->
        <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:16px; padding:12px 14px; margin-bottom:14px; display:flex; align-items:center; gap:12px;">
            <div style="font-size:28px;">${fcIcon('shield-check')}</div>
            <div style="flex:1;">
                <div style="font-size:12.5px; font-weight:800; color:#0369a1;">BMR Safety Floor: ${dyn.bmr} kcal/วัน (${dyn.bmrSource || 'สูตรมาตรฐาน'})</div>
                <div style="font-size:11px; color:#475569; margin-top:2px; line-height:1.4;">
                    ระบบล็อคไม่ให้เป้าหมายต่ำกว่า BMR เด็ดขาด เพื่อป้องกันระบบเผาผลาญพัง และอาการโยโย่เอฟเฟกต์ 100%
                </div>
            </div>
        </div>

        ${dyn.plateauRefeed && dyn.plateauRefeed.isPlateau ? `
        <!-- Active Auto-Refeed Status Banner -->
        <div style="background:${dyn.plateauRefeed.isRefeedActive ? '#fff7ed' : '#f0fdf4'}; border:1.5px solid ${dyn.plateauRefeed.isRefeedActive ? '#fb923c' : '#86efac'}; border-radius:16px; padding:12px 14px; margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                <div style="font-size:12.5px; font-weight:900; color:${dyn.plateauRefeed.isRefeedActive ? '#c2410c' : '#15803d'};">
                    ${fcIcon(dyn.plateauRefeed.isRefeedActive ? 'zap' : 'clock')}
                    ${dyn.plateauRefeed.isRefeedActive
                        ? `โหมด Auto-Refeed Day กำลังทำงาน (วันที่ ${dyn.plateauRefeed.refeedDayNum}/2)`
                        : (dyn.plateauRefeed.inCooldown
                            ? `พักหลัง Refeed กลับสู่ Deficit ปกติ (ถึง ${dyn.plateauRefeed.cooldownUntil})`
                            : 'โหมด Auto-Refeed ถูกปิดชั่วคราวสำหรับวันนี้')}
                </div>
                <button type="button" class="btn sm" onclick="toggleTodayRefeedOverride()" style="width:auto; padding:4px 10px; font-size:11px; border-radius:99px; background:#fff; border:1px solid #cbd5e1; color:#0f172a; font-weight:800;">
                    ${dyn.plateauRefeed.isRefeedActive ? 'กลับสู่ Deficit ปกติ' : 'เปิด Refeed วันนี้'}
                </button>
            </div>
            <div style="font-size:11px; color:#475569; margin-top:4px; line-height:1.4;">
                ${dyn.plateauRefeed.isRefeedActive
                    ? 'ระบบปรับเป้าพลังงานวันนี้เท่ากับ TDEE (Deficit 0 kcal) และเพิ่มคาร์บให้อัตโนมัติเพื่อกระตุ้นเลปติน จากนั้นจะพัก 5 วัน'
                    : 'ทำตามเป้า Deficit ปกติต่อเนื่องเพื่อให้ไขมันทยอยลดลงหลังกระตุ้นการเผาผลาญ'}
            </div>
        </div>` : ''}

        <!-- 4 Day Types Comparison Table -->
        <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:18px; padding:12px; margin-bottom:14px; box-shadow:0 2px 8px rgba(15,23,42,0.03);">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <div style="font-size:13px; font-weight:900; color:#0f172a;">ตารางเปรียบเทียบ 4 รูปแบบวัน (Dynamic TDEE)</div>
                <span style="font-size:11px; font-weight:700; color:#64748b;">Deficit: -${dyn.deficit} kcal</span>
            </div>
            <div style="overflow-x:auto;">
                <table class="wm-dyn-table">
                    <thead>
                        <tr>
                            <th style="text-align:left;">ประเภทวัน</th>
                            <th>TDEE</th>
                            <th>เป้าแคล</th>
                            <th>โปรตีน</th>
                            <th>คาร์บ</th>
                            <th>ไขมัน</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
            <div style="font-size:11px; color:#64748b; line-height:1.4; margin-top:6px;">
                ${fcIcon('lightbulb')} <b>หลักการสมดุล:</b> โปรตีน 2.0g/kg และไขมัน 0.8g/kg คงที่ทุกวัน ส่วน<b>คาร์โบไฮเดรต</b>จะปรับเพิ่มในวันฝึกซ้อมเพื่อให้มีพลังงานยก และลดลงในวันพัก
            </div>
        </div>

        <!-- Plateau Diagnostic Card -->
        <div style="background:${diag.bg || '#f8fafc'}; border:1px solid ${diag.border || '#e2e8f0'}; border-radius:18px; padding:14px 16px; margin-bottom:14px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <div style="font-size:13.5px; font-weight:900; color:#0f172a;">${diag.title}</div>
                <span style="font-size:10.5px; font-weight:800; color:${diag.color}; background:#fff; padding:2px 8px; border-radius:99px; border:1px solid ${diag.border || '#e2e8f0'};">${diag.badge}</span>
            </div>
            <div style="font-size:11.5px; color:#475569; margin-bottom:8px; line-height:1.45;">
                ${diag.message}
            </div>
            ${diag.prescription ? `
            <div style="background:#ffffff; border-radius:12px; padding:10px 12px; border:1px solid rgba(0,0,0,0.06);">
                <div style="font-size:11px; font-weight:800; color:#0f172a; margin-bottom:4px;"> แนวทางปฏิบัติแก้น้ำหนักค้าง (Anti-Plateau Action Plan):</div>
                <div style="display:flex; flex-direction:column; gap:6px; font-size:11px; color:#334155; line-height:1.45;">
                    ${diag.prescription.map(p => `<div>• ${p}</div>`).join('')}
                </div>
            </div>` : ''}
        </div>
    `;
}

window.openDayTypeSelectorModal = openDayTypeSelectorModal;
window.syncDailyTargetsWithDayType = syncDailyTargetsWithDayType;
window.getTodayEffectiveDayType = getTodayEffectiveDayType;
window.setTodayDayType = setTodayDayType;

/* ============ HOME SYSTEM ALERT CENTER (6-SYSTEM AGGREGATOR) ============ */
function buildSystemAlerts() {
    const alerts = [];
    if (typeof D === 'undefined' || !D) return alerts;

    const todayIso = iso();
    const tc = (D.checks || []).find(x => x && x.d === todayIso) || null;
    const dyn = computeDynamicTDEE();
    const pr = dyn.plateauRefeed || {};
    const thaiHour = (() => {
        try {
            return parseInt(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', hour: '2-digit', hour12: false }).format(new Date()), 10);
        } catch (e) { return new Date().getHours(); }
    })();

    // 0. Post-Procedure Recovery Mode (7-Day Clinic Override)
    const postProc = (typeof getPostProcedureRecoveryState === 'function') ? getPostProcedureRecoveryState() : null;
    if (postProc && postProc.active) {
        alerts.push({
            id: 'post_procedure',
            level: 'critical',
            severity: 0,
            icon: 'shield-alert',
            title: `พักฟื้นหลังฉีดหน้า (Day ${postProc.dayNum}/7 • ${postProc.phaseTitle})`,
            desc: `${postProc.workoutNote} • ทาน AX 500mg ให้ครบ & เว้น Probiotic 2-3 ชม. • งดแอลกอฮอล์ 100%`,
            actionLabel: 'ดูตารางยา & อาหารเสริม',
            actionJs: "closeSystemAlertsModal(); go('supp');"
        });
    }

    // 1. Plateau / Auto-Refeed / Rapid Loss
    const rawP = detectPlateauRaw();
    if (rawP.isPlateau) {
        alerts.push({
            id: 'plateau',
            level: 'critical',
            severity: 1,
            icon: pr.isRefeedActive ? 'zap' : 'alert-triangle',
            title: pr.isRefeedActive
                ? `Auto-Refeed Day (${pr.refeedDayNum}/2): แก้น้ำหนักค้าง`
                : 'ตรวจพบน้ำหนักค้าง (Plateau > 2 สัปดาห์)',
            desc: pr.isRefeedActive
                ? `ระบบดันเป้าพลังงานวันนี้เท่า TDEE และเพิ่มคาร์บให้อัตโนมัติเพื่อกระตุ้นเลปติน`
                : (pr.inCooldown
                    ? `อยู่ในช่วงพักหลัง Refeed (ถึง ${pr.cooldownUntil}) เพื่อกลับสู่โหมดลดไขมัน`
                    : 'น้ำหนักตัวไม่ขยับลง > 10-14 วัน แตะเพื่อดูแผน Anti-Plateau Action Plan'),
            actionLabel: 'ดูแผนแก้น้ำหนักค้าง',
            actionJs: "closeSystemAlertsModal(); openAntiPlateauModal();"
        });
    } else if (rawP.status === 'rapid') {
        alerts.push({
            id: 'rapid_loss',
            level: 'warning',
            severity: 2,
            icon: 'zap',
            title: `น้ำหนักลดเร็วเกินเกณฑ์ (${rawP.lossPerWk.toFixed(2)} กก./สัปดาห์)`,
            desc: 'ควรทานโปรตีนให้ถึงเป้าเพื่อป้องกันการสูญเสียมวลกล้ามเนื้อ',
            actionLabel: 'ดูรายละเอียด',
            actionJs: "closeSystemAlertsModal(); openAntiPlateauModal();"
        });
    }

    // 2. Lower Back Health (Back-Safe) & Garmin Recovery
    const recentPain = (D.checks || []).filter(c => c && c.pain != null).slice(-3);
    const avgPain = recentPain.length ? (recentPain.reduce((s, c) => s + Number(c.pain || 0), 0) / recentPain.length) : 0;
    if (D.bs || avgPain >= 4) {
        alerts.push({
            id: 'back_safe',
            level: 'critical',
            severity: 1,
            icon: 'shield-alert',
            title: D.bs ? 'เปิดโหมด Back-Safe เซฟหลังล่างอยู่' : `เฝ้าระวังอาการตึงหลังล่าง (${avgPain.toFixed(1)}/10)`,
            desc: 'แนะนำเน้นท่า McGill Big 3 (Bird Dog / Side Plank) และเลี่ยงท่าก้มพับหลังหนัก',
            actionLabel: 'ดูตารางฝึก',
            actionJs: "closeSystemAlertsModal(); go('prog');"
        });
    }
    const bio = D.bio || (D.cfg && D.cfg.biometrics) || {};
    if ((bio.bodyBattery > 0 && bio.bodyBattery < 40) || (bio.sleepScore > 0 && bio.sleepScore < 60)) {
        alerts.push({
            id: 'garmin_recovery',
            level: 'warning',
            severity: 2,
            icon: 'activity',
            title: `การฟื้นตัวต่ำ (Garmin Battery ${bio.bodyBattery || '-'} / Sleep ${bio.sleepScore || '-'})`,
            desc: 'ร่างกายอาจล้าสะสม แนะนำลดความเข้มข้นหรือเน้นเดิน Zone 2 + นอนให้ครบ 7-8 ชม.',
            actionLabel: 'อัปเดตค่า Garmin',
            actionJs: "closeSystemAlertsModal(); openOnboardingWizard(4, 'recalibrate');"
        });
    }

    // 3. Cloud Sync Pending
    try {
        if (localStorage.getItem('fc_dirty') === '1' && typeof currentUser !== 'undefined' && currentUser) {
            alerts.push({
                id: 'cloud_dirty',
                level: 'warning',
                severity: 2,
                icon: 'cloud',
                title: 'มีข้อมูลใหม่ในเครื่องรอซิงก์ขึ้น Cloud',
                desc: 'แตะซิงก์ทันทีเพื่อสำรองข้อมูลและให้ iPad/เครื่องอื่นเห็นข้อมูลล่าสุดตรงกัน',
                actionLabel: 'ซิงก์เลย',
                actionJs: "closeSystemAlertsModal(); if(typeof syncNow==='function') syncNow();"
            });
        }
    } catch (e) {}

    // 4. Morning Weigh-in & Sunday Circumference Reminder
    const weighedList = (D.checks || []).filter(c => c && c.w > 0).sort((a, b) => a.d.localeCompare(b.d));
    const lastWeigh = weighedList.length ? weighedList[weighedList.length - 1] : null;
    const daysSinceWeigh = lastWeigh ? Math.round((new Date(todayIso) - new Date(lastWeigh.d)) / 864e5) : 99;
    if ((!D.cfg || D.cfg.weightReminder !== false) && daysSinceWeigh >= 2) {
        alerts.push({
            id: 'weigh_remind',
            level: 'warning',
            severity: 3,
            icon: 'scale',
            title: lastWeigh ? `ยังไม่ได้ชั่งน้ำหนักมา ${daysSinceWeigh} วันแล้ว` : 'ยังไม่มีบันทึกน้ำหนักตั้งต้น',
            desc: 'ชั่งน้ำหนักตอนเช้าหลังเข้าห้องน้ำช่วยให้ระบบคำนวณ Plateau & Dynamic TDEE แม่นยำขึ้น',
            actionLabel: '+ ชั่งเช้านี้',
            actionJs: "closeSystemAlertsModal(); openMorningWeighInModal();"
        });
    }
    if ((!D.cfg || D.cfg.measureReminder !== false) && getThaiDayOfWeek() === 0) {
        const lastMeasD = (D.cfg && D.cfg.measurements && D.cfg.measurements.lastMeasuredDate) || (D.cfg && D.cfg.lastMeasureDate) || '';
        const hasMeasToday = lastMeasD === todayIso;
        if (!hasMeasToday) {
            alerts.push({
                id: 'measure_sunday',
                level: 'info',
                severity: 4,
                icon: 'ruler',
                title: 'วันอาทิตย์: ถึงรอบวัดสัดส่วน (รอบเอว/สะโพก)',
                desc: 'วัดสัดส่วนสัปดาห์ละ 1 ครั้ง เพื่อดูการลดไขมันควบคู่กับน้ำหนักตัว',
                actionLabel: 'วัดสัดส่วน',
                actionJs: "closeSystemAlertsModal(); if(typeof openMeasureTapeModal==='function') openMeasureTapeModal();"
            });
        }
    }

    // 5. Supplements Low Stock
    try {
        const invObj = (typeof ensureSuppInventory === 'function') ? ensureSuppInventory() : (D.cfg && D.cfg.suppInventory) || null;
        let lowSupps = [];
        if (invObj && typeof invObj === 'object' && !Array.isArray(invObj) && typeof SUPP_CATALOG !== 'undefined') {
            lowSupps = Object.keys(invObj).map(id => {
                const it = invObj[id];
                const meta = SUPP_CATALOG.find(x => x.id === id);
                if (!it || !meta || it.enabled === false || it.status === 'hold') return null;
                return (it.stock != null && Number(it.stock) <= 5) ? { name: meta.name, stock: it.stock } : null;
            }).filter(Boolean);
        } else {
            const supps = (typeof getSupplementsList === 'function') ? getSupplementsList() : ((D.cfg && Array.isArray(D.cfg.supplements)) ? D.cfg.supplements : []);
            lowSupps = supps.filter(s => s && s.status !== 'hold' && s.stock != null && Number(s.stock) <= 5);
        }
        if (lowSupps.length > 0) {
            alerts.push({
                id: 'supp_low',
                level: 'warning',
                severity: 3,
                icon: 'package',
                title: `อาหารเสริมใกล้หมดสต็อก (${lowSupps.length} รายการ)`,
                desc: lowSupps.slice(0, 3).map(s => `${s.name} (เหลือ ${s.stock})`).join(', '),
                actionLabel: 'เช็กสต็อก',
                actionJs: "closeSystemAlertsModal(); go('supp');"
            });
        }
    } catch (e) {}

    // 6. Late-Day Protein / Water Deficit
    if (thaiHour >= 16) {
        const proToday = tc ? (Number(tc.protein) || 0) : 0;
        const watToday = tc ? (Number(tc.water) || 0) : 0;
        const proTgt = (dyn.days && dyn.days[getTodayEffectiveDayType()]) ? dyn.days[getTodayEffectiveDayType()].pro : (typeof PROTEIN_TARGET !== 'undefined' ? PROTEIN_TARGET : 150);
        const watTgt = (typeof WATER_TARGET !== 'undefined' ? WATER_TARGET : 2700);
        if (proToday < proTgt * 0.5) {
            alerts.push({
                id: 'low_protein',
                level: 'info',
                severity: 4,
                icon: 'drumstick',
                title: `โปรตีนวันนี้ยังขาดอีกมาก (${proToday}/${proTgt}g)`,
                desc: 'ช่วงเย็นแล้ว ควรเสริมโปรตีนคุณภาพดีเพื่อรักษากล้ามเนื้อและกระตุ้นการฟื้นฟู',
                actionLabel: 'บันทึกอาหาร',
                actionJs: "closeSystemAlertsModal(); if(typeof openAddMealModal==='function') openAddMealModal(); else if(typeof openFoodLogModal==='function') openFoodLogModal();"
            });
        }
        if (watToday < watTgt * 0.5) {
            alerts.push({
                id: 'low_water',
                level: 'info',
                severity: 5,
                icon: 'droplets',
                title: `น้ำดื่มวันนี้ยังน้อย (${watToday.toLocaleString()}/${watTgt.toLocaleString()} ml)`,
                desc: 'จิบน้ำเพิ่มให้ถึงเป้าเพื่อลดอาการบวมน้ำและช่วยการเผาผลาญ',
                actionLabel: '+ บวกน้ำ',
                actionJs: "closeSystemAlertsModal(); if(typeof openWaterLogModal==='function') openWaterLogModal();"
            });
        }
    }

    return alerts.sort((a, b) => a.severity - b.severity);
}

function toggleHomeAlertsCollapse() {
    const todayIso = iso();
    try {
        const cur = sessionStorage.getItem('fc_alerts_collapsed') === todayIso;
        if (cur) sessionStorage.removeItem('fc_alerts_collapsed');
        else sessionStorage.setItem('fc_alerts_collapsed', todayIso);
    } catch (e) {}
    renderHomeAlertsUI();
}

function openSystemAlertsModal() {
    const modal = document.getElementById('fcSystemAlertsModal');
    const listEl = document.getElementById('fcSystemAlertsList');
    if (!modal || !listEl) return;
    const alerts = buildSystemAlerts();
    if (alerts.length === 0) {
        listEl.innerHTML = `
            <div style="text-align:center; padding:24px 12px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:14px; color:#15803d;">
                <div style="font-size:26px; margin-bottom:6px;">${fcIcon('check-circle', { size: 28 })}</div>
                <div style="font-weight:800; font-size:14px;">ทุกระบบปกติสมบูรณ์!</div>
                <div style="font-size:12px; color:#475569; margin-top:4px;">ไม่มีรายการแจ้งเตือนค้างในขณะนี้</div>
            </div>`;
    } else {
        listEl.innerHTML = alerts.map(a => {
            const st = a.level === 'critical'
                ? { bg: '#fff7ed', border: '#fdba74', title: '#c2410c', iconBg: '#ffedd5' }
                : (a.level === 'warning'
                    ? { bg: '#fefce8', border: '#fde047', title: '#a16207', iconBg: '#fef9c3' }
                    : { bg: '#eff6ff', border: '#bfdbfe', title: '#1d4ed8', iconBg: '#dbeafe' });
            return `
            <div style="background:${st.bg}; border:1.5px solid ${st.border}; border-radius:14px; padding:11px 12px; display:flex; align-items:flex-start; gap:10px;">
                <div style="width:32px; height:32px; border-radius:10px; background:${st.iconBg}; color:${st.title}; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                    ${fcIcon(a.icon, { size: 17 })}
                </div>
                <div style="flex:1; min-width:0;">
                    <div style="font-size:13px; font-weight:800; color:${st.title}; line-height:1.35;">${a.title}</div>
                    <div style="font-size:11.5px; color:#475569; margin-top:2px; line-height:1.4;">${a.desc}</div>
                    ${a.actionLabel ? `<button type="button" onclick="${a.actionJs}" style="margin-top:7px; padding:4px 10px; font-size:11px; font-weight:800; border-radius:99px; border:1px solid ${st.border}; background:#ffffff; color:${st.title}; cursor:pointer;">${a.actionLabel} →</button>` : ''}
                </div>
            </div>`;
        }).join('');
    }
    modal.style.display = 'flex';
}

function closeSystemAlertsModal() {
    const modal = document.getElementById('fcSystemAlertsModal');
    if (modal) modal.style.display = 'none';
}

function renderHomeAlertsUI() {
    const alerts = buildSystemAlerts();
    const badge = document.getElementById('fcAlertBadge');
    const bellBtn = document.getElementById('fcAlertBellBtn');
    if (badge) {
        if (alerts.length > 0) {
            badge.textContent = alerts.length > 9 ? '9+' : String(alerts.length);
            badge.style.display = 'inline-block';
            badge.style.background = alerts.some(a => a.level === 'critical') ? '#ef4444' : '#f59e0b';
        } else {
            badge.style.display = 'none';
        }
    }
    if (bellBtn) {
        bellBtn.style.borderColor = alerts.some(a => a.level === 'critical') ? '#fca5a5' : 'var(--line)';
    }

    const mount = document.getElementById('homeSystemAlertsMount');
    if (!mount) return;
    if (alerts.length === 0) {
        mount.innerHTML = '';
        return;
    }

    let isCollapsed = false;
    try { isCollapsed = sessionStorage.getItem('fc_alerts_collapsed') === iso(); } catch (e) {}

    if (isCollapsed) {
        mount.innerHTML = `
        <div onclick="toggleHomeAlertsCollapse()" style="cursor:pointer; display:flex; align-items:center; justify-content:space-between; padding:7px 12px; border-radius:12px; background:#f8fafc; border:1px solid var(--line); font-size:11.5px; font-weight:700; color:var(--dim);">
            <span>${fcIcon('bell', { size: 13 })} แจ้งเตือนระบบ (${alerts.length} รายการ)</span>
            <span style="color:#0284c7;">แสดง ${fcIcon('chevron-down', { size: 13 })}</span>
        </div>`;
        return;
    }

    const topAlerts = alerts.slice(0, 2);
    mount.innerHTML = `
    <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:16px; padding:10px 12px; box-shadow:0 2px 8px rgba(15,23,42,0.04);">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div style="font-size:12px; font-weight:900; color:#0f172a; display:flex; align-items:center; gap:5px;">
                <span style="color:#ef4444;">${fcIcon('bell', { size: 14 })}</span>
                <span>แจ้งเตือนสำคัญ (${alerts.length})</span>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
                ${alerts.length > 2 ? `<button type="button" onclick="openSystemAlertsModal()" style="background:none; border:none; padding:0; font-size:11px; font-weight:800; color:#0284c7; cursor:pointer;">ดูทั้งหมด (${alerts.length})</button>` : ''}
                <button type="button" onclick="toggleHomeAlertsCollapse()" style="background:none; border:none; padding:0; font-size:11px; font-weight:700; color:#64748b; cursor:pointer;">ซ่อน</button>
            </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
            ${topAlerts.map(a => {
                const clr = a.level === 'critical' ? '#c2410c' : (a.level === 'warning' ? '#a16207' : '#1d4ed8');
                const bg = a.level === 'critical' ? '#fff7ed' : (a.level === 'warning' ? '#fefce8' : '#eff6ff');
                const bd = a.level === 'critical' ? '#fdba74' : (a.level === 'warning' ? '#fde047' : '#bfdbfe');
                return `
                <div onclick="${a.actionJs}" style="cursor:pointer; background:${bg}; border:1px solid ${bd}; border-radius:11px; padding:8px 10px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <div style="display:flex; align-items:center; gap:8px; min-width:0; flex:1;">
                        <span style="color:${clr}; flex-shrink:0;">${fcIcon(a.icon, { size: 15 })}</span>
                        <div style="min-width:0;">
                            <div style="font-size:12px; font-weight:800; color:${clr}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${a.title}</div>
                            <div style="font-size:10.5px; color:#475569; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${a.desc}</div>
                        </div>
                    </div>
                    <span style="font-size:10.5px; font-weight:800; color:${clr}; white-space:nowrap; background:#fff; padding:3px 8px; border-radius:99px; border:1px solid ${bd};">${a.actionLabel}</span>
                </div>`;
            }).join('')}
        </div>
    </div>`;
}

window.buildSystemAlerts = buildSystemAlerts;
window.openSystemAlertsModal = openSystemAlertsModal;
window.closeSystemAlertsModal = closeSystemAlertsModal;
window.toggleHomeAlertsCollapse = toggleHomeAlertsCollapse;
window.renderHomeAlertsUI = renderHomeAlertsUI;

/* ============ POST-PROCEDURE 7-DAY RECOVERY PROTOCOL ============ */
function getPostProcedureRecoveryState(targetDateStr) {
    const todayIso = targetDateStr || iso();
    const cfgObj = (typeof D !== 'undefined' && D && D.cfg && D.cfg.postProcedureRecovery) ? D.cfg.postProcedureRecovery : null;
    const startDate = (cfgObj && cfgObj.startDate) ? cfgObj.startDate : '2026-11-28';
    const totalDays = (cfgObj && cfgObj.days) ? Number(cfgObj.days) : 7;

    if (cfgObj && cfgObj.enabled === false) {
        return { active: false, manualOff: true, startDate, dayNum: 0, phase: 'NORMAL' };
    }

    const startMs = new Date(startDate + 'T00:00:00+07:00').getTime();
    const todayMs = new Date(todayIso + 'T00:00:00+07:00').getTime();
    const dayNum = Math.floor((todayMs - startMs) / 864e5) + 1;
    const inAutoWindow = dayNum >= 1 && dayNum <= totalDays;
    const isForcedOn = !!(cfgObj && cfgObj.enabled === true);

    if (!inAutoWindow && !isForcedOn) {
        return { active: false, startDate, dayNum, phase: 'NORMAL' };
    }

    const effDay = Math.max(1, Math.min(totalDays, dayNum >= 1 ? dayNum : 1));
    let phase = 'MODERATE_WORKOUT';
    let phaseTitle = 'เวทเบา 70–80% (ช่วงค่ำ/พัดลม)';
    let workoutKey = null; // keep schedule but cap intensity
    let workoutNote = 'ซ้อมช่วงค่ำที่อากาศเย็น + เปิดพัดลมระบายอากาศ คุมความหนัก 70–80% เลี่ยงการเบ่งหนัก (Valsalva) และล้างหน้าทันทีหลังซ้อม';
    let pauseSupps = ['supp_eve_collagen', 'supp_eve_vida'];
    let shiftPreToMeal = false;

    if (effDay <= 2) {
        phase = 'REST_STRICT';
        phaseTitle = 'งดซ้อม/งดเหงื่อ';
        workoutKey = 'R';
        workoutNote = 'งดเวท/คาร์ดิโอ/เหงื่อออก ให้รูเข็มและแผลกดสิวปิดสนิท (เดินเบา NEAT ในที่ร่ม/อากาศเย็น)';
        pauseSupps = ['supp_lunch_fishoil', 'supp_din_fishoil', 'supp_lunch_asta', 'supp_morn_carnitine', 'supp_eve_collagen', 'supp_eve_vida'];
        shiftPreToMeal = true;
    } else if (effDay <= 4) {
        phase = 'MOBILITY_COOL_FAN';
        phaseTitle = 'ยืดเหยียด + เดินช้า 15–20 นาที';
        workoutKey = 'R';
        workoutNote = 'ยืดเหยียด Mobility + เดินช้าเบาๆ 15–20 นาที ช่วงเช้า/เย็น (พัดลมจ่อ/อากาศถ่ายเท ไม่ให้เหงื่อท่วมและหน้าไม่แดง)';
    }

    return {
        active: true,
        startDate,
        totalDays,
        dayNum: effDay,
        phase,
        phaseTitle,
        workoutKey,
        workoutNote,
        pauseSupps,
        shiftPreToMeal,
        intensityCapPct: effDay >= 5 ? 75 : (effDay >= 3 ? 50 : 0)
    };
}

function togglePostProcedureRecovery(forceState) {
    if (typeof D === 'undefined' || !D) return;
    if (!D.cfg) D.cfg = {};
    const cur = getPostProcedureRecoveryState();
    const nextEnabled = (forceState !== undefined) ? !!forceState : !cur.active;
    D.cfg.postProcedureRecovery = {
        enabled: nextEnabled,
        startDate: nextEnabled && (!cur.active || cur.dayNum > 7 || cur.dayNum < 1) ? iso() : ((D.cfg.postProcedureRecovery && D.cfg.postProcedureRecovery.startDate) || '2026-11-28'),
        days: 7
    };
    if (typeof save === 'function') save();
    if (typeof render === 'function') render();
    if (typeof renderSupplementsUI === 'function') renderSupplementsUI();
    else if (typeof renderSupplements === 'function') renderSupplements();
    if (typeof msg === 'function') {
        msg(fcIcon(nextEnabled ? 'shield-alert' : 'check-circle') + (nextEnabled ? ' เปิดโหมดพักฟื้นหลังฉีดหน้า 7 วันแล้ว' : ' ปิดโหมดพักฟื้นหลังฉีดหน้า กลับสู่โปรแกรมปกติ'));
    }
}

/* ============ CENTRAL REACTIVE UI REFRESH BUS (v3.6.3) ============ */
let _fcReactiveTimer = null;
function scheduleReactiveUIRefresh() {
    if (_fcReactiveTimer) clearTimeout(_fcReactiveTimer);
    _fcReactiveTimer = setTimeout(() => {
        _fcReactiveTimer = null;
        try { if (typeof updateCloudSyncPill === 'function') updateCloudSyncPill(); } catch (e) {}
        try { if (typeof renderHomeAlertsUI === 'function') renderHomeAlertsUI(); } catch (e) {}
        try { if (typeof renderLocalAiHomeCard === 'function') renderLocalAiHomeCard(); } catch (e) {}
        try { if (typeof updateLocalAiModalTelemetry === 'function') updateLocalAiModalTelemetry(); } catch (e) {}
        try { if (typeof renderSupplementsUI === 'function') renderSupplementsUI(); } catch (e) {}
        try { if (typeof renderHealthConnectStatsAnalytics === 'function') renderHealthConnectStatsAnalytics(); } catch (e) {}
    }, 40);
}
window.scheduleReactiveUIRefresh = scheduleReactiveUIRefresh;

window.getPostProcedureRecoveryState = getPostProcedureRecoveryState;
window.togglePostProcedureRecovery = togglePostProcedureRecovery;





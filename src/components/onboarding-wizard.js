/* ============================================================================
   FitCoach v3.4.2 — WiseMeal-Inspired 8-Step Body & Plan Calibration Wizard
   Matches Exact UI from User Mockups:
   - Step 1: เลือกเพศของคุณ (Male/Female Avatar Cards + ไม่ต้องการระบุ)
   - Step 2: คุณเกิดปีอะไร? (Vertical Year Roller Picker + Age Auto-Calc)
   - Step 3: ส่วนสูงของคุณคือเท่าไหร่? (cm/ft Toggle + Vertical Height Stadiometer)
   - Step 4: น้ำหนักปัจจุบันของคุณคือเท่าไหร่? (kg/lbs Toggle + Horizontal Scale + ตาชั่ง)
   - Step 4.5: การวิเคราะห์ส่วนบุคคล (Personal Analysis with Clip 📎 + 4-Color BMI Gauge)
   - Step 5: น้ำหนักที่ต้องการของคุณคือเท่าไหร่? (Target Weight Scale + Goal Difficulty %)
   - Step 6: คุณต้องการบรรลุเป้าหมายเมื่อไหร่? (3-Column Date Roller + 0.4kg/wk Feasibility)
   - Step 6.5: เราคาดการณ์ว่าคุณจะบรรลุเป้าหมาย (Trajectory Curve SVG ⛳ + คาดการณ์บรรลุเป้าหมาย)
   - Step 7: ระดับกิจกรรมของคุณเป็นอย่างไร? (4-Dot Activity Slider + Illustration)
   - Step 8: คุณรู้ความสัมพันธ์ระหว่างแคลอรี่และน้ำหนักตัวหรือไม่? (Knowledge Quiz Cards)
   - Step 8.5: ลดพลังงาน 500 kcal ต่อวันอย่างง่ายดาย (Educational Motivation & Plan Summary)
   ============================================================================ */

let obStep = 1;
let obSubStep = ''; // '', 'analysis', 'trajectory', 'completion'
let obMode = 'register'; // 'register' (first login) or 'recalibrate' (ปรับเป้า)
let obHeightUnit = 'cm';
let obWeightUnit = 'kg';

const OB_WORK_FACTORS = { sedentary: 1.15, light: 1.28, active: 1.42, very_active: 1.55 };
const OB_EXERCISE_FACTORS = { none: 0.0, light: 0.12, moderate: 0.25, heavy: 0.35 };

let obState = {
    gender: 'M',
    birthYear: 1995,
    age: 31,
    height: 168.0,
    weight: 78.0,
    targetWeight: 70.0,
    targetYear: 2027,
    targetMonth: 3,
    targetDay: 31,
    activityLevel: 1, // 1: sedentary, 2: light, 3: moderate, 4: very active
    quizAnswer: 1,
    bf: 26.0,
    muscle: 54.1,
    proteinPct: 19.4,
    bone: 2.90,
    water: 50.7,
    visceral: 11,
    bodyAge: 34,
    idealWeight: 61.6,
    bodyScore: 63,
    bmrCustom: 1627,
    rhr: 45,
    vo2max: 45,
    hrv: 73,
    sleepScore: 80,
    bodyBattery: 75,
    stress: 28,
    courseWeeks: 16,
    goalType: 'recomp',
    workType: 'light',
    exerciseType: 'moderate',
    stepTarget: 8000,
    ifGoal: 16,
    outdoorMode: false,
    weeklyDays: 4
};

function initOnboardingDraftFromStore() {
    const lastWeighed = (D && Array.isArray(D.checks)) ? ([...D.checks].reverse().find(c => c && Number(c.w) >= 30) || {}) : {};
    const bio = (D && D.cfg && D.cfg.biometrics) ? D.cfg.biometrics : {};
    const saved = (D && D.cfg && D.cfg.bmrInfo) ? D.cfg.bmrInfo : {};

    obState.weight = Number(lastWeighed.w || bio.weight || saved.weight || 78.0);
    obState.height = Number(bio.height || saved.height || 168.0);
    obState.age = Number(bio.age || saved.age || 31);
    obState.birthYear = new Date().getFullYear() - obState.age;
    obState.gender = bio.gender || saved.gender || 'M';
    obState.targetWeight = Number((D && D.cfg && D.cfg.targetWeight) || 70.0);
    obState.courseWeeks = Number((D && D.cfg && D.cfg.courseWeeks) || 16);
    obState.goalType = (D && D.cfg && D.cfg.goalType) || (saved && saved.goalType) || 'recomp';

    const actMap = { sedentary: 1, light: 2, moderate: 3, active: 4, very_active: 4 };
    obState.activityLevel = Number(saved.activityLevel) || actMap[D && D.cfg && D.cfg.workType] || 2;

    const bioD = (D && D.bio) ? D.bio : {};
    obState.bf = Number(bio.bf ?? lastWeighed.bf ?? 26.0);
    obState.muscle = Number(bio.muscle ?? lastWeighed.muscle ?? 54.1);
    obState.proteinPct = Number(bio.proteinPct ?? bioD.proteinPct ?? 19.4);
    obState.bone = Number(bio.bone ?? bioD.boneMass ?? 2.90);
    obState.water = Number(bio.water ?? bioD.waterPct ?? 50.7);
    obState.visceral = Number(bio.visceral ?? bioD.visceralFat ?? 11);
    obState.bodyAge = Number(bio.bodyAge ?? bioD.bodyAge ?? 34);
    obState.idealWeight = Number(bio.idealWeight ?? bioD.idealWeight ?? 61.6);
    obState.bodyScore = Number(bio.bodyScore ?? bioD.bodyScore ?? 63);
    obState.rhr = Number(bio.rhr ?? bioD.rhr ?? 45);
    obState.vo2max = Number(bio.vo2max ?? bioD.vo2max ?? 45);
    obState.hrv = Number(bio.hrv ?? bioD.hrv ?? 73);
    obState.sleepScore = Number(bio.sleepScore ?? bioD.sleepScore ?? 80);
    obState.bodyBattery = Number(bio.bodyBattery ?? bioD.bodyBattery ?? 75);
    obState.stress = Number(bio.stress ?? bioD.stress ?? 28);
    obState.bmrCustom = Number(bio.bmrCustom || 1627);
    obState.stepTarget = Number((D && D.cfg && D.cfg.stepTarget) || saved.stepTarget || 8000);
    obState.ifGoal = Number((D && D.if && D.if.goal) || 16);
    obState.outdoorMode = Boolean(D && D.outdoorMode);
    obState.weeklyDays = Number((D && D.cfg && D.cfg.weeklyDays) || (saved && saved.weeklyDays) || 4);
}

function openOnboardingWizard(startStep = 1, mode) {
    initOnboardingDraftFromStore();
    obStep = startStep;
    obSubStep = '';
    obMode = mode || ((D && D.cfg && D.cfg.onboardingDone) ? 'recalibrate' : 'register');
    const page = document.getElementById('p-onboard');
    if (page) {
        page.classList.add('on');
        if (document.body) document.body.classList.add('onboard-active');
        renderOnboardingStep();
    }
}

function closeOnboardingWizard(markSkipped = false) {
    const page = document.getElementById('p-onboard');
    if (page) page.classList.remove('on');
    if (document.body) document.body.classList.remove('onboard-active');
    if (markSkipped && D && D.cfg) {
        D.cfg.onboardingDone = true;
        save();
    }
}

function goObStep(step, subStep = '') {
    obStep = step;
    obSubStep = subStep;
    renderOnboardingStep();
    const page = document.getElementById('p-onboard');
    if (page) page.scrollTop = 0;
}

function setObField(key, val) {
    obState[key] = val;
    renderOnboardingStep();
}

function setObBioNum(key, rawVal) {
    const v = parseFloat(rawVal);
    if (!isNaN(v)) obState[key] = v;
}

function setObHeightUnit(u) {
    obHeightUnit = u;
    renderOnboardingStep();
}

function setObWeightUnit(u) {
    obWeightUnit = u;
    renderOnboardingStep();
}

const OB_YEAR_MIN = 1950, OB_YEAR_MAX = 2012, OB_YEAR_ITEM_H = 44;
const OB_HEIGHT_MIN = 140, OB_HEIGHT_MAX = 200, OB_HEIGHT_ITEM_H = 36;
const OB_WEIGHT_PX_PER_KG = 40; // 4px per 0.1 kg
const OB_WEEK_MIN = 4, OB_WEEK_MAX = 52, OB_WEEK_ITEM_W = 54;
let _obWheelSyncLock = false;

function onObYearSelect(yr, skipRender = false) {
    let y = parseInt(yr, 10);
    if (isNaN(y)) return;
    if (y > 2400) y = y - 543; // Auto-convert Thai Buddhist Era (พ.ศ.) to ค.ศ.
    y = Math.max(OB_YEAR_MIN, Math.min(OB_YEAR_MAX, y));
    obState.birthYear = y;
    obState.age = Math.max(15, new Date().getFullYear() - obState.birthYear);
    if (skipRender) {
        const ageEl = document.getElementById('obAgeReadout');
        if (ageEl) ageEl.textContent = `อายุ ${obState.age} ปี (พ.ศ. ${y + 543})`;
        const inp = document.getElementById('obYearDirectInput');
        if (inp && document.activeElement !== inp) inp.value = String(y);
        const wheel = document.getElementById('obYearWheel');
        if (wheel) {
            wheel.querySelectorAll('.wm-roller-item').forEach(el => {
                const iy = parseInt(el.dataset.year, 10);
                el.classList.toggle('selected', iy === y);
                el.classList.toggle('near', Math.abs(iy - y) === 1);
            });
        }
    } else {
        renderOnboardingStep();
    }
}

function onObYearWheelScroll(el) {
    if (!el || _obWheelSyncLock) return;
    const idx = Math.round(el.scrollTop / OB_YEAR_ITEM_H);
    const yr = Math.max(OB_YEAR_MIN, Math.min(OB_YEAR_MAX, OB_YEAR_MIN + idx));
    if (yr !== obState.birthYear) {
        onObYearSelect(yr, true);
    }
}

function onObYearDirectInput(val) {
    let y = parseInt(val, 10);
    if (isNaN(y)) return;
    if (y > 2400 && y <= 2600) y = y - 543;
    if (y < OB_YEAR_MIN || y > OB_YEAR_MAX) return;
    onObYearSelect(y, true);
    const wheel = document.getElementById('obYearWheel');
    if (wheel) {
        _obWheelSyncLock = true;
        wheel.scrollTo({ top: (y - OB_YEAR_MIN) * OB_YEAR_ITEM_H, behavior: 'smooth' });
        setTimeout(() => { _obWheelSyncLock = false; }, 220);
    }
}

function scrollObYearBy(delta) {
    const nextY = Math.max(OB_YEAR_MIN, Math.min(OB_YEAR_MAX, (obState.birthYear || 1995) + delta));
    onObYearDirectInput(nextY);
}

function onObHeightDrag(val, fromSource = '') {
    const parsed = parseFloat(val);
    if (isNaN(parsed)) return;
    const cmVal = (fromSource === 'direct' && obHeightUnit === 'ft') ? (parsed * 30.48) : parsed;
    obState.height = Math.max(OB_HEIGHT_MIN, Math.min(OB_HEIGHT_MAX, Math.round(cmVal * 10) / 10));

    const inp = document.getElementById('obHeightDirectInput');
    if (inp && fromSource !== 'direct') {
        inp.value = obHeightUnit === 'ft' ? (obState.height / 30.48).toFixed(2) : obState.height.toFixed(1);
    }
    const slider = document.querySelector('#obWizardBody .ob-range-slider');
    if (slider && fromSource !== 'slider') slider.value = obState.height;

    const wheel = document.getElementById('obHeightWheel');
    if (wheel && fromSource !== 'wheel') {
        _obWheelSyncLock = true;
        wheel.scrollTop = Math.round((OB_HEIGHT_MAX - obState.height) * OB_HEIGHT_ITEM_H);
        setTimeout(() => { _obWheelSyncLock = false; }, 120);
    }
    if (wheel) {
        const roundedCm = Math.round(obState.height);
        wheel.querySelectorAll('.ob-hwheel-item').forEach(el => {
            el.classList.toggle('selected', parseInt(el.dataset.cm, 10) === roundedCm);
        });
    }
}

function onObHeightWheelScroll(el) {
    if (!el || _obWheelSyncLock) return;
    const rawCm = OB_HEIGHT_MAX - (el.scrollTop / OB_HEIGHT_ITEM_H);
    const snapped = Math.round(rawCm * 2) / 2; // 0.5 cm precision
    if (Math.abs(snapped - obState.height) >= 0.4) {
        onObHeightDrag(snapped, 'wheel');
    }
}

function adjustObHeight(delta) {
    onObHeightDrag((Number(obState.height) || 168) + delta, 'btn');
}

function onObWeightDrag(field, val, fromSource = '') {
    const parsed = parseFloat(val);
    if (isNaN(parsed)) return;
    const minW = 40, maxW = field === 'targetWeight' ? 120 : 150;
    const kgVal = (fromSource === 'direct' && field === 'weight' && obWeightUnit === 'lbs') ? (parsed / 2.20462) : parsed;
    obState[field] = Math.max(minW, Math.min(maxW, Math.round(kgVal * 10) / 10));

    const inpId = field === 'weight' ? 'obWeightDirectInput' : 'obTargetDirectInput';
    const inp = document.getElementById(inpId);
    if (inp && fromSource !== 'direct') {
        const shown = (field === 'weight' && obWeightUnit === 'lbs') ? (obState[field] * 2.20462) : obState[field];
        inp.value = shown.toFixed(1);
    }
    const slider = document.querySelector('#obWizardBody .ob-range-slider');
    if (slider && fromSource !== 'slider') slider.value = obState[field];

    const wheelId = field === 'weight' ? 'obWeightWheel' : 'obTargetWeightWheel';
    const wheel = document.getElementById(wheelId);
    if (wheel && fromSource !== 'wheel') {
        _obWheelSyncLock = true;
        wheel.scrollLeft = Math.round((obState[field] - minW) * OB_WEIGHT_PX_PER_KG);
        setTimeout(() => { _obWheelSyncLock = false; }, 120);
    }

    const diffEl = document.getElementById('obTargetDiffPercent');
    if (diffEl && field === 'targetWeight') {
        const pctLoss = Math.max(0, ((obState.weight - obState.targetWeight) / obState.weight * 100)).toFixed(1);
        diffEl.textContent = `คุณจะลดน้ำหนักลง ${pctLoss}% ของน้ำหนักตัว`;
    }
}

function onObWeightWheelScroll(field, el) {
    if (!el || _obWheelSyncLock) return;
    const minW = 40, maxW = field === 'targetWeight' ? 120 : 150;
    const rawKg = minW + (el.scrollLeft / OB_WEIGHT_PX_PER_KG);
    const snapped = Math.max(minW, Math.min(maxW, Math.round(rawKg * 10) / 10));
    if (Math.abs(snapped - obState[field]) >= 0.1) {
        onObWeightDrag(field, snapped, 'wheel');
    }
}

function adjustObWeight(field, delta) {
    onObWeightDrag(field, (Number(obState[field]) || 70) + delta, 'btn');
}

function setObWeeks(weeks, skipRender = false) {
    const w = parseInt(weeks, 10);
    if (isNaN(w)) return;
    obState.courseWeeks = Math.max(OB_WEEK_MIN, Math.min(OB_WEEK_MAX, w));
    if (!skipRender) {
        renderOnboardingStep();
    } else {
        const inp = document.getElementById('obWeeksDirectInput');
        if (inp && document.activeElement !== inp) inp.value = String(obState.courseWeeks);
        const moEl = document.getElementById('obWeeksMonthsReadout');
        if (moEl) moEl.textContent = `(ประมาณ ${(Math.round((obState.courseWeeks / 4.33) * 10) / 10)} เดือน)`;
        const wheel = document.getElementById('obWeeksWheel');
        if (wheel) {
            wheel.querySelectorAll('.ob-week-pill').forEach(p => {
                p.classList.toggle('selected', parseInt(p.dataset.wk, 10) === obState.courseWeeks);
            });
        }
    }
}

function onObWeeksWheelScroll(el) {
    if (!el || _obWheelSyncLock) return;
    const idx = Math.round(el.scrollLeft / OB_WEEK_ITEM_W);
    const w = Math.max(OB_WEEK_MIN, Math.min(OB_WEEK_MAX, OB_WEEK_MIN + idx));
    if (w !== obState.courseWeeks) {
        setObWeeks(w, true);
    }
}

function adjustObWeeks(delta) {
    obState.courseWeeks = Math.max(OB_WEEK_MIN, Math.min(OB_WEEK_MAX, obState.courseWeeks + delta));
    renderOnboardingStep();
}

function initObScrollWheels() {
    requestAnimationFrame(() => {
        _obWheelSyncLock = true;
        const yw = document.getElementById('obYearWheel');
        if (yw) yw.scrollTop = ((obState.birthYear || 1995) - OB_YEAR_MIN) * OB_YEAR_ITEM_H;
        const hw = document.getElementById('obHeightWheel');
        if (hw) hw.scrollTop = Math.round((OB_HEIGHT_MAX - (obState.height || 168)) * OB_HEIGHT_ITEM_H);
        const ww = document.getElementById('obWeightWheel');
        if (ww) ww.scrollLeft = Math.round(((obState.weight || 78) - 40) * OB_WEIGHT_PX_PER_KG);
        const tw = document.getElementById('obTargetWeightWheel');
        if (tw) tw.scrollLeft = Math.round(((obState.targetWeight || 70) - 40) * OB_WEIGHT_PX_PER_KG);
        const wkw = document.getElementById('obWeeksWheel');
        if (wkw) wkw.scrollLeft = ((obState.courseWeeks || 16) - OB_WEEK_MIN) * OB_WEEK_ITEM_W;
        setTimeout(() => { _obWheelSyncLock = false; }, 140);
    });
}

function selectObActivity(lvl) {
    obState.activityLevel = parseInt(lvl, 10);
    const wMap = { 1: 'sedentary', 2: 'light', 3: 'moderate', 4: 'active' };
    obState.workType = wMap[obState.activityLevel] || 'moderate';
    renderOnboardingStep();
}

function selectObGoalType(gType) {
    obState.goalType = gType;
    renderOnboardingStep();
}

function selectObWeeklyDays(days) {
    obState.weeklyDays = parseInt(days, 10) || 5;
    const exMap = { 3: 'light', 4: 'moderate', 5: 'moderate', 6: 'heavy' };
    obState.exerciseType = exMap[obState.weeklyDays] || 'moderate';
    renderOnboardingStep();
}

function onObActivitySelect(lvl) {
    selectObActivity(lvl);
}

function onObQuizSelect(ans) {
    obState.quizAnswer = parseInt(ans, 10);
    renderOnboardingStep();
}

function computeOnboardingPlan() {
    const w = Math.max(40, Number(obState.weight) || 78.0);
    const h = Math.max(130, Number(obState.height) || 168.0);
    const age = Math.max(15, Number(obState.age) || 31);
    const gender = obState.gender || 'M';
    const targetW = Math.max(40, Number(obState.targetWeight) || 70.0);
    const weeks = Math.max(4, Number(obState.courseWeeks) || 20);
    const goalType = obState.goalType || 'recomp';

    // Activity Multiplier based on Step 7
    const actMults = { 1: 1.20, 2: 1.35, 3: 1.50, 4: 1.65 };
    const act = actMults[obState.activityLevel] || 1.35;

    // Auto-calculate BMR via Katch-McArdle (LBM = weight * (1 - BF%)), fallback to Mifflin-St Jeor
    const bfVal = Number(obState.bf) || 0;
    const mifflinBmr = (10 * w) + (6.25 * h) - (5 * age) + (gender === 'M' ? 5 : -161);
    const bmr = (bfVal > 3 && bfVal < 65) ? (370 + (21.6 * w * (1 - (bfVal / 100)))) : mifflinBmr;
    const tdee = Math.round(bmr * act);

    const diffKg = Math.max(0, w - targetW);
    const lossPerWk = weeks > 0 ? (diffKg / weeks) : 0.4;
    const lossPerMonth = lossPerWk * 4.33;

    // Calorie Deficit / Surplus unified with store.js (~400 kcal sustainable Songkran deficit)
    let deficit = 400;
    let proMultiplier = 2.0;

    if (goalType === 'recomp') {
        deficit = 400; // ~0.4-0.5 kg/wk sustainable fat loss while preserving muscle
        proMultiplier = 2.0;
    } else if (goalType === 'fatloss') {
        deficit = 500;
        proMultiplier = 2.0;
    } else if (goalType === 'slowcut') {
        deficit = 250;
        proMultiplier = 2.0;
    } else if (goalType === 'bulk') {
        deficit = -250;
        proMultiplier = 2.0;
    } else if (goalType === 'maintain') {
        deficit = 0;
        proMultiplier = 1.8;
    }

    let calTarget = Math.max(Math.round(bmr), Math.round(tdee - deficit));

    // Macro Target distribution unified with computeDynamicTDEE
    let proTarget = Math.max(110, Math.round(w * proMultiplier));
    const proKcal = proTarget * 4;
    const fatTarget = Math.max(35, Math.round(w * 0.8));
    const remainingKcal = Math.max(0, calTarget - proKcal - (fatTarget * 9));
    const carbsTarget = Math.max(50, Math.round(remainingKcal / 4));
    const waterTarget = Math.max(2500, Math.round(w * 38));

    return {
        bmr: Math.round(bmr),
        tdee,
        calTarget,
        proTarget,
        proMultiplier,
        carbsTarget,
        fatTarget,
        waterTarget,
        diffKg,
        lossPerWk: Math.round(lossPerWk * 100) / 100,
        lossPerMonth: Math.round(lossPerMonth * 10) / 10,
        deficit,
        act,
        goalType
    };
}

function applyOnboardingPlanToApp() {
    const plan = computeOnboardingPlan();
    D.cfg = D.cfg || {};
    D.cfg.targetWeight = obState.targetWeight;
    D.cfg.courseWeeks = obState.courseWeeks;
    D.cfg.goalType = obState.goalType;
    D.cfg.calTarget = plan.calTarget;
    D.cfg.proteinTarget = plan.proTarget;
    D.cfg.carbsTarget = plan.carbsTarget;
    D.cfg.fatTarget = plan.fatTarget;
    D.cfg.waterTarget = plan.waterTarget;
    D.cfg.lossPerWk = plan.lossPerWk;
    D.cfg.lossPerMonth = plan.lossPerMonth;
    D.cfg.workType = obState.workType;
    D.cfg.exerciseType = obState.exerciseType;
    D.cfg.stepTarget = obState.stepTarget;
    D.cfg.weeklyDays = obState.weeklyDays || 5;

    D.cfg.bmrInfo = {
        gender: obState.gender,
        birthYear: obState.birthYear,
        age: obState.age,
        height: obState.height,
        weight: obState.weight,
        targetWeight: obState.targetWeight,
        activityLevel: obState.activityLevel,
        workType: obState.workType,
        stepTarget: obState.stepTarget,
        goalType: obState.goalType,
        weeklyDays: obState.weeklyDays || 5,
        bmr: plan.bmr,
        tdee: plan.tdee,
        courseWeeks: obState.courseWeeks
    };

    D.cfg.biometrics = {
        gender: obState.gender,
        age: obState.age,
        height: obState.height,
        weight: obState.weight,
        bf: obState.bf,
        muscle: obState.muscle,
        proteinPct: obState.proteinPct,
        bone: obState.bone,
        water: obState.water,
        visceral: obState.visceral,
        bodyAge: obState.bodyAge,
        idealWeight: obState.idealWeight,
        bodyScore: obState.bodyScore,
        rhr: obState.rhr,
        vo2max: obState.vo2max,
        hrv: obState.hrv,
        sleepScore: obState.sleepScore,
        bodyBattery: obState.bodyBattery,
        stress: obState.stress,
        bmrCustom: obState.bmrCustom > 1000 ? obState.bmrCustom : plan.bmr
    };

    if (!D.bio) D.bio = {};
    D.bio.visceralFat = obState.visceral;
    D.bio.boneMass = obState.bone;
    D.bio.proteinPct = obState.proteinPct;
    D.bio.waterPct = obState.water;
    D.bio.bodyAge = obState.bodyAge;
    D.bio.idealWeight = obState.idealWeight;
    D.bio.bodyScore = obState.bodyScore;
    D.bio.rhr = obState.rhr;
    D.bio.vo2max = obState.vo2max;
    D.bio.hrv = obState.hrv;
    D.bio.sleepScore = obState.sleepScore;
    D.bio.bodyBattery = obState.bodyBattery;
    D.bio.stress = obState.stress;

    // Save dated biometric snapshot for historical tracking (Mi Scale 2 + Garmin Forerunner 165)
    if (!Array.isArray(D.bioHistory)) D.bioHistory = [];
    const todayIso = (typeof iso === 'function') ? iso() : new Date().toISOString().slice(0, 10);
    const bioSnap = {
        d: todayIso,
        weight: obState.weight,
        bf: obState.bf,
        muscle: obState.muscle,
        proteinPct: obState.proteinPct,
        bone: obState.bone,
        water: obState.water,
        visceral: obState.visceral,
        bodyAge: obState.bodyAge,
        bodyScore: obState.bodyScore,
        bmrCustom: obState.bmrCustom > 1000 ? obState.bmrCustom : plan.bmr,
        rhr: obState.rhr,
        vo2max: obState.vo2max,
        hrv: obState.hrv,
        sleepScore: obState.sleepScore,
        bodyBattery: obState.bodyBattery,
        stress: obState.stress,
        updatedAt: Date.now()
    };
    const exBioIdx = D.bioHistory.findIndex(x => x && x.d === todayIso);
    if (exBioIdx >= 0) D.bioHistory[exBioIdx] = bioSnap;
    else D.bioHistory.push(bioSnap);
    if (D.bioHistory.length > 90) D.bioHistory = D.bioHistory.slice(-90);

    D.cfg.onboardingDone = true;
    D.cfg.cfgUpdatedAt = Date.now();
    if (D.cfg.rampUpMode === undefined) D.cfg.rampUpMode = true;

    // Update Live App Globals
    CAL_TARGET = plan.calTarget;
    PROTEIN_TARGET = plan.proTarget;
    CARBS_TARGET = plan.carbsTarget;
    FAT_TARGET = plan.fatTarget;
    WATER_TARGET = plan.waterTarget;

    if (D.checks && D.checks.length) {
        const todayStr = (typeof iso === 'function') ? iso() : todayIso;
        const todayRec = D.checks.find(c => c && c.d === todayStr);
        if (todayRec) {
            todayRec.w = obState.weight;
            todayRec.bf = obState.bf;
            todayRec.muscle = obState.muscle;
        }
    }

    if (typeof save === 'function') save();
    if (typeof render === 'function') render();
    if (typeof updateIFUI === 'function') updateIFUI();
    if (typeof pushToCloud === 'function' && currentUser && fbDb) pushToCloud();

    closeOnboardingWizard();
    if (typeof msg === 'function') {
        msg(fcIcon('check-circle') + ' บันทึกโปรแกรมส่วนบุคคลเรียบร้อย! งบพลังงาน ' + plan.calTarget.toLocaleString() + ' kcal/วัน');
    }
}

function calcBMR(titleOverride, isSilent, isProgramSetup = false) {
    if (isSilent && typeof window._legacyCalcBMR === 'function') {
        return window._legacyCalcBMR(titleOverride, isSilent, isProgramSetup);
    }
    openOnboardingWizard(isProgramSetup ? 1 : 4, isProgramSetup ? 'register' : 'recalibrate');
}

/* ============================================================================
   Main Render Function: 8-Step Exact WiseMeal UI
   ============================================================================ */
function renderOnboardingStep() {
    const body = document.getElementById('obWizardBody');
    if (!body) return;

    const totalSteps = 8;
    const progressPct = Math.round((Math.min(8, obStep) / totalSteps) * 100);
    const isRecal = obMode === 'recalibrate';
    const plan = computeOnboardingPlan();

    // Top Header with Chevron, Progress Bar, Step Count, and Recalibrate Tag
    const headerHtml = `
        <div class="wm-ob-topbar">
            <button type="button" class="wm-ob-back-btn" onclick="${getObBackAction()}">‹</button>
            <div class="wm-ob-progress-track">
                <div class="wm-ob-progress-fill" style="width:${progressPct}%;"></div>
            </div>
            <div class="wm-ob-step-num">${Math.min(8, obStep)} / ${totalSteps}</div>
        </div>
        ${isRecal ? '<div style="text-align:center; margin:-14px 0 14px 0;"><span style="font-size:11px; font-weight:800; background:#eff6ff; color:#0284c7; padding:2px 10px; border-radius:99px; border:1px solid #bfdbfe;">ปรับเป้า & วิเคราะห์โปรแกรมใหม่</span></div>' : ''}
    `;

    // -------------------------------------------------------------
    // STEP 1: เลือกเพศของคุณ (Select Gender)
    // -------------------------------------------------------------
    if (obStep === 1) {
        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <h1 class="wm-ob-title">เลือกเพศของคุณ</h1>
                <p class="wm-ob-subtitle">โดยปกติผู้ชายจะมีอัตราการเผาผลาญพื้นฐานสูงกว่าผู้หญิง</p>

                <div class="wm-gender-grid">
                    <!-- Male Card -->
                    <div class="wm-gender-card ${obState.gender === 'M' ? 'active' : ''}" onclick="setObField('gender', 'M')">
                        <div class="wm-gender-avatar-wrap" style="background:#e0f2fe;">
                            <div style="width:76px; height:76px; border-radius:50%; background-image:url('gender_spritesheet.jpg'); background-size:200% 100%; background-position:0% 20%; background-repeat:no-repeat; border:2px solid #bae6fd;"></div>
                        </div>
                        <div class="wm-gender-name">ชาย</div>
                    </div>

                    <!-- Female Card -->
                    <div class="wm-gender-card ${obState.gender === 'F' ? 'active' : ''}" onclick="setObField('gender', 'F')">
                        <div class="wm-gender-avatar-wrap" style="background:#fce7f3;">
                            <div style="width:76px; height:76px; border-radius:50%; background-image:url('gender_spritesheet.jpg'); background-size:200% 100%; background-position:100% 20%; background-repeat:no-repeat; border:2px solid #fbcfe8;"></div>
                        </div>
                        <div class="wm-gender-name">หญิง</div>
                    </div>
                </div>

                <button type="button" class="wm-ob-skip-btn" onclick="setObField('gender', 'M'); goObStep(2);">ไม่ต้องการระบุ</button>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(2)">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 2: คุณเกิดปีอะไร? (Real Scrollable Birth Year Wheel + Direct Input)
    // -------------------------------------------------------------
    else if (obStep === 2) {
        const curYr = obState.birthYear || 1995;
        const years = [];
        for (let y = OB_YEAR_MIN; y <= OB_YEAR_MAX; y++) years.push(y);

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <h1 class="wm-ob-title">คุณเกิดปีอะไร?</h1>
                <p class="wm-ob-subtitle">เลื่อนนิ้วขึ้น-ลงเพื่อเลือกปีเกิด หรือพิมพ์ปี ค.ศ. / พ.ศ. ด้านล่างได้เลย</p>

                <div class="wm-roller-picker">
                    <div class="wm-roller-highlight"></div>
                    <div id="obYearWheel" class="wm-roller-scroll" onscroll="onObYearWheelScroll(this)">
                        ${years.map(y => {
                            const isSel = y === curYr;
                            const isNear = Math.abs(y - curYr) === 1;
                            return `<div class="wm-roller-item ${isSel ? 'selected' : (isNear ? 'near' : '')}" data-year="${y}" onclick="onObYearDirectInput(${y})">${y}</div>`;
                        }).join('')}
                    </div>
                </div>

                <div style="display:flex; justify-content:center; align-items:center; gap:8px; margin-top:12px;">
                    <input type="number" id="obYearDirectInput" class="ob-direct-num-input" value="${curYr}" min="1950" max="2555" inputmode="numeric" oninput="onObYearDirectInput(this.value)" placeholder="ค.ศ. หรือ พ.ศ." style="width:136px; font-size:20px;">
                </div>
                <div id="obAgeReadout" style="text-align:center; margin-top:8px; font-size:14px; font-weight:800; color:#0284c7;">อายุ ${obState.age} ปี (พ.ศ. ${curYr + 543})</div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(3)">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 3: ส่วนสูงของคุณคือเท่าไหร่? (Scrollable Vertical Stadiometer + Direct Input)
    // -------------------------------------------------------------
    else if (obStep === 3) {
        const displayNum = obHeightUnit === 'ft'
            ? (obState.height / 30.48).toFixed(2)
            : obState.height.toFixed(1);
        const hTicks = [];
        for (let cm = OB_HEIGHT_MAX; cm >= OB_HEIGHT_MIN; cm--) hTicks.push(cm);

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <h1 class="wm-ob-title">ส่วนสูงของคุณคือเท่าไหร่?</h1>
                <p class="wm-ob-subtitle">เลื่อนแถบวัดส่วนสูงขึ้น-ลง หรือแตะตัวเลขเพื่อกรอกโดยตรง</p>

                <!-- Unit Toggle -->
                <div style="text-align:center;">
                    <div class="wm-unit-toggle">
                        <button type="button" class="wm-unit-btn ${obHeightUnit === 'ft' ? 'active' : ''}" onclick="setObHeightUnit('ft')">ft</button>
                        <button type="button" class="wm-unit-btn ${obHeightUnit === 'cm' ? 'active' : ''}" onclick="setObHeightUnit('cm')">cm</button>
                    </div>
                </div>

                <div class="wm-height-stage">
                    <!-- Left: Real Vertically Scrollable Height Wheel -->
                    <div class="ob-hwheel-wrap">
                        <div class="ob-hwheel-center-line"></div>
                        <div id="obHeightWheel" class="ob-hwheel-scroll" onscroll="onObHeightWheelScroll(this)">
                            ${hTicks.map(cm => `
                                <div class="ob-hwheel-item ${Math.round(obState.height) === cm ? 'selected' : ''}" data-cm="${cm}" onclick="onObHeightDrag(${cm}, 'btn')">
                                    <span>${cm}</span>
                                    <i class="${cm % 5 === 0 ? 'major' : 'minor'}"></i>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Right: Direct Numeric Input -->
                    <div style="text-align:center; padding-left:6px; display:flex; flex-direction:column; align-items:center; justify-content:center;">
                        <div style="display:inline-flex; align-items:baseline; justify-content:center; gap:6px;">
                            <input type="number" id="obHeightDirectInput" class="ob-direct-num-input ob-hero-input" step="0.1" inputmode="decimal" value="${displayNum}" oninput="onObHeightDrag(this.value, 'direct')" style="width:132px; color:#0369a1;">
                            <span style="font-size:18px; font-weight:800; color:#64748b;">${obHeightUnit}</span>
                        </div>
                        <div style="font-size:11.5px; color:#94a3b8; margin-top:8px; line-height:1.4;">แตะตัวเลขเพื่อกรอก<br>หรือเลื่อนแถบซ้ายมือ</div>
                    </div>
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(4)">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 4: น้ำหนักปัจจุบันของคุณคือเท่าไหร่? (Scrollable Ruler + Direct Input)
    // -------------------------------------------------------------
    else if (obStep === 4 && obSubStep !== 'analysis') {
        const displayNum = obWeightUnit === 'lbs'
            ? (obState.weight * 2.20462).toFixed(1)
            : obState.weight.toFixed(1);

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <h1 class="wm-ob-title">น้ำหนักปัจจุบันของคุณคือเท่าไหร่?</h1>
                <p class="wm-ob-subtitle">เลื่อนแถบตาชั่งซ้าย-ขวา หรือแตะตัวเลขเพื่อกรอกโดยตรง</p>

                <!-- Unit Toggle -->
                <div style="text-align:center;">
                    <div class="wm-unit-toggle">
                        <button type="button" class="wm-unit-btn ${obWeightUnit === 'lbs' ? 'active' : ''}" onclick="setObWeightUnit('lbs')">lbs</button>
                        <button type="button" class="wm-unit-btn ${obWeightUnit === 'kg' ? 'active' : ''}" onclick="setObWeightUnit('kg')">kg</button>
                    </div>
                </div>

                <!-- Big Editable Numeric Readout -->
                <div class="wm-weight-readout" style="display:flex; align-items:baseline; justify-content:center; gap:8px;">
                    <input type="number" id="obWeightDirectInput" class="ob-direct-num-input ob-hero-input" step="0.1" inputmode="decimal" value="${displayNum}" oninput="onObWeightDrag('weight', this.value, 'direct')" style="width:145px;">
                    <span style="font-size:22px; font-weight:700; color:#64748b;">${obWeightUnit}</span>
                </div>

                <!-- Real Horizontally Scrollable Weight Scale -->
                <div class="wm-weight-scale-stage" title="เลื่อนซ้าย-ขวาเพื่อปรับน้ำหนัก">
                    <div class="wm-weight-needle"></div>
                    <div id="obWeightWheel" class="ob-wscale-scroll" onscroll="onObWeightWheelScroll('weight', this)">
                        <div class="ob-wscale-track">${buildFullWeightRulerHtml(40, 150)}</div>
                    </div>
                </div>

                <!-- Mi Scale 2 & Garmin Forerunner 165 Biometric Card -->
                <details ${isRecal ? 'open' : ''} style="margin-top:16px; background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; padding:12px 14px; text-align:left; box-shadow:0 2px 8px rgba(15,23,42,0.04);">
                    <summary style="cursor:pointer; font-size:13px; font-weight:800; color:#0f172a; display:flex; align-items:center; justify-content:space-between; list-style:none;">
                        <span style="display:flex; align-items:center; gap:6px;">${fcIcon('scale')} ค่าจากเครื่องชั่ง Mi Scale 2 & Garmin 165</span>
                        <span style="font-size:11px; color:#0284c7; font-weight:700;">อัปเดตสถิติ ${fcIcon('chevron-down')}</span>
                    </summary>
                    <div style="margin-top:12px; display:grid; gap:10px;">
                        <div style="font-size:11.5px; font-weight:800; color:#0284c7; border-bottom:1px solid #f1f5f9; padding-bottom:4px;">${fcIcon('scale')} Mi Body Composition Scale 2</div>
                        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">BMR เครื่องชั่ง (kcal)</label>
                                <input type="number" value="${obState.bmrCustom}" oninput="setObBioNum('bmrCustom', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; font-weight:800; color:#0f172a; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">ไขมัน (%BF)</label>
                                <input type="number" step="0.1" value="${obState.bf}" oninput="setObBioNum('bf', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">กล้ามเนื้อ (kg)</label>
                                <input type="number" step="0.1" value="${obState.muscle}" oninput="setObBioNum('muscle', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">โปรตีน (%)</label>
                                <input type="number" step="0.1" value="${obState.proteinPct}" oninput="setObBioNum('proteinPct', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">มวลกระดูก (kg)</label>
                                <input type="number" step="0.01" value="${obState.bone}" oninput="setObBioNum('bone', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">น้ำ (%)</label>
                                <input type="number" step="0.1" value="${obState.water}" oninput="setObBioNum('water', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">ไขมันช่องท้อง</label>
                                <input type="number" value="${obState.visceral}" oninput="setObBioNum('visceral', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">อายุร่างกาย (ปี)</label>
                                <input type="number" value="${obState.bodyAge}" oninput="setObBioNum('bodyAge', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">คะแนนร่างกาย</label>
                                <input type="number" value="${obState.bodyScore}" oninput="setObBioNum('bodyScore', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                        </div>

                        <div style="font-size:11.5px; font-weight:800; color:#059669; border-bottom:1px solid #f1f5f9; padding-bottom:4px; margin-top:4px;">${fcIcon('activity')} Garmin Forerunner 165</div>
                        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px;">
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">RHR (bpm)</label>
                                <input type="number" value="${obState.rhr}" oninput="setObBioNum('rhr', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">VO2 Max</label>
                                <input type="number" value="${obState.vo2max}" oninput="setObBioNum('vo2max', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">HRV (ms)</label>
                                <input type="number" value="${obState.hrv}" oninput="setObBioNum('hrv', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">Sleep Score</label>
                                <input type="number" value="${obState.sleepScore}" oninput="setObBioNum('sleepScore', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">Body Battery</label>
                                <input type="number" value="${obState.bodyBattery}" oninput="setObBioNum('bodyBattery', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                            <div>
                                <label style="font-size:10.5px; color:#64748b; font-weight:700;">Stress เฉลี่ย</label>
                                <input type="number" value="${obState.stress}" oninput="setObBioNum('stress', this.value)" style="width:100%; margin-top:2px; padding:6px 8px; border:1px solid #cbd5e1; border-radius:8px; font-size:13px; box-sizing:border-box;">
                            </div>
                        </div>
                    </div>
                </details>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(4, 'analysis')">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 4.5: การวิเคราะห์ส่วนบุคคล (Personal Analysis with Clip 📎)
    // -------------------------------------------------------------
    else if (obStep === 4 && obSubStep === 'analysis') {
        const hM = (obState.height || 168) / 100;
        const bmiVal = obState.weight / (hM * hM);
        const bmi = bmiVal.toFixed(1);
        const normalWeightMax = (24.9 * (hM * hM)).toFixed(1);
        const normalWeightMin = (18.5 * (hM * hM)).toFixed(1);
        const excessWeight = Math.max(0, obState.weight - normalWeightMax).toFixed(1);
        const bmiTier = bmiVal < 18.5
            ? { label: 'น้ำหนักน้อยเกินไป', color: '#0284c7', spritePos: '0%' }
            : (bmiVal < 25.0
                ? { label: 'สุขภาพดี', color: '#10b981', spritePos: '33.333%' }
                : (bmiVal < 30.0
                    ? { label: 'น้ำหนักเกิน', color: '#f97316', spritePos: '66.667%' }
                    : { label: 'อ้วนมาก', color: '#ef4444', spritePos: '100%' }));

        // BMI Pointer percentage on 4-color track (15 to 35 range)
        const bmiPct = Math.max(5, Math.min(95, ((bmi - 15) / (35 - 15)) * 100));

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <!-- Floating Clip Card -->
                <div class="wm-clip-card">
                    <!-- Blue Paperclip Icon -->
                    <svg class="wm-clip-icon" viewBox="0 0 32 38" fill="none">
                        <path d="M8 12V24C8 28.4 11.6 32 16 32C20.4 32 24 28.4 24 24V8C24 4.7 21.3 2 18 2C14.7 2 12 4.7 12 8V22C12 24.2 13.8 26 16 26C18.2 26 20 24.2 20 22V12" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/>
                    </svg>

                    <div class="wm-analysis-header">การวิเคราะห์ส่วนบุคคล</div>

                    <!-- Profile Row -->
                    <div class="wm-analysis-profile-row">
                        <div style="display:flex; align-items:center; gap:8px;">
                            <span style="font-size:24px;">${fcIcon('user')}</span>
                            <div>
                                <div style="font-size:11px; color:#64748b; font-weight:700;">อายุ</div>
                                <div style="font-size:14px; font-weight:900; color:#0f172a;">${obState.age}</div>
                            </div>
                        </div>
                        <div style="width:1px; height:24px; background:#e2e8f0;"></div>
                        <div>
                            <div style="font-size:11px; color:#64748b; font-weight:700;">เพศ</div>
                            <div style="font-size:14px; font-weight:900; color:#0f172a;">${obState.gender === 'M' ? 'ชาย' : 'หญิง'}</div>
                        </div>
                        <div style="width:1px; height:24px; background:#e2e8f0;"></div>
                        <div>
                            <div style="font-size:11px; color:#64748b; font-weight:700;">ส่วนสูง</div>
                            <div style="font-size:14px; font-weight:900; color:#0f172a;">${obState.height.toFixed(1)} cm</div>
                        </div>
                    </div>

                    <!-- 2-Column Status Grid -->
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:14px;">
                        <div class="wm-analysis-stat-box" style="justify-content:center;">
                            <div style="font-size:11.5px; font-weight:700; color:#64748b;">สถานะ</div>
                            <div style="font-size:18px; font-weight:900; color:${bmiTier.color};">
                                ${bmiTier.label}
                            </div>
                        </div>
                        <div style="display:flex; flex-direction:column; gap:8px;">
                            <div class="wm-analysis-stat-box" style="padding:8px 12px;">
                                <div style="font-size:10.5px; font-weight:700; color:#64748b;">น้ำหนัก</div>
                                <div style="font-size:15px; font-weight:900; color:#0f172a;">${obState.weight.toFixed(1)} kg</div>
                            </div>
                            <div class="wm-analysis-stat-box" style="padding:8px 12px; background:#fff7ed; border-color:#fed7aa;">
                                <div style="font-size:10.5px; font-weight:700; color:#ea580c;">ข้อเสนอแนะ</div>
                                <div style="font-size:14px; font-weight:900; color:#c2410c;">${excessWeight > 0 ? `ลด ${excessWeight} kg` : 'รักษาน้ำหนัก'}</div>
                            </div>
                        </div>
                    </div>

                    <!-- 4-Color BMI Gauge Bar -->
                    <div style="position:relative; margin-top:20px;">
                        <div class="wm-bmi-pointer" style="left:${bmiPct}%;">
                            <span>${bmi}</span>
                            <span style="font-size:9px; color:#0284c7;">${fcIcon('chevron-down')}</span>
                        </div>
                        <div class="wm-bmi-bar-track">
                            <div class="wm-bmi-segment" style="background:#38bdf8;" title="น้ำหนักน้อยเกินไป"></div>
                            <div class="wm-bmi-segment" style="background:#4ade80;" title="สุขภาพดี"></div>
                            <div class="wm-bmi-segment" style="background:#fb923c;" title="น้ำหนักเกิน"></div>
                            <div class="wm-bmi-segment" style="background:#f87171;" title="อ้วนมาก"></div>
                        </div>
                        <div style="display:flex; justify-content:space-between; font-size:10px; font-weight:700; color:#94a3b8; margin-top:4px;">
                            <span>น้ำหนักน้อยเกินไป</span>
                            <span>สุขภาพดี</span>
                            <span>น้ำหนักเกิน</span>
                            <span>อ้วนมาก</span>
                        </div>
                    </div>

                    <!-- Details Row with Male Torso Graphic -->
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:16px; background:#ffffff; border-radius:14px; padding:12px 14px; border:1px solid #e2e8f0;">
                        <div style="display:flex; flex-direction:column; gap:8px;">
                            <div style="display:flex; align-items:center; gap:8px;">
                                <span style="font-size:15px;">${fcIcon('lightbulb')}</span>
                                <span style="font-size:12px; font-weight:700; color:#64748b;">BMI <b>${bmi}</b></span>
                            </div>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <span style="font-size:15px;">${fcIcon('heart-pulse')}</span>
                                <span style="font-size:12px; font-weight:700; color:#64748b;">BMI ที่ดีต่อสุขภาพ <b>18.5 - 24.9</b></span>
                            </div>
                            <div style="display:flex; align-items:center; gap:8px;">
                                <span style="font-size:15px;">${fcIcon('scale')}</span>
                                <span style="font-size:12px; font-weight:700; color:#64748b;">น้ำหนักที่ดีต่อสุขภาพ <b>${normalWeightMin}kg - ${normalWeightMax}kg</b></span>
                            </div>
                        </div>
                        <div style="width:82px; height:106px; flex-shrink:0; background-color:#f4f7fb; background-image:url('bmi_spritesheet.jpg'); background-size:400% 100%; background-position:${bmiTier.spritePos} 50%; background-repeat:no-repeat; border-radius:12px; border:1px solid #e2e8f0;" title="${bmiTier.label} (BMI ${bmi})"></div>
                    </div>

                    <!-- Mi Scale 2 & Garmin Forerunner 165 Summary + Delta -->
                    ${(() => {
                        const hist = (D && Array.isArray(D.bioHistory)) ? D.bioHistory : [];
                        const todayStr = (typeof iso === 'function') ? iso() : '';
                        const prev = [...hist].reverse().find(x => x && x.d !== todayStr) || null;
                        const fmtDelta = (cur, old, unit, lowerBetter = false) => {
                            if (old == null || isNaN(old)) return '';
                            const d = Number((cur - old).toFixed(2));
                            if (d === 0) return '<span style="color:#64748b;font-size:10px;"> (คงที่)</span>';
                            const good = lowerBetter ? d < 0 : d > 0;
                            const clr = good ? '#059669' : '#f59e0b';
                            return `<span style="color:${clr};font-size:10px;font-weight:800;"> (${d > 0 ? '+' : ''}${d}${unit})</span>`;
                        };
                        return `
                        <div style="margin-top:12px; padding:10px 12px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; font-size:11.5px; line-height:1.55;">
                            <div style="font-weight:800; color:#0f172a; margin-bottom:6px; display:flex; justify-content:space-between;">
                                <span>${fcIcon('scale')} สถิติ Mi Scale 2 & Garmin 165</span>
                                <span style="color:#64748b; font-size:10.5px;">${prev ? 'เทียบจาก ' + prev.d : 'บันทึกสถิติวันนี้'}</span>
                            </div>
                            <div style="display:grid; grid-template-columns:1fr 1fr; gap:4px 10px;">
                                <div>BMR สูตร (Katch-McArdle): <b>${Math.round(computeOnboardingPlan().bmr)} kcal</b></div>
                                <div>BMR เครื่องชั่ง (อ้างอิง): <b>${Math.round(obState.bmrCustom)} kcal</b></div>
                                <div>ไขมัน (%BF): <b>${obState.bf}%</b>${fmtDelta(obState.bf, prev?.bf, '%', true)}</div>
                                <div>กล้ามเนื้อ: <b>${obState.muscle} kg</b>${fmtDelta(obState.muscle, prev?.muscle, 'kg')}</div>
                                <div>โปรตีน: <b>${obState.proteinPct}%</b>${fmtDelta(obState.proteinPct, prev?.proteinPct, '%')}</div>
                                <div>มวลกระดูก: <b>${Number(obState.bone).toFixed(2)} kg</b>${fmtDelta(obState.bone, prev?.bone, 'kg')}</div>
                                <div>น้ำ / Visceral: <b>${obState.water}%</b> / <b>${obState.visceral}</b></div>
                                <div>RHR / VO2: <b>${obState.rhr} bpm</b> / <b>${obState.vo2max}</b></div>
                                <div>HRV / Battery: <b>${obState.hrv} ms</b> / <b>${obState.bodyBattery}</b></div>
                            </div>
                        </div>`;
                    })()}
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(5)">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 5: น้ำหนักที่ต้องการของคุณคือเท่าไหร่? (Target Weight)
    // -------------------------------------------------------------
    else if (obStep === 5) {
        const pctLoss = Math.max(0, ((obState.weight - obState.targetWeight) / obState.weight * 100)).toFixed(1);
        const difficulty = pctLoss > 10 ? 'เป้าหมายระดับยาก' : (pctLoss > 5 ? 'เป้าหมายระดับปานกลาง' : 'เป้าหมายแบบง่าย');
        const diffColor = pctLoss > 10 ? '#f97316' : (pctLoss > 5 ? '#eab308' : '#10b981');

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <h1 class="wm-ob-title">น้ำหนักที่ต้องการของคุณคือเท่าไหร่?</h1>
                <p class="wm-ob-subtitle">น้ำหนักเป้าหมายจะส่งผลต่อการคำนวณงบประมาณแคลอรี่ของคุณ</p>

                <!-- Big Editable Numeric Readout -->
                <div class="wm-weight-readout" style="display:flex; align-items:baseline; justify-content:center; gap:8px;">
                    <input type="number" id="obTargetDirectInput" class="ob-direct-num-input ob-hero-input" step="0.1" inputmode="decimal" value="${obState.targetWeight.toFixed(1)}" oninput="onObWeightDrag('targetWeight', this.value, 'direct')" style="width:145px;">
                    <span style="font-size:22px; font-weight:700; color:#64748b;">kg</span>
                </div>

                <!-- Real Horizontally Scrollable Target Weight Scale -->
                <div class="wm-weight-scale-stage" title="เลื่อนซ้าย-ขวาเพื่อปรับน้ำหนักเป้าหมาย">
                    <div class="wm-weight-needle"></div>
                    <div id="obTargetWeightWheel" class="ob-wscale-scroll" onscroll="onObWeightWheelScroll('targetWeight', this)">
                        <div class="ob-wscale-track">${buildFullWeightRulerHtml(40, 120)}</div>
                    </div>
                </div>

                <!-- Dynamic Difficulty Card -->
                <div style="margin-top:20px; background:#ffffff; border:1px solid #e2e8f0; border-radius:18px; padding:14px 16px; box-shadow:0 4px 14px rgba(15,23,42,0.03);">
                    <div style="font-size:14px; font-weight:800; color:${diffColor}; margin-bottom:4px;">${difficulty}</div>
                    <div id="obTargetDiffPercent" style="font-size:12.5px; color:#475569; font-weight:600;">คุณจะลดน้ำหนักลง ${pctLoss}% ของน้ำหนักตัว</div>
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(6)">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 6: คุณต้องการฝึกโปรแกรมนี้กี่สัปดาห์? (Course Weeks Selection)
    // -------------------------------------------------------------
    else if (obStep === 6 && obSubStep !== 'trajectory') {
        const weeks = Math.max(4, Number(obState.courseWeeks) || 20);
        const diffKg = Math.max(0, obState.weight - obState.targetWeight);
        const lossRate = weeks > 0 ? (diffKg / weeks) : 0.4;
        const estMonths = Math.round((weeks / 4.33) * 10) / 10;

        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + (weeks * 7));
        const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
        const estDateTh = `${targetDate.getDate()} ${thaiMonths[targetDate.getMonth()]} ${targetDate.getFullYear() + 543}`;

        let safetyBadge = {
            label: 'เป้าหมายระดับปลอดภัยสูง (ยั่งยืน)',
            desc: `ลดประมาณ ${lossRate.toFixed(2)} kg ต่อสัปดาห์ (อัตราส่วนที่ดีที่สุดในการรักษามวลกล้ามเนื้อและระดับฮอร์โมน)`,
            color: '#10b981',
            bg: '#ecfdf5',
            border: '#a7f3d0'
        };
        if (lossRate > 0.8) {
            safetyBadge = {
                label: 'เป้าหมายระดับเข้มข้นสูง (ท้าทาย)',
                desc: `ลดประมาณ ${lossRate.toFixed(2)} kg ต่อสัปดาห์ (ต้องมีวินัยโภชนาการเข้มงวด ควรปรึกษาผู้เชี่ยวชาญ)`,
                color: '#f97316',
                bg: '#fff7ed',
                border: '#fed7aa'
            };
        } else if (lossRate > 0.5) {
            safetyBadge = {
                label: 'เป้าหมายระดับมาตรฐาน (เห็นผลชัดเจน)',
                desc: `ลดประมาณ ${lossRate.toFixed(2)} kg ต่อสัปดาห์ (อัตราการลดไขมันที่ปลอดภัยและเห็นการเปลี่ยนแปลงไว)`,
                color: '#0284c7',
                bg: '#eff6ff',
                border: '#bfdbfe'
            };
        }

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <div style="display:inline-block; font-size:11px; font-weight:800; color:#0284c7; background:#eff6ff; padding:3px 10px; border-radius:99px; border:1px solid #bae6fd; margin-bottom:6px;">${fcIcon('target')} ระยะเวลาโปรแกรม & คาดการณ์บรรลุเป้าหมาย</div>
                <h1 class="wm-ob-title">คุณต้องการฝึกโปรแกรมนี้กี่สัปดาห์?</h1>
                <p class="wm-ob-subtitle">เลือกระยะเวลาการฝึกตามจำนวนสัปดาห์เพื่อคำนวณอัตราการเปลี่ยนแปลงรูปร่างอย่างปลอดภัยและยั่งยืน</p>

                <!-- Hero Week Display: Editable Number + Horizontal Scrollable Week Wheel -->
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:24px; padding:18px 14px; text-align:center; box-shadow:0 4px 16px rgba(15,23,42,0.04); margin-bottom:14px;">
                    <div style="font-size:11.5px; font-weight:800; color:#64748b; text-transform:uppercase; letter-spacing:0.5px;">ระยะเวลาการฝึกซ้อม (เลื่อนหรือพิมพ์เลขได้)</div>
                    <div style="display:inline-flex; align-items:baseline; justify-content:center; gap:6px; margin:6px 0 2px;">
                        <input type="number" id="obWeeksDirectInput" class="ob-direct-num-input ob-hero-input" min="4" max="52" inputmode="numeric" value="${weeks}" onchange="setObWeeks(this.value)" oninput="setObWeeks(this.value, true)" style="width:92px; color:#0284c7;">
                        <span style="font-size:18px; font-weight:800; color:#64748b;">สัปดาห์</span>
                    </div>
                    <div id="obWeeksMonthsReadout" style="font-size:12.5px; font-weight:700; color:#0369a1;">(ประมาณ ${estMonths} เดือน)</div>

                    <!-- Scrollable Week Wheel (4..52) -->
                    <div id="obWeeksWheel" class="ob-weeks-scroll" onscroll="onObWeeksWheelScroll(this)">
                        ${Array.from({ length: OB_WEEK_MAX - OB_WEEK_MIN + 1 }, (_, i) => OB_WEEK_MIN + i).map(w => `
                            <div class="ob-week-pill ${w === weeks ? 'selected' : ''}" data-wk="${w}" onclick="setObWeeks(${w})">${w}</div>
                        `).join('')}
                    </div>
                </div>

                <!-- Popular Week Selection Cards -->
                <div style="font-size:12.5px; font-weight:800; color:#475569; margin-bottom:4px;">เลือกระยะเวลายอดนิยม:</div>
                <div class="wm-week-grid">
                    <div class="wm-week-card ${weeks === 8 ? 'active' : ''}" onclick="setObWeeks(8)">
                        <div style="font-size:15px; font-weight:900; color:#0f172a;">8 สัปดาห์</div>
                        <div style="font-size:11px; font-weight:700; color:#64748b; margin-top:2px;">~ 2 เดือน</div>
                    </div>
                    <div class="wm-week-card ${weeks === 12 ? 'active' : ''}" onclick="setObWeeks(12)">
                        <div style="font-size:15px; font-weight:900; color:#0f172a;">12 สัปดาห์</div>
                        <div style="font-size:11px; font-weight:700; color:#64748b; margin-top:2px;">~ 3 เดือน</div>
                    </div>
                    <div class="wm-week-card ${weeks === 16 ? 'active' : ''}" onclick="setObWeeks(16)">
                        <div style="font-size:15px; font-weight:900; color:#0f172a;">16 สัปดาห์</div>
                        <div style="font-size:11px; font-weight:800; color:#0284c7; margin-top:2px;">${fcIcon('star')} ทันสงกรานต์</div>
                    </div>
                    <div class="wm-week-card ${weeks === 20 ? 'active' : ''}" onclick="setObWeeks(20)">
                        <div style="font-size:15px; font-weight:900; color:#0f172a;">20 สัปดาห์</div>
                        <div style="font-size:11px; font-weight:700; color:#64748b; margin-top:2px;">~ 5 เดือน</div>
                    </div>
                    <div class="wm-week-card ${weeks === 24 ? 'active' : ''}" onclick="setObWeeks(24)">
                        <div style="font-size:15px; font-weight:900; color:#0f172a;">24 สัปดาห์</div>
                        <div style="font-size:11px; font-weight:700; color:#64748b; margin-top:2px;">~ 6 เดือน</div>
                    </div>
                </div>

                <!-- Feasibility & Sports Science Rate Card -->
                <div style="background:${safetyBadge.bg}; border:1px solid ${safetyBadge.border}; border-radius:18px; padding:13px 16px; margin-top:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                        <span style="font-size:13px; font-weight:800; color:${safetyBadge.color};">${safetyBadge.label}</span>
                        <span style="font-size:11px; font-weight:700; color:#64748b;">เป้าหมาย: ${estDateTh}</span>
                    </div>
                    <div style="font-size:12px; color:#475569; font-weight:600; line-height:1.45;">${safetyBadge.desc}</div>
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(6, 'trajectory')">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 6.5: เราคาดการณ์ว่าคุณจะบรรลุเป้าหมาย (Trajectory Curve SVG)
    // -------------------------------------------------------------
    else if (obStep === 6 && obSubStep === 'trajectory') {
        const weeks = Math.max(4, Number(obState.courseWeeks) || 20);
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + (weeks * 7));
        const thaiMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
        const estDateTh = `${targetDate.getDate()} ${thaiMonths[targetDate.getMonth()]} ${targetDate.getFullYear() + 543}`;
        const monthShort = thaiMonths[targetDate.getMonth()];
        const dayNum = targetDate.getDate();

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <div style="font-size:14px; font-weight:700; color:#64748b; text-align:center; margin-bottom:4px;">เราคาดการณ์ว่าคุณจะบรรลุเป้าหมาย</div>
                <h1 style="font-size:25px; font-weight:900; color:#0284c7; text-align:center; margin:0 0 20px; letter-spacing:-0.5px;">
                    ${obState.targetWeight.toFixed(1)} kg ภายใน ${weeks} สัปดาห์
                </h1>

                <!-- Smooth SVG Trajectory Chart -->
                <div style="background:#ffffff; border-radius:24px; border:1px solid #e2e8f0; padding:24px 16px 14px; box-shadow:0 8px 24px rgba(15,23,42,0.04); position:relative; overflow:hidden;">
                    <svg viewBox="0 0 340 160" width="100%" height="160" style="display:block;">
                        <!-- Baseline without plan (Grey Dotted Wave) -->
                        <path d="M 30 50 Q 120 70 200 60 T 320 65" fill="none" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="5 5"/>
                        <!-- Controlled Healthy Trajectory Curve (Vibrant Blue) -->
                        <path d="M 30 50 C 90 50, 110 110, 260 110 L 320 110" fill="none" stroke="#0284c7" stroke-width="4.5" stroke-linecap="round"/>
                        <!-- Start Point Dot -->
                        <circle cx="30" cy="50" r="7" fill="#0284c7" stroke="#ffffff" stroke-width="3"/>
                        <!-- Target Pin Flag Badge -->
                        <g transform="translate(235, 78)">
                            <rect x="0" y="0" width="54" height="58" rx="18" fill="#ffffff" stroke="#38bdf8" stroke-width="2" filter="drop-shadow(0 4px 8px rgba(2,132,199,0.15))"/>
                            <text x="27" y="16" font-size="9" font-weight="700" fill="#64748b" text-anchor="middle">${monthShort}</text>
                            <text x="27" y="32" font-size="14" font-weight="900" fill="#0f172a" text-anchor="middle">${dayNum}</text>
                            <circle cx="27" cy="46" r="8" fill="#f97316"/>
                            <text x="27" y="50" font-size="9" fill="#ffffff" text-anchor="middle">✓</text>
                        </g>
                    </svg>

                    <!-- Chart Axis Labels -->
                    <div style="display:flex; justify-content:space-between; font-size:11px; font-weight:700; color:#64748b; margin-top:8px; padding:0 8px;">
                        <span>วันนี้<br><b style="color:#0f172a;">${obState.weight.toFixed(1)} kg</b></span>
                        <span style="text-align:right;">${estDateTh}<br><b style="color:#0284c7;">${obState.targetWeight.toFixed(1)} kg</b></span>
                    </div>
                </div>

                <!-- Motivation Card -->
                <div style="margin-top:18px; background:#ffffff; border:1px solid #e2e8f0; border-radius:18px; padding:15px; box-shadow:0 4px 14px rgba(15,23,42,0.03);">
                    <div style="display:flex; align-items:center; gap:8px; font-size:14.5px; font-weight:900; color:#0f172a; margin-bottom:4px;">
                        <span>${fcIcon('target')}</span> เส้นทางวิทยาศาสตร์การกีฬา
                    </div>
                    <div style="font-size:12.5px; color:#64748b; line-height:1.45;">เรานำจำนวนสัปดาห์ (${weeks} สัปดาห์) ไปคำนวณอัตรา Deficit และสัดส่วนโปรตีนเพื่อคุ้มกันมวลกล้ามเนื้อให้คุณโดยเฉพาะ</div>
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(7)">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 7: ระดับกิจกรรมของคุณเป็นอย่างไร? (4 Large Touch Cards)
    // -------------------------------------------------------------
    else if (obStep === 7) {
        const actOptions = [
            {
                lvl: 1,
                title: 'นั่งโต๊ะทำงานเป็นหลัก',
                subTitle: 'Sedentary (ตัวคูณ 1.20)',
                desc: 'นั่งทำงาน นั่งหน้าคอมฯ ขับรถ เคลื่อนไหวน้อย เดินต่ำกว่า 3,000 ก้าวต่อวัน',
                icon: fcIcon('laptop', { size: 22, color: '#64748b' }),
                color: '#64748b'
            },
            {
                lvl: 2,
                title: 'ขยับร่างกายเบาๆ',
                subTitle: 'Lightly Active (ตัวคูณ 1.35)',
                desc: 'เดินตรวจเวร ยืนบ่อย ทำงานบ้าน ก้าวเดินระหว่างวัน 4,000 - 6,000 ก้าว',
                icon: fcIcon('footprints', { size: 22, color: '#0284c7' }),
                color: '#0284c7'
            },
            {
                lvl: 3,
                title: 'เคลื่อนไหวปานกลาง',
                subTitle: `Moderately Active (ตัวคูณ 1.50) • ${fcIcon('star', { size: 12 })} แนะนำ`,
                desc: 'ออกกำลังกายสม่ำเสมอ 3-4 วันต่อสัปดาห์ หรือเดินมากกว่า 8,000 ก้าวต่อวัน',
                icon: fcIcon('activity', { size: 22, color: '#10b981' }),
                color: '#10b981'
            },
            {
                lvl: 4,
                title: 'เคลื่อนไหวมาก / ลุยเวร',
                subTitle: 'Very Active (ตัวคูณ 1.65)',
                desc: 'ทำงานใช้แรงหนัก ซ้อมกีฬาเข้มข้น 5-6 วันต่อสัปดาห์ หรือเข้าเวรลุยภาคสนามต่อเนื่อง',
                icon: fcIcon('zap', { size: 22, color: '#f97316' }),
                color: '#f97316'
            }
        ];

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <h1 class="wm-ob-title">ระดับกิจกรรมของคุณเป็นอย่างไร?</h1>
                <p class="wm-ob-subtitle">อัตราการขยับร่างกายจะช่วยกำหนดค่า TDEE และปริมาณพลังงานที่เหมาะสมอย่างแม่นยำ</p>

                <div class="wm-act-touch-list">
                    ${actOptions.map(opt => {
                        const isAct = obState.activityLevel === opt.lvl;
                        return `
                        <div class="wm-act-touch-card ${isAct ? 'active' : ''}" onclick="selectObActivity(${opt.lvl})">
                            <div style="width:48px; height:48px; border-radius:14px; background:${isAct ? '#eff6ff' : '#f8fafc'}; display:flex; align-items:center; justify-content:center; font-size:24px; flex-shrink:0; border:1px solid ${isAct ? '#bfdbfe' : '#e2e8f0'};">
                                ${opt.icon}
                            </div>
                            <div style="flex:1;">
                                <div style="display:flex; justify-content:space-between; align-items:center;">
                                    <div style="font-size:15px; font-weight:900; color:#0f172a;">${opt.title}</div>
                                    ${isAct ? `<span style="color:#0284c7; display:inline-flex; align-items:center;">${fcIcon('check-circle', { size: 18 })}</span>` : ''}
                                </div>
                                <div style="font-size:11.5px; font-weight:800; color:${opt.color}; margin-top:1px;">${opt.subTitle}</div>
                                <div style="font-size:11.5px; color:#64748b; font-weight:600; margin-top:3px; line-height:1.4;">${opt.desc}</div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>

                <div style="margin-top:18px; padding:14px; border-radius:16px; background:#f8fafc; border:1px solid #e2e8f0;">
                    <div style="font-size:13.5px; font-weight:900; color:#0f172a; margin-bottom:4px;">${fcIcon('calendar')} เป้าหมายออกกำลังกายกี่วัน/สัปดาห์?</div>
                    <div style="font-size:11.5px; color:#64748b; margin-bottom:10px;">ระบบจะจัดตารางฝึก 7 วันให้เหมาะกับเป้าหมายของคุณอัตโนมัติ</div>
                    <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px;">
                        ${[3, 4, 5, 6].map(d => {
                            const isW = (obState.weeklyDays || 5) === d;
                            return `<button type="button" onclick="selectObWeeklyDays(${d})" style="padding:10px 6px; border-radius:12px; border:2px solid ${isW ? '#0284c7' : '#cbd5e1'}; background:${isW ? '#eff6ff' : '#fff'}; color:${isW ? '#0284c7' : '#334155'}; font-weight:800; font-size:13px; cursor:pointer;">${d} วัน${d === 5 ? ' ' : ''}</button>`;
                        }).join('')}
                    </div>
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(8)">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 8: ยุทธศาสตร์สรีรวิทยา & สรุป Macro สารอาหารเป้าหมาย
    // -------------------------------------------------------------
    else if (obStep === 8 && obSubStep !== 'completion') {
        const plan = computeOnboardingPlan();
        const goals = [
            {
                id: 'recomp',
                title: fcIcon('zap') + ' ลดไขมันรักษากล้ามเนื้อ (Body Recomp)',
                badge: fcIcon('star') + ' แนะนำทางสรีรวิทยา',
                badgeColor: '#0284c7',
                badgeBg: '#eff6ff',
                desc: 'ตัดแคลอรี่ปานกลาง (-300 kcal), โปรตีนสูง 2.0g/kg สลายไขมันสะสมโดยคงมวลกล้ามเนื้อเดิมและคุ้มกันระบบเผาผลาญ'
            },
            {
                id: 'fatloss',
                title: fcIcon('flame') + ' เน้นลดไขมัน/น้ำหนักเร็ว (Fat Loss Cut)',
                badge: 'Deficit -500 kcal',
                badgeColor: '#ea580c',
                badgeBg: '#fff7ed',
                desc: 'เร่งดึงไขมันช่องท้องและไขมันสะสมมาใช้เป็นพลังงานหลัก เหมาะกับผู้ที่ต้องการลดสัดส่วนอย่างรวดเร็ว'
            },
            {
                id: 'slowcut',
                title: fcIcon('leaf') + ' ลดไขมันช้าๆ สบายๆ ยั่งยืน (Slow Cut)',
                badge: 'Deficit -200 kcal',
                badgeColor: '#16a34a',
                badgeBg: '#f0fdf4',
                desc: 'ตัดแคลอรี่เพียงเล็กน้อย ไม่เพลีย ไม่กระทบกับสมาธิการทำงานหรือการเข้าเวร เหมาะกับการควบคุมระยะยาว'
            },
            {
                id: 'bulk',
                title: fcIcon('dumbbell') + ' เพิ่มกล้ามเนื้อลีน (Lean Bulk)',
                badge: 'Surplus +250 kcal',
                badgeColor: '#9333ea',
                badgeBg: '#faf5ff',
                desc: 'เพิ่มพลังงานเกินเล็กน้อยเพื่อเสริมสร้างมวลกล้ามเนื้อและความแข็งแรง โดยสะสมไขมันส่วนเกินให้น้อยที่สุด'
            }
        ];

        body.innerHTML = `
        <div class="wm-ob-wrap">
            ${headerHtml}
            <div class="wm-ob-body">
                <h1 class="wm-ob-title">เป้าหมายเชิงสรีรวิทยาของคุณคืออะไร?</h1>
                <p class="wm-ob-subtitle">ระบบวิทยาศาสตร์การกีฬาจะปรับสัดส่วน Macro และ Calorie Deficit ให้สอดคล้องกับเป้าหมายคุณ</p>

                <!-- Goal Selection Cards -->
                <div>
                    ${goals.map(g => {
                        const isSel = (obState.goalType || 'recomp') === g.id;
                        return `
                        <div class="wm-goal-touch-card ${isSel ? 'active' : ''}" onclick="selectObGoalType('${g.id}')">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                                <div style="font-size:14.5px; font-weight:900; color:#0f172a;">${g.title}</div>
                                <span style="font-size:10.5px; font-weight:800; color:${g.badgeColor}; background:${g.badgeBg}; padding:2px 8px; border-radius:99px;">${g.badge}</span>
                            </div>
                            <div style="font-size:11.5px; color:#64748b; font-weight:600; line-height:1.45;">${g.desc}</div>
                        </div>`;
                    }).join('')}
                </div>

                <!-- Interactive Live Macro Breakdown Card on the same page -->
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:20px; padding:15px; margin-top:14px; box-shadow:0 4px 14px rgba(15,23,42,0.03);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <div style="font-size:13px; font-weight:900; color:#0f172a;">${fcIcon('bar-chart')} สัดส่วนสารอาหารเป้าหมาย (Macros Target)</div>
                        <span style="font-size:11px; font-weight:800; color:#0284c7; background:#eff6ff; padding:2px 8px; border-radius:99px; border:1px solid #bfdbfe;">TDEE: ${plan.tdee.toLocaleString()} kcal</span>
                    </div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                        <!-- Box 1: Calorie Budget -->
                        <div style="background:#f0f9ff; border:1px solid #bae6fd; border-radius:12px; padding:10px 12px;">
                            <div style="font-size:11px; font-weight:800; color:#0369a1;">งบพลังงานต่อวัน</div>
                            <div style="font-size:18px; font-weight:900; color:#0284c7; margin-top:2px;">${plan.calTarget.toLocaleString()} <span style="font-size:11px; font-weight:700;">kcal</span></div>
                            <div style="font-size:10.5px; color:#64748b; font-weight:600; margin-top:2px;">${plan.deficit > 0 ? 'Deficit -' + plan.deficit : (plan.deficit < 0 ? 'Surplus +' + Math.abs(plan.deficit) : 'สมดุล')} kcal/วัน</div>
                        </div>
                        <!-- Box 2: Protein -->
                        <div style="background:#ecfdf5; border:1px solid #a7f3d0; border-radius:12px; padding:10px 12px;">
                            <div style="font-size:11px; font-weight:800; color:#047857;">โปรตีนเป้าหมาย</div>
                            <div style="font-size:18px; font-weight:900; color:#059669; margin-top:2px;">${plan.proTarget} <span style="font-size:11px; font-weight:700;">กรัม</span></div>
                            <div style="font-size:10.5px; color:#64748b; font-weight:600; margin-top:2px;">(${plan.proMultiplier}g ต่อน้ำหนักตัว 1 kg)</div>
                        </div>
                        <!-- Box 3: Carbs -->
                        <div style="background:#fefce8; border:1px solid #fef08a; border-radius:12px; padding:10px 12px;">
                            <div style="font-size:11px; font-weight:800; color:#854d0e;">คาร์โบไฮเดรต</div>
                            <div style="font-size:18px; font-weight:900; color:#ca8a04; margin-top:2px;">${plan.carbsTarget} <span style="font-size:11px; font-weight:700;">กรัม</span></div>
                            <div style="font-size:10.5px; color:#64748b; font-weight:600; margin-top:2px;">(พลังงานสำหรับการฝึกซ้อม)</div>
                        </div>
                        <!-- Box 4: Fat & Water -->
                        <div style="background:#fff1f2; border:1px solid #fecdd3; border-radius:12px; padding:10px 12px;">
                            <div style="font-size:11px; font-weight:800; color:#9f1239;">ไขมันดี & น้ำดื่ม</div>
                            <div style="font-size:18px; font-weight:900; color:#e11d48; margin-top:2px;">${plan.fatTarget}g <span style="font-size:11px; font-weight:700; color:#0284c7;">/ ${(plan.waterTarget / 1000).toFixed(1)}L</span></div>
                            <div style="font-size:10.5px; color:#64748b; font-weight:600; margin-top:2px;">(ฮอร์โมน & ระบบไหลเวียน)</div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="goObStep(8, 'completion')">ดำเนินการต่อ</button>
            </div>
        </div>`;
    }

    // -------------------------------------------------------------
    // STEP 8.5: สรุปภาพรวมโปรแกรมส่วนบุคคล (Final Summary & Launch)
    // -------------------------------------------------------------
    else if (obStep === 8 && obSubStep === 'completion') {
        const plan = computeOnboardingPlan();
        const weeks = Math.max(4, Number(obState.courseWeeks) || 20);

        body.innerHTML = `
        <div class="wm-ob-wrap">
            <div class="wm-ob-topbar">
                <button type="button" class="wm-ob-back-btn" onclick="goObStep(8)">‹</button>
                <div class="wm-ob-progress-track">
                    <div class="wm-ob-progress-fill" style="width:100%;"></div>
                </div>
                <div class="wm-ob-step-num">8 / 8</div>
            </div>
            <div class="wm-ob-body">
                <div style="text-align:center; margin-bottom:12px;">
                    <div style="display:inline-block; font-size:11px; font-weight:800; color:#0284c7; background:#eff6ff; padding:3px 12px; border-radius:99px; border:1px solid #bae6fd; margin-bottom:6px;">${fcIcon('zap')} แผนฝึกพร้อมใช้งาน</div>
                    <h1 class="wm-ob-title" style="margin:0 0 6px; font-size:23px;">สรุปโปรแกรมส่วนบุคคล FitCoach</h1>
                    <p style="font-size:12.5px; color:#64748b; margin:0;">แผนโภชนาการและการฝึกซ้อมได้รับการปรับแต่งตามหลักวิทยาศาสตร์การกีฬาเรียบร้อยแล้ว</p>
                </div>

                <!-- Hero Plan Card -->
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:24px; padding:18px 16px; box-shadow:0 6px 20px rgba(15,23,42,0.04); margin-bottom:14px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:12px; margin-bottom:12px;">
                        <div>
                            <div style="font-size:11.5px; font-weight:800; color:#64748b;">เป้าหมายน้ำหนักตัว</div>
                            <div style="font-size:19px; font-weight:900; color:#0f172a; margin-top:2px;">
                                ${obState.weight.toFixed(1)} ${fcIcon('arrow-right')} <span style="color:#0284c7;">${obState.targetWeight.toFixed(1)} kg</span>
                            </div>
                        </div>
                        <div style="text-align:right;">
                            <div style="font-size:11.5px; font-weight:800; color:#64748b;">ระยะเวลาโปรแกรม</div>
                            <div style="font-size:19px; font-weight:900; color:#0f172a; margin-top:2px;">
                                ${weeks} <span style="font-size:13px; font-weight:700; color:#64748b;">สัปดาห์</span>
                            </div>
                        </div>
                    </div>

                    <!-- Macro Target Grid -->
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                        <div style="background:#f0f9ff; padding:8px 10px; border-radius:12px; border:1px solid #bae6fd;">
                            <span style="color:#0369a1; font-weight:800; font-size:11px;">งบพลังงาน</span><br>
                            <b style="font-size:16px; color:#0284c7;">${plan.calTarget.toLocaleString()} kcal</b>
                        </div>
                        <div style="background:#ecfdf5; padding:8px 10px; border-radius:12px; border:1px solid #a7f3d0;">
                            <span style="color:#047857; font-weight:800; font-size:11px;">โปรตีนเป้าหมาย</span><br>
                            <b style="font-size:16px; color:#059669;">${plan.proTarget} กรัม</b>
                        </div>
                        <div style="background:#fefce8; padding:8px 10px; border-radius:12px; border:1px solid #fef08a;">
                            <span style="color:#854d0e; font-weight:800; font-size:11px;">คาร์โบไฮเดรต</span><br>
                            <b style="font-size:16px; color:#ca8a04;">${plan.carbsTarget} กรัม</b>
                        </div>
                        <div style="background:#fff1f2; padding:8px 10px; border-radius:12px; border:1px solid #fecdd3;">
                            <span style="color:#9f1239; font-weight:800; font-size:11px;">ไขมันดี & น้ำ</span><br>
                            <b style="font-size:16px; color:#e11d48;">${plan.fatTarget}g / ${(plan.waterTarget / 1000).toFixed(1)}L</b>
                        </div>
                    </div>
                </div>

                <!-- Medical Shields & Clinical Protection -->
                <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:18px; padding:14px 16px;">
                    <div style="font-size:12.5px; font-weight:900; color:#0f172a; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
                        <span>${fcIcon('stethoscope')}</span> ระบบคุ้มกันทางการแพทย์เฉพาะบุคคล
                    </div>
                    <ul style="margin:0; padding-left:16px; font-size:11.5px; color:#475569; line-height:1.6; display:flex; flex-direction:column; gap:4px;">
                        <li><b>McGill Lower Back Shield:</b> ปรับท่าเวทเทรนนิ่งเพื่อปกป้องกระดูกสันหลังและข้อต่อ</li>
                        <li><b>Metabolic Protection:</b> อัตรา Deficit ค่อยเป็นค่อยไปเพื่อลดไขมันเกาะตับโดยไม่โทรม</li>
                        <li><b>Shift-Duty Aware:</b> รองรับโหมดเข้าเวรและวันที่พักฟื้นน้อยเพื่อป้องกันการสูญเสียกล้ามเนื้อ</li>
                    </ul>
                </div>
            </div>
            <div class="wm-ob-footer">
                <button type="button" class="wm-ob-continue-btn" onclick="applyOnboardingPlanToApp()">บันทึกและเริ่มโปรแกรมส่วนบุคคล ${fcIcon('zap')}</button>
            </div>
        </div>`;
    }

    initObScrollWheels();
}

function buildFullWeightRulerHtml(minKg = 40, maxKg = 150) {
    let html = '';
    for (let kg = minKg; kg <= maxKg; kg++) {
        html += `
            <div class="ob-wscale-unit">
                <div class="ob-wscale-ticks">
                    <i class="major"></i><i></i><i></i><i></i><i></i>
                </div>
                <span>${kg}</span>
            </div>
        `;
    }
    return html;
}

function getObBackAction() {
    if (obSubStep === 'analysis') return "goObStep(4)";
    if (obSubStep === 'trajectory') return "goObStep(6)";
    if (obSubStep === 'completion') return "goObStep(8)";
    if (obStep > 1) return `goObStep(${obStep - 1})`;
    return "closeOnboardingWizard(true)";
}

function buildScaleTicksHtml(centerVal = 78.0) {
    let html = '';
    const start = Math.floor(centerVal) - 4;
    for (let i = start; i <= start + 8; i++) {
        html += `
            <div style="display:flex; flex-direction:column; align-items:center; gap:2px; flex:0 0 36px;">
                <div style="width:2px; height:18px; background:#64748b; border-radius:1px;"></div>
                <span style="font-size:11px; font-weight:700; color:#64748b;">${i}</span>
            </div>
        `;
    }
    return html;
}

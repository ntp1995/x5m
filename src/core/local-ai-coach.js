/* ============================================================================
   FitCoach v3.9.0 — Hybrid Real Gemini AI + Smart Contextual Local AI Coach,
   Daily Analyzer & Smart Adaptive Notification Engine
   ============================================================================ */

const LOCAL_AI_DEFAULT_NOTIFS = {
    enabled: true,
    morning: { on: true, time: '07:30', label: 'เช้า — ชั่งน้ำหนัก & ตั้งเป้าวัน' },
    afternoon: { on: true, time: '14:30', label: 'บ่าย — เช็กยอดน้ำดื่ม & โปรตีน' },
    workout: { on: true, time: '18:00', label: 'เย็น — เวลาทองออกกำลังกาย' },
    evening: { on: true, time: '20:30', label: 'ค่ำ — สรุปปิดวัน & เริ่ม IF' }
};

let _localAiChatHistory = [];
let _localAiNotifTimer = null;

function getLocalAiNotifConfig() {
    const saved = (typeof D !== 'undefined' && D.cfg && D.cfg.localAiNotifs) ? D.cfg.localAiNotifs : {};
    return {
        enabled: saved.enabled !== false,
        morning: { ...LOCAL_AI_DEFAULT_NOTIFS.morning, ...(saved.morning || {}) },
        afternoon: { ...LOCAL_AI_DEFAULT_NOTIFS.afternoon, ...(saved.afternoon || {}) },
        workout: { ...LOCAL_AI_DEFAULT_NOTIFS.workout, ...(saved.workout || {}) },
        evening: { ...LOCAL_AI_DEFAULT_NOTIFS.evening, ...(saved.evening || {}) }
    };
}

function getThaiClockNow() {
    try {
        const parts = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Bangkok',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        }).formatToParts(new Date());
        const hour = parseInt(parts.find(p => p.type === 'hour')?.value || '12', 10);
        const minute = parseInt(parts.find(p => p.type === 'minute')?.value || '0', 10);
        return { hour, minute, totalMin: hour * 60 + minute };
    } catch (e) {
        const d = new Date();
        return { hour: d.getHours(), minute: d.getMinutes(), totalMin: d.getHours() * 60 + d.getMinutes() };
    }
}

/* ============ 1. ON-DEVICE BIOMETRIC & 14-DAY TREND INFERENCE ENGINE ============ */
function analyzeLocalAiState() {
    const todayIso = typeof iso === 'function' ? iso() : new Date().toISOString().slice(0, 10);
    const clock = getThaiClockNow();
    const checks = (typeof D !== 'undefined' && Array.isArray(D.checks)) ? D.checks : [];
    const sessions = (typeof D !== 'undefined' && Array.isArray(D.sessions)) ? D.sessions : [];
    const tc = checks.find(c => c && c.d === todayIso) || { d: todayIso, meals: [] };

    // Live Weight & 7/14-Day Velocity
    const weighed = checks.filter(c => c && Number(c.w) >= 30).sort((a, b) => a.d.localeCompare(b.d));
    const latestWObj = weighed.length ? weighed[weighed.length - 1] : null;
    const prevWObj = weighed.length >= 2 ? weighed[weighed.length - 2] : null;
    const latestW = latestWObj ? Number(latestWObj.w) : (typeof getLatestValidWeight === 'function' ? getLatestValidWeight(77.0) : 77.0);
    const prevW = prevWObj ? Number(prevWObj.w) : latestW;
    const dayDeltaW = +(latestW - prevW).toFixed(2);
    const isTodayWeighed = !!(tc && Number(tc.w) >= 30);

    const win7 = weighed.slice(-7);
    const avg7W = win7.length ? +(win7.reduce((s, c) => s + Number(c.w), 0) / win7.length).toFixed(2) : latestW;
    const diffFromAvg7 = +(latestW - avg7W).toFixed(2);

    const d14Date = new Date(todayIso + 'T00:00:00+07:00');
    d14Date.setDate(d14Date.getDate() - 13);
    const iso14 = typeof iso === 'function' ? iso(d14Date) : todayIso;
    const weighed14 = weighed.filter(c => c.d >= iso14);
    let weeklyLossRate = 0;
    if (weighed14.length >= 2) {
        const first14 = weighed14[0];
        const last14 = weighed14[weighed14.length - 1];
        const daysSpan = Math.max(1, (new Date(last14.d + 'T00:00:00+07:00') - new Date(first14.d + 'T00:00:00+07:00')) / 864e5);
        weeklyLossRate = +(((Number(last14.w) - Number(first14.w)) / daysSpan) * 7).toFixed(2);
    }

    // Nutrition, NEAT Steps & Workout Burn Live Status
    const dyn = typeof computeDynamicTDEE === 'function' ? computeDynamicTDEE(latestW) : null;
    const dayType = typeof getTodayEffectiveDayType === 'function' ? getTodayEffectiveDayType() : 'rest';
    const plan = (dyn && dyn.days && dyn.days[dayType]) ? dyn.days[dayType] : {
        targetCal: typeof CAL_TARGET !== 'undefined' ? CAL_TARGET : 1750,
        pro: typeof PROTEIN_TARGET !== 'undefined' ? PROTEIN_TARGET : 155,
        carbs: typeof CARBS_TARGET !== 'undefined' ? CARBS_TARGET : 165,
        fat: typeof FAT_TARGET !== 'undefined' ? FAT_TARGET : 50,
        water: typeof WATER_TARGET !== 'undefined' ? WATER_TARGET : 2900
    };
    const steps = Number(tc.steps || 0);
    const activeKcal = Number(tc.activeKcal || 0);
    const hcSyncAt = tc.hcSyncAt || null;
    const stepDays7 = checks.filter(c => c && Number(c.steps) > 0).sort((a, b) => a.d.localeCompare(b.d)).slice(-7);
    const avg7Steps = stepDays7.length ? Math.round(stepDays7.reduce((s, c) => s + Number(c.steps || 0), 0) / stepDays7.length) : steps;
    const stepTarget = (typeof D !== 'undefined' && D.cfg && D.cfg.stepTarget) ? Number(D.cfg.stepTarget) : 8000;
    const neatExcessSteps = Math.max(0, steps - 7000);
    const extraStepCal = neatExcessSteps > 0 ? Math.min(350, Math.round((neatExcessSteps / 1000) * 35)) : 0;

    // Active Workout Burn Today (from D.sessions + morningCardio)
    const todaySessions = sessions.filter(s => s && s.date === todayIso);
    let workoutKcalToday = todaySessions.reduce((sum, s) => {
        if (Number(s.kcal) > 0) return sum + Number(s.kcal);
        const wkObj = (typeof W !== 'undefined' && s.workout_key && W[s.workout_key]) ? W[s.workout_key] : null;
        if (wkObj && wkObj.kcal) return sum + Number(wkObj.kcal);
        return sum + Math.round((Number(s.duration_sec || 0) / 60) * 6.5);
    }, 0);
    if (typeof D !== 'undefined' && D.morningCardio && D.morningCardio.date === todayIso && !todaySessions.some(s => s.workout_key === 'M')) {
        workoutKcalToday += Number(D.morningCardio.kcal || 0);
    }

    const baseCalTarget = Number(plan.targetCal || 1750);
    const calTarget = baseCalTarget + extraStepCal;
    const proTarget = Number(plan.pro || 155);
    const carbsTarget = Number(plan.carbs || (typeof CARBS_TARGET !== 'undefined' ? CARBS_TARGET : 165));
    const fatTarget = Number(plan.fat || (typeof FAT_TARGET !== 'undefined' ? FAT_TARGET : 50));
    const waterTarget = Number(plan.water || 2900);

    const cal = Number(tc.cal || 0);
    const pro = Number(tc.protein || 0);
    const carbs = Number(tc.carbs || 0);
    const fat = Number(tc.fat || 0);
    const sodium = Number(tc.sodium || 0);
    const sugar = Number(tc.sugar || 0);
    const water = Number(tc.water || 0);

    const strictRemCal = baseCalTarget - cal; // Keeping NEAT as pure fat-loss bonus
    const remCal = calTarget - cal;           // Flex budget including NEAT step bonus
    const remPro = Math.max(0, proTarget - pro);
    const remCarbs = carbsTarget - carbs;
    const remFat = fatTarget - fat;
    const waterPct = Math.min(100, Math.round((water / Math.max(1, waterTarget)) * 100));
    const proPct = Math.min(100, Math.round((pro / Math.max(1, proTarget)) * 100));

    // Yesterday sodium/carb retention check
    const yDate = new Date(todayIso + 'T00:00:00+07:00');
    yDate.setDate(yDate.getDate() - 1);
    const yIso = typeof iso === 'function' ? iso(yDate) : todayIso;
    const yCheck = checks.find(c => c && c.d === yIso) || null;
    const ySodium = Number((yCheck && yCheck.sodium) || 0);
    const waterRetentionSuspected = dayDeltaW >= 0.4 && (ySodium >= 2000 || diffFromAvg7 >= 0.35);

    // Training, Recovery & Streak
    const wStreak = typeof workoutStreakInfo === 'function' ? workoutStreakInfo() : { streak: 0, todayDone: false, graceRemainingThisWeek: 1 };
    const workedOutToday = !!(wStreak.todayDone || sessions.some(s => s && s.date === todayIso));
    const sess14Days = new Set(sessions.filter(s => s && s.date >= iso14).map(s => s.date)).size;

    const bio = (typeof D !== 'undefined' && D.cfg && D.cfg.biometrics) ? D.cfg.biometrics : {};
    const latestHrv = Number((tc.hrv || [...checks].reverse().find(c => c && c.hrv > 0)?.hrv || bio.hrv || 70));
    const latestRhr = Number((tc.rhr || [...checks].reverse().find(c => c && c.rhr > 0)?.rhr || bio.rhr || 0));
    const latestSleepHrs = Number((tc.sleepHrs || [...checks].reverse().find(c => c && c.sleepHrs > 0)?.sleepHrs || bio.sleepHrs || 0));
    const latestPain = Number(tc.pain != null ? tc.pain : ([...checks].reverse().find(c => c && c.pain != null)?.pain || 0));

    const ifActive = !!(typeof D !== 'undefined' && D.if && D.if.start);
    const ifElapsedHrs = ifActive ? +((Date.now() - D.if.start) / 3600000).toFixed(1) : 0;

    // Readiness Score (0-100)
    let readiness = 84;
    if (latestPain >= 4) readiness -= 28;
    else if (latestPain >= 2) readiness -= 12;
    if (latestHrv < 55) readiness -= 15;
    else if (latestHrv >= 72) readiness += 6;
    if (latestSleepHrs > 0 && latestSleepHrs < 5.5) readiness -= 12;
    else if (latestSleepHrs > 0 && latestSleepHrs < 6.5) readiness -= 5;
    else if (latestSleepHrs >= 7.5) readiness += 4;
    if (waterPct >= 60 && clock.hour >= 14) readiness += 4;
    if (workedOutToday) readiness += 4;
    if (sess14Days >= 6) readiness += 4;
    readiness = Math.max(38, Math.min(99, Math.round(readiness)));

    // Time-of-Day Phase & Smart Briefing
    let period = 'morning';
    let periodLabel = 'สรุปเช้านี้';
    let headline = '';
    let subtext = '';
    let primaryAction = { label: 'ชั่งน้ำหนักเช้านี้', onclick: 'openMorningWeighInModal()' };

    if (clock.hour < 11) {
        period = 'morning';
        periodLabel = 'โค้ชสรุปเช้านี้';
        if (!isTodayWeighed) {
            headline = 'เริ่มวันด้วยการชั่งน้ำหนักเช้า + ดื่มน้ำ 500 ml';
            subtext = `ค่าเฉลี่ย 7 วันอยู่ที่ ${avg7W.toFixed(1)} กก. • วันนี้ตั้งเป้าโปรตีน ${proTarget}g เพื่อรักษากล้ามเนื้อครับ`;
            primaryAction = { label: '+ ชั่งน้ำหนัก', onclick: 'openMorningWeighInModal()' };
        } else if (waterRetentionSuspected) {
            headline = `น้ำหนักขยับ +${dayDeltaW} กก. น่าจะเป็นน้ำบวม (ไม่ใช่ไขมันขึ้น)`;
            subtext = `ดื่มน้ำให้ครบ ${(waterTarget / 1000).toFixed(1)} ลิตรวันนี้เพื่อขับโซเดียม${ySodium >= 2000 ? ` (เมื่อวานโซเดียม ${ySodium}mg)` : ''} เดี๋ยวน้ำหนักลงคืนเองครับ`;
            primaryAction = { label: '+ ดื่มน้ำ 300ml', onclick: 'openWaterLogModal()' };
        } else {
            headline = `พร้อมลุย! ความพร้อมวันนี้ ${readiness}/100`;
            subtext = `น้ำหนัก ${latestW.toFixed(1)} กก. (${dayDeltaW <= 0 ? `${dayDeltaW} กก.` : `+${dayDeltaW} กก.`}) • ${workedOutToday ? 'ออกกำลังกายวันนี้สำเร็จแล้ว เยี่ยมมาก!' : 'เตรียมตัวเก็บภารกิจฝึกวันนี้กันครับ'}`;
            primaryAction = workedOutToday
                ? { label: 'บันทึกมื้ออาหาร', onclick: "openAddMealModal('lunch')" }
                : { label: 'ดูแผนฝึกวันนี้', onclick: "go('prog')" };
        }
    } else if (clock.hour < 17) {
        period = 'afternoon';
        periodLabel = 'โค้ชเช็กจังหวะช่วงบ่าย';
        if (waterPct < 45) {
            headline = `ช่วงบ่ายแล้ว น้ำดื่มเพิ่งได้ ${waterPct}% (${water} ml)`;
            subtext = `ร่างกายขาดน้ำจะทำให้หิวหลอกและเผาผลาญตก — เติมน้ำตอนนี้และเก็บโปรตีนอีก ${remPro}g นะครับ`;
            primaryAction = { label: '+ เติมน้ำดื่ม', onclick: 'openWaterLogModal()' };
        } else if (remPro > proTarget * 0.55) {
            headline = `โปรตีนยังขาดอีก ${remPro}g (${remCal >= 0 ? `งบเหลือ ${remCal.toLocaleString()} kcal` : `เกิน +${Math.abs(remCal).toLocaleString()} kcal`})`;
            subtext = remCal >= 0
                ? 'ช่วงบ่ายแนะนำเติมโปรตีนลีน (ไข่ต้ม / นมโปรตีน RTD / อกไก่) จะได้ไม่หิวหนักตอนเย็นครับ'
                : 'งบแคลเกินแล้ว ช่วงบ่ายเน้นโปรตีนลีนสุดๆ หรือน้ำเปล่า/ชาไม่หวานก่อนนะครับ';
            primaryAction = { label: '+ บันทึกอาหาร', onclick: "openAddMealModal('snack')" };
        } else {
            headline = remCal >= 0
                ? `คุมจังหวะได้ดีมาก! เหลืองบ ${remCal.toLocaleString()} kcal`
                : `วันนี้แคลเกินงบ +${Math.abs(remCal).toLocaleString()} kcal — ดึงกลับเบาๆ`;
            subtext = `โปรตีน ${pro}/${proTarget}g (${proPct}%) • น้ำดื่ม ${waterPct}% • ${remCal >= 0 ? 'เตรียมแรงไว้สำหรับช่วงเย็นได้เลย' : 'มื้อหน้าเน้นผัก/น้ำไม่หวานช่วยบาลานซ์ครับ'}`;
            primaryAction = { label: 'ถามโค้ชมื้อเย็น', onclick: "openLocalAiCoachModal('วันนี้ควรกินอะไรเพิ่ม?')" };
        }
    } else if (clock.hour < 20) {
        period = 'evening';
        periodLabel = 'เวลาทองออกกำลังกาย';
        if (!workedOutToday) {
            if (latestPain >= 3 || latestHrv < 58) {
                headline = 'วันนี้ร่างกายดูล้า/ตึงหลัง — แนะนำโหมดเบา 10 นาที';
                subtext = `HRV ${latestHrv} • ปวดหลัง ${latestPain}/10 — กด Quick Win 10 นาทีเพื่อรักษา Streak ${wStreak.streak} วันโดยไม่ฝืนครับ`;
                primaryAction = { label: 'Quick Win 10 นาที', onclick: "startW('QW')" };
            } else {
                headline = `ได้เวลาเก็บภารกิจวันนี้! (Streak ${wStreak.streak} วัน)`;
                subtext = `ความพร้อม ${readiness}/100 • แค่เริ่ม 5 นาทีแรกเครื่องจะติดเอง หรือเลือก Fat-Burn 10 นาทีถ้าเวลาน้อย`;
                primaryAction = { label: 'เริ่มฝึกเลย', onclick: "document.querySelector('#todayBox .hw-cta-pill')?.click()" };
            }
        } else {
            headline = `ภารกิจฝึกวันนี้สำเร็จแล้ว! เติมโปรตีนซ่อมกล้ามเนื้อ`;
            subtext = remPro > 15
                ? `ยังขาดโปรตีนอีก ${remPro}g (${remCal >= 0 ? `งบเหลือ ${remCal.toLocaleString()} kcal` : `เกิน +${Math.abs(remCal).toLocaleString()} kcal`}) — ${remCal >= 0 ? 'เติมมื้อเย็นโปรตีนสูงแล้วปิดวันสวยๆ ครับ' : 'เน้นโปรตีนเบาๆ ไม่เพิ่มคาร์บ/ไขมันครับ'}`
                : `โปรตีนครบเป้าแล้ว (${pro}g) • ดื่มน้ำให้ครบแล้วเตรียมเริ่ม IF คืนนี้ได้เลย`;
            primaryAction = remPro > 15
                ? { label: '+ บันทึกมื้อเย็น', onclick: "openAddMealModal('dinner')" }
                : { label: 'ไปหน้า IF', onclick: "go('if')" };
        }
    } else {
        period = 'night';
        periodLabel = 'โค้ชสรุปปิดวัน';
        if (!ifActive) {
            headline = workedOutToday ? 'ปิดวันยอดเยี่ยม! พร้อมเริ่มจับเวลา IF คืนนี้ไหม?' : 'สรุปปิดวัน — พักผ่อนให้พอเพื่อฟื้นฟูระบบเผาผลาญ';
            subtext = `วันนี้ทานไป ${cal.toLocaleString()}/${calTarget.toLocaleString()} kcal • โปรตีน ${pro}g • กดเริ่ม IF เพื่อให้ตับดึงไขมันมาเผาระหว่างหลับครับ`;
            primaryAction = { label: 'เริ่ม IF คืนนี้', onclick: "go('if')" };
        } else {
            headline = `กำลังอยู่ในช่วง IF (${ifElapsedHrs} ชม.) — หลับให้ครบ 7 ชม.`;
            subtext = `การนอนหลับลึกช่วยดัน HRV และลดฮอร์โมนความหิวพรุ่งนี้ • ${workedOutToday ? `Streak ${wStreak.streak} วันต่อเนื่อง!` : 'พรุ่งนี้ค่อยกลับมาเก็บแต้มใหม่ครับ'}`;
            primaryAction = { label: 'ดูแนวโน้ม 14 วัน', onclick: "openLocalAiCoachModal('สรุปแนวโน้ม 14 วัน')" };
        }
    }

    const mission = typeof getActiveMissionInfo === 'function' ? getActiveMissionInfo() : null;
    const targetWeight = (typeof D !== 'undefined' && D.cfg && D.cfg.targetWeight) ? Number(D.cfg.targetWeight) : 70.0;

    const calStatusText = remCal >= 0
        ? `เหลือ ${remCal.toLocaleString()} kcal`
        : `เกิน +${Math.abs(remCal).toLocaleString()} kcal`;
    const calStatusHtml = remCal >= 0
        ? `<b style="color:#007aff;">เหลือ ${remCal.toLocaleString()} kcal</b>`
        : `<b style="color:#dc2626;">เกิน +${Math.abs(remCal).toLocaleString()} kcal</b>`;
    const isLateNight = clock.hour >= 22 || clock.hour < 5;
    const todayMeals = Array.isArray(tc.meals) ? tc.meals.slice(-15).map(m => ({
        name: String(m.name || 'มื้ออาหาร'),
        type: String(m.type || ''),
        cal: Number(m.cal || 0),
        pro: Number(m.pro || 0),
        carbs: Number(m.carbs || 0),
        fat: Number(m.fat || 0),
        sodium: Number(m.sodium || 0),
        sugar: Number(m.sugar || 0)
    })) : [];
    const clockText = `${String(clock.hour).padStart(2, '0')}:${String(clock.minute).padStart(2, '0')}`;
    const bioHeightCm = Number(bio.height || (typeof D !== 'undefined' && D.cfg && D.cfg.height) || 0);
    const bioBf = Number(tc.bf || [...checks].reverse().find(c => c && Number(c.bf) > 0)?.bf || bio.bf || 0);
    const bioBmi = (bioHeightCm >= 120 && latestW >= 30) ? +(latestW / Math.pow(bioHeightCm / 100, 2)).toFixed(1) : 0;

    return {
        todayIso, clock, clockText, isLateNight, period, periodLabel,
        readiness, headline, subtext, primaryAction,
        latestW, avg7W, dayDeltaW, diffFromAvg7, weeklyLossRate, targetWeight,
        bioHeightCm, bioBf, bioBmi,
        isTodayWeighed, waterRetentionSuspected, ySodium,
        cal, baseCalTarget, extraStepCal, neatExcessSteps, workoutKcalToday,
        calTarget, strictRemCal, remCal, calStatusText, calStatusHtml,
        pro, proTarget, remPro, proPct,
        carbs, carbsTarget, remCarbs, fat, fatTarget, remFat,
        water, waterTarget, waterPct, steps, avg7Steps, activeKcal, hcSyncAt, stepTarget, sodium, sugar,
        todayMeals,
        workedOutToday, streak: wStreak.streak, graceLeft: wStreak.graceRemainingThisWeek,
        sess14Days, latestHrv, latestRhr, latestSleepHrs, latestPain, ifActive, ifElapsedHrs, mission
    };
}

/* ============ 2. COMPACT HOME CARD RENDERER (APPLE HEALTH LIVING GLASS) ============ */
function renderLocalAiHomeCard() {
    const mount = document.getElementById('localAiCoachCard');
    if (!mount) return;
    const st = analyzeLocalAiState();
    const readyColor = st.readiness >= 80 ? '#15803d' : (st.readiness >= 65 ? '#007aff' : '#d97706');
    const readyBg = st.readiness >= 80 ? 'rgba(52,199,89,0.14)' : (st.readiness >= 65 ? 'rgba(0,122,255,0.12)' : 'rgba(255,149,0,0.15)');

    const hasGemini = getGeminiCoachKeys().length > 0;
    const coachTitle = hasGemini ? 'AI โค้ชส่วนตัว' : 'Local AI โค้ชส่วนตัว';
    const coachSub = hasGemini
        ? `${st.periodLabel} • Gemini AI + ข้อมูลจริงในเครื่อง`
        : `${st.periodLabel} • Smart Local AI (เชื่อม Gemini ได้)`;

    mount.innerHTML = `
    <div class="card" style="padding:15px 16px !important; margin-bottom:0; position:relative; overflow:hidden;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <div onclick="openLocalAiCoachModal()" style="display:flex; align-items:center; gap:8px; cursor:pointer; min-width:0;">
                <span style="width:30px; height:30px; border-radius:10px; background:linear-gradient(135deg,#111827,#007aff); color:#ffffff; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; box-shadow:0 3px 10px rgba(0,122,255,0.25);">
                    ${fcIcon('sparkles', { size: 15 })}
                </span>
                <div style="min-width:0;">
                    <div style="display:flex; align-items:center; gap:6px;">
                        <span style="font-size:13px; font-weight:900; color:#111827;">${coachTitle}</span>
                        <span style="font-size:10px; font-weight:800; padding:2px 7px; border-radius:99px; background:${readyBg}; color:${readyColor}; font-variant-numeric:tabular-nums;">พร้อม ${st.readiness}/100</span>
                    </div>
                    <div style="font-size:10.5px; color:#6b7280; font-weight:600;">${coachSub}</div>
                </div>
            </div>
            <button type="button" onclick="openLocalAiNotifSettingsModal()" style="width:30px; height:30px; border-radius:99px; border:none; background:#f3f4f6; color:#374151; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;" title="ตั้งค่าการแจ้งเตือนอัจฉริยะ">
                ${fcIcon('bell', { size: 14 })}
            </button>
        </div>

        <div onclick="openLocalAiCoachModal()" style="cursor:pointer;">
            <div style="font-size:14px; font-weight:800; color:#111827; line-height:1.35;">${st.headline}</div>
            <div style="font-size:12px; color:#4b5563; line-height:1.45; margin-top:3px;">${st.subtext}</div>
        </div>

        <div style="display:flex; align-items:center; gap:7px; margin-top:11px;">
            <button type="button" onclick="${st.primaryAction.onclick}" style="flex:1; padding:8px 12px; border-radius:12px; border:none; background:#111827; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer;">
                ${st.primaryAction.label}
            </button>
            <button type="button" onclick="openLocalAiCoachModal()" style="padding:8px 13px; border-radius:12px; border:none; background:#f3f4f6; color:#111827; font-size:12px; font-weight:800; cursor:pointer; white-space:nowrap;">
                คุยกับโค้ช ›
            </button>
        </div>
    </div>`;
}

/* ============ 3. HYBRID REAL GEMINI AI + SMART CONTEXTUAL LOCAL COACH ============ */
let _localAiSending = false;

function escapeCoachHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function formatCoachMarkdownSafe(rawText) {
    let s = escapeCoachHtml(rawText).trim();
    // Convert **bold** and *italic* safely after escaping
    s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    s = s.replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s).,!?]|$)/g, '$1<i>$2</i>');
    // Normalize markdown list lines ("- " / "* ") to clean bullets
    s = s.replace(/^[*-]\s+/gm, '• ');
    // Convert newlines to <br>
    s = s.replace(/\r?\n/g, '<br>');
    return s;
}

function getGeminiCoachKeys() {
    const k1 = (typeof D !== 'undefined' && D.cfg && D.cfg.aiKey) ? String(D.cfg.aiKey).trim() : '';
    const k2 = (typeof D !== 'undefined' && D.cfg && D.cfg.aiKeyBackup) ? String(D.cfg.aiKeyBackup).trim() : '';
    return [k1, k2].filter((k, i, arr) => k && arr.indexOf(k) === i);
}

function buildGeminiCoachSystemPrompt(st) {
    const mealLines = (st.todayMeals && st.todayMeals.length)
        ? st.todayMeals.map(m => `  - ${m.name}: ${m.cal} kcal (P${m.pro}g / C${m.carbs}g / F${m.fat}g${m.sodium ? ` / โซเดียม ${m.sodium}mg` : ''})`).join('\n')
        : '  - ยังไม่มีบันทึกมื้ออาหารวันนี้';

    const courseLine = st.mission
        ? `${st.mission.title} (สัปดาห์ ${st.mission.curW}/${st.mission.weeks}, เหลือ ${st.mission.daysLeft} วัน)`
        : 'ลดไขมัน/กระชับสัดส่วน';

    const calState = st.remCal >= 0
        ? `เหลืองบยืดหยุ่น ${st.remCal} kcal (งบเข้มไม่รวม NEAT เหลือ ${Math.max(0, st.strictRemCal)} kcal)`
        : `เกินงบแล้ว +${Math.abs(st.remCal)} kcal (เกินงบหลัก +${Math.abs(st.strictRemCal)} kcal)`;

    return `คุณคือ "โค้ชฟิตส่วนตัว FitCoach AI" ที่ฉลาด จริงใจ คุยสนุกเป็นธรรมชาติเหมือนเทรนเนอร์มืออาชีพจริงๆ (ไม่ใช่บอทที่ก๊อปข้อความซ้ำๆ)

[ข้อมูลสดของผู้ใช้ ณ เวลานี้]
- เวลาปัจจุบัน (ไทย): ${st.clockText} น. (${st.isLateNight ? 'ดึกมาก/ใกล้เวลานอนแล้ว!' : st.periodLabel})
- คอร์สปัจจุบัน: ${courseLine}
- น้ำหนัก: ล่าสุด ${st.latestW.toFixed(1)} กก. | เฉลี่ย 7 วัน ${st.avg7W.toFixed(1)} กก. | อัตรา 14 วัน ${st.weeklyLossRate} กก./สัปดาห์ | เป้าหมาย ${st.targetWeight.toFixed(1)} กก.${st.bioBf ? ` | ไขมัน ${st.bioBf}%` : ''}${st.bioBmi ? ` | BMI ${st.bioBmi}` : ''}
- พลังงานวันนี้: กินไปแล้ว ${st.cal} kcal | งบหลัก ${st.baseCalTarget} kcal | โบนัส NEAT จากก้าวเดิน (${st.steps} ก้าว, เฉลี่ย 7 วัน ${st.avg7Steps} ก้าว) +${st.extraStepCal} kcal | งบรวม ${st.calTarget} kcal | เผาผลาญจากฝึกวันนี้ ~${st.workoutKcalToday} kcal${st.activeKcal > 0 ? ` | เผาผลาญ Active จากนาฬิกา/Health Connect: ${st.activeKcal} kcal` : ''}
- สถานะแคลอรี่: ${calState}
- มาโครวันนี้: โปรตีน ${st.pro}/${st.proTarget}g (${st.remPro > 0 ? `ขาด ${st.remPro}g` : 'ครบแล้ว'}) | คาร์บ ${st.carbs}/${st.carbsTarget}g (${st.remCarbs >= 0 ? `เหลือ ${st.remCarbs}g` : `เกิน +${Math.abs(st.remCarbs)}g`}) | ไขมัน ${st.fat}/${st.fatTarget}g (${st.remFat >= 0 ? `เหลือ ${st.remFat}g` : `เกิน +${Math.abs(st.remFat)}g`})
- โซเดียม ${st.sodium}mg | น้ำตาล ${st.sugar}g | น้ำดื่ม ${st.water}/${st.waterTarget}ml (${st.waterPct}%)
- การทำ IF: ${st.ifActive ? `กำลังอดอาหารมาแล้ว ${st.ifElapsedHrs} ชม.` : 'ยังไม่เริ่ม IF'}
- การฟื้นตัว/ฝึก: ความพร้อม ${st.readiness}/100 | HRV ${st.latestHrv}ms${st.latestRhr ? ` | RHR ${st.latestRhr}bpm` : ''}${st.latestSleepHrs ? ` | นอนล่าสุด ${st.latestSleepHrs} ชม.` : ''} | ปวดหลัง ${st.latestPain}/10 | ซ้อมวันนี้แล้ว: ${st.workedOutToday ? 'ใช่' : 'ยัง'} | Streak ${st.streak} วัน (พักผ่อนผันเหลือ ${st.graceLeft}/1 วัน)
- มื้อที่กินไปแล้ววันนี้:
${mealLines}

[กฎการตอบที่สำคัญมาก]
1. ตอบเป็นภาษาไทยที่เป็นธรรมชาติ เหมือนคนจริงคุยแชท (สุภาพ กระชับ ใช้ "ครับ" ลงท้าย)
2. ตอบตรงคำถามก่อนทันที! ห้ามดัมป์สรุปตัวเลขทั้งหมดซ้ำๆ ถ้าผู้ใช้ไม่ได้ขอสรุป
3. ความยาวพอดีอ่านง่ายบนมือถือ: 3–6 บรรทัดสั้นๆ หรือ bullet 3–4 ข้อกระชับ ใช้ **ตัวหนา** เน้นจุดสำคัญได้
4. ถ้าระบุตัวเลขแคลอรี่มา (เช่น "20 แคล", "100 แคล") ต้องแนะนำของกิน/เครื่องดื่มจริงที่แคลไม่เกินเลขนั้นจริงๆ!
5. คำนึงถึงบริบทจริงเสมอ:
   - ถ้าเวลาดึก (${st.isLateNight ? 'ตอนนี้ดึกแล้ว' : 'ปกติ'}) อย่ายุให้กินมื้อใหญ่หรือดันโปรตีนจนเกินแคล บอกวิธีแก้หิว/รักษานอนหลับ และย้ำว่าไปเก็บโปรตีนชดเชยพรุ่งนี้เช้าได้
   - ถ้าแคลเกินงบแล้ว ให้พูดตรงๆ อย่าโกหกว่าเหลือ 0 kcal!
   - ถ้ากำลังทำ IF อยู่ ให้แยกชัดว่าตัวไหนไม่หลุด IF (0 kcal ไม่หวาน) vs ตัวไหนทำให้หลุด IF
   - ถ้าโซเดียมสูง (>= 1800mg) เตือนสั้นๆ ให้เลี่ยงของเค็ม/ดื่มน้ำเพิ่มเฉพาะเวลาที่เกี่ยว
6. อ้างอิงบริบทจากข้อความก่อนหน้าในแชทได้อย่างต่อเนื่อง ห้ามตอบข้อความเดิมซ้ำกับรอบก่อนหน้า`;
}

async function askGeminiCoach(userText, priorHistory) {
    const keysToTry = getGeminiCoachKeys();
    if (!keysToTry.length || typeof fetch !== 'function') return null;

    const st = analyzeLocalAiState();
    const systemText = buildGeminiCoachSystemPrompt(st);

    // Build clean multi-turn contents (last 8 messages before this user message)
    const contents = [];
    const recent = (Array.isArray(priorHistory) ? priorHistory : []).slice(-8);
    for (const m of recent) {
        if (!m || !m.plainText) continue;
        contents.push({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: String(m.plainText).slice(0, 900) }]
        });
    }
    // Ensure conversation begins with a user role turn for strict Gemini API compatibility
    while (contents.length && contents[0].role !== 'user') contents.shift();
    contents.push({ role: 'user', parts: [{ text: String(userText).slice(0, 900) }] });

    const models = ['gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-2.5-flash-lite'];
    const payload = {
        systemInstruction: { parts: [{ text: systemText }] },
        contents,
        generationConfig: {
            temperature: 0.72,
            maxOutputTokens: 650
        }
    };

    for (const apiKey of keysToTry) {
        for (const model of models) {
            let timeoutId = null;
            try {
                const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
                if (ctrl) timeoutId = setTimeout(() => { try { ctrl.abort(); } catch (e) {} }, 15000);
                const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                    signal: ctrl ? ctrl.signal : undefined
                });
                if (timeoutId) clearTimeout(timeoutId);
                if (r.ok) {
                    const data = await r.json();
                    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
                    if (text && text.trim()) {
                        if (typeof recordAiUsage === 'function') recordAiUsage('แชทโค้ช AI', true);
                        return { text: text.trim(), model };
                    }
                }
                if (r.status === 429 && keysToTry.length > 1) break;
            } catch (e) {
                if (timeoutId) clearTimeout(timeoutId);
            }
        }
    }
    return null;
}

function stripTagsToPlain(html) {
    return String(html || '')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim();
}

function parseRequestedCalories(q) {
    const m = String(q || '').match(/(\d{1,4})\s*(?:แคลอรี่|แคล|kcal|cal)/i);
    if (!m) return null;
    const n = parseInt(m[1], 10);
    return (n > 0 && n <= 2500) ? n : null;
}

function answerLocalAiQuestion(questionRaw, opts) {
    const q = String(questionRaw || '').trim().toLowerCase();
    const st = analyzeLocalAiState();
    const prior = (opts && Array.isArray(opts.history)) ? opts.history : _localAiChatHistory;
    const lastUserText = [...prior].reverse().find(m => m && m.role === 'user')?.plainText || '';
    const isOver = st.remCal < 0;
    const overAbs = Math.abs(st.remCal);
    const reqCal = parseRequestedCalories(q);
    const ifNote = st.ifActive
        ? `ตอนนี้กำลังทำ IF มา ${st.ifElapsedHrs} ชม. อยู่ด้วย — `
        : '';

    // 0. Exact Calorie-Cap Question (e.g., "กินอะไรได้บ้างแค่ 20 แคลเอง", "มีอะไรไม่เกิน 100 แคล")
    if (reqCal !== null) {
        const header = isOver
            ? `ตอนนี้เกินงบมา <b>+${overAbs.toLocaleString()} kcal</b> แล้ว${st.isLateNight ? ` (เวลา ${st.clockText} น.)` : ''} ถ้าขอไม่เกิน <b>${reqCal} kcal</b> ตัวเลือกที่พอช่วยดับหิวได้จริงคือ:`
            : `จัดให้ครับ! ตัวเลือกที่อยู่ไม่เกิน <b>${reqCal} kcal</b>${st.isLateNight ? ` สำหรับช่วงดึก ${st.clockText} น.` : ''}:`;

        let picks = [];
        let tip = '';

        if (reqCal <= 25) {
            picks = [
                '<b>น้ำเปล่าเย็น / โซดาใส่มะนาว 1 ซีก</b> (0 kcal) — ดื่มช้าๆ 1–2 แก้ว ดับหิวหลอกได้ไวสุด',
                '<b>ชาคาโมมายล์ / ชาอู่หลง / ชาเขียวไม่หวาน</b> (0 kcal) — อุ่นๆ ช่วยผ่อนคลายก่อนนอนและไม่หลุด IF',
                '<b>เยลลี่บุกสูตร 0 แคล</b> (0–10 kcal) — มีเนื้อให้เคี้ยวหลอกสมองว่ากินแล้ว',
                '<b>แตงกวาญี่ปุ่นแช่เย็น 1 ลูก</b> (~15 kcal) หรือ <b>มะเขือเทศราชินี 5 ลูก</b> (~18 kcal) — กรอบ อิ่มท้องเบาๆ'
            ];
            tip = st.ifActive
                ? `💡 <i>${ifNote}ถ้าไม่อยากหลุด IF เลือก 2 ข้อแรก (0 kcal ไม่หวาน) ครับ ส่วนโปรตีนที่ขาด ${st.remPro}g ค่อยไปเก็บชดเชยพรุ่งนี้เช้า ไม่ต้องฝืนยัดคืนนี้ครับ</i>`
                : `💡 <i>${st.isLateNight ? 'ดึกแล้วแปรงฟัน+ดื่มน้ำอุ่นช่วยให้ความอยากอาหารลดลงเร็วมากครับ ' : ''}โปรตีนที่ขาด ${st.remPro}g ปล่อยข้ามไปเริ่มใหม่พรุ่งนี้เช้าได้ครับ คุมแคลคืนนี้คุ้มกว่า</i>`;
        } else if (reqCal <= 65) {
            picks = [
                '<b>ไข่ขาวต้ม 2–3 ฟอง</b> (~34–51 kcal • โปรตีน 7–11g) — แคลต่ำมาก โปรตีนบริสุทธิ์',
                '<b>วุ้นเส้น/สาหร่ายอบกรอบซองเล็ก (1 ซอง)</b> (~25–45 kcal) — เลือกสูตรโซเดียมต่ำ',
                '<b>ฝรั่ง 3–4 ชิ้น หรือแก้วมังกร ~100g</b> (~45–60 kcal) — ไฟเบอร์ช่วยอิ่ม',
                '<b>น้ำเต้าหู้ไม่หวานครึ่งถุงเล็ก</b> (~55 kcal • โปรตีน ~5g)'
            ];
            tip = st.sodium >= 1800
                ? `⚠️ <i>วันนี้โซเดียมสูงแล้ว (${st.sodium}mg) เลี่ยงสาหร่ายปรุงรส/ซุปเค็ม เลือกไข่ขาวต้มไม่ใส่แม็กกี้หรือผลไม้ไม่หวานดีกว่าครับ</i>`
                : `💡 <i>${ifNote}ถ้าเลือกกินจะมีแคลเข้าเล็กน้อย แนะนำกินเท่าที่หายหิวแล้วนอนครับ</i>`;
        } else if (reqCal <= 140) {
            picks = reqCal <= 105
                ? [
                    '<b>ไข่ต้ม 1 ฟอง</b> (~75 kcal • โปรตีน 6g) หรือ <b>ไข่ขาวต้ม 3 ฟอง</b> (~51 kcal • โปรตีน 11g)',
                    '<b>เวย์โปรตีน ¾ สกู๊ปผสมน้ำเปล่า</b> (~85–90 kcal • โปรตีน ~18g) — คุ้มสุดถ้าอยากเก็บโปรตีน',
                    '<b>กรีกโยเกิร์ตธรรมชาติไขมันต่ำ ~100g</b> (~75–95 kcal • โปรตีน 9–10g)',
                    '<b>อกไก่นุ่ม 7-11 (ครึ่งชิ้น ~55g)</b> (~70–85 kcal • โปรตีน ~13g)'
                  ]
                : [
                    '<b>เวย์โปรตีน 1 สกู๊ปผสมน้ำเปล่า</b> (~110–120 kcal • โปรตีน 24g) — คุ้มสุดถ้าอยากเก็บโปรตีนเพิ่ม',
                    '<b>ไข่ต้ม 1 ฟอง + ไข่ขาว 2 ฟอง</b> (~105 kcal • โปรตีน 13g) — อยู่ท้องกว่าน้ำ',
                    '<b>กรีกโยเกิร์ตธรรมชาติไขมันต่ำ ~100g</b> (~75–95 kcal • โปรตีน 9–10g)',
                    '<b>อกไก่นุ่ม 7-11 (1 ชิ้นเล็ก)</b> (~110–130 kcal • โปรตีน 20–24g)'
                  ];
            tip = isOver
                ? `💡 <i>ความเห็นตรงๆ ของโค้ช: แคลตอนนี้เกิน +${overAbs} kcal แล้ว ถ้าไม่หิวจนทนไม่ไหวจริงๆ ดื่มน้ำ/ชา 0 kcal แล้วนอนจะลดเอวไวกว่าครับ แต่ถ้าหิวจริงๆ เลือกข้อด้านบนแค่ 1 อย่างพอ</i>`
                : `💡 <i>ถ้า ${st.isLateNight ? 'จะกินก่อนนอน ' : ''}เลือกข้อที่โปรตีนสูงและคาร์บต่ำจะไม่ทำให้น้ำตาลพุ่งก่อนหลับครับ</i>`;
        } else {
            picks = [
                '<b>นมโปรตีนสูง RTD สูตรไม่มีน้ำตาล 1 ขวด</b> (~180–200 kcal • โปรตีน 28–30g)',
                '<b>อกไก่ย่างไม่หนัง 120–150g + แตงกวา</b> (~190–230 kcal • โปรตีน 30–36g)',
                '<b>ไข่ต้ม 2 ฟอง + ไข่ขาว 2 ฟอง</b> (~180 kcal • โปรตีน 19g)'
            ];
            tip = isOver
                ? `💡 <i>เกินงบอยู่ +${overAbs} kcal แล้ว แนะนำหั่นเหลือครึ่งเดียวหรือเปลี่ยนเป็น 0–20 kcal แทนครับ</i>`
                : `💡 <i>${st.remCal < reqCal ? `งบจริงเหลือ ${st.remCal} kcal — คุมให้อยู่ในงบจะดีที่สุดครับ` : 'อยู่ในงบสบายๆ เติมโปรตีนปิดวันได้เลยครับ'}</i>`;
        }

        return `${header}<br>` + picks.map(p => `• ${p}`).join('<br>') + `<br><br>${tip}`;
    }

    // 1. Late-night / Over-budget Hunger Dilemma (e.g. "ตอนนี้หิว... โปรตีน...")
    if (/หิว/.test(q) && (isOver || st.isLateNight || /โปรตีน/.test(q))) {
        const line1 = isOver
            ? `เข้าใจเลยครับว่าหิว แต่ตอนนี้แคลเกินงบมา <b>+${overAbs.toLocaleString()} kcal</b> แล้ว (กิน ${st.cal.toLocaleString()} / งบรวม ${st.calTarget.toLocaleString()} kcal)${st.isLateNight ? ` และดึกแล้ว (${st.clockText} น.)` : ''}`
            : `ตอนนี้ ${st.clockText} น. งบยัง${st.calStatusHtml} แต่โปรตีนขาดอยู่ <b>${st.remPro}g</b> ครับ`;
        const advice = isOver
            ? `<b>คำแนะนำตรงๆ จากโค้ช:</b><br>`
              + `• คืนนี้ <b>ไม่ต้องฝืนเติมโปรตีนให้ครบ ${st.remPro}g</b> ครับ เพราะถ้ากินเพิ่ม แคลจะยิ่งบวม (ดึงไขมันลดเอวช้าลง)<br>`
              + `• <b>ถ้าแค่หิวปาก/หิวเบาๆ:</b> น้ำเย็น, ชาคาโมมายล์ไม่หวาน หรือเยลลี่บุก (0–10 kcal)<br>`
              + `• <b>ถ้าหิวจนนอนไม่หลับจริงๆ:</b> ไข่ขาวต้ม 2 ฟอง (~34 kcal) หรือเวย์ครึ่งสกู๊ป (~60 kcal) พอครับ แล้วพรุ่งนี้ค่อยอัดโปรตีนตั้งแต่เช้า`
            : `<b>ทางเลือกที่ดีที่สุดตอนนี้:</b><br>`
              + `• เลือกโปรตีนลีนสุดๆ ให้พอดีงบที่เหลือ เช่น ไข่ขาวต้ม 2–3 ฟอง (~50 kcal), เวย์ 1 สกู๊ป (~120 kcal), หรืออกไก่นุ่ม (~130 kcal)<br>`
              + `• ${ifNote ? `${ifNote}ถ้าไม่อยากหลุด IF ดื่มน้ำ/ชาไม่หวานแล้วนอนครับ` : 'กินเสร็จเว้นอย่างน้อย 1–1.5 ชม. ก่อนนอนจะหลับสบายครับ'}`;
        const naNote = st.sodium >= 1800
            ? `<br><span style="color:#d97706;">⚠️ โซเดียมสะสม ${st.sodium}mg แล้ว คืนนี้งดของเค็ม/ซุปครับ</span>`
            : '';
        return `${line1}<br><br>${advice}${naNote}`;
    }

    // 2. Follow-up question like "กินอะไรได้บ้าง" / "เมนูอื่น" / "มีอะไรอีก"
    if (/อะไรได้บ้าง|มีอะไรอีก|เมนูอื่น|แนะนำเพิ่ม/.test(q) && /กิน|หิว|แคล|โปรตีน/.test(lastUserText.toLowerCase())) {
        if (isOver || st.isLateNight) {
            return `ถ้าเน้น<b>แคลต่ำสุดๆ ไม่ให้กระทบพุงคืนนี้</b> ลองตามนี้เลยครับ:<br>`
                + `• <b>0 kcal (ไม่หลุด IF):</b> น้ำแร่เย็น, โซดามะนาว, ชาคาโมมายล์/ชาอู่หลงไม่หวาน<br>`
                + `• <b>10–20 kcal:</b> เยลลี่บุก 0 แคล, แตงกวาญี่ปุ่น 1 ลูก, มะเขือเทศราชินี 5 ลูก<br>`
                + `• <b>35–60 kcal:</b> ไข่ขาวต้ม 2 ฟอง (~34 kcal) หรือสาหร่ายจืดไม่ทอด 1 ซองเล็ก<br><br>`
                + `<i>*ถ้ากินอะไรเพิ่มคืนนี้ แนะนำดื่มน้ำตาม 1 แก้วแล้วแปรงฟัน จะช่วยตัดความอยากได้ดีมากครับ</i>`;
        }
    }

    // 3. Dedicated NEAT / Steps / Calorie Burn Explanation
    if (/neat|ก้าว|เดิน|เผาผลาญ/.test(q)) {
        return `<b>สรุป NEAT & การเผาผลาญวันนี้:</b><br>`
            + `• ก้าวเดินสะสม: <b>${st.steps.toLocaleString()} / ${st.stepTarget.toLocaleString()} ก้าว</b> (เฉลี่ย 7 วัน: <b>${st.avg7Steps.toLocaleString()}</b> ก้าว)<br>`
            + `• โบนัส NEAT (เกิน 7,000 ก้าว × 35 kcal/1,000): <b style="color:#15803d;">+${st.extraStepCal} kcal</b><br>`
            + `• เผาผลาญเวท/คาร์ดิโอวันนี้: <b style="color:#fa114f;">~${st.workoutKcalToday} kcal</b>`
            + (st.activeKcal > 0 ? ` • Active จากนาฬิกา: <b>${st.activeKcal} kcal</b>` : '') + `<br>`
            + `• งบรวมวันนี้: <b>${st.baseCalTarget.toLocaleString()} + ${st.extraStepCal} = ${st.calTarget.toLocaleString()} kcal</b> (${st.calStatusHtml})<br><br>`
            + `${st.extraStepCal > 0 ? `ถ้าไม่หิวจริงๆ แนะนำเก็บโบนัส +${st.extraStepCal} kcal เป็นกำไรลดไขมันครับ` : `เดินเพิ่มอีก ${Math.max(0, 7000 - st.steps).toLocaleString()} ก้าวจะเริ่มสะสมโบนัส NEAT ครับ`}`;
    }

    // 4. What to eat / Protein / Calories (concise, honest over-budget handling)
    if (/กิน|อาหาร|มื้อ|โปรตีน|แคล|หิว|เมนู/.test(q)) {
        if (isOver) {
            return `วันนี้แคลเกินงบแล้วครับ (กิน <b>${st.cal.toLocaleString()}</b> / งบรวม ${st.calTarget.toLocaleString()} kcal → ${st.calStatusHtml})<br>`
                + `• โบนัส NEAT จากการเดิน (${st.steps.toLocaleString()} ก้าว): <b>+${st.extraStepCal} kcal</b><br>`
                + `• โปรตีนขาด <b>${st.remPro}g</b> • คาร์บ${st.remCarbs >= 0 ? `เหลือ ${st.remCarbs}g` : `เกิน +${Math.abs(st.remCarbs)}g`} • ไขมัน${st.remFat >= 0 ? `เหลือ ${st.remFat}g` : `เกิน +${Math.abs(st.remFat)}g`}<br><br>`
                + `<b>ทางออกที่ดีที่สุด:</b><br>`
                + `• ไม่แนะนำกินมื้อเพิ่มแล้วครับ ดื่มน้ำ/ชาไม่หวาน 0 kcal เพื่อจบวัน<br>`
                + `• ถ้าหิวจริงๆ เลือก <b>ไข่ขาวต้ม 2 ฟอง (~34 kcal)</b> หรือ <b>เยลลี่บุก 0–10 kcal</b> พอครับ<br>`
                + (st.sodium >= 1800 ? `⚠️ <i>โซเดียมสะสม ${st.sodium}mg แล้ว เลี่ยงเค็มและดื่มน้ำเพิ่มนะครับ</i>` : `• พรุ่งนี้กลับมาโฟกัสโปรตีนตั้งแต่เช้าให้ไวขึ้นครับ`);
        }

        const flexLeft = st.remCal;
        const strictLeft = Math.max(0, st.strictRemCal);
        const lowCarbLeft = st.remCarbs < 25;
        let mealIdeas = [];
        if (st.remPro >= 35 && flexLeft >= 320) {
            mealIdeas = lowCarbLeft
                ? [
                    'อกไก่ย่างไม่หนัง 200g + ผักต้ม (~280 kcal • P46g • คาร์บต่ำมาก)',
                    'ปลากะพงนึ่งมะนาว + ไข่ขาวต้ม 3 ฟอง (~290 kcal • P44g)',
                    'เกาเหลาไก่ฉีก/หมูชิ้นไม่เจียวกระเทียม + ไข่ต้ม 2 ฟอง (~310 kcal • P40g)'
                  ]
                : [
                    'อกไก่ย่าง 150–200g + ข้าวครึ่งทัพพี + ผักต้ม (~380 kcal • P42g)',
                    'ข้าวหน้าปลาดอลลี่/แซลมอนย่าง + ไข่ลวก (~410 kcal • P38g)',
                    'เกาเหลาหมูชิ้นไม่มัน + ข้าวไรซ์เบอร์รี่ 1 ทัพพี (~390 kcal • P36g)'
                  ];
        } else if (st.remPro >= 18 && flexLeft >= 120) {
            mealIdeas = [
                'เวย์โปรตีน 1 สกู๊ปผสมน้ำเปล่า (~120 kcal • P24g)',
                'นมโปรตีนสูง RTD ไม่มีน้ำตาล (~190 kcal • P28–30g)',
                'อกไก่นุ่ม 7-11 หรือไข่ต้ม 2 ฟอง (~140 kcal • P22g)'
            ];
        } else {
            mealIdeas = [
                'ไข่ขาวต้ม 2 ฟอง (~34 kcal • P7g) ถ้าอยากเบาๆ',
                'แตงกวาแช่เย็น / ฝรั่ง / เยลลี่บุก 0 แคล หรือชาอู่หลงไม่หวาน'
            ];
        }

        const budgetLine = st.extraStepCal > 0
            ? `งบเข้มเหลือ <b>${strictLeft.toLocaleString()} kcal</b> • รวมโบนัส NEAT (+${st.extraStepCal}) เหลือ <b style="color:#007aff;">${flexLeft.toLocaleString()} kcal</b>`
            : `งบคงเหลือ ${st.calStatusHtml}`;

        return `${budgetLine} | โปรตีนขาด <b>${st.remPro}g</b> | คาร์บ${st.remCarbs >= 0 ? `เหลือ ${st.remCarbs}g` : `เกิน +${Math.abs(st.remCarbs)}g`}<br><br>`
            + `<b>เมนูที่แนะนำตอนนี้:</b><br>`
            + mealIdeas.map(m => `• ${m}`).join('<br>')
            + (st.sodium >= 1800 ? `<br><span style="color:#d97706;">⚠️ โซเดียมสะสม ${st.sodium}mg แล้ว — เลี่ยงน้ำซุป/น้ำจิ้มนะครับ</span>` : '');
    }

    // 5. Weight gain / Plateau / Water retention
    if (/น้ำหนัก|ขึ้น|ค้าง|พุง|บวม|ลดช้า|ไม่ลง/.test(q)) {
        const trendTxt = st.weeklyLossRate < -0.15
            ? `แนวโน้ม 14 วันกำลัง <b>ลดลง ${Math.abs(st.weeklyLossRate)} กก./สัปดาห์</b> (มาถูกทางแล้วครับ!)`
            : (st.weeklyLossRate > 0.15
                ? `แนวโน้ม 14 วันขยับขึ้น <b>+${st.weeklyLossRate} กก./สัปดาห์</b>`
                : `แนวโน้ม 14 วันค่อนข้างนิ่ง (<b>${st.weeklyLossRate} กก./สัปดาห์</b>)`);

        const waterNote = st.waterRetentionSuspected
            ? `น้ำหนักเด้ง <b>+${st.dayDeltaW} กก.</b> น่าจะเป็น <b>น้ำบวมจากโซเดียม/ไกลโคเจน</b> (เมื่อวานโซเดียม ${st.ySodium}mg) ไม่ใช่ไขมันขึ้นจริงครับ`
            : `ล่าสุด <b>${st.latestW.toFixed(1)} กก.</b> vs ค่าเฉลี่ย 7 วัน <b>${st.avg7W.toFixed(1)} กก.</b> (${st.diffFromAvg7 >= 0 ? '+' : ''}${st.diffFromAvg7} กก.)`;

        return `• ${waterNote}<br>• ${trendTxt}<br><br><b>แก้ทันที:</b> ดื่มน้ำให้ครบ <b>${(st.waterTarget / 1000).toFixed(1)} ลิตร</b> (ตอนนี้ ${st.waterPct}%) แล้วดูค่าเฉลี่ย 7 วันเป็นหลักครับ`;
    }

    // 6. Fatigue / Pain / Should I workout today?
    if (/ล้า|เหนื่อย|ปวดหลัง|ซ้อม|ออกกำลัง|ขี้เกียจ|พัก/.test(q)) {
        if (st.workedOutToday) {
            return `วันนี้ซ้อมครบแล้วครับ! 🎉 (Streak <b>${st.streak} วัน</b>) พักฟื้นให้เต็มที่และนอนให้พอได้เลยครับ`;
        }
        if (st.latestPain >= 3 || st.latestHrv < 58) {
            return `<b>HRV ${st.latestHrv}ms • ปวดหลัง ${st.latestPain}/10</b> (พร้อม ${st.readiness}/100) — วันนี้ <b>อย่าฝืนหนักครับ</b><br>• สลับเป็น <b>Quick Win 10 นาที</b> ยืดเหยียดคลายหลัง หรือใช้สิทธิ์วันพักผ่อนผัน (เหลือ <b>${st.graceLeft}/1</b>) Streak ไม่ขาดครับ`;
        }
        return `ความพร้อม <b>${st.readiness}/100</b> (HRV ${st.latestHrv}ms • ปวดหลัง ${st.latestPain}/10) — ลุยได้เลยครับ!<br>• ถ้ายุ่ง/ขี้เกียจ กด <b>Quick Win 10 นาที</b> เริ่มแค่ 5 นาทีแรกเดี๋ยวเครื่องติดเองครับ (Streak <b>${st.streak} วัน</b>)`;
    }

    // 7. 14-Day Trend & Prediction
    if (/สรุป|แนวโน้ม|14|คาดการณ์|สงกรานต์|เป้า/.test(q)) {
        const kgToGo = Math.max(0, +(st.latestW - st.targetWeight).toFixed(1));
        const estWeeks = st.weeklyLossRate < -0.1 ? Math.ceil(kgToGo / Math.abs(st.weeklyLossRate)) : Math.ceil(kgToGo / 0.45);
        return `<b>สรุปแนวโน้ม 14 วัน:</b><br>`
            + `• น้ำหนัก <b>${st.latestW.toFixed(1)} กก.</b> (เฉลี่ย 7 วัน ${st.avg7W.toFixed(1)}) → เป้า <b>${st.targetWeight.toFixed(1)} กก.</b> (เหลือ ${kgToGo} กก.)<br>`
            + `• ความเร็ว: <b>${st.weeklyLossRate} กก./สัปดาห์</b> (~<b>${estWeeks} สัปดาห์</b>ถึงเป้า)<br>`
            + `• วินัยฝึก 14 วัน: <b>${st.sess14Days} วัน</b> • Streak <b>${st.streak} วัน</b>`
            + (st.mission ? `<br>• คอร์ส: <b>${st.mission.title}</b> (สัปดาห์ ${st.mission.curW}/${st.mission.weeks})` : '');
    }

    // 8. Next Course / V-Taper / Trainer Recommendation
    if (/คอร์ส|โปรแกรม|v-taper|นายแบบ|กล้าม|ต่อยอด/.test(q)) {
        const evalRes = typeof evaluateTrainerRecommendation === 'function' ? evaluateTrainerRecommendation() : null;
        if (evalRes && evalRes.topRecommendations && evalRes.topRecommendations.length) {
            const top = evalRes.topRecommendations[0];
            return `คอร์สที่เหมาะกับคุณสุดตอนนี้: <b>${top.title}</b> (${top.matchPct}% Match)<br>• ${top.reason}<br><br><button type="button" onclick="openProCourseSelectorModal()" style="padding:7px 12px; border-radius:10px; border:none; background:#111827; color:#fff; font-size:12px; font-weight:800; cursor:pointer;">เปิดดูทั้ง ${PRO_COURSES.length} คอร์ส ›</button>`;
        }
    }

    // 9. Water / IF / Supplements
    if (/น้ำ|if|อดอาหาร|วิตามิน|อาหารเสริม/.test(q)) {
        return `• น้ำดื่ม: <b>${st.water.toLocaleString()} / ${st.waterTarget.toLocaleString()} ml</b> (${st.waterPct}%)<br>`
            + `• IF: ${st.ifActive ? `กำลังอดมาแล้ว <b>${st.ifElapsedHrs} ชม.</b>` : 'ยังไม่เริ่มจับเวลา IF คืนนี้'}<br>`
            + `• ก้าวเดิน: <b>${st.steps.toLocaleString()} / ${st.stepTarget.toLocaleString()} ก้าว</b>`;
    }

    // Default Concise Coach Response (with hint to enable Gemini key for open-ended questions)
    const hasGemini = getGeminiCoachKeys().length > 0;
    return `ตอนนี้ ${st.clockText} น. • พร้อม <b>${st.readiness}/100</b> • ${st.calStatusHtml} • โปรตีนขาด <b>${st.remPro}g</b> • น้ำ <b>${st.waterPct}%</b><br><br>`
        + `ถามเฉพาะเจาะจงได้เลยครับ เช่น <i>"มีของกินไม่เกิน 20 แคลไหม?"</i>, <i>"ทำไมน้ำหนักขึ้น?"</i> หรือ <i>"ล้ามากซ้อมดีไหม?"</i>`
        + (!hasGemini ? `<br><span style="color:#6b7280; font-size:11.5px;">💡 <i>ใส่ Gemini API Key ในเมนูตั้งค่า เพื่อคุยถาม-ตอบอิสระแบบโค้ช AI เต็มตัวได้เลยครับ</i></span>` : '');
}

function renderLocalAiMessagesHtml() {
    return _localAiChatHistory.slice(-14).map(m => {
        if (m.role === 'user') {
            return `<div style="display:flex; justify-content:flex-end; margin-bottom:8px;">
                <div style="max-width:86%; padding:9px 12px; border-radius:16px 16px 4px 16px; background:#111827; color:#ffffff; font-size:12.5px; line-height:1.48; word-break:break-word;">
                    ${m.html}
                </div>
            </div>`;
        }
        const badge = m.source === 'gemini'
            ? `<span style="display:inline-flex; align-items:center; gap:3px; font-size:9.5px; font-weight:800; color:#007aff; background:rgba(0,122,255,0.1); padding:1px 6px; border-radius:99px; margin-bottom:4px;">✦ Gemini AI</span>`
            : (m.source === 'typing'
                ? ''
                : `<span style="display:inline-block; font-size:9.5px; font-weight:700; color:#6b7280; background:#e5e7eb; padding:1px 6px; border-radius:99px; margin-bottom:4px;">Local AI</span>`);
        return `<div style="display:flex; justify-content:flex-start; margin-bottom:9px;">
            <div style="max-width:90%; padding:10px 12px; border-radius:16px 16px 16px 4px; background:#f3f4f6; color:#111827; font-size:12.5px; line-height:1.52; word-break:break-word;">
                ${badge ? `<div>${badge}</div>` : ''}${m.html}
            </div>
        </div>`;
    }).join('');
}

function refreshLocalAiChatBox() {
    const box = document.getElementById('localAiChatBox');
    if (box) {
        box.innerHTML = renderLocalAiMessagesHtml();
        box.scrollTop = box.scrollHeight;
    }
    updateLocalAiModalTelemetry();
}

function clearLocalAiChat() {
    _localAiChatHistory = [];
    const st = analyzeLocalAiState();
    const hasGemini = getGeminiCoachKeys().length > 0;
    _localAiChatHistory.push({
        role: 'ai',
        source: hasGemini ? 'gemini' : 'local',
        plainText: `เริ่มบทสนทนาใหม่แล้วครับ! ความพร้อม ${st.readiness}/100 (${st.calStatusText}) มีอะไรถามโค้ชได้เลย`,
        html: `เริ่มบทสนทนาใหม่แล้วครับ! พร้อม <b>${st.readiness}/100</b> • ${st.calStatusHtml} • มีอะไรอยากปรึกษาโค้ชตอนนี้ พิมพ์มาได้เลยครับ`
    });
    refreshLocalAiChatBox();
}

function openLocalAiCoachModal(initialQuestion) {
    const st = analyzeLocalAiState();
    const hasGemini = getGeminiCoachKeys().length > 0;
    if (_localAiChatHistory.length === 0) {
        _localAiChatHistory.push({
            role: 'ai',
            source: hasGemini ? 'gemini' : 'local',
            plainText: `สวัสดีครับ! พร้อม ${st.readiness}/100 • ${st.calStatusText} • โปรตีนขาด ${st.remPro}g มีอะไรถามโค้ชได้เลยครับ`,
            html: hasGemini
                ? `สวัสดีครับ! เชื่อมต่อ <b>Gemini AI โค้ชส่วนตัว</b> พร้อมข้อมูลจริงของคุณแล้ว<br>• พร้อม <b>${st.readiness}/100</b> • ${st.calStatusHtml} • โปรตีนขาด <b>${st.remPro}g</b><br>• ถามต่อเนื่องได้เลยเหมือนคุยกับเทรนเนอร์จริงครับ!`
                : `สวัสดีครับ! ผมคือ <b>Smart Local AI โค้ชส่วนตัว</b><br>• พร้อม <b>${st.readiness}/100</b> • ${st.calStatusHtml} • โปรตีนขาด <b>${st.remPro}g</b><br>• ถามตรงๆ ได้เลย เช่น <i>"มีอะไรกินไม่เกิน 20 แคลไหม"</i> หรือเชื่อม Gemini Key ในตั้งค่าเพื่อคุยอิสระได้เต็มตัวครับ`
        });
    }

    const quickQs = [
        'วันนี้ควรกินอะไรเพิ่ม?',
        'หิวมาก มีอะไรไม่เกิน 50 แคลไหม?',
        'เช็กยอด NEAT & เผาผลาญวันนี้',
        'ทำไมน้ำหนักขึ้น?',
        'ล้ามากซ้อมดีไหม?',
        'สรุปแนวโน้ม 14 วัน'
    ];

    const calPart = st.remCal >= 0
        ? `เหลือ ${st.remCal.toLocaleString()} kcal`
        : `<span style="color:#dc2626;">เกิน +${Math.abs(st.remCal).toLocaleString()} kcal</span>`;

    const html = `
        <div style="text-align:left; font-size:13px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:8px; padding:7px 9px; background:#f8fafc; border-radius:12px;">
                <span id="localAiModalTelemetry" style="font-size:11px; font-weight:800; color:#374151; line-height:1.3;">พร้อม ${st.readiness}/100 • ${calPart} • โปรตีนขาด ${st.remPro}g</span>
                <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
                    <button type="button" onclick="clearLocalAiChat()" style="border:none; background:#e5e7eb; color:#374151; font-size:10px; font-weight:800; padding:4px 7px; border-radius:99px; cursor:pointer;" title="ล้างแชท">ล้าง</button>
                    <button type="button" onclick="openLocalAiNotifSettingsModal()" style="border:none; background:#e5e7eb; color:#111827; font-size:10px; font-weight:800; padding:4px 7px; border-radius:99px; cursor:pointer;">แจ้งเตือน</button>
                    <button type="button" onclick="fcClose(true)" style="width:24px; height:24px; border:none; background:#111827; color:#ffffff; font-size:14px; font-weight:800; line-height:1; border-radius:99px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center;" title="ปิด">×</button>
                </div>
            </div>

            <div id="localAiChatBox" style="max-height:58vh; min-height:220px; overflow-y:auto; padding:4px 2px 8px; margin-bottom:8px;">
                ${renderLocalAiMessagesHtml()}
            </div>

            <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:8px; scrollbar-width:none;">
                ${quickQs.map(q => `
                    <button type="button" onclick="sendLocalAiChat('${escapeCoachHtml(q)}')" style="flex:0 0 auto; padding:6px 10px; border-radius:99px; border:1px solid #e5e7eb; background:#ffffff; color:#111827; font-size:11px; font-weight:700; cursor:pointer; white-space:nowrap;">
                        ${escapeCoachHtml(q)}
                    </button>
                `).join('')}
            </div>

            <div style="display:flex; gap:6px; align-items:center;">
                <input id="localAiChatInput" type="text" placeholder="พิมพ์ถามโค้ชแบบคุยจริงได้เลย..." onkeydown="if(event.key==='Enter'){sendLocalAiChat();}" style="flex:1; padding:10px 12px; border-radius:12px; border:1px solid #d1d5db; font-size:13px; color:#111827; background:#f9fafb; outline:none;">
                <button id="localAiSendBtn" type="button" onclick="sendLocalAiChat()" style="padding:10px 14px; border-radius:12px; border:none; background:#111827; color:#ffffff; font-size:12.5px; font-weight:800; cursor:pointer;">ส่ง</button>
            </div>
        </div>
    `;
    const modalTitle = hasGemini
        ? `${fcIcon('sparkles')} AI โค้ชส่วนตัว <span style="font-size:10px; font-weight:800; color:#007aff; background:rgba(0,122,255,0.1); padding:2px 7px; border-radius:99px; vertical-align:middle;">Gemini</span>`
        : `${fcIcon('sparkles')} Local AI โค้ชส่วนตัว`;
    fcAlert(html, modalTitle);

    // Hide the redundant bottom "ตกลง" button inside the chat modal (fcClose restores it for other modals)
    const actionsEl = document.querySelector('.fc-modal-actions');
    if (actionsEl) actionsEl.style.display = 'none';

    setTimeout(() => {
        const box = document.getElementById('localAiChatBox');
        if (box) box.scrollTop = box.scrollHeight;
    }, 60);

    if (initialQuestion) {
        sendLocalAiChat(initialQuestion);
    }
}

async function sendLocalAiChat(presetText) {
    if (_localAiSending) return;
    const inp = document.getElementById('localAiChatInput');
    const sendBtn = document.getElementById('localAiSendBtn');
    const text = (presetText != null ? String(presetText) : (inp ? inp.value : '')).trim();
    if (!text) return;
    if (inp && presetText == null) inp.value = '';

    const priorSnapshot = _localAiChatHistory.filter(m => m && m.source !== 'typing').slice(-10);
    _localAiChatHistory.push({
        role: 'user',
        plainText: text,
        html: escapeCoachHtml(text)
    });

    const hasGemini = getGeminiCoachKeys().length > 0;
    if (!hasGemini) {
        const replyHtml = answerLocalAiQuestion(text, { history: priorSnapshot });
        _localAiChatHistory.push({
            role: 'ai',
            source: 'local',
            plainText: stripTagsToPlain(replyHtml),
            html: replyHtml
        });
        refreshLocalAiChatBox();
        return;
    }

    _localAiSending = true;
    if (sendBtn) { sendBtn.disabled = true; sendBtn.style.opacity = '0.55'; }
    _localAiChatHistory.push({
        role: 'ai',
        source: 'typing',
        plainText: '',
        html: `<span style="color:#6b7280; font-style:italic;">โค้ชกำลังคิดวิเคราะห์จากข้อมูลจริงของคุณ...</span>`
    });
    refreshLocalAiChatBox();

    try {
        const gRes = await askGeminiCoach(text, priorSnapshot);
        // Remove typing bubble
        _localAiChatHistory = _localAiChatHistory.filter(m => m.source !== 'typing');
        if (gRes && gRes.text) {
            _localAiChatHistory.push({
                role: 'ai',
                source: 'gemini',
                plainText: gRes.text,
                html: formatCoachMarkdownSafe(gRes.text)
            });
        } else {
            const fallbackHtml = answerLocalAiQuestion(text, { history: priorSnapshot });
            _localAiChatHistory.push({
                role: 'ai',
                source: 'local',
                plainText: stripTagsToPlain(fallbackHtml),
                html: fallbackHtml + `<div style="margin-top:6px; font-size:10.5px; color:#6b7280;">(ตอบด้วย Local AI ชั่วคราว — เชื่อม Gemini ไม่ได้ในขณะนี้)</div>`
            });
        }
    } finally {
        _localAiSending = false;
        const btnAfter = document.getElementById('localAiSendBtn');
        if (btnAfter) { btnAfter.disabled = false; btnAfter.style.opacity = '1'; }
        refreshLocalAiChatBox();
    }
}

/* ============ 4. SMART ADAPTIVE NOTIFICATION SCHEDULER (WEB + NATIVE ANDROID APK) ============ */
function getNativeLocalNotifsPlugin() {
    try {
        if (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
            return (window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
        }
    } catch (e) {}
    return null;
}

function parseHHMMParts(hhmm, fallbackH, fallbackM) {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return { hour: fallbackH, minute: fallbackM };
    return {
        hour: Math.max(0, Math.min(23, parseInt(m[1], 10))),
        minute: Math.max(0, Math.min(59, parseInt(m[2], 10)))
    };
}

function parseHHMMToMin(hhmm, fallbackMin) {
    const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return fallbackMin;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

async function syncNativeAndroidNotifications() {
    const plugin = getNativeLocalNotifsPlugin();
    if (!plugin) return false;
    try {
        const perm = await plugin.checkPermissions();
        if (!perm || perm.display !== 'granted') {
            const req = await plugin.requestPermissions();
            if (!req || req.display !== 'granted') return false;
        }
        // Always cancel old FitCoach AI recurring alarm IDs before re-scheduling
        await plugin.cancel({ notifications: [{ id: 1001 }, { id: 1002 }, { id: 1003 }, { id: 1004 }] });

        const cfg = getLocalAiNotifConfig();
        if (!cfg.enabled) return true;

        const toSchedule = [];
        if (cfg.morning.on) {
            const t = parseHHMMParts(cfg.morning.time, 7, 30);
            toSchedule.push({
                id: 1001,
                title: 'FitCoach AI • สวัสดีตอนเช้าครับ',
                body: 'ชั่งน้ำหนักเช้านี้ + ดื่มน้ำ 500ml เพื่อติดตามแนวโน้มลดเอวและโปรตีนวันนี้',
                schedule: { on: { hour: t.hour, minute: t.minute }, repeats: true, allowWhileIdle: true }
            });
        }
        if (cfg.afternoon.on) {
            const t = parseHHMMParts(cfg.afternoon.time, 14, 30);
            toSchedule.push({
                id: 1002,
                title: 'FitCoach AI • เช็กจังหวะช่วงบ่าย',
                body: 'เช็กยอดน้ำดื่มและโปรตีนที่ยังขาด เติมตอนนี้จะได้ไม่หิวหนักตอนเย็นครับ',
                schedule: { on: { hour: t.hour, minute: t.minute }, repeats: true, allowWhileIdle: true }
            });
        }
        if (cfg.workout.on) {
            const t = parseHHMMParts(cfg.workout.time, 18, 0);
            toSchedule.push({
                id: 1003,
                title: 'FitCoach AI • เวลาทองออกกำลังกาย',
                body: 'ได้เวลาเก็บภารกิจฝึกวันนี้! หรือเริ่ม Quick Win 10 นาทีเพื่อรักษา Streak ต่อเนื่อง',
                schedule: { on: { hour: t.hour, minute: t.minute }, repeats: true, allowWhileIdle: true }
            });
        }
        if (cfg.evening.on) {
            const t = parseHHMMParts(cfg.evening.time, 20, 30);
            toSchedule.push({
                id: 1004,
                title: 'FitCoach AI • สรุปปิดวัน & เริ่ม IF',
                body: 'เช็กยอดแคลอรี่-โปรตีนปิดวัน แล้วกดเริ่มจับเวลา IF คืนนี้ได้เลยครับ',
                schedule: { on: { hour: t.hour, minute: t.minute }, repeats: true, allowWhileIdle: true }
            });
        }
        if (toSchedule.length > 0) {
            await plugin.schedule({ notifications: toSchedule });
        }
        return true;
    } catch (e) {
        console.warn('Native LocalNotifications sync error:', e);
        return false;
    }
}

async function fireLocalAiNotification(slotKey, title, body) {
    const st = analyzeLocalAiState();
    const sentKey = `fc_local_ai_notif_${st.todayIso}_${slotKey}`;
    try {
        if (slotKey !== 'test' && localStorage.getItem(sentKey)) return false;
        if (slotKey !== 'test') localStorage.setItem(sentKey, '1');
    } catch (e) {}

    // 1. Native Android APK Notification via Capacitor AlarmManager (works even when app is closed)
    const nativePlugin = getNativeLocalNotifsPlugin();
    if (nativePlugin) {
        try {
            const req = await nativePlugin.requestPermissions();
            if (req && req.display === 'granted') {
                await nativePlugin.schedule({
                    notifications: [{
                        id: slotKey === 'test' ? 1099 : Math.floor(2000 + Math.random() * 5000),
                        title,
                        body,
                        schedule: { at: new Date(Date.now() + 1500), allowWhileIdle: true }
                    }]
                });
                if (slotKey === 'test' && typeof msg === 'function') {
                    msg(`${fcIcon('bell')} ส่งแจ้งเตือน Native Android แล้ว (จะเด้งใน 2 วินาที)`);
                }
                return true;
            }
        } catch (e) {}
    }

    // 2. Web/PWA Service Worker Notification
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
            if (navigator.serviceWorker && navigator.serviceWorker.ready) {
                const reg = await navigator.serviceWorker.ready;
                if (reg && typeof reg.showNotification === 'function') {
                    await reg.showNotification(title, {
                        body,
                        icon: './icon.svg',
                        badge: './icon.svg',
                        tag: `fitcoach-ai-${slotKey}`,
                        data: { slotKey, url: './' }
                    });
                    return true;
                }
            }
            new Notification(title, { body, icon: './icon.svg' });
            return true;
        } catch (e) {}
    }

    // 3. Graceful in-app toast fallback
    if (typeof msg === 'function') {
        msg(`${fcIcon('bell')} ${title} — ${body}`);
    }
    return true;
}

function checkAndFireLocalAiNudges() {
    if (typeof D === 'undefined' || !D.cfg) return;
    const cfg = getLocalAiNotifConfig();
    if (!cfg.enabled) return;

    const st = analyzeLocalAiState();
    const nowMin = st.clock.totalMin;

    // 1. Morning Weigh-In (auto-skips if already weighed today)
    const mMin = parseHHMMToMin(cfg.morning.time, 450);
    if (cfg.morning.on && nowMin >= mMin && nowMin < mMin + 120 && !st.isTodayWeighed) {
        fireLocalAiNotification('morning', 'FitCoach AI • สวัสดีตอนเช้าครับ', `ชั่งน้ำหนักเช้านี้ + ดื่มน้ำ 500ml เพื่อติดตามแนวโน้ม (เฉลี่ย 7 วัน ${st.avg7W.toFixed(1)} กก.)`);
    }

    // 2. Afternoon Water & Protein Pace (auto-skips if water >= 60% & protein >= 50%)
    const aMin = parseHHMMToMin(cfg.afternoon.time, 870);
    if (cfg.afternoon.on && nowMin >= aMin && nowMin < aMin + 120 && (st.waterPct < 60 || st.proPct < 50)) {
        fireLocalAiNotification('afternoon', 'FitCoach AI • เช็กจังหวะช่วงบ่าย', `น้ำดื่มได้ ${st.waterPct}% • โปรตีนยังขาด ${st.remPro}g เติมตอนนี้จะได้ไม่หิวหนักตอนเย็นครับ`);
    }

    // 3. Evening Workout Prime Time (auto-skips if already worked out today)
    const wMin = parseHHMMToMin(cfg.workout.time, 1080);
    if (cfg.workout.on && nowMin >= wMin && nowMin < wMin + 120 && !st.workedOutToday) {
        const tip = (st.latestPain >= 3 || st.latestHrv < 58)
            ? `วันนี้ร่างกายล้า ลอง Quick Win 10 นาทีรักษา Streak ${st.streak} วันครับ`
            : `ความพร้อม ${st.readiness}/100! ได้เวลาเก็บภารกิจฝึกวันนี้ (Streak ${st.streak} วัน)`;
        fireLocalAiNotification('workout', 'FitCoach AI • เวลาทองออกกำลังกาย', tip);
    }

    // 4. Night Wrap-up & IF Start (auto-skips if IF already started)
    const eMin = parseHHMMToMin(cfg.evening.time, 1230);
    if (cfg.evening.on && nowMin >= eMin && nowMin < eMin + 120 && !st.ifActive) {
        fireLocalAiNotification('evening', 'FitCoach AI • สรุปปิดวัน & เริ่ม IF', `วันนี้ทาน ${st.cal.toLocaleString()} kcal • โปรตีน ${st.pro}g — กดเริ่มจับเวลา IF คืนนี้ได้เลยครับ`);
    }
}

let _localAiListenersBound = false;
let _localAiClockRefreshTimer = null;

function updateLocalAiModalTelemetry() {
    const el = document.getElementById('localAiModalTelemetry');
    if (!el) return;
    const st = analyzeLocalAiState();
    const calPart = st.remCal >= 0
        ? `เหลือ ${st.remCal.toLocaleString()} kcal`
        : `<span style="color:#dc2626;">เกิน +${Math.abs(st.remCal).toLocaleString()} kcal</span>`;
    el.innerHTML = `พร้อม ${st.readiness}/100 • ${calPart} • โปรตีนขาด ${st.remPro}g`;
}

function initLocalAiNotifications() {
    if (_localAiNotifTimer) clearInterval(_localAiNotifTimer);
    if (_localAiClockRefreshTimer) clearInterval(_localAiClockRefreshTimer);
    if (getNativeLocalNotifsPlugin()) {
        syncNativeAndroidNotifications();
        if (typeof syncBodyReminderNotifications === 'function') syncBodyReminderNotifications();
    }
    setTimeout(checkAndFireLocalAiNudges, 4000);
    _localAiNotifTimer = setInterval(checkAndFireLocalAiNudges, 10 * 60 * 1000);
    // Live 60s clock refresh so time-of-day AI Coach briefing & alerts update automatically
    _localAiClockRefreshTimer = setInterval(() => {
        if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();
    }, 60 * 1000);

    if (!_localAiListenersBound && typeof window !== 'undefined') {
        _localAiListenersBound = true;
        const onWake = () => {
            if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
            if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();
            checkAndFireLocalAiNudges();
        };
        if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onWake);
        window.addEventListener('focus', onWake);
        window.addEventListener('online', () => {
            if (typeof updateCloudSyncPill === 'function') updateCloudSyncPill(localStorage.getItem('fc_dirty') === '1' ? 'dirty' : 'synced');
            if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();
        });
        window.addEventListener('offline', () => {
            if (typeof updateCloudSyncPill === 'function') updateCloudSyncPill('offline');
            if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();
        });
    }
}

async function requestLocalAiNotifPermission() {
    const nativePlugin = getNativeLocalNotifsPlugin();
    if (nativePlugin) {
        const ok = await syncNativeAndroidNotifications();
        if (ok) {
            await fireLocalAiNotification('test', 'FitCoach Native พร้อมแจ้งเตือน 24 ชม.!', 'ระบบตั้งเวลาแจ้งเตือนบน Android แล้ว เตือนตรงเวลาแม้ปิดแอปครับ');
        }
        openLocalAiNotifSettingsModal();
        return;
    }
    if (typeof Notification === 'undefined') {
        if (typeof msg === 'function') msg('เบราว์เซอร์นี้ไม่รองรับการแจ้งเตือนระบบ (จะใช้แจ้งเตือนในแอปแทน)');
        return;
    }
    try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
            await fireLocalAiNotification('test', 'FitCoach Local AI พร้อมแจ้งเตือนแล้ว!', 'ระบบจะเตือนเฉพาะจังหวะที่ยังไม่เสร็จ (ไม่รบกวนถ้าคุณทำครบแล้วครับ)');
        } else if (typeof msg === 'function') {
            msg('ยังไม่ได้เปิดสิทธิ์ Notification (สามารถเปิดได้ที่การตั้งค่าเบราว์เซอร์)');
        }
        openLocalAiNotifSettingsModal();
    } catch (e) {}
}

function saveLocalAiNotifSettings() {
    if (!D.cfg) D.cfg = {};
    D.cfg.localAiNotifs = {
        enabled: !!document.getElementById('laiNotifMaster')?.checked,
        morning: { on: !!document.getElementById('laiMorningOn')?.checked, time: document.getElementById('laiMorningTime')?.value || '07:30' },
        afternoon: { on: !!document.getElementById('laiAfternoonOn')?.checked, time: document.getElementById('laiAfternoonTime')?.value || '14:30' },
        workout: { on: !!document.getElementById('laiWorkoutOn')?.checked, time: document.getElementById('laiWorkoutTime')?.value || '18:00' },
        evening: { on: !!document.getElementById('laiEveningOn')?.checked, time: document.getElementById('laiEveningTime')?.value || '20:30' }
    };
    save();
    if (getNativeLocalNotifsPlugin()) {
        syncNativeAndroidNotifications();
        if (typeof syncBodyReminderNotifications === 'function') syncBodyReminderNotifications();
    }
    if (typeof fcClose === 'function') fcClose(true);
    if (typeof msg === 'function') msg(`${fcIcon('bell')} บันทึกการตั้งค่าแจ้งเตือน Local AI เรียบร้อยแล้ว`);
}

function openLocalAiNotifSettingsModal() {
    const cfg = getLocalAiNotifConfig();
    const isNativeApk = !!getNativeLocalNotifsPlugin();
    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    const permBadge = isNativeApk
        ? '<span style="color:#15803d; background:rgba(52,199,89,0.14); padding:3px 8px; border-radius:99px; font-size:11px; font-weight:800;">Native APK (เตือนแม้ปิดแอป)</span>'
        : (perm === 'granted'
            ? '<span style="color:#15803d; background:rgba(52,199,89,0.14); padding:3px 8px; border-radius:99px; font-size:11px; font-weight:800;">เปิดสิทธิ์แล้ว</span>'
            : '<button type="button" onclick="requestLocalAiNotifPermission()" style="border:none; background:#007aff; color:#fff; padding:5px 10px; border-radius:99px; font-size:11px; font-weight:800; cursor:pointer;">อนุญาตแจ้งเตือน</button>');

    const slotRow = (key, idPrefix, title) => `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; padding:9px 10px; background:#f8fafc; border-radius:12px;">
            <label style="display:flex; align-items:center; gap:8px; font-size:12px; font-weight:700; color:#111827; cursor:pointer; flex:1;">
                <input type="checkbox" id="${idPrefix}On" ${cfg[key].on ? 'checked' : ''} style="width:16px; height:16px;">
                <span>${title}</span>
            </label>
            <input type="time" id="${idPrefix}Time" value="${cfg[key].time}" style="padding:4px 7px; border-radius:8px; border:1px solid #d1d5db; font-size:12px; font-weight:800; color:#111827; background:#ffffff;">
        </div>
    `;

    const html = `
        <div style="text-align:left; font-size:13px;">
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:#f3f4f6; border-radius:14px; margin-bottom:10px;">
                <div>
                    <div style="font-size:12.5px; font-weight:800; color:#111827;">สิทธิ์การแจ้งเตือนของเครื่อง</div>
                    <div style="font-size:11px; color:#6b7280;">ข้ามอัตโนมัติถ้าคุณทำภารกิจนั้นเสร็จแล้ว</div>
                </div>
                ${permBadge}
            </div>

            <label style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:#111827; color:#fff; border-radius:14px; margin-bottom:10px; cursor:pointer;">
                <span style="font-size:13px; font-weight:800;">เปิดใช้งาน Smart Adaptive Nudges</span>
                <input type="checkbox" id="laiNotifMaster" ${cfg.enabled ? 'checked' : ''} style="width:18px; height:18px;">
            </label>

            <div style="display:flex; flex-direction:column; gap:7px; margin-bottom:12px;">
                ${slotRow('morning', 'laiMorning', 'เช้า — ชั่งน้ำหนัก & เป้าหมาย')}
                ${slotRow('afternoon', 'laiAfternoon', 'บ่าย — น้ำดื่ม & โปรตีน')}
                ${slotRow('workout', 'laiWorkout', 'เย็น — ออกกำลังกาย / Quick Win')}
                ${slotRow('evening', 'laiEvening', 'ค่ำ — สรุปปิดวัน & เริ่ม IF')}
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                <button type="button" onclick="fireLocalAiNotification('test', 'ทดสอบ Local AI Coach', analyzeLocalAiState().headline)" style="padding:10px; border-radius:12px; border:1px solid #d1d5db; background:#ffffff; color:#111827; font-size:12px; font-weight:800; cursor:pointer;">
                    ทดสอบแจ้งเตือน
                </button>
                <button type="button" onclick="saveLocalAiNotifSettings()" style="padding:10px; border-radius:12px; border:none; background:#111827; color:#ffffff; font-size:12px; font-weight:800; cursor:pointer;">
                    บันทึกตั้งค่า
                </button>
            </div>
        </div>
    `;
    fcAlert(html, `${fcIcon('bell')} ตั้งค่าแจ้งเตือน Local AI`);
}

/* ============================================================================
   FitCoach v3.6.0 — Local Sports-Science AI Coach, Daily Analyzer &
   Smart Adaptive Notification Engine (100% On-Device, Zero-Cost, Offline-Ready)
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
    const latestPain = Number(tc.pain != null ? tc.pain : ([...checks].reverse().find(c => c && c.pain != null)?.pain || 0));

    const ifActive = !!(typeof D !== 'undefined' && D.if && D.if.start);
    const ifElapsedHrs = ifActive ? +((Date.now() - D.if.start) / 3600000).toFixed(1) : 0;

    // Readiness Score (0-100)
    let readiness = 84;
    if (latestPain >= 4) readiness -= 28;
    else if (latestPain >= 2) readiness -= 12;
    if (latestHrv < 55) readiness -= 15;
    else if (latestHrv >= 72) readiness += 6;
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
            headline = `โปรตีนยังขาดอีก ${remPro}g (งบเหลือ ${Math.max(0, remCal)} kcal)`;
            subtext = 'ช่วงบ่ายแนะนำเติมโปรตีนลีน (ไข่ต้ม / นมโปรตีน RTD / อกไก่) จะได้ไม่หิวหนักตอนเย็นครับ';
            primaryAction = { label: '+ บันทึกอาหาร', onclick: "openAddMealModal('snack')" };
        } else {
            headline = `คุมจังหวะได้ดีมาก! เหลืองบ ${Math.max(0, remCal)} kcal`;
            subtext = `โปรตีน ${pro}/${proTarget}g (${proPct}%) • น้ำดื่ม ${waterPct}% • เตรียมแรงไว้สำหรับช่วงเย็นได้เลย`;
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
                ? `ยังขาดโปรตีนอีก ${remPro}g (งบเหลือ ${Math.max(0, remCal)} kcal) — เติมมื้อเย็นโปรตีนสูงแล้วปิดวันสวยๆ ครับ`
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

    return {
        todayIso, clock, period, periodLabel,
        readiness, headline, subtext, primaryAction,
        latestW, avg7W, dayDeltaW, diffFromAvg7, weeklyLossRate, targetWeight,
        isTodayWeighed, waterRetentionSuspected, ySodium,
        cal, baseCalTarget, extraStepCal, neatExcessSteps, workoutKcalToday,
        calTarget, strictRemCal, remCal,
        pro, proTarget, remPro, proPct,
        carbs, carbsTarget, remCarbs, fat, fatTarget, remFat,
        water, waterTarget, waterPct, steps, stepTarget, sodium, sugar,
        workedOutToday, streak: wStreak.streak, graceLeft: wStreak.graceRemainingThisWeek,
        sess14Days, latestHrv, latestPain, ifActive, ifElapsedHrs, mission
    };
}

/* ============ 2. COMPACT HOME CARD RENDERER (APPLE HEALTH LIVING GLASS) ============ */
function renderLocalAiHomeCard() {
    const mount = document.getElementById('localAiCoachCard');
    if (!mount) return;
    const st = analyzeLocalAiState();
    const readyColor = st.readiness >= 80 ? '#15803d' : (st.readiness >= 65 ? '#007aff' : '#d97706');
    const readyBg = st.readiness >= 80 ? 'rgba(52,199,89,0.14)' : (st.readiness >= 65 ? 'rgba(0,122,255,0.12)' : 'rgba(255,149,0,0.15)');

    mount.innerHTML = `
    <div class="card" style="padding:15px 16px !important; margin-bottom:0; position:relative; overflow:hidden;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <div onclick="openLocalAiCoachModal()" style="display:flex; align-items:center; gap:8px; cursor:pointer; min-width:0;">
                <span style="width:30px; height:30px; border-radius:10px; background:linear-gradient(135deg,#111827,#007aff); color:#ffffff; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; box-shadow:0 3px 10px rgba(0,122,255,0.25);">
                    ${fcIcon('sparkles', { size: 15 })}
                </span>
                <div style="min-width:0;">
                    <div style="display:flex; align-items:center; gap:6px;">
                        <span style="font-size:13px; font-weight:900; color:#111827;">Local AI โค้ชส่วนตัว</span>
                        <span style="font-size:10px; font-weight:800; padding:2px 7px; border-radius:99px; background:${readyBg}; color:${readyColor}; font-variant-numeric:tabular-nums;">พร้อม ${st.readiness}/100</span>
                    </div>
                    <div style="font-size:10.5px; color:#6b7280; font-weight:600;">${st.periodLabel} • วิเคราะห์ในเครื่อง 100%</div>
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

/* ============ 3. INTERACTIVE LOCAL AI COACH CHAT & ON-DEVICE THAI NLP ============ */
function answerLocalAiQuestion(questionRaw) {
    const q = String(questionRaw || '').trim().toLowerCase();
    const st = analyzeLocalAiState();

    // Intent 1: What to eat / Protein / Calories (Full NEAT + Workout Burn + 3-Macro Intelligence)
    if (/กิน|อาหาร|มื้อ|โปรตีน|แคล|หิว|เมนู/.test(q)) {
        const flexLeft = Math.max(0, st.remCal);
        const strictLeft = Math.max(0, st.strictRemCal);
        const neatLine = st.extraStepCal > 0
            ? `• โบนัส NEAT ก้าวเดิน (${st.steps.toLocaleString()} ก้าว • เกิน 7,000 มา ${st.neatExcessSteps.toLocaleString()} ก้าว): <b style="color:#15803d;">+${st.extraStepCal} kcal</b><br>`
            : `• ก้าวเดินวันนี้ ${st.steps.toLocaleString()} ก้าว (NEAT โบนัส +0 kcal • 0–7,000 ก้าวแรกรวมใน TDEE แล้วไม่นับซ้ำ)<br>`;
        const burnLine = st.workoutKcalToday > 0
            ? `• เผาผลาญจากการออกกำลังกายวันนี้: <b style="color:#fa114f;">~${st.workoutKcalToday} kcal</b><br>`
            : '';
        const budgetChoice = st.extraStepCal > 0
            ? `• คงเหลือแบบ <b>ลดเอวเข้ม (เก็บ NEAT เป็นกำไร)</b>: <b>${strictLeft.toLocaleString()} kcal</b><br>`
              + `• คงเหลือแบบ <b>ยืดหยุ่น (รวม NEAT +${st.extraStepCal})</b>: <b style="color:#007aff;">${flexLeft.toLocaleString()} kcal</b>`
            : `• งบคงเหลือวันนี้: ${st.remCal >= 0 ? `<b>${st.remCal.toLocaleString()} kcal</b>` : `<span style="color:#ff3b30;"><b>เกิน +${Math.abs(st.remCal)} kcal</b></span>`}`;

        const macroLine = `• มาโครคงเหลือ: โปรตีนขาด <b>${st.remPro}g</b> • คาร์บ ${st.remCarbs >= 0 ? `เหลือ <b>${st.remCarbs}g</b>` : `<span style="color:#d97706;">เกิน +${Math.abs(st.remCarbs)}g</span>`} • ไขมัน ${st.remFat >= 0 ? `เหลือ <b>${st.remFat}g</b>` : `<span style="color:#d97706;">เกิน +${Math.abs(st.remFat)}g</span>`}`;
        const warnNotes = [];
        if (st.sodium >= 1800) warnNotes.push(`โซเดียมสะสม ${st.sodium}mg แล้ว — มื้อถัดไปเลี่ยงน้ำซุป/น้ำจิ้มและดื่มน้ำเพิ่ม`);
        if (st.sugar >= 25) warnNotes.push(`น้ำตาลสะสม ${st.sugar}g แล้ว — งดเครื่องดื่มหวาน/ผลไม้หวานจัด`);

        let mealIdeas = [];
        const lowCarbLeft = st.remCarbs < 25;
        if (st.remPro >= 35 && flexLeft >= 320) {
            mealIdeas = lowCarbLeft
                ? [
                    'อกไก่ย่างไม่หนัง 200g + ผักต้ม/สลัดน้ำใส (~280 kcal • โปรตีน 46g • คาร์บต่ำมาก)',
                    'ปลากะพงนึ่งมะนาว + ไข่ขาวต้ม 3 ฟอง (~290 kcal • โปรตีน 44g • ไขมันต่ำ)',
                    'เกาเหลาไก่ฉีก/หมูชิ้นไม่เจียวกระเทียม + ไข่ต้ม 2 ฟอง (~310 kcal • โปรตีน 40g)'
                  ]
                : [
                    'อกไก่ย่าง 150–200g + ข้าวสวยครึ่งทัพพี + ผักต้ม (~380 kcal • โปรตีน 42g • คาร์บสะอาด)',
                    'ข้าวหน้าปลาดอลลี่/แซลมอนย่างเกลือ + ไข่ลวก (~410 kcal • โปรตีน 38g • โอเมก้า 3)',
                    'เกาเหลาหมูชิ้นไม่มัน + ข้าวไรซ์เบอร์รี่ 1 ทัพพี (~390 kcal • โปรตีน 36g)'
                  ];
        } else if (st.remPro >= 18) {
            mealIdeas = [
                'นมโปรตีนสูง RTD สูตรไม่มีน้ำตาล 1 ขวด (~190 kcal • โปรตีน 28–30g)',
                'เวย์โปรตีน 1 สกู๊ปผสมน้ำเปล่า (~120 kcal • โปรตีน 24g • คาร์บ/ไขมันต่ำมาก)',
                'อกไก่นุ่ม 7-11 (1 ชิ้น) หรือไข่ต้ม 2 ฟอง (~140 kcal • โปรตีน 22g)'
            ];
        } else {
            mealIdeas = [
                'โปรตีนวันนี้เกือบครบ/ครบเป้าแล้ว! ถ้าหิวเบาๆ เลือกฝรั่ง แตงกวา หรือโยเกิร์ตกรีกไขมันต่ำ',
                'ดื่มน้ำเปล่าหรือชาอู่หลงไม่หวาน 1 แก้ว แล้วเตรียมเริ่ม IF ปิดวันสวยๆ ครับ'
            ];
        }

        const neatAdvice = st.extraStepCal > 0
            ? `<br><i>*ทิปโค้ช: ช่วงลดเอวสงกรานต์ ถ้าไม่หิวจริงๆ แนะนำยึดงบเข้ม (${strictLeft.toLocaleString()} kcal) แล้วเก็บโบนัส NEAT +${st.extraStepCal} kcal เป็นกำไรเผาไขมันฟรีๆ ครับ</i>`
            : '';

        return `<b>วิเคราะห์พลังงาน & NEAT วันนี้:</b><br>`
            + `• ทานไปแล้ว <b>${st.cal.toLocaleString()}</b> / งบหลัก ${st.baseCalTarget.toLocaleString()} kcal<br>`
            + neatLine + burnLine + budgetChoice + `<br>` + macroLine
            + (warnNotes.length ? `<br><span style="color:#d97706;">⚠️ ${warnNotes.join(' • ')}</span>` : '')
            + `<br><br><b>เมนูที่โค้ชคัดให้ตรงสัดส่วนตอนนี้:</b><br>`
            + mealIdeas.map(m => `• ${m}`).join('<br>') + neatAdvice;
    }

    // Intent 1.5: Dedicated NEAT / Steps / Calorie Burn Explanation
    if (/neat|ก้าว|เดิน|เผาผลาญ/.test(q)) {
        return `<b>วิเคราะห์ NEAT & การเผาผลาญวันนี้:</b><br>`
            + `• ก้าวเดินสะสม: <b>${st.steps.toLocaleString()} / ${st.stepTarget.toLocaleString()} ก้าว</b><br>`
            + `• โบนัส NEAT (คิดเฉพาะส่วนที่เกิน 7,000 ก้าว × 35 kcal/1,000 ก้าว ไม่นับซ้ำกับ TDEE): <b style="color:#15803d;">+${st.extraStepCal} kcal</b><br>`
            + `• เผาผลาญจากเวท/คาร์ดิโอวันนี้: <b style="color:#fa114f;">~${st.workoutKcalToday} kcal</b><br>`
            + `• งบอาหารรวมวันนี้: <b>${st.baseCalTarget.toLocaleString()} + ${st.extraStepCal} = ${st.calTarget.toLocaleString()} kcal</b><br><br>`
            + `<b>คำแนะนำโค้ช:</b> ${st.extraStepCal > 0 ? `วันนี้คุณเดินได้ยอดเยี่ยม! เก็บโบนัส +${st.extraStepCal} kcal ไว้เป็นกำไรลดพุง หรือกินคืนได้ไม่เกินครึ่งหนึ่ง (~${Math.round(st.extraStepCal / 2)} kcal) ถ้าหิวจริงๆ ครับ` : `เดินเพิ่มอีก ${Math.max(0, 7000 - st.steps).toLocaleString()} ก้าวจะเริ่มสะสมโบนัส NEAT เผาไขมันเพิ่มฟรีๆ ครับ`}`;
    }

    // Intent 2: Weight gain / Plateau / Water retention
    if (/น้ำหนัก|ขึ้น|ค้าง|พุง|บวม|ลดช้า|ไม่ลง/.test(q)) {
        const trendTxt = st.weeklyLossRate < -0.15
            ? `แนวโน้ม 14 วันล่าสุดกำลัง <b>ลดลง ${Math.abs(st.weeklyLossRate)} กก./สัปดาห์</b> (อยู่ในเกณฑ์เผาผลาญไขมันที่ดีมาก!)`
            : (st.weeklyLossRate > 0.15
                ? `แนวโน้ม 14 วันล่าสุดขยับขึ้น <b>+${st.weeklyLossRate} กก./สัปดาห์</b>`
                : `แนวโน้ม 14 วันล่าสุดค่อนข้างนิ่ง (<b>${st.weeklyLossRate} กก./สัปดาห์</b>)`);

        const waterNote = st.waterRetentionSuspected
            ? `ตรวจพบว่าน้ำหนักวันนี้เด้งขึ้น <b>+${st.dayDeltaW} กก.</b> ซึ่งมักเป็น <b>น้ำบวมจากโซเดียม/ไกลโคเจน</b> (เมื่อวานโซเดียม ${st.ySodium}mg) ไม่ใช่ไขมันขึ้นจริงครับ`
            : `น้ำหนักล่าสุด <b>${st.latestW.toFixed(1)} กก.</b> เทียบค่าเฉลี่ย 7 วัน (<b>${st.avg7W.toFixed(1)} กก.</b>) ต่างกัน ${st.diffFromAvg7 >= 0 ? '+' : ''}${st.diffFromAvg7} กก.`;

        return `<b>วิเคราะห์น้ำหนัก & แนวโน้มจริง:</b><br>`
            + `• ${waterNote}<br>`
            + `• ${trendTxt}<br><br>`
            + `<b>วิธีแก้ทันทีจากโค้ช:</b><br>`
            + `• ดื่มน้ำให้ครบ <b>${(st.waterTarget / 1000).toFixed(1)} ลิตร</b> (ตอนนี้ได้ ${st.waterPct}%) เพื่อไล่น้ำบวม<br>`
            + `• ยึดค่าเฉลี่ย 7 วันเป็นหลัก อย่าเพิ่งเครียดกับตัวเลขรายวันครับ`;
    }

    // Intent 3: Fatigue / Pain / Should I workout today?
    if (/ล้า|เหนื่อย|ปวดหลัง|ซ้อม|ออกกำลัง|ขี้เกียจ|พัก/.test(q)) {
        if (st.workedOutToday) {
            return `วันนี้คุณออกกำลังกายเรียบร้อยแล้วครับ! 🎉 (Streak <b>${st.streak} วัน</b>) พักฟื้นกล้ามเนื้อ เติมโปรตีนให้ครบ <b>${st.proTarget}g</b> และนอนให้พอได้เลย`;
        }
        if (st.latestPain >= 3 || st.latestHrv < 58) {
            return `<b>โค้ชเช็กสัญญาณร่างกายให้แล้ว:</b> HRV <b>${st.latestHrv} ms</b> • ปวดหลัง <b>${st.latestPain}/10</b> (ความพร้อม ${st.readiness}/100)<br><br>`
                + `• วันนี้ <b>ไม่ต้องฝืนเล่นหนักครับ</b> แนะนำสลับเป็น <b>Quick Win 10 นาที</b> หรือยืดเหยียดคลายหลัง (Back-Safe) แทน<br>`
                + `• หรือใช้สิทธิ์วันพักผ่อนผัน (เหลือ <b>${st.graceLeft}/1 วัน</b> สัปดาห์นี้) โดยที่ Streak ${st.streak} วันไม่ขาดครับ`;
        }
        return `<b>ความพร้อมร่างกายวันนี้ ${st.readiness}/100</b> (HRV ${st.latestHrv} ms • ปวดหลัง ${st.latestPain}/10) — ร่างกายพร้อมฝึกครับ!<br><br>`
            + `• ถ้ามีพลัง: ลุยตารางหลักวันนี้ได้เลย<br>`
            + `• ถ้างานยุ่งหรือใจยังไม่อยากเริ่ม: กด <b>Quick Win 10 นาที</b> หรือ <b>Fat-Burn 10 นาที</b> เพื่อรักษา Streak <b>${st.streak} วัน</b> ไว้ครับ แค่เริ่ม 5 นาทีแรกเดี๋ยวไฟมาเอง!`;
    }

    // Intent 4: 14-Day Trend & Prediction
    if (/สรุป|แนวโน้ม|14|คาดการณ์|สงกรานต์|เป้า/.test(q)) {
        const kgToGo = Math.max(0, +(st.latestW - st.targetWeight).toFixed(1));
        const estWeeks = st.weeklyLossRate < -0.1 ? Math.ceil(kgToGo / Math.abs(st.weeklyLossRate)) : Math.ceil(kgToGo / 0.45);
        return `<b>รายงานสรุปแนวโน้ม 14 วัน (Local AI Analytics):</b><br>`
            + `• น้ำหนักปัจจุบัน <b>${st.latestW.toFixed(1)} กก.</b> (เฉลี่ย 7 วัน: ${st.avg7W.toFixed(1)} กก.) → เป้าหมาย <b>${st.targetWeight.toFixed(1)} กก.</b> (เหลืออีก ${kgToGo} กก.)<br>`
            + `• ความเร็วลดน้ำหนัก: <b>${st.weeklyLossRate} กก./สัปดาห์</b> (คาดว่าถึงเป้าใน ~<b>${estWeeks} สัปดาห์</b>)<br>`
            + `• วินัยการฝึก 14 วันล่าสุด: <b>${st.sess14Days} วัน</b> • Streak ปัจจุบัน <b>${st.streak} วัน</b><br>`
            + (st.mission ? `• คอร์สปัจจุบัน: <b>${st.mission.title}</b> (สัปดาห์ ${st.mission.curW}/${st.mission.weeks} • เหลือ ${st.mission.daysLeft} วัน)` : '');
    }

    // Intent 5: Next Course / V-Taper / Trainer Recommendation
    if (/คอร์ส|โปรแกรม|v-taper|นายแบบ|กล้าม|ต่อยอด/.test(q)) {
        const evalRes = typeof evaluateTrainerRecommendation === 'function' ? evaluateTrainerRecommendation() : null;
        if (evalRes && evalRes.topRecommendations && evalRes.topRecommendations.length) {
            const top = evalRes.topRecommendations[0];
            return `<b>ผลวิเคราะห์คอร์สที่เหมาะกับคุณที่สุดตอนนี้:</b><br>`
                + `• อันดับ 1: <b>${top.title}</b> (${top.matchPct}% Match)<br>`
                + `• เหตุผล: ${top.reason}<br><br>`
                + `<button type="button" onclick="openProCourseSelectorModal()" style="padding:7px 12px; border-radius:10px; border:none; background:#111827; color:#fff; font-size:12px; font-weight:800; cursor:pointer;">เปิดดูทั้ง ${PRO_COURSES.length} คอร์ส ›</button>`;
        }
    }

    // Intent 6: Water / IF / Supplements
    if (/น้ำ|if|อดอาหาร|วิตามิน|อาหารเสริม/.test(q)) {
        return `<b>เช็กสถานะน้ำดื่ม & IF วันนี้:</b><br>`
            + `• น้ำดื่ม: <b>${st.water.toLocaleString()} / ${st.waterTarget.toLocaleString()} ml</b> (${st.waterPct}%)<br>`
            + `• การอดอาหาร (IF): ${st.ifActive ? `กำลังอดมาแล้ว <b>${st.ifElapsedHrs} ชม.</b>` : 'ยังไม่เริ่มจับเวลา IF คืนนี้'}<br>`
            + `• ก้าวเดินวันนี้: <b>${st.steps.toLocaleString()} / ${st.stepTarget.toLocaleString()} ก้าว</b>`;
    }

    // Default Comprehensive Daily Coach Briefing
    return `<b>สรุปสถานะวันนี้จาก Local AI Coach:</b><br>`
        + `• ความพร้อมร่างกาย: <b>${st.readiness}/100</b> • ${st.headline}<br>`
        + `• แคลอรี่คงเหลือ: <b>${Math.max(0, st.remCal).toLocaleString()} kcal</b> • โปรตีนขาดอีก <b>${st.remPro}g</b> • น้ำดื่ม <b>${st.waterPct}%</b><br>`
        + `• ลองพิมพ์ถามเฉพาะเรื่อง เช่น <i>"วันนี้ควรกินอะไรเพิ่ม?"</i>, <i>"ทำไมน้ำหนักขึ้น?"</i>, หรือ <i>"ล้ามากซ้อมดีไหม?"</i> ได้เลยครับ!`;
}

function openLocalAiCoachModal(initialQuestion) {
    const st = analyzeLocalAiState();
    if (_localAiChatHistory.length === 0) {
        _localAiChatHistory.push({
            role: 'ai',
            html: `สวัสดีครับ! ผมคือ <b>Local AI โค้ชส่วนตัว</b> (ทำงานในเครื่อง 100% ไม่ง้อเน็ต)<br>• ความพร้อมวันนี้ <b>${st.readiness}/100</b> — ${st.headline}<br>• มีอะไรอยากให้ช่วยวิเคราะห์จากข้อมูลจริงของคุณ ถามได้เลยครับ!`
        });
    }
    if (initialQuestion) {
        _localAiChatHistory.push({ role: 'user', html: initialQuestion });
        _localAiChatHistory.push({ role: 'ai', html: answerLocalAiQuestion(initialQuestion) });
    }

    const quickQs = [
        'วันนี้ควรกินอะไรเพิ่ม?',
        'เช็กยอด NEAT & เผาผลาญวันนี้',
        'ทำไมน้ำหนักขึ้น?',
        'ล้ามากซ้อมดีไหม?',
        'สรุปแนวโน้ม 14 วัน',
        'แนะนำคอร์สที่เหมาะกับฉัน'
    ];

    const renderMessages = () => _localAiChatHistory.slice(-10).map(m => `
        <div style="display:flex; justify-content:${m.role === 'user' ? 'flex-end' : 'flex-start'}; margin-bottom:8px;">
            <div style="max-width:88%; padding:10px 12px; border-radius:${m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px'}; background:${m.role === 'user' ? '#111827' : '#f3f4f6'}; color:${m.role === 'user' ? '#ffffff' : '#111827'}; font-size:12.5px; line-height:1.5;">
                ${m.html}
            </div>
        </div>
    `).join('');

    const html = `
        <div style="text-align:left; font-size:13px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; padding:8px 10px; background:#f8fafc; border-radius:12px;">
                <span id="localAiModalTelemetry" style="font-size:11px; font-weight:800; color:#374151;">ความพร้อม ${st.readiness}/100 • เหลือ ${Math.max(0, st.remCal)} kcal • โปรตีนขาด ${st.remPro}g</span>
                <button type="button" onclick="openLocalAiNotifSettingsModal()" style="border:none; background:#e5e7eb; color:#111827; font-size:10.5px; font-weight:800; padding:4px 8px; border-radius:99px; cursor:pointer;">ตั้งแจ้งเตือน</button>
            </div>

            <div id="localAiChatBox" style="max-height:42vh; overflow-y:auto; padding:4px 2px 8px; margin-bottom:8px;">
                ${renderMessages()}
            </div>

            <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:8px;">
                ${quickQs.map(q => `
                    <button type="button" onclick="sendLocalAiChat('${q}')" style="flex:0 0 auto; padding:6px 10px; border-radius:99px; border:1px solid #e5e7eb; background:#ffffff; color:#111827; font-size:11px; font-weight:700; cursor:pointer;">
                        ${q}
                    </button>
                `).join('')}
            </div>

            <div style="display:flex; gap:6px; align-items:center;">
                <input id="localAiChatInput" type="text" placeholder="พิมพ์ถามโค้ช เช่น กินอะไรดี, ปวดหลังซ้อมไหม..." onkeydown="if(event.key==='Enter'){sendLocalAiChat();}" style="flex:1; padding:10px 12px; border-radius:12px; border:1px solid #d1d5db; font-size:13px; color:#111827; background:#f9fafb; outline:none;">
                <button type="button" onclick="sendLocalAiChat()" style="padding:10px 14px; border-radius:12px; border:none; background:#111827; color:#ffffff; font-size:12.5px; font-weight:800; cursor:pointer;">ส่ง</button>
            </div>
        </div>
    `;
    fcAlert(html, `${fcIcon('sparkles')} Local AI โค้ชส่วนตัว`);
    setTimeout(() => {
        const box = document.getElementById('localAiChatBox');
        if (box) box.scrollTop = box.scrollHeight;
    }, 60);
}

function sendLocalAiChat(presetText) {
    const inp = document.getElementById('localAiChatInput');
    const text = (presetText != null ? String(presetText) : (inp ? inp.value : '')).trim();
    if (!text) return;
    if (inp && presetText == null) inp.value = '';

    _localAiChatHistory.push({ role: 'user', html: text.replace(/</g, '&lt;') });
    _localAiChatHistory.push({ role: 'ai', html: answerLocalAiQuestion(text) });

    const box = document.getElementById('localAiChatBox');
    if (box) {
        box.innerHTML = _localAiChatHistory.slice(-10).map(m => `
            <div style="display:flex; justify-content:${m.role === 'user' ? 'flex-end' : 'flex-start'}; margin-bottom:8px;">
                <div style="max-width:88%; padding:10px 12px; border-radius:${m.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px'}; background:${m.role === 'user' ? '#111827' : '#f3f4f6'}; color:${m.role === 'user' ? '#ffffff' : '#111827'}; font-size:12.5px; line-height:1.5;">
                    ${m.html}
                </div>
            </div>
        `).join('');
        box.scrollTop = box.scrollHeight;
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
    el.textContent = `ความพร้อม ${st.readiness}/100 • เหลือ ${Math.max(0, st.remCal)} kcal • โปรตีนขาด ${st.remPro}g`;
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

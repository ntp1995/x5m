/* FitCoach v3.0 — Dashboard View & Weekly Executive AI Report */
/* ============ FEATURE 4: WEEKLY AI EXECUTIVE REPORT ============ */
function getWeeklyReportData() {
    const today = new Date();
    const past7Days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        past7Days.push(iso(d));
    }

    const checks7 = (D.checks || []).filter(c => past7Days.includes(c.d));
    const wChecks = checks7.filter(c => c.w != null);
    const wStart = wChecks.length > 0 ? wChecks[0].w : (D.checks[D.checks.length - 1]?.w || 77.9);
    const wEnd = wChecks.length > 0 ? wChecks[wChecks.length - 1].w : wStart;
    const wDelta = wEnd - wStart;

    const bfChecks = checks7.filter(c => c.bf != null);
    const bfEnd = bfChecks.length > 0 ? bfChecks[bfChecks.length - 1].bf : null;

    const validCal = checks7.filter(c => c.cal != null && c.cal > 0);
    const avgCal = validCal.length > 0 ? Math.round(validCal.reduce((a, b) => a + b.cal, 0) / validCal.length) : 0;

    const validPro = checks7.filter(c => c.protein != null && c.protein > 0);
    const avgPro = validPro.length > 0 ? Math.round(validPro.reduce((a, b) => a + b.protein, 0) / validPro.length) : 0;

    const validSugar = checks7.filter(c => c.sugar != null && c.sugar > 0);
    const avgSugar = validSugar.length > 0 ? Math.round(validSugar.reduce((a, b) => a + b.sugar, 0) / validSugar.length) : 0;

    const validSodium = checks7.filter(c => c.sodium != null && c.sodium > 0);
    const avgSodium = validSodium.length > 0 ? Math.round(validSodium.reduce((a, b) => a + b.sodium, 0) / validSodium.length) : 0;

    const validWat = checks7.filter(c => c.water != null && c.water > 0);
    const avgWat = validWat.length > 0 ? Math.round(validWat.reduce((a, b) => a + b.water, 0) / validWat.length) : 0;

    const validSteps = checks7.filter(c => c.steps != null && c.steps > 0);
    const avgSteps = validSteps.length > 0 ? Math.round(validSteps.reduce((a, b) => a + b.steps, 0) / validSteps.length) : 0;

    const sessions7 = (D.sessions || []).filter(s => past7Days.includes(s.date));
    const totalTrainSec = sessions7.reduce((a, b) => a + (b.duration_sec || 0), 0);
    const totalTrainMin = Math.round(totalTrainSec / 60);

    const sets7 = (D.sets || []).filter(st => past7Days.includes(st.date));
    const totalVolumeKg = Math.round(sets7.reduce((a, b) => a + ((b.weight_kg || 0) * (b.reps || 0)), 0));

    const painChecks = checks7.filter(c => c.pain != null);
    const avgPain = painChecks.length > 0 ? +(painChecks.reduce((a, b) => a + b.pain, 0) / painChecks.length).toFixed(1) : 0;

    return {
        past7Days,
        wStart,
        wEnd,
        wDelta,
        bfEnd,
        avgCal,
        avgPro,
        avgSugar,
        avgSodium,
        avgWat,
        avgSteps,
        sessions7Count: sessions7.length,
        totalTrainMin,
        totalVolumeKg,
        avgPain,
        daysLogged: checks7.length
    };
}

function openWeeklyReportModal() {
    const data = getWeeklyReportData();
    const wSign = data.wDelta > 0 ? '+' : '';
    const wColor = data.wDelta <= 0 ? 'var(--ok)' : 'var(--warn)';
    const proPct = Math.round((data.avgPro / (PROTEIN_TARGET || 155)) * 100);
    const watPct = Math.round((data.avgWat / (WATER_TARGET || 2700)) * 100);

    let backHealthMsg = '';
    let backHealthColor = 'var(--ok)';
    if (data.avgPain <= 1) {
        backHealthMsg = ' สุขภาพหลังยอดเยี่ยม (เฉลี่ย ' + data.avgPain + '/10) — แกนกลางลำตัวแข็งแรง ปลอดภัย พร้อมฝึกต่อเนื่อง';
    } else if (data.avgPain <= 3) {
        backHealthMsg = ' ระดับการตึงตัวเล็กน้อย (เฉลี่ย ' + data.avgPain + '/10) — แนะนำเน้น Bird Dog & Side Plank ไม่ก้มยกของหลังค่อม';
        backHealthColor = 'var(--warn)';
    } else {
        backHealthMsg = ' เฝ้าระวังหลังล่าง (เฉลี่ย ' + data.avgPain + '/10) — ระบบแนะนำเปิดโหมด Back-Safe และเน้น Active Recovery';
        backHealthColor = 'var(--red)';
    }

    const html = `
        <div style="text-align:left; font-size:13.5px; max-height:80vh; overflow-y:auto; padding-right:2px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <div>
                    <div style="font-weight:900; font-size:17px; color:var(--acc);">${fcIcon('bar-chart')} รายงานสรุปผลประจำสัปดาห์</div>
                    <div style="font-size:12px; color:var(--dim);">ช่วงวันที่ ${data.past7Days[0].slice(5)} ถึง ${data.past7Days[6].slice(5)} (รอบ 7 วัน)</div>
                </div>
                <span class="tag o" style="font-size:11px; padding:3px 8px; font-weight:700;">Executive Report</span>
            </div>

            <!-- 4 Metric Bento Grid -->
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin:12px 0;">
                <!-- Box 1: Weight -->
                <div style="background:var(--card2); border:1px solid var(--line); border-radius:10px; padding:10px;">
                    <div style="font-size:11px; color:var(--dim); font-weight:700;">${fcIcon('scale')} น้ำหนักตัว</div>
                    <div style="font-size:18px; font-weight:900; color:var(--tx); margin-top:2px;">
                        ${data.wEnd.toFixed(1)} <span style="font-size:12px; font-weight:600;">กก.</span>
                    </div>
                    <div style="font-size:11.5px; color:${wColor}; font-weight:700; margin-top:2px;">
                        ${wSign}${data.wDelta.toFixed(1)} กก. ในสัปดาห์นี้
                    </div>
                </div>

                <!-- Box 2: Protein & Nutrition -->
                <div style="background:var(--card2); border:1px solid var(--line); border-radius:10px; padding:10px;">
                    <div style="font-size:11px; color:var(--dim); font-weight:700;">${fcIcon('drumstick')} โปรตีนเฉลี่ย</div>
                    <div style="font-size:18px; font-weight:900; color:var(--acc2); margin-top:2px;">
                        ${data.avgPro} <span style="font-size:12px; font-weight:600; color:var(--dim);">/ ${PROTEIN_TARGET}g</span>
                    </div>
                    <div style="font-size:11.5px; color:var(--dim); margin-top:2px;">
                        ${proPct}% ของเป้า (${data.avgCal.toLocaleString()} kcal/วัน)
                    </div>
                </div>

                <!-- Box 3: Water & Steps -->
                <div style="background:var(--card2); border:1px solid var(--line); border-radius:10px; padding:10px;">
                    <div style="font-size:11px; color:var(--dim); font-weight:700;">${fcIcon('droplets')} น้ำดื่ม & ก้าวเดิน</div>
                    <div style="font-size:18px; font-weight:900; color:var(--vio); margin-top:2px;">
                        ~${(data.avgWat / 1000).toFixed(1)}L <span style="font-size:12px; font-weight:600; color:var(--dim);">/ วัน</span>
                    </div>
                    <div style="font-size:11.5px; color:var(--dim); margin-top:2px;">
                        ${watPct}% เป้า • ${data.avgSteps.toLocaleString()} ก้าว/วัน
                    </div>
                </div>

                <!-- Box 4: Training & Volume -->
                <div style="background:var(--card2); border:1px solid var(--line); border-radius:10px; padding:10px;">
                    <div style="font-size:11px; color:var(--dim); font-weight:700;">${fcIcon('dumbbell')} ผลงานการฝึกซ้อม</div>
                    <div style="font-size:18px; font-weight:900; color:var(--acc); margin-top:2px;">
                        ${data.sessions7Count} วัน <span style="font-size:12px; font-weight:600; color:var(--dim);">(${data.totalTrainMin} นาที)</span>
                    </div>
                    <div style="font-size:11.5px; color:var(--dim); margin-top:2px;">
                        ยกสะสม ${data.totalVolumeKg.toLocaleString()} กก.
                    </div>
                </div>
            </div>

            <!-- Back Health Section -->
            <div style="background:var(--card2); border:1px solid var(--line); border-radius:10px; padding:10px; margin-bottom:12px;">
                <div style="font-size:11.5px; font-weight:800; color:${backHealthColor}; margin-bottom:2px;">
                    ดัชนีสุขภาพหลังล่าง (McGill Method)
                </div>
                <div style="font-size:12.5px; color:var(--tx); line-height:1.4;">
                    ${backHealthMsg}
                </div>
            </div>

            <!-- Strategic Advice -->
            <div style="background:rgba(234,88,12,0.06); border:1px solid rgba(234,88,12,0.25); border-radius:10px; padding:10px; margin-bottom:14px;">
                <div style="font-size:12px; font-weight:800; color:var(--acc); margin-bottom:4px;">${fcIcon('lightbulb')} ข้อคิดเห็นและกลยุทธ์สำหรับสัปดาห์หน้า:</div>
                <ul style="margin:0; padding-left:18px; font-size:12.5px; color:var(--tx); line-height:1.5;">
                    <li>${data.wDelta <= 0 ? 'อัตราการลดน้ำหนักอยู่ในเกณฑ์ที่ปลอดภัยและเหมาะสม รักษาความสม่ำเสมอนี้ไว้' : 'น้ำหนักแกว่งขึ้นเล็กน้อย อาจเกิดจากปริมาณโซเดียมหรือไกลโคเจนสะสม แนะนำคุมปริมาณน้ำดื่มให้ครบเป้า'}</li>
                    <li>${proPct >= 90 ? 'ปริมาณโปรตีนถึงเป้ายอดเยี่ยม กล้ามเนื้อได้รับการซ่อมแซมเต็มที่' : 'โปรตีนยังเฉลี่ยต่ำกว่าเป้า แนะนำเพิ่มไข่ต้ม CP หรือนมโปรตีน RTD ในช่วงบ่าย/เย็น'}</li>
                    <li>${data.sessions7Count >= 3 ? 'วินัยในการออกกำลังกายอยู่ในเกณฑ์ดีมาก ร่างกายเริ่มปรับตัวรับโหลดได้ดี' : 'สัปดาห์นี้ออกกำลังกายน้อยกว่าเป้าหมาย แนะนำจัดเวลาฝึกช่วงเช้าหรือหลังเลิกงาน'}</li>
                </ul>
            </div>

            <!-- Gemini AI Deep Dive Section -->
            <div id="geminiWeeklyReportBox">
                <button class="btn" onclick="generateGeminiWeeklyDeepReport()" style="width:100%; padding:10px; font-size:13px; font-weight:800; background:linear-gradient(135deg, var(--acc) 0%, #d97706 100%); color:#fff; border-radius:8px;">
                    ${fcIcon('brain')} ขอคำวิเคราะห์เชิงลึกจาก Gemini AI
                </button>
            </div>

            <div style="margin-top:12px; text-align:right;">
                <button class="btn sm g" onclick="fcClose()" style="padding:6px 16px; font-size:12px;">ปิดรายงาน</button>
            </div>
        </div>
    `;

    fcAlert(html);
}

async function generateGeminiWeeklyDeepReport() {
    if (!D.cfg.aiKey) {
        fcAlert('กรุณากรอก Gemini API Key ในหน้าซิงก์ เพื่อรับการวิเคราะห์เชิงลึกจาก AI ครับ');
        return;
    }
    const box = document.getElementById('geminiWeeklyReportBox');
    if (box) {
        box.innerHTML = `
            <div style="text-align:center; padding:16px; background:var(--card2); border-radius:10px; border:1px solid var(--line);">
                <div style="font-size:20px; animation: spin 1s linear infinite; margin-bottom:8px;">${fcIcon('clock')}</div>
                <div style="font-size:12.5px; font-weight:700; color:var(--acc);">Gemini AI กำลังวิเคราะห์ผลงานรอบสัปดาห์ของคุณ...</div>
            </div>
        `;
    }

    const data = getWeeklyReportData();
    const prompt = `คุณคือหัวหน้านักวิทยาศาสตร์การกีฬาและโค้ชฟิตเนสส่วนตัว (FitCoach AI) กรุณาวิเคราะห์ข้อมูลสุขภาพรอบ 7 วันต่อไปนี้ของผู้ใช้:
- น้ำหนักเริ่มต้นสัปดาห์: ${data.wStart.toFixed(1)} กก., น้ำหนักปัจจุบัน: ${data.wEnd.toFixed(1)} กก. (เปลี่ยนแปลง: ${data.wDelta.toFixed(1)} กก.)
- แคลอรี่เฉลี่ย: ${data.avgCal} kcal/วัน (เป้าหมาย: ${CAL_TARGET} kcal)
- โปรตีนเฉลี่ย: ${data.avgPro} g/วัน (เป้าหมาย: ${PROTEIN_TARGET} g)
- น้ำดื่มเฉลี่ย: ${data.avgWat} ml/วัน (เป้าหมาย: ${WATER_TARGET} ml)
- ก้าวเดินเฉลี่ย: ${data.avgSteps} ก้าว/วัน
- จำนวนเซสชันเวท/ออกกำลังกายที่ทำได้: ${data.sessions7Count} ครั้ง (รวม ${data.totalTrainMin} นาที, น้ำหนักยกสะสม ${data.totalVolumeKg} กก.)
- คะแนนปวดหลังล่างเฉลี่ย: ${data.avgPain}/10

กรุณาเขียนรายงานประเมินผลเชิงบวก เป็นกันเอง สุภาพ ชัดเจนในภาษาไทย สรุปเป็น 3 ข้อสำคัญ:
1. สิ่งที่ทำได้ยอดเยี่ยมในสัปดาห์นี้
2. จุดที่ต้องระวังหรือปรับปรุงทันทีในสัปดาห์ถัดไป
3. Action Plan 3 ข้อที่ต้องปฏิบัติใน 7 วันข้างหน้า`;

    try {
        const keysToTry = [(D.cfg.aiKey || '').trim(), (D.cfg.aiKeyBackup || '').trim()].filter(Boolean);
        const models = ['gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-2.5-flash-lite'];
        const payload = { contents: [{ parts: [{ text: prompt }] }] };

        let resText = '';
        keyLoop: for (const apiKey of keysToTry) {
            for (const model of models) {
                try {
                    const ep = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
                    const r = await fetch(ep, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    if (r.ok) {
                        const json = await r.json();
                        if (json.candidates?.[0]?.content?.parts?.[0]?.text) {
                            resText = json.candidates[0].content.parts[0].text;
                            if (typeof recordAiUsage === 'function') {
                                recordAiUsage('วิเคราะห์กลยุทธ์สุขภาพ', true);
                            }
                            break keyLoop;
                        }
                    }
                } catch (e) {}
            }
        }

        if (!resText) throw new Error('ไม่สามารถเชื่อมต่อ Gemini ได้ในขณะนี้');

        if (box) {
            box.innerHTML = `
                <div style="background:var(--card2); border:1px solid var(--acc); border-radius:10px; padding:12px; margin-top:8px;">
                    <div style="font-size:12px; font-weight:800; color:var(--acc); margin-bottom:6px;">${fcIcon('bot')} บทวิเคราะห์และกลยุทธ์จาก Gemini AI:</div>
                    <div style="font-size:12.5px; color:var(--tx); line-height:1.5; white-space:pre-wrap;">${resText}</div>
                </div>
            `;
        }
    } catch (err) {
        if (box) {
            box.innerHTML = `
                <div style="color:var(--warn); font-size:12px; padding:8px; background:var(--card2); border-radius:8px;">
                    ${fcIcon('alert-triangle')} ${err.message}
                </div>
            `;
        }
    }
}


/* ============ RENDER ============ */
function render() {
    const tc = todayCheck();
    const lastWeighRecord = (D.checks || []).filter(x => x.w != null && x.w > 0).slice(-1)[0] || null;
    const last = (tc && tc.w != null && tc.w > 0) ? tc : (lastWeighRecord || D.checks[D.checks.length - 1] || null);
    document.getElementById('wkTxt').textContent = 'สัปดาห์ ' + wkNo() + '/' + totalWeeks();
    document.getElementById('phaseTag').textContent = getPhases()[phIdx()].n.split(' · ')[0];
    const hsubEl = document.getElementById('hsub');
    if (hsubEl) hsubEl.textContent = '';

    // 1. Body Composition Metrics Update
    const curWEl = document.getElementById('curW');
    if (curWEl) curWEl.textContent = (last && last.w != null && last.w > 0) ? (+last.w).toFixed(1) : (lastWeighRecord ? (+lastWeighRecord.w).toFixed(1) : '–');
    const sBFEl = document.getElementById('sBF');
    if (sBFEl) sBFEl.textContent = last?.bf ? (+last.bf).toFixed(1) + '%' : '–';
    const sMuscleEl = document.getElementById('sMuscle');
    if (sMuscleEl) sMuscleEl.textContent = last?.muscle ? (+last.muscle).toFixed(1) + ' กก.' : '–';
    const sHRVEl = document.getElementById('sHRV');
    const curHrv = tc?.hrv || last?.hrv;
    if (sHRVEl) sHRVEl.textContent = curHrv ? curHrv + ' ms' : '–';
    const sPainEl = document.getElementById('sPain');
    const curPain = tc?.pain != null ? tc.pain : (last?.pain != null ? last.pain : null);
    if (sPainEl) sPainEl.textContent = curPain != null ? curPain + '/10' : '–';
    const sSyncEl = document.getElementById('sSync');
    if (sSyncEl) sSyncEl.innerHTML = currentUser ? '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;color:var(--ok)"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>';

    const firstValidW = (D.checks || []).find(c => c && Number(c.w) >= 30)?.w || null;
    const startW = (D.cfg && D.cfg.startWeight > 0) ? D.cfg.startWeight : (firstValidW || last?.w || null);
    const targetW = (D.cfg && D.cfg.targetWeight > 0) ? D.cfg.targetWeight : 70.0;
    const curValidW = (last && Number(last.w) >= 30) ? Number(last.w) : (typeof getLatestValidWeight === 'function' ? getLatestValidWeight(startW || 78.0) : startW);
    const lost = (startW && curValidW) ? startW - curValidW : 0;
    const totalToLose = (startW && targetW) ? Math.max(0.5, startW - targetW) : 8.0;
    const dl = document.getElementById('delta');
    const wBar = document.getElementById('wBar');
    if (dl && wBar) {
        if (startW && curValidW) {
            dl.textContent = (lost >= 0 ? '-' : '+') + Math.abs(lost).toFixed(1) + ' กก.';
            dl.className = 'tag' + (lost >= 0 ? '' : ' o');
            const pct = Math.max(2, Math.min(100, (lost / totalToLose) * 100));
            wBar.style.width = pct + '%';
        } else {
            dl.textContent = 'เริ่มต้น';
            dl.className = 'tag';
            wBar.style.width = '2%';
        }
    }
    const wStartEl = document.getElementById('wStartTxt');
    if (wStartEl) wStartEl.textContent = 'เริ่ม ' + (startW ? (+startW).toFixed(1) : '–') + ' กก.';
    const wTargetEl = document.getElementById('wTargetTxt');
    if (wTargetEl) wTargetEl.textContent = 'เป้า ' + (+targetW).toFixed(1) + ' กก.';

    const streak = weighStreak(), daysAgo = daysSinceWeigh();
    let streakClass = '', streakIcon = '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;color:#f24e1e"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
    if (daysAgo > WEIGH_WARN_DAYS) { streakClass = ' danger'; streakIcon = '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' }
    else if (daysAgo === WEIGH_WARN_DAYS) { streakClass = ' warn'; streakIcon = '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M5 3L2 6"/><path d="M19 3l3 3"/></svg>' }
    
    const lastWeighEl = document.getElementById('lastWeighTxt');
    if (lastWeighEl) {
        const displayWeighRec = (tc && tc.w != null && tc.w >= 30) ? tc : lastWeighRecord;
        lastWeighEl.textContent = displayWeighRec ? 'ล่าสุด: ' + displayWeighRec.d.slice(5) + ' (' + (+displayWeighRec.w).toFixed(1) + ' กก.)' : 'ยังไม่เคยชั่ง — แตะเพื่อบันทึก';
    }
    const bodyStreakEl = document.getElementById('bodyStreakBadge');
    if (bodyStreakEl) {
        bodyStreakEl.className = 'streak-badge' + streakClass;
        bodyStreakEl.innerHTML = streakIcon + ' ' + (daysAgo === 0 ? streak + ' วันติด' : (daysAgo === 1 && streak > 0 ? `${streak} วันติด (รอชั่งเช้านี้)` : 'ไม่ได้ชั่ง ' + daysAgo + ' วัน'));
    }

    document.getElementById('bsMode').checked = !!D.bs;

    // 2. Nutrition & Activity Metrics (Auto-heal from meals if present)
    let cal = tc?.cal || 0, pro = tc?.protein || 0, carbs = tc?.carbs || 0, fat = tc?.fat || 0, wat = tc?.water || 0, sugar = tc?.sugar || 0, sodium = tc?.sodium || 0;
    if (tc?.meals && tc.meals.length > 0) {
        let mCal = 0, mPro = 0, mCarbs = 0, mFat = 0, mSugar = 0, mSodium = 0;
        tc.meals.forEach(m => {
            mCal += Number(m.cal) || 0;
            mPro += Number(m.pro) || 0;
            mCarbs += Number(m.carbs) || 0;
            mFat += Number(m.fat) || 0;
            mSugar += Number(m.sugar) || 0;
            mSodium += Number(m.sodium) || 0;
        });
        cal = Math.round(mCal);
        pro = Math.round(mPro);
        carbs = Math.round(mCarbs);
        fat = Math.round(mFat);
        sugar = Math.round(mSugar);
        sodium = Math.round(mSodium);
        if (tc.cal !== cal || tc.protein !== pro || tc.carbs !== carbs || tc.fat !== fat || tc.sugar !== sugar || tc.sodium !== sodium) {
            tc.cal = cal;
            tc.protein = pro;
            tc.carbs = carbs;
            tc.fat = fat;
            tc.sugar = sugar;
            tc.sodium = sodium;
            try { localStorage.setItem('fit', JSON.stringify(D)); } catch (e) {}
        }
    }
    const sugarPct = Math.min(100, Math.round((sugar / SUGAR_TARGET) * 100));
    const sodiumPct = Math.min(100, Math.round((sodium / SODIUM_TARGET) * 100));

    let sugarStatusText = 'ปลอดภัย', sugarStatusColor = '#10b981', sugarBarColor = '#ec4899', sugarBorderColor = 'var(--line)';
    if (sugar > SUGAR_TARGET) {
        sugarStatusText = 'เกินเกณฑ์ (+' + (sugar - SUGAR_TARGET) + 'g)';
        sugarStatusColor = 'var(--red)';
        sugarBarColor = 'var(--red)';
        sugarBorderColor = 'rgba(239,68,68,0.4)';
    } else if (sugar >= SUGAR_TARGET * 0.8) {
        sugarStatusText = 'ใกล้เต็ม (' + (SUGAR_TARGET - sugar) + 'g เหลือ)';
        sugarStatusColor = 'var(--warn)';
        sugarBarColor = 'var(--warn)';
    } else {
        sugarStatusText = 'เหลือ ' + (SUGAR_TARGET - sugar) + 'g';
    }

    let sodiumStatusText = 'ปลอดภัย', sodiumStatusColor = '#10b981', sodiumBarColor = '#8b5cf6', sodiumBorderColor = 'var(--line)';
    if (sodium > SODIUM_TARGET) {
        sodiumStatusText = 'เกินเกณฑ์ (+' + (sodium - SODIUM_TARGET).toLocaleString() + 'mg)';
        sodiumStatusColor = 'var(--red)';
        sodiumBarColor = 'var(--red)';
        sodiumBorderColor = 'rgba(239,68,68,0.4)';
    } else if (sodium >= SODIUM_TARGET * 0.8) {
        sodiumStatusText = 'ใกล้เต็ม (' + (SODIUM_TARGET - sodium).toLocaleString() + 'mg เหลือ)';
        sodiumStatusColor = 'var(--warn)';
        sodiumBarColor = 'var(--warn)';
    } else {
        sodiumStatusText = 'เหลือ ' + (SODIUM_TARGET - sodium).toLocaleString() + 'mg';
    }
    const steps = tc?.steps || 0;
    const stepTarget = D.cfg?.stepTarget || 8000;
    const stepPct = Math.min(100, Math.round((steps / stepTarget) * 100));

    const curWeight = (tc?.w != null ? tc.w : (last?.w || 77.9));
    const baselineSteps = (D.cfg?.workType === 'active') ? 9000 : (D.cfg?.workType === 'sedentary' ? 3000 : 6000);
    const extraSteps = Math.max(0, steps - baselineSteps);
    const extraStepCal = Math.round(extraSteps * (curWeight * 0.00055));

    // Dynamic TDEE Engine (skill.md & sports physiology -300 kcal deficit)
    if (typeof syncDailyTargetsWithDayType === 'function') {
        syncDailyTargetsWithDayType();
    }
    if (typeof renderHomeAlertsUI === 'function') {
        renderHomeAlertsUI();
    }
    // Render Prominent Morning Weigh-In & Daily Weight/Muscle Analysis Card (#homeMorningWeighCard)
    const weighCardEl = document.getElementById('homeMorningWeighCard');
    if (weighCardEl) {
        const weighedAll = (D.checks || []).filter(c => c && c.w > 0).sort((a, b) => a.d.localeCompare(b.d));
        const latestW = weighedAll.length ? weighedAll[weighedAll.length - 1] : null;
        const prevW = weighedAll.length >= 2 ? weighedAll[weighedAll.length - 2] : null;
        const win7W = weighedAll.slice(-7);
        const avg7W = win7W.length ? (win7W.reduce((s, c) => s + Number(c.w), 0) / win7W.length) : null;
        const isTodayWeighed = !!(tc && tc.w > 0);
        const diffDay = (latestW && prevW) ? Number((latestW.w - prevW.w).toFixed(2)) : null;
        const diffAvg7 = (latestW && avg7W) ? Number((latestW.w - avg7W).toFixed(2)) : null;

        // Muscle & Fat trend check from bioHistory or checks
        const bioHist = Array.isArray(D.bioHistory) ? [...D.bioHistory].sort((a, b) => (a.d || '').localeCompare(b.d || '')) : [];
        const latestBio = bioHist.length ? bioHist[bioHist.length - 1] : null;
        const prevBio = bioHist.length >= 2 ? bioHist[bioHist.length - 2] : null;
        const muscleDiff = (latestBio && prevBio && latestBio.muscle && prevBio.muscle) ? Number((latestBio.muscle - prevBio.muscle).toFixed(2)) : null;

        let analysisTxt = 'ชั่งน้ำหนักทุกเช้าหลังเข้าห้องน้ำ เพื่อแยกความต่างระหว่างน้ำบวม vs ไขมันลดจริง';
        let analysisColor = '#475569';
        let analysisBg = '#f8fafc';
        if (muscleDiff != null && muscleDiff < -0.3) {
            analysisTxt = `<b>เตือนมวลกล้ามเนื้อลด (${muscleDiff} กก.):</b> ดันโปรตีนให้ถึง ${PROTEIN_TARGET}g/วัน และนอน ≥ 6.5–7 ชม. เพื่อหยุดการสลายกล้ามเนื้อ`;
            analysisColor = '#c2410c';
            analysisBg = '#fff7ed';
        } else if (diffDay != null && diffDay <= -0.5 && pro < PROTEIN_TARGET * 0.65) {
            analysisTxt = `น้ำหนักลงเร็ว (${diffDay} กก.) — ระวังโปรตีนขาด! วันนี้ควรทานโปรตีนให้ถึง <b>${PROTEIN_TARGET}g</b> เพื่อรักษากล้ามเนื้อ`;
            analysisColor = '#a16207';
            analysisBg = '#fefce8';
        } else if (diffDay != null && diffDay >= 0.4) {
            analysisTxt = `ขึ้นจากครั้งก่อน +${diffDay} กก. (มักเป็นน้ำ/โซเดียม ไม่ใช่ไขมันขึ้น) • ค่าเฉลี่ย 7 วัน: <b>${avg7W.toFixed(1)} กก.</b>`;
            analysisColor = '#1d4ed8';
            analysisBg = '#eff6ff';
        } else if (diffAvg7 != null && diffAvg7 < 0) {
            analysisTxt = `น้ำหนักต่ำกว่าค่าเฉลี่ย 7 วัน (${diffAvg7} กก.) — แนวโน้มลดไขมันกำลังไปได้ดีและปลอดภัยต่อกล้ามเนื้อ`;
            analysisColor = '#059669';
            analysisBg = '#ecfdf5';
        }

        weighCardEl.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-bottom:10px;">
                <div>
                    <div style="font-size:11.5px; font-weight:700; color:#6b7280; display:flex; align-items:center; gap:5px;">
                        <span style="color:#007aff;">${fcIcon('scale', { size: 14 })}</span> น้ำหนักเช้านี้
                    </div>
                    <div style="display:flex; align-items:baseline; gap:8px; margin-top:3px; flex-wrap:wrap;">
                        <span style="font-size:28px; font-weight:900; color:#111827; letter-spacing:-0.8px; font-variant-numeric:tabular-nums;">${latestW ? Number(latestW.w).toFixed(1) : '--'} <span style="font-size:13px; font-weight:700; color:#6b7280;">กก.</span></span>
                        ${diffDay != null ? `<span style="font-size:11.5px; font-weight:800; padding:2px 8px; border-radius:99px; background:${diffDay <= 0 ? 'rgba(52,199,89,0.14)' : 'rgba(255,149,0,0.14)'}; color:${diffDay <= 0 ? '#15803d' : '#b45309'};">${diffDay > 0 ? '+' : ''}${diffDay} กก.</span>` : ''}
                        <span style="font-size:11px; color:#9ca3af; font-weight:600;">${isTodayWeighed ? 'ชั่งวันนี้แล้ว' : (latestW ? `ล่าสุด ${latestW.d.slice(5)}` : 'ยังไม่เคยชั่ง')}</span>
                    </div>
                </div>
                <button type="button" onclick="openMorningWeighInModal()" style="flex:0 0 auto; padding:9px 14px; font-size:12px; background:${isTodayWeighed ? '#f3f4f6' : '#111827'}; color:${isTodayWeighed ? '#111827' : '#ffffff'}; border:none; font-weight:800; border-radius:999px; cursor:pointer;">
                    ${isTodayWeighed ? 'อัปเดต' : '+ ชั่งเช้านี้'}
                </button>
            </div>
            <div style="background:${analysisBg}; color:${analysisColor}; border-radius:12px; padding:9px 11px; font-size:11.5px; line-height:1.45; font-weight:600;">
                ${fcIcon('trending-up', { size: 13 })} ${analysisTxt}
            </div>
        `;
    }
    const todayType = (typeof getTodayEffectiveDayType === 'function') ? getTodayEffectiveDayType() : 'rest';
    const dynData = (typeof computeDynamicTDEE === 'function') ? computeDynamicTDEE(curWeight) : null;
    const curDayPlan = (dynData && dynData.days && dynData.days[todayType]) ? dynData.days[todayType] : null;

    const baseCalTarget = curDayPlan ? curDayPlan.targetCal : CAL_TARGET;
    const effectiveCalTarget = baseCalTarget + extraStepCal;
    const effectiveProTarget = curDayPlan ? curDayPlan.pro : PROTEIN_TARGET;
    const effectiveCarbsTarget = curDayPlan ? curDayPlan.carbs : CARBS_TARGET;
    const effectiveFatTarget = curDayPlan ? curDayPlan.fat : FAT_TARGET;

    // Calorie Status: Over or Remaining / Under
    const calDiff = cal - effectiveCalTarget; // > 0: Over, < 0: Under/Remaining, === 0: Exact
    const isCalOver = calDiff > 0;
    const isCalExact = (calDiff === 0 && cal > 0);
    const overCal = Math.max(0, calDiff);
    const remCal = Math.max(0, -calDiff);

    const calPct = Math.min(100, Math.round(cal / effectiveCalTarget * 100));
    const proPct = Math.min(100, Math.round(pro / effectiveProTarget * 100));
    const carbsPct = Math.min(100, Math.round(carbs / effectiveCarbsTarget * 100));
    const fatPct = Math.min(100, Math.round(fat / effectiveFatTarget * 100));
    const watPct = Math.min(100, Math.round(wat / WATER_TARGET * 100));
    const calColor = isCalOver ? 'var(--red)' : cal > effectiveCalTarget * 0.9 ? 'var(--warn)' : 'var(--acc)';

    // Macro Differences: Over vs Remaining
    const proDiff = pro - effectiveProTarget;
    const carbsDiff = carbs - effectiveCarbsTarget;
    const fatDiff = fat - effectiveFatTarget;

    const remPro = Math.max(0, -proDiff);
    const remCarbs = Math.max(0, -carbsDiff);
    const remFat = Math.max(0, -fatDiff);

    const totalMacroKcal = (pro * 4) + (carbs * 4) + (fat * 9);
    const proRatio = totalMacroKcal > 0 ? Math.round((pro * 4) / totalMacroKcal * 100) : 0;
    const carbsRatio = totalMacroKcal > 0 ? Math.round((carbs * 4) / totalMacroKcal * 100) : 0;
    const fatRatio = totalMacroKcal > 0 ? Math.max(0, 100 - proRatio - carbsRatio) : 0;

    // 3. Render Card 3: WiseMeal Water Cup & Steps Bento Grid
    const vitalsEl = document.getElementById('dailyVitalsGrid');
    if (vitalsEl) {
        vitalsEl.innerHTML = `
        <!-- Left: Apple Health Hydration Tile -->
        <div class="wm-vital-card" onclick="openWaterLogModal()" style="cursor:pointer;" title="แตะเพื่อบันทึกน้ำดื่ม">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <div>
                    <div style="font-size:12px; font-weight:700; color:#007aff; margin-bottom:5px; display:flex; align-items:center; gap:4px;">${fcIcon('droplets', { size: 13 })} น้ำดื่ม</div>
                    <div style="display:flex; align-items:baseline; gap:3px;">
                        <span style="font-size:24px; font-weight:900; color:#111827; letter-spacing:-0.6px; font-variant-numeric:tabular-nums;">${wat.toLocaleString()}</span>
                        <span style="font-size:11.5px; font-weight:700; color:#6b7280;">ml</span>
                    </div>
                    <div style="font-size:11px; color:#9ca3af; margin-top:2px; font-weight:600;">เป้า ${WATER_TARGET.toLocaleString()} ml</div>
                    <div style="display:inline-block; margin-top:6px; font-size:10.5px; font-weight:700; color:#007aff; background:rgba(0,122,255,0.1); padding:2px 8px; border-radius:99px;">${(wat/1000).toFixed(2)} / ${(WATER_TARGET/1000).toFixed(1)} L</div>
                </div>
                <div class="wm-water-cup">
                    <div class="wm-water-fill" style="height:${watPct}%;"></div>
                    <div class="wm-water-plus" style="color:#007aff;">＋</div>
                </div>
            </div>
        </div>

        <!-- Right: Apple Health Steps Tile -->
        <div class="wm-vital-card" onclick="logDailySteps()" style="cursor:pointer;" title="แตะเพื่อบันทึกก้าวเดิน">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <div>
                    <div style="font-size:12px; font-weight:700; color:#fa114f; margin-bottom:5px; display:flex; align-items:center; gap:4px;">${fcIcon('footprints', { size: 13 })} ก้าวเดิน</div>
                    <div style="display:flex; align-items:baseline; gap:3px;">
                        <span style="font-size:24px; font-weight:900; color:#111827; letter-spacing:-0.6px; font-variant-numeric:tabular-nums;">${steps.toLocaleString()}</span>
                    </div>
                    <div style="font-size:11px; color:#9ca3af; margin-top:2px; font-weight:600;">เป้า ${stepTarget.toLocaleString()} ก้าว</div>
                    <div style="display:inline-block; margin-top:6px; font-size:10.5px; font-weight:700; color:${extraStepCal > 0 ? '#15803d' : '#fa114f'}; background:${extraStepCal > 0 ? 'rgba(52,199,89,0.12)' : 'rgba(250,17,79,0.1)'}; padding:2px 8px; border-radius:99px;">${extraStepCal > 0 ? `+${extraStepCal} kcal` : `${stepPct}%`}</div>
                </div>
                <div style="width:44px; height:44px; border-radius:14px; background:rgba(250,17,79,0.1); display:flex; align-items:center; justify-content:center;">${fcIcon('footprints', { size: 21, color: '#fa114f' })}</div>
            </div>
        </div>`;
    }

    // 4. Render Card 4: Daily Fuel & Nutrition Bento Card
    const mealsList = tc?.meals || [];
    let mealsHtml = '';
    if (mealsList.length === 0) {
        mealsHtml = '<div style="text-align:center; padding:12px; color:var(--dim); font-size:12.5px; background:var(--card2); border-radius:10px; margin-top:8px;">ยังไม่มีรายการอาหารวันนี้ — กดปุ่มด้านล่างเพื่อบันทึก</div>';
    } else {
        const favsList = D.cfg.savedFoods || [];
    let favPillsHtml = '';
    if (favsList.length > 0) {
        favPillsHtml = `
            <div style="margin-top:10px; padding:8px 10px; background:var(--card2); border-radius:10px; border:1px solid var(--line);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span style="font-size:11.5px; font-weight:700; color:var(--dim); display:flex; align-items:center; gap:4px;">
                        ${fcIcon('star')} เมนูกินประจำ (แตะเพื่อบวกทันที):
                    </span>
                    <button onclick="openAddMealModal('lunch')" style="background:transparent; border:none; color:var(--acc); font-size:11px; font-weight:700; cursor:pointer;">ดูคลัง</button>
                </div>
                <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:3px;">
                    ${favsList.slice(0, 6).map(f => `
                        <button onclick="quickLogFavoriteMeal('${f.id}')" style="white-space:nowrap; flex:0 0 auto; padding:4px 8px; font-size:11px; font-weight:700; background:var(--card); border:1px solid var(--line); color:var(--tx); border-radius:8px; cursor:pointer; display:flex; align-items:center; gap:4px;">
                            <span style="color:#eab308;">+</span> ${f.name} <span style="font-size:9.5px; color:var(--dim); font-weight:400;">(${f.cal})</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    mealsHtml = '<div style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">' + mealsList.map((m, idx) => {
            const typeLabel = MEAL_LABELS[m.type] || ' อาหาร';
            const mHealth = computeFoodHealthMetrics(m.cal, m.pro, m.carbs, m.fat, m.sugar, m.sodium, m.fiber, m);
            return `
                <div style="display:flex; align-items:center; justify-content:space-between; background:var(--card2); border:1px solid var(--line); border-radius:10px; padding:8px 10px; font-size:12.5px;">
                    <div style="flex:1; padding-right:8px;">
                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                            <button type="button" onclick="editMealItem('${tc.d}', ${idx})" style="background:transparent; border:none; padding:0; cursor:pointer; font-weight:700; color:var(--acc); font-size:11.5px; display:inline-flex; align-items:center; gap:2px;" title="แตะเพื่อเปลี่ยนมื้อหรือแก้ไข">${typeLabel} ${fcIcon('pencil')}</button>
                            <span style="color:var(--dim); font-size:11px;">${m.time || ''}</span>
                            <span style="background:${mHealth.gradeColor}20; color:${mHealth.gradeColor}; border:1px solid ${mHealth.gradeColor}55; font-weight:800; font-size:9.5px; padding:1px 6px; border-radius:6px;">เกรด ${mHealth.nutriGrade} • สุขภาพ ${mHealth.healthScore}/10 • อิ่ม ${mHealth.satietyScore}/10</span>
                        </div>
                        <div style="font-weight:700; color:var(--tx); margin-top:2px;">${m.name} ${m.portion ? '<span style="color:var(--dim);font-weight:400;font-size:11.5px;">(' + m.portion + ')</span>' : ''}</div>
                        <div style="font-size:11px; color:var(--dim); margin-top:2px;">
                            ${fcIcon('drumstick')} ${m.pro || 0}g • ${fcIcon('wheat')} ${m.carbs || 0}g • ${fcIcon('droplet')} ${m.fat || 0}g${(mHealth.fiber > 0) ? ' • <span style="color:#10b981;font-weight:600;"> ' + mHealth.fiber + 'g</span>' : ''}${(m.sugar != null && m.sugar > 0) ? ' • <span style="color:#ec4899;font-weight:600;"> ' + m.sugar + 'g</span>' : ''}${(m.sodium != null && m.sodium > 0) ? ' • <span style="color:#8b5cf6;font-weight:600;"> ' + m.sodium + 'mg</span>' : ''}
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <div style="text-align:right;">
                            <span style="font-weight:800; color:var(--acc); font-size:13.5px;">${m.cal || 0}</span>
                            <span style="font-size:10.5px; color:var(--dim);"> kcal</span>
                        </div>
                        <!-- Star Favorite Button -->
                        <button onclick="toggleMealFavorite('${tc.d}', ${idx})" style="background:transparent; border:none; color:${(D.cfg.savedFoods || []).some(f => f.name.trim().toLowerCase() === m.name.trim().toLowerCase()) ? '#eab308' : 'var(--dim)'}; cursor:pointer; padding:4px 5px; font-size:13px;" title="${(D.cfg.savedFoods || []).some(f => f.name.trim().toLowerCase() === m.name.trim().toLowerCase()) ? 'อยู่ในเมนูโปรดแล้ว (แตะเพื่อลบ)' : 'แตะเพื่อบันทึกเป็นเมนูโปรด'}">${(D.cfg.savedFoods || []).some(f => f.name.trim().toLowerCase() === m.name.trim().toLowerCase()) ? '' : ''}</button>
                        <button onclick="editMealItem('${tc.d}', ${idx})" style="background:transparent; border:none; color:var(--dim); cursor:pointer; padding:4px 5px; font-size:13px;" title="แตะเพื่อปรับสัดส่วนหรือหักลบแคลอรี่">${fcIcon('pencil')}</button>
                        <button onclick="deleteMealItem('${tc.d}', ${idx})" style="background:transparent; border:none; color:var(--red); cursor:pointer; padding:4px 5px; font-size:13px; opacity:0.8;" title="ลบรายการนี้">${fcIcon('trash')}</button>
                    </div>
                </div>
            `;
        }).join('') + '</div>' + favPillsHtml;
    }

    const nutritionEl = document.getElementById('dailyNutritionCard');
    if (nutritionEl) {
        // Calorie Ring Dynamic Theme & Labels (Apple Health Semantic)
        let sphereCardClass = 'wm-sphere-card';
        let sphereInnerClass = 'wm-sphere-inner';
        let sphereLabel = 'คงเหลือ';
        let sphereLabelColor = '#6b7280';
        let sphereNumColor = '#111827';
        let sphereUnitColor = '#6b7280';
        let sphereNumText = remCal.toLocaleString();
        let sphereRingStroke = '#34c759';
        let sphereRingOffset = Math.max(0, 389.5 - (389.5 * calPct) / 100);
        let sphereSubtitle = `เป้า ${effectiveCalTarget.toLocaleString()} kcal <span style="display:block; font-size:11px; color:#15803d; font-weight:700; margin-top:2px;">เหลือ ${remCal.toLocaleString()} kcal</span>`;
        let headerStatusHtml = cal > 0 ? `<span style="color:#15803d; font-weight:700;">• เหลือ ${remCal.toLocaleString()} kcal</span>` : '';

        if (isCalOver) {
            sphereCardClass = 'wm-sphere-card is-over';
            sphereInnerClass = 'wm-sphere-inner is-over';
            sphereLabel = 'เกินเป้า';
            sphereLabelColor = '#ff3b30';
            sphereNumColor = '#ff3b30';
            sphereUnitColor = '#ff3b30';
            sphereNumText = `+${overCal.toLocaleString()}`;
            sphereRingStroke = '#ff3b30';
            sphereRingOffset = 0;
            sphereSubtitle = `เป้า ${effectiveCalTarget.toLocaleString()} kcal <span style="display:block; font-size:11px; color:#ff3b30; font-weight:800; margin-top:2px;">เกิน +${overCal.toLocaleString()} kcal</span>`;
            headerStatusHtml = `<span style="color:#ff3b30; font-weight:800;">• เกิน +${overCal.toLocaleString()} kcal</span>`;
        } else if (isCalExact) {
            sphereCardClass = 'wm-sphere-card is-exact';
            sphereInnerClass = 'wm-sphere-inner is-exact';
            sphereLabel = 'ครบเป้าพอดี';
            sphereLabelColor = '#15803d';
            sphereNumColor = '#15803d';
            sphereUnitColor = '#15803d';
            sphereNumText = '0';
            sphereRingStroke = '#34c759';
            sphereRingOffset = 0;
            sphereSubtitle = `เป้า ${effectiveCalTarget.toLocaleString()} kcal <span style="display:block; font-size:11px; color:#15803d; font-weight:800; margin-top:2px;">ครบตามเป้า 100%</span>`;
            headerStatusHtml = `<span style="color:#15803d; font-weight:800;">• พอดีเป้าหมาย</span>`;
        }

        // Macro Badges & Ring Colors
        const carbsBadge = carbsDiff > 0 
            ? `<span style="color:#ef4444; font-size:10px; font-weight:800;">(เกิน +${carbsDiff}g)</span>` 
            : carbsDiff < 0 
                ? `<span style="color:#64748b; font-size:10px; font-weight:600;">(ขาด ${Math.abs(carbsDiff)}g)</span>` 
                : `<span style="color:#10b981; font-size:10px; font-weight:700;">(ครบพอดี)</span>`;
        const carbsRingColor = carbsDiff > 0 ? '#ef4444' : '#84cc16';

        const proBadge = proDiff > 0 
            ? `<span style="color:#10b981; font-size:10px; font-weight:800;">(+${proDiff}g เกินเป้า)</span>` 
            : proDiff < 0 
                ? `<span style="color:#f97316; font-size:10px; font-weight:700;">(ขาด ${Math.abs(proDiff)}g)</span>` 
                : `<span style="color:#10b981; font-size:10px; font-weight:700;">(ครบพอดี)</span>`;
        const proRingColor = proDiff > 0 ? '#10b981' : '#f97316';

        const fatBadge = fatDiff > 0 
            ? `<span style="color:#ef4444; font-size:10px; font-weight:800;">(เกิน +${fatDiff}g)</span>` 
            : fatDiff < 0 
                ? `<span style="color:#64748b; font-size:10px; font-weight:600;">(ขาด ${Math.abs(fatDiff)}g)</span>` 
                : `<span style="color:#10b981; font-size:10px; font-weight:700;">(ครบพอดี)</span>`;
        const fatRingColor = fatDiff > 0 ? '#ef4444' : '#eab308';

        const isManualOverride = Boolean(tc?.dayTypeOverride && tc.dayTypeOverride !== 'auto');
        const dayModeBadge = isManualOverride 
            ? '<span style="font-size:9.5px; font-weight:800; background:rgba(234,88,12,0.18); color:#f97316; padding:1.5px 7px; border-radius:99px; border:1px solid rgba(234,88,12,0.35); white-space:nowrap; flex-shrink:0;"> ล็อกโหมด</span>'
            : '<span style="font-size:9.5px; font-weight:800; background:rgba(16,185,129,0.18); color:#10b981; padding:1.5px 7px; border-radius:99px; border:1px solid rgba(16,185,129,0.35); white-space:nowrap; flex-shrink:0;"> อัตโนมัติ</span>';

        const offs = (D && D.schOffs) || 0;
        const actualD = getThaiDayOfWeek();
        const dow = (actualD - offs + 7) % 7;
        const activeSched = (typeof getActiveSchedule === 'function') ? getActiveSchedule() : (typeof SCHED !== 'undefined' ? SCHED : null);
        const tk = (activeSched && activeSched[dow]) ? activeSched[dow] : 'A';
        const curWkObj = (typeof W !== 'undefined' && W[tk]) ? W[tk] : null;
        const curWkName = curWkObj ? curWkObj.n : 'วันพักผ่อน';

        const curDayShortName = curDayPlan && curDayPlan.name ? curDayPlan.name.replace(/\s*\([^)]*\)/g, '').trim() : 'วันฝึก';

        nutritionEl.innerHTML = `
        <!-- Apple Health Clean Nutrition Header -->
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:12px;">
            <div>
                <h3 style="margin:0; font-size:17px; font-weight:900; color:#111827; letter-spacing:-0.4px;">พลังงานและโภชนาการ</h3>
                <div style="font-size:12px; color:#6b7280; margin-top:2px;">ทานแล้ว <b style="color:#111827; font-variant-numeric:tabular-nums;">${cal.toLocaleString()}</b> kcal ${extraStepCal > 0 ? `<span style="color:#15803d;font-weight:700;">(+${extraStepCal} ก้าว)</span> ` : ''}${headerStatusHtml}</div>
            </div>
            <div style="display:flex; gap:5px; flex-shrink:0;">
                <button type="button" onclick="openAntiPlateauModal()" style="padding:5px 9px; font-size:11px; border-radius:99px; border:none; background:#f3f4f6; color:#374151; font-weight:700; cursor:pointer;" title="Anti-YoYo & ตารางวันฝึก">แผนวัน</button>
                <button type="button" onclick="calcBMR()" style="padding:5px 9px; font-size:11px; border-radius:99px; border:none; background:#f3f4f6; color:#374151; font-weight:700; cursor:pointer;" title="ปรับเป้าหมายพลังงาน BMR/TDEE">ปรับเป้า</button>
            </div>
        </div>

        <!-- Dynamic Day Type Status Banner (Single Compact Switching Card) -->
        <div style="margin-bottom:12px; background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color:#fff; border-radius:14px; padding:11px 12px; box-shadow:0 3px 10px rgba(15,23,42,0.14);">
            <!-- Top Row: Icon + Short Thai Title + Mode Button -->
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <div style="min-width:0; flex:1; font-size:13.5px; font-weight:900; color:#fff; line-height:1.3;">
                    ${curDayPlan ? curDayPlan.icon : ''} วันนี้: ${curDayShortName}
                </div>
                <button type="button" onclick="openDayTypeSelectorModal()" style="flex:0 0 auto; width:auto; font-size:11px; padding:5px 10px; background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.25); color:#fff; border-radius:8px; white-space:nowrap; font-weight:700; cursor:pointer;" title="แตะเพื่อสลับรูปแบบวันหรือคืนค่าตรวจจับอัตโนมัติ">สลับโหมด ${fcIcon('refresh-cw')}</button>
            </div>
            
            <!-- Bottom Row: Auto/Manual Pill + Clean Metrics Bar (wraps cleanly on narrow screens) -->
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:6px; margin-top:8px; font-size:11px; color:#94a3b8;">
                ${dayModeBadge}
                <span style="background:rgba(255,255,255,0.08); padding:2px 7px; border-radius:6px; white-space:nowrap;">ตาราง: <b style="color:#e2e8f0;">${curWkName}</b></span>
                <span style="background:rgba(255,255,255,0.08); padding:2px 7px; border-radius:6px; white-space:nowrap;">เป้า <b style="color:#f97316;">${effectiveCalTarget}</b> kcal <span style="color:#38bdf8; font-weight:700;">${dynData && dynData.plateauRefeed && dynData.plateauRefeed.isRefeedActive ? '(Refeed TDEE)' : `(-${dynData ? dynData.deficit : 300})`}</span></span>
                <span style="background:rgba(255,255,255,0.08); padding:2px 7px; border-radius:6px; white-space:nowrap;">คาร์บ <b style="color:#60a5fa;">${effectiveCarbsTarget}g</b></span>
            </div>
        </div>

        ${(dynData && dynData.plateauRefeed && dynData.plateauRefeed.isPlateau) ? `
        <div onclick="openAntiPlateauModal()" style="margin-bottom:12px; padding:9px 12px; border-radius:12px; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:8px; background:${dynData.plateauRefeed.isRefeedActive ? '#fff7ed' : '#eff6ff'}; border:1.5px solid ${dynData.plateauRefeed.isRefeedActive ? '#fdba74' : '#bfdbfe'};">
            <div style="font-size:11.5px; font-weight:800; color:${dynData.plateauRefeed.isRefeedActive ? '#c2410c' : '#0369a1'}; line-height:1.35;">
                ${fcIcon(dynData.plateauRefeed.isRefeedActive ? 'zap' : 'shield-check')}
                ${dynData.plateauRefeed.isRefeedActive
                    ? `Auto-Refeed Day (${dynData.plateauRefeed.refeedDayNum}/2): ปรับเป้าเท่า TDEE + เพิ่มคาร์บแก้ Plateau`
                    : (dynData.plateauRefeed.inCooldown
                        ? `โหมดแก้น้ำหนักค้าง: กลับสู่ Deficit ปกติ (พัก Refeed ถึง ${dynData.plateauRefeed.cooldownUntil})`
                        : 'ตรวจพบน้ำหนักค้าง > 2 สัปดาห์ — แตะดูแผน Anti-Plateau')}
            </div>
            <span style="font-size:11px; font-weight:800; color:#0284c7; white-space:nowrap;">ดูแผน ${fcIcon('chevron-right', { size: 13 })}</span>
        </div>` : ''}

        <!-- WiseMeal 2-Column Hero: Liquid Calorie Sphere (Left) + 3 Macro Rings (Right) -->
        <div class="wm-budget-grid" style="margin-bottom:12px;">
            <!-- Left: Calorie Sphere -->
            <div class="${sphereCardClass}">
                <div class="wm-sphere-wrap">
                    <svg viewBox="0 0 140 140" width="142" height="142" style="transform:rotate(-90deg);">
                        <circle cx="70" cy="70" r="62" fill="none" stroke="#e2e8f0" stroke-width="8"/>
                        <circle class="wm-sphere-ring-arc" cx="70" cy="70" r="62" fill="none" stroke="${sphereRingStroke}" stroke-width="8" stroke-linecap="round" stroke-dasharray="389.5" stroke-dashoffset="${sphereRingOffset}"/>
                    </svg>
                    <div class="${sphereInnerClass}">
                        <div class="wm-sphere-wave"></div>
                        <div class="wm-sphere-wave wave2"></div>
                        <div style="position:relative; z-index:2; font-size:11px; font-weight:800; color:${sphereLabelColor}; letter-spacing:0.2px;">${sphereLabel}</div>
                        <div style="position:relative; z-index:2; font-size:28px; font-weight:900; letter-spacing:-1px; line-height:1.05; color:${sphereNumColor};">${sphereNumText}</div>
                        <div style="position:relative; z-index:2; font-size:12px; font-weight:800; color:${sphereUnitColor};">${isCalOver ? 'kcal เกิน' : 'kcal'}</div>
                    </div>
                </div>
                <div style="font-size:11.5px; font-weight:700; color:#475569; margin-top:8px; text-align:center;">${sphereSubtitle}</div>
            </div>

            <!-- Right: 3 Macro Circular Rings (Carbs, Protein, Fat) -->
            <div class="wm-macro-col">
                <!-- Carbs -->
                <div class="wm-macro-row">
                    <div>
                        <div style="font-size:14px; font-weight:900; color:#0f172a;">${carbs} <span style="font-size:11.5px; color:#64748b; font-weight:600;">/ ${effectiveCarbsTarget}g</span></div>
                        <div style="font-size:11px; font-weight:700; color:#64748b; display:flex; align-items:center; gap:4px; margin-top:2px;">
                            <span>คาร์บ</span>
                            ${carbsBadge}
                        </div>
                    </div>
                    <div class="wm-macro-ring">
                        <svg viewBox="0 0 44 44" width="42" height="42" style="transform:rotate(-90deg);">
                            <circle cx="22" cy="22" r="18" fill="none" stroke="#e2e8f0" stroke-width="4"/>
                            <circle cx="22" cy="22" r="18" fill="none" stroke="${carbsRingColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="113" stroke-dashoffset="${Math.max(0, 113 - (113 * carbsPct) / 100)}"/>
                        </svg>
                        <span>${fcIcon('wheat')}</span>
                    </div>
                </div>

                <!-- Protein -->
                <div class="wm-macro-row">
                    <div>
                        <div style="font-size:14px; font-weight:900; color:#0f172a;">${pro} <span style="font-size:11.5px; color:#64748b; font-weight:600;">/ ${effectiveProTarget}g</span></div>
                        <div style="font-size:11px; font-weight:700; color:#64748b; display:flex; align-items:center; gap:4px; margin-top:2px;">
                            <span>โปรตีน</span>
                            ${proBadge}
                        </div>
                    </div>
                    <div class="wm-macro-ring">
                        <svg viewBox="0 0 44 44" width="42" height="42" style="transform:rotate(-90deg);">
                            <circle cx="22" cy="22" r="18" fill="none" stroke="#e2e8f0" stroke-width="4"/>
                            <circle cx="22" cy="22" r="18" fill="none" stroke="${proRingColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="113" stroke-dashoffset="${Math.max(0, 113 - (113 * proPct) / 100)}"/>
                        </svg>
                        <span>${fcIcon('drumstick')}</span>
                    </div>
                </div>

                <!-- Fat -->
                <div class="wm-macro-row">
                    <div>
                        <div style="font-size:14px; font-weight:900; color:#0f172a;">${fat} <span style="font-size:11.5px; color:#64748b; font-weight:600;">/ ${effectiveFatTarget}g</span></div>
                        <div style="font-size:11px; font-weight:700; color:#64748b; display:flex; align-items:center; gap:4px; margin-top:2px;">
                            <span>ไขมัน</span>
                            ${fatBadge}
                        </div>
                    </div>
                    <div class="wm-macro-ring">
                        <svg viewBox="0 0 44 44" width="42" height="42" style="transform:rotate(-90deg);">
                            <circle cx="22" cy="22" r="18" fill="none" stroke="#e2e8f0" stroke-width="4"/>
                            <circle cx="22" cy="22" r="18" fill="none" stroke="${fatRingColor}" stroke-width="4" stroke-linecap="round" stroke-dasharray="113" stroke-dashoffset="${Math.max(0, 113 - (113 * fatPct) / 100)}"/>
                        </svg>
                        <span>${fcIcon('droplet')}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Macronutrient Ratio Breakdown Bar -->
        <div style="margin:10px 0 6px 0; padding:8px 10px; background:var(--card2); border-radius:10px; border:1px solid var(--line);">
            <div style="display:flex; justify-content:space-between; font-size:11.5px; font-weight:700; margin-bottom:5px;">
                <span>สัดส่วนสารอาหารที่กินจริง:</span>
                <span style="color:var(--dim);">เป้าหมาย ~35 : 40 : 25</span>
            </div>
            <div style="display:flex; height:8px; border-radius:99px; overflow:hidden; background:var(--line); margin-bottom:4px;">
                <div style="width:${proRatio}%; background:var(--acc2);" title="โปรตีน ${proRatio}%"></div>
                <div style="width:${carbsRatio}%; background:#3b82f6;" title="คาร์บ ${carbsRatio}%"></div>
                <div style="width:${fatRatio}%; background:#10b981;" title="ไขมัน ${fatRatio}%"></div>
            </div>
            <div style="display:flex; justify-content:space-between; font-size:10.5px; color:var(--dim);">
                <span style="color:var(--acc2); font-weight:700;">${fcIcon('drumstick')} P ${proRatio}%</span>
                <span style="color:#3b82f6; font-weight:700;">${fcIcon('wheat')} C ${carbsRatio}%</span>
                <span style="color:#10b981; font-weight:700;">${fcIcon('droplet')} F ${fatRatio}%</span>
            </div>
        </div>

        <!-- Sugar & Sodium Health Guard Monitor -->
        <div style="margin:8px 0 10px 0; display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <!-- Sugar Card -->
            <div style="background:var(--card2); border:1px solid ${sugarBorderColor}; border-radius:10px; padding:8px 10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                    <span style="font-size:11.5px; font-weight:800; color:var(--tx); display:flex; align-items:center; gap:4px;">
                        <span>${fcIcon('candy')} น้ำตาล</span>
                    </span>
                    <span style="font-size:10px; font-weight:700; color:${sugarStatusColor};">${sugarStatusText}</span>
                </div>
                <div style="display:flex; align-items:baseline; gap:4px; margin-bottom:4px;">
                    <span style="font-size:16px; font-weight:900; color:${sugar > SUGAR_TARGET ? 'var(--red)' : 'var(--tx)'};">${sugar}</span>
                    <span style="font-size:11px; color:var(--dim);">/ ${SUGAR_TARGET} g</span>
                </div>
                <div class="bar" style="height:5px; margin:0; background:var(--line);"><i style="width:${sugarPct}%; background:${sugarBarColor};"></i></div>
            </div>

            <!-- Sodium Card -->
            <div style="background:var(--card2); border:1px solid ${sodiumBorderColor}; border-radius:10px; padding:8px 10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                    <span style="font-size:11.5px; font-weight:800; color:var(--tx); display:flex; align-items:center; gap:4px;">
                        <span>${fcIcon('flask-conical')} โซเดียม</span>
                    </span>
                    <span style="font-size:10px; font-weight:700; color:${sodiumStatusColor};">${sodiumStatusText}</span>
                </div>
                <div style="display:flex; align-items:baseline; gap:4px; margin-bottom:4px;">
                    <span style="font-size:16px; font-weight:900; color:${sodium > SODIUM_TARGET ? 'var(--red)' : 'var(--tx)'};">${sodium.toLocaleString()}</span>
                    <span style="font-size:11px; color:var(--dim);">/ ${SODIUM_TARGET.toLocaleString()} mg</span>
                </div>
                <div class="bar" style="height:5px; margin:0; background:var(--line);"><i style="width:${sodiumPct}%; background:${sodiumBarColor};"></i></div>
            </div>
        </div>

        <!-- Simplified 2-Number Focus & 1-Tap Repeat Meals Bar -->
        <div style="margin-top:12px; padding:10px 12px; border-radius:12px; background:linear-gradient(135deg, #f0fdf4 0%, #eff6ff 100%); border:1px solid #bae6fd;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:7px;">
                <div style="font-size:12px; font-weight:900; color:#0f172a;">
                    ${fcIcon('target')} โฟกัสแค่ 2 เลขวันนี้: <span style="color:#0284c7;">เหลือ ${Math.max(0, effectiveCalTarget - cal).toLocaleString()} kcal</span> • <span style="color:#059669;">โปรตีนขาด ${Math.max(0, PROTEIN_TARGET - pro)}g</span>
                </div>
                <button type="button" onclick="openCopyYesterdayModal()" style="width:auto; padding:4px 10px; font-size:11px; font-weight:800; border-radius:99px; background:#0284c7; color:#fff; border:none; cursor:pointer; white-space:nowrap;">
                    ${fcIcon('copy')} ซ้ำมื้อเมื่อวาน / กินบ่อย
                </button>
            </div>
            ${typeof getRecentFrequentMeals === 'function' ? (() => {
                const freqList = getRecentFrequentMeals(4);
                if (!freqList.length) return '';
                return `<div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:2px; scrollbar-width:none;">
                    ${freqList.map((fm, fIdx) => `
                        <button type="button" onclick="quickLogFrequentMealIndex(${fIdx})" style="flex:0 0 auto; width:auto; padding:4px 9px; font-size:11px; font-weight:700; border-radius:99px; background:#fff; color:#334155; border:1px solid #cbd5e1; cursor:pointer; white-space:nowrap;" title="แตะเพื่อเพิ่ม ${fm.name} (${fm.cal} kcal • P ${fm.pro || 0}g)">
                            + ${fm.name.length > 18 ? fm.name.slice(0, 17) + '…' : fm.name} <span style="color:#059669;font-weight:800;">(${fm.pro || 0}g P)</span>
                        </button>
                    `).join('')}
                </div>`;
            })() : ''}
        </div>

        <!-- Today's Meals Timeline -->
        <div style="margin-top:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <div style="font-weight:800; font-size:13px; color:var(--tx);">${fcIcon('utensils')} รายการอาหารวันนี้ (${mealsList.length} เมนู)</div>
                <button class="btn sm" onclick="openAddMealModal()" style="width:auto; flex:0 0 auto; padding:3px 10px; font-size:11.5px; background:rgba(234,88,12,0.1); border:1px solid var(--acc); color:var(--acc); border-radius:99px; font-weight:700; cursor:pointer;">+ เพิ่มมื้อ</button>
            </div>
            ${mealsHtml}
        </div>

        <!-- Action Buttons with AI Suggester -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:12px;">
            <button class="btn sm" onclick="openAddMealModal()" style="padding:8px; font-size:12px; background:var(--acc); color:#fff; font-weight:700;">+ บันทึกมื้ออาหาร</button>
            <button class="btn sm" onclick="openAiFoodScanner()" style="padding:8px; font-size:12px; background:rgba(234,88,12,0.12); color:var(--acc); border:1px solid var(--acc); font-weight:700;">${fcIcon('camera')} สแกนอาหาร AI</button>
        </div>
        <div style="margin-top:8px;">
            <button class="btn sm" onclick="suggestNextMealAI()" style="width:100%; padding:9px; font-size:12.5px; background:linear-gradient(135deg, #ea580c, #f59e0b); color:#fff; font-weight:800; border:none; box-shadow:0 3px 12px rgba(234,88,12,0.25);">${fcIcon('bot')} AI แนะนำเมนูมื้อถัดไป (ตามโควตาที่เหลือ)</button>
        </div>`;
    }

    // 5. Render Card 6: Weekly Executive Summary Card (strictly +07:00 7-day window)
    const todayIsoWeekly = iso();
    const past7DaysWeekly = [];
    for (let i = 6; i >= 0; i--) {
        past7DaysWeekly.push(typeof addDaysThaiIso === 'function' ? addDaysThaiIso(todayIsoWeekly, -i) : todayIsoWeekly);
    }
    const weekChecks = (D.checks || []).filter(c => c && past7DaysWeekly.includes(c.d));
    const weekSessions = (D.sessions || []).filter(s => {
        const sDate = s.date || s.d || '';
        return past7DaysWeekly.includes(sDate) && s.workout_key !== 'M' && s.workout_key !== 'R';
    });
    const weekWorkoutDays = new Set(weekSessions.map(s => s.date || s.d)).size;
    
    let totalWeekCal = 0, totalWeekPro = 0, validCalDays = 0;
    weekChecks.forEach(c => {
        if (c.cal > 0) { totalWeekCal += c.cal; totalWeekPro += (c.protein || 0); validCalDays++; }
    });
    const avgWeekCal = validCalDays > 0 ? Math.round(totalWeekCal / validCalDays) : cal;
    const avgWeekPro = validCalDays > 0 ? Math.round(totalWeekPro / validCalDays) : pro;

    const weeklyEl = document.getElementById('weeklySummaryCard');
    if (weeklyEl) {
        weeklyEl.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div style="font-weight:800; font-size:13.5px; color:var(--tx); display:flex; align-items:center; gap:6px;">
                <span>${fcIcon('trending-up')} สรุปภาพรวมรอบ 7 วัน (Weekly Overview)</span>
            </div>
            <button class="btn sm" onclick="openWeeklyReportModal()" style="font-size:11px; padding:3px 8px; background:var(--acc); color:#fff; font-weight:700; border-radius:6px; cursor:pointer;">${fcIcon('bar-chart')} ดูรายงานผู้บริหาร ${fcIcon('chevron-right')}</button>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px;">
            <div style="background:var(--card); padding:8px 10px; border-radius:8px; border:1px solid var(--line);">
                <div style="color:var(--dim); font-size:11px;">${fcIcon('dumbbell')} วันฝึกในรอบ 7 วัน</div>
                <div style="font-weight:800; font-size:14px; color:var(--acc); margin-top:2px;">${weekWorkoutDays} วัน</div>
            </div>
            <div style="background:var(--card); padding:8px 10px; border-radius:8px; border:1px solid var(--line);">
                <div style="color:var(--dim); font-size:11px;">${fcIcon('zap')} แคลอรี่เฉลี่ย</div>
                <div style="font-weight:800; font-size:14px; color:var(--tx); margin-top:2px;">${avgWeekCal.toLocaleString()} kcal</div>
            </div>
        </div>
        <div style="margin-top:8px; font-size:11.5px; color:var(--dim); line-height:1.4;">
            ${fcIcon('lightbulb')} <b>คำแนะนำโค้ช:</b> ${(dynData && dynData.plateauRefeed && dynData.plateauRefeed.isRefeedActive) ? `วันนี้ระบบเปิด <b>Auto-Refeed Day (${dynData.plateauRefeed.refeedDayNum}/2)</b> ให้อัตโนมัติ เน้นทานคาร์บเชิงซ้อน (ข้าวไรซ์เบอร์รี่/มันหวาน/ข้าวโอ๊ต) ให้ถึง ${effectiveCarbsTarget}g เพื่อกระตุ้นฮอร์โมนเลปตินแก้ Plateau ครับ!` : (remPro > 50 ? 'วันนี้โปรตีนยังขาดค่อนข้างเยอะ แนะนำมื้อถัดไปเน้น อกไก่, ลาบคั่วไก่, หรือไข่ขาวต้ม' : (remCal < 200 ? 'พลังงานวันนี้ใกล้แตะเป้าแล้ว มื้อเย็นเน้นผักต้มน้ำพริกหนุ่มหรือซุปใส' : 'สัดส่วนอาหารและพลังงานอยู่ในเกณฑ์ยอดเยี่ยม รักษาความต่อเนื่องไว้ครับ!'))}
        </div>`;
    }

    // Fallback clear for dummy dailyTracker if present
    const dtDummy = document.getElementById('dailyTracker');
    if (dtDummy) dtDummy.innerHTML = '';

    const activeSched = (typeof getActiveSchedule === 'function') ? getActiveSchedule() : SCHED;
    let offs = D.schOffs || 0; const actualD = getThaiDayOfWeek(); const dow = (actualD - offs + 7) % 7, tk = activeSched[dow], t = W[tk];
    const morningM = getMorningCardioMinutesToday();
    const morningDone = morningM > 0;
    const done = D.sessions.some(s => s.date === iso() && !W[s.workout_key]?.isExtra && (s.workout_key !== 'M' || (['Z', 'R'].includes(tk) && (s.duration_sec >= 1200 || morningM >= 25))));
    const wStreak = (typeof workoutStreakInfo === 'function') ? workoutStreakInfo() : { streak: 0, todayDone: done, graceRemainingThisWeek: 1, graceUsedThisWeek: false };
    const stageInfo = (typeof getRampUpStageInfo === 'function') ? getRampUpStageInfo() : { stage: 3, active: false, shortLabel: 'โหมดปกติ' };

    // Songkran 2570 Countdown (13 April 2027)
    const songkranTargetMs = new Date('2027-04-13T00:00:00+07:00').getTime();
    const todayStartMs = new Date(iso() + 'T00:00:00+07:00').getTime();
    const daysToSongkran = Math.max(0, Math.round((songkranTargetMs - todayStartMs) / 864e5));

    let cardioNote = '';
    let startBtnTxt = `${fcIcon('play')} เริ่มออกกำลังกาย (~${estMin(tk)} นาที)`;
    const z2BaseMin = tk === 'Z' ? (stageInfo.active ? (stageInfo.stage === 1 ? 20 : (stageInfo.stage === 2 ? 25 : 32)) : 35) : 35;

    if (tk === 'Z') {
        if (morningM >= Math.min(30, z2BaseMin)) {
            if (D.forceFullCardio) {
                cardioNote = `<div style="margin-top:10px;padding:12px 14px;background:rgba(245,158,11,0.12);border-radius:12px;border:1px solid rgba(245,158,11,0.3);">
                    <div style="font-weight:700;color:#d97706;font-size:13.5px;">${fcIcon('footprints')} เช้านี้เดินลู่แล้ว ${morningM} นาที • เปิดโหมดเดินเต็มโปรแกรม</div>
                    <div style="font-size:12px;color:var(--tx);margin-top:4px;">โปรแกรมจะเปิดลู่วิ่งเต็ม ${z2BaseMin} นาทีตามความต้องการ</div>
                    <div style="margin-top:6px;"><label style="font-size:12px;color:var(--dim);display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" checked onchange="toggleForceFullCardio(this.checked)" style="width:auto;margin:0;"> ต้องการเดินเต็มโปรแกรม</label></div>
                </div>`;
                startBtnTxt = `${fcIcon('play')} เริ่มเดินลู่เต็มโปรแกรม (~${estMin(tk)} นาที)`;
            } else {
                cardioNote = `<div style="margin-top:10px;padding:12px 14px;background:rgba(16,185,129,0.12);border-radius:12px;border:1px solid rgba(16,185,129,0.3);">
                    <div style="font-weight:700;color:#059669;font-size:13.5px;display:flex;align-items:center;gap:6px;">${fcIcon('footprints')} เช้านี้เดินลู่แล้ว ${morningM} นาที (ครบเป้าหมาย Zone 2 แล้ว!)</div>
                    <div style="font-size:12.5px;color:var(--tx);margin-top:4px;line-height:1.5;">ระบบ<b>ตัดเดินลู่และเดินวอร์มออกให้อัตโนมัติ</b> ให้คุณฝึกเฉพาะ <b>Core & ยืดเหยียด</b> (~${estMin(tk)} นาที)</div>
                    <div style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(16,185,129,0.3);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                        <label style="font-size:11.5px;color:var(--dim);display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" onchange="toggleForceFullCardio(this.checked)" style="width:auto;margin:0;"> ต้องการเดินลู่เพิ่มเต็ม ${z2BaseMin} นาที</label>
                        <button class="btn sm g" onclick="markCardioDayDone('${tk}')" style="font-size:11px;padding:4px 8px;border-radius:8px;">${fcIcon('check-circle')} จบโปรแกรมวันนี้แล้ว</button>
                    </div>
                </div>`;
                startBtnTxt = `${fcIcon('play')} เริ่มฝึก Core & ยืดเหยียด (~${estMin(tk)} นาที)`;
            }
        } else if (morningM > 0) {
            const remM = Math.max(5, z2BaseMin - morningM);
            cardioNote = `<div style="margin-top:10px;padding:12px 14px;background:rgba(245,158,11,0.12);border-radius:12px;border:1px solid rgba(245,158,11,0.3);">
                <div style="font-weight:700;color:#d97706;font-size:13.5px;">${fcIcon('footprints')} เช้านี้เดินลู่แล้ว ${morningM} นาที • เหลืออีก ${remM} นาที</div>
                <div style="font-size:12px;color:var(--tx);margin-top:4px;">ระบบปรับลดเวลาเดินลู่ให้เหลือ <b>${remM} นาที</b> และตัดเดินวอร์มออกให้อัตโนมัติ</div>
            </div>`;
            startBtnTxt = `${fcIcon('play')} เริ่มเดินต่อ ${remM} นาที + Core (~${estMin(tk)} นาที)`;
        } else {
            cardioNote = `<div style="margin-top:6px;font-size:12px;color:#cbd5e1;">${fcIcon('lightbulb')} โปรแกรม Zone 2 เดินลู่ ${z2BaseMin} นาที + Core กระชับเอว</div>`;
        }
    } else if (['A', 'B', 'C'].includes(tk) && morningDone) {
        cardioNote = `<div style="margin-top:6px;font-size:12px;color:#6ee7b7;font-weight:600;display:flex;align-items:center;gap:4px;">
            ${fcIcon('footprints')} เช้านี้เดินลู่แล้ว ${morningM} นาที • ตัดเดินวอร์ม/คูลดาวน์ซ้ำออกให้อัตโนมัติ
        </div>`;
    } else if (tk === 'R' && morningDone) {
        cardioNote = `<div style="margin-top:6px;font-size:12px;color:#6ee7b7;font-weight:600;">
            ${fcIcon('footprints')} เช้านี้เดินลู่แล้ว ${morningM} นาที • เหลือเฉพาะยืดเหยียดคลายหลังเบาๆ (~${estMin(tk)} นาที)
        </div>`;
    }

    const _tsMode = (typeof getSuppMode === 'function') ? getSuppMode(todayCheck()) : 'workout';
    const isTravelOrSeminar = ['seminar', 'travel'].includes(_tsMode);
    const isOutdoorActive = (!!D.outdoorMode || isTravelOrSeminar) && (['R', 'Z', 'T'].includes(tk) || t.warm === 'lite');
    const warmTag = isOutdoorActive
        ? `<span class="tag o">${isTravelOrSeminar && !D.outdoorMode ? 'Warm-up ไร้อุปกรณ์ (ท่ายืน 4 นาที)' : 'Warm-up สวนสาธารณะ (ท่ายืน 4 นาที)'}</span>`
        : ((morningM > 0 && ['Z', 'R', 'A'].includes(tk))
            ? '<span class="tag o">Warm-up ยืดข้อต่อ (ไม่มีเดินซ้ำ)</span>'
            : `<span class="tag o"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="4.22" x2="19.78" y2="5.64"/></svg> Warm-up ${t.warm === 'full' ? '9' : '6'} นาที</span>`);
    const coolTag = isOutdoorActive
        ? `<span class="tag v">${isTravelOrSeminar && !D.outdoorMode ? 'Cool-down ไร้อุปกรณ์ (4 นาที)' : 'Cool-down สวนสาธารณะ (ม้านั่ง 4 นาที)'}</span>`
        : ((morningM > 0 && ['Z', 'R', 'A'].includes(tk))
            ? '<span class="tag v">Cool-down คลายกล้ามเนื้อ</span>'
            : '<span class="tag v"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><line x1="20" y1="16" x2="16" y2="20"/><line x1="4" y1="8" x2="8" y2="4"/><line x1="20" y1="8" x2="16" y2="4"/><line x1="4" y1="16" x2="8" y2="20"/></svg> Cool-down 8 นาที</span>');

    const outdoorSwitcherHtml = (['R', 'Z'].includes(tk) || t.warm === 'lite') ? `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-top:8px; padding:6px 10px; background:var(--card2); border-radius:10px; border:1px solid var(--line);">
            <span style="font-size:12px; font-weight:700; color:var(--tx); display:flex; align-items:center; gap:5px;">
                ${D.outdoorMode ? ' โหมดเดินสวนสาธารณะ (ท่ายืน/ม้านั่ง ไม่ใช้เสื่อ)' : ' โหมดในบ้าน (ใช้เสื่อโยคะ/พื้น)'}
            </span>
            <button class="btn sm" onclick="toggleOutdoorMode()" style="width:auto; padding:3px 9px; font-size:11px; border-radius:6px; background:${D.outdoorMode ? 'rgba(16,185,129,0.15)' : 'var(--card)'}; border:1px solid ${D.outdoorMode ? '#10b981' : 'var(--line)'}; color:${D.outdoorMode ? '#059669' : 'var(--dim)'}; cursor:pointer; font-weight:700;">
                ${D.outdoorMode ? ' สวน (เปิดอยู่)' : ' สลับเป็นสวน'}
            </button>
        </div>
    ` : '';

    const todaySuppMode = (typeof getSuppMode === 'function') ? getSuppMode(todayCheck()) : 'workout';
    const isShiftDuty = (typeof isShiftDutyToday === 'function' && isShiftDutyToday());
    const effectiveDayMode = isShiftDuty && todaySuppMode === 'workout' ? 'shift' : todaySuppMode;
    const isLinkedRestMode = ['rest', 'shift', 'seminar', 'travel'].includes(effectiveDayMode);
    const linkedModeLabels = {
        rest: ' วันพัก (Rest Day) — พักกล้ามเนื้อเป็นหลัก',
        shift: ' วันเข้าเวร — พัก/ฟื้นฟูหลังงานหนัก',
        seminar: ' วันอบรม — พัก/เดินเบาๆ (เลือกซ้อมในห้องพักได้)',
        travel: ' วันเดินทาง-เที่ยว — พัก/เดินเที่ยว (เลือกซ้อมในห้องพักได้)'
    };
    const postProc = (typeof getPostProcedureRecoveryState === 'function') ? getPostProcedureRecoveryState() : null;
    const isPostProcActive = !!(postProc && postProc.active);
    const effectiveScheduledKey = (isPostProcActive && postProc.workoutKey) ? postProc.workoutKey : tk;
    const primaryTargetKey = isLinkedRestMode ? 'R' : effectiveScheduledKey;
    const primaryTargetWorkout = W[primaryTargetKey] || t;
    const primaryBtnText = isLinkedRestMode
        ? `${fcIcon('leaf')} เดินเบาๆ / ยืดฟื้นฟู (~${estMin('R')} นาที)`
        : (isPostProcActive && postProc.phase === 'REST_STRICT'
            ? `${fcIcon('leaf')} เดินเบาๆ / พักฟื้นหลังฉีดหน้า (~${estMin('R')} นาที)`
            : (isPostProcActive && postProc.phase === 'MOBILITY_COOL_FAN'
                ? `${fcIcon('leaf')} ยืดเหยียด Mobility + เดินช้า 15–20 นาที`
                : (isPostProcActive && postProc.phase === 'MODERATE_WORKOUT'
                    ? `${fcIcon('dumbbell')} เวทเบา 70–80% ช่วงค่ำ + พัดลม (~${estMin(primaryTargetKey)} นาที)`
                    : startBtnTxt)));
    const postProcBannerHtml = isPostProcActive ? `
        <div style="margin-top:8px; padding:8px 10px; border-radius:10px; background:rgba(234,88,12,0.22); border:1px solid rgba(253,186,116,0.55); font-size:11.5px; color:#fff7ed; line-height:1.45;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <span style="font-weight:900; color:#fed7aa;">${fcIcon('shield-alert')} พักฟื้นหลังฉีดหน้า Day ${postProc.dayNum}/7 • ${postProc.phaseTitle}</span>
                <button type="button" onclick="togglePostProcedureRecovery(false)" style="background:rgba(255,255,255,0.16); border:1px solid rgba(255,255,255,0.3); color:#fff; font-size:10px; font-weight:700; padding:2px 7px; border-radius:99px; cursor:pointer;">ปิดโหมด</button>
            </div>
            <div style="margin-top:2px; font-size:11px; color:#ffedd5;">${postProc.workoutNote}</div>
        </div>
    ` : '';
    const linkedRestBannerHtml = isLinkedRestMode ? `
        <div style="margin-top:8px; padding:8px 10px; border-radius:10px; background:rgba(15,23,42,0.55); border:1px solid rgba(255,255,255,0.22); font-size:11.5px; color:#e2e8f0; line-height:1.45;">
            <div style="font-weight:800; color:#fde68a;">${linkedModeLabels[effectiveDayMode] || ' โหมดพักฟื้นตัว'}</div>
            <div style="margin-top:2px; font-size:11px; color:#cbd5e1;">เชื่อมกับหน้าวิตามินอัตโนมัติ (ตารางหลัก: ${t.n}) • อยากขยับตัวกดซ้อมไร้ดัมเบลด้านล่างได้ครับ</div>
        </div>
    ` : '';
    const quickWinBtnHtml = (!isPostProcActive || postProc.phase !== 'REST_STRICT') ? `
        <div style="margin-top:8px; display:grid; grid-template-columns:1fr 1fr; gap:8px;">
            <button type="button" class="btn sm" style="width:100%; background:rgba(255,255,255,0.14); color:#e2e8f0; border:1px solid rgba(255,255,255,0.28); border-radius:99px; font-weight:800; font-size:11.5px; padding:8px 10px;" onclick="startW('QW')">
                ${fcIcon('zap')} Quick Win 10 นาที
            </button>
            <button type="button" class="btn sm" style="width:100%; background:rgba(249,115,22,0.24); color:#fed7aa; border:1px solid rgba(251,146,60,0.5); border-radius:99px; font-weight:800; font-size:11.5px; padding:8px 10px;" onclick="startW('FB10')">
                ${fcIcon('flame')} Fat-Burn 10 นาที (ไร้ดัมเบล)
            </button>
        </div>
    ` : '';
    const hotelBtnHtml = (isLinkedRestMode ? `
        <button type="button" class="btn sm" style="margin-top:8px; width:100%; background:rgba(16,185,129,0.24); color:#a7f3d0; border:1px solid rgba(16,185,129,0.45); border-radius:99px; font-weight:800;" onclick="startW('T')">
            ${fcIcon('building')} ซ้อมไร้ดัมเบลในห้องพัก (~${estMin('T')} นาที • Full Body Bodyweight)
        </button>
    ` : '') + postProcBannerHtml + quickWinBtnHtml;

    const bgImgMap = { A: 'hero_A.jpg', B: 'hero_B.jpg', C: 'hero_C.jpg', Z: 'hero_Z.jpg', H: 'hero_H.jpg', R: 'hero_R.jpg', T: 'hero_R.jpg', QW: 'hero_A.jpg', FB10: 'hero_C.jpg' };
    const heroBgImg = bgImgMap[primaryTargetKey] || 'landing_bg.jpg';
    const mission = (typeof getActiveMissionInfo === 'function') ? getActiveMissionInfo() : {
        title: 'ภารกิจหุ่นดีรับสงกรานต์ 2570', daysLeft: daysToSongkran, curW: wkNo(), weeks: totalWeeks(), isCompleted: daysToSongkran <= 0, badgeColor: '#007aff'
    };
    const missionBg = mission.isCompleted
        ? 'linear-gradient(135deg, #064e3b 0%, #0f172a 100%)'
        : '#111827';
    document.getElementById('todayBox').innerHTML = `
    <div onclick="openProCourseSelectorModal()" style="cursor:pointer; margin-bottom:10px; padding:12px 14px; border-radius:18px; background:${missionBg}; color:#ffffff; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; box-shadow:0 4px 14px rgba(17,24,39,0.14); transition:transform 0.14s ease;" title="แตะเพื่อดูหรือเลือกคอร์สถัดไปกับเทรนเนอร์">
        <div style="display:flex; align-items:center; gap:9px; min-width:0; flex:1;">
            <span style="width:34px; height:34px; border-radius:11px; background:${mission.isCompleted ? 'rgba(52,199,89,0.22)' : 'rgba(255,255,255,0.1)'}; display:inline-flex; align-items:center; justify-content:center; color:${mission.isCompleted ? '#4ade80' : '#fbbf24'}; flex-shrink:0;">${fcIcon(mission.isCompleted ? 'award' : 'trophy', { size: 17 })}</span>
            <div style="min-width:0;">
                <div style="font-size:12.5px; font-weight:800; color:#ffffff; line-height:1.25;">${mission.title} ${mission.isCompleted ? '• จบคอร์สแล้ว!' : `• อีก ${mission.daysLeft} วัน`}</div>
                <div style="font-size:11px; color:${mission.isCompleted ? '#a7f3d0' : '#9ca3af'}; margin-top:2px;">${mission.isCompleted ? 'แตะเพื่อเลือกคอร์สต่อยอด (รักษาหุ่น / หุ่นนายแบบ / สร้างกล้าม) ›' : `สัปดาห์ ${mission.curW}/${mission.weeks} • ${stageInfo.shortLabel} • เปลี่ยนคอร์ส ›`}</div>
            </div>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span style="background:rgba(250,17,79,0.2); color:#ff6b8b; font-size:11px; font-weight:800; padding:4px 9px; border-radius:99px; display:inline-flex; align-items:center; gap:4px;" title="ขยับตัว ≥ 10 นาที นับ Streak ต่อเนื่อง">
                <span class="fc-flame-live">${fcIcon('flame', { size: 13 })}</span> ${wStreak.streak} วัน
            </span>
            <span style="background:rgba(52,199,89,0.18); color:#4ade80; font-size:10.5px; font-weight:800; padding:4px 9px; border-radius:99px;" title="หลุดได้สัปดาห์ละ 1 วันโดยที่ Streak ไม่ขาด">
                ${fcIcon('shield-check', { size: 12 })} พัก ${wStreak.graceRemainingThisWeek}/1
            </span>
        </div>
    </div>
    <div class="hw-hero-card" style="background-image:url('${heroBgImg}');">
        <div class="hw-hero-overlay"></div>
        <div class="hw-hero-content">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                <span style="background:rgba(255,255,255,0.18); backdrop-filter:blur(6px); color:#fff; font-size:11px; font-weight:800; padding:4px 10px; border-radius:99px;">วัน${DN[actualD]} • ~${estMin(primaryTargetKey)} นาที • ~${(primaryTargetKey === 'Z' && morningM >= 30 && !D.forceFullCardio) ? 140 : primaryTargetWorkout.kcal} kcal</span>
                ${(done || wStreak.todayDone) ? '<span style="background:#10b981; color:#fff; font-size:11px; font-weight:800; padding:4px 10px; border-radius:99px;"> สำเร็จวันนี้</span>' : '<span style="background:rgba(59,130,246,0.35); color:#bfdbfe; font-size:11px; font-weight:800; padding:4px 10px; border-radius:99px;">ภารกิจวันนี้</span>'}
            </div>
            <h2 style="margin:4px 0 6px; font-size:22px; font-weight:900; color:#ffffff; letter-spacing:-0.4px; display:flex; align-items:center; gap:8px;">
                <span>${isLinkedRestMode ? ' พักฟื้นฟู / Active Recovery' : `${primaryTargetWorkout.ic} ${primaryTargetWorkout.n}`}</span>
            </h2>
            <div style="margin-top:6px; display:flex; flex-wrap:wrap; gap:6px;">
                ${warmTag} ${coolTag}
                ${D.bs ? '<span class="tag b" style="background:rgba(16,185,129,0.25); color:#a7f3d0; border:none;"> เซฟหลัง McGill Big 3</span>' : ''}
            </div>
            ${outdoorSwitcherHtml}
            ${linkedRestBannerHtml}
            ${cardioNote}
            <button type="button" class="hw-cta-pill" onclick="startW('${primaryTargetKey}')">
                <span>${primaryBtnText}</span>
                <span class="hw-cta-arrow">${fcIcon('arrow-right')}</span>
            </button>
            ${hotelBtnHtml}
            <div class="g2" style="margin-top:10px;">
                <button class="btn sm" style="background:rgba(255,255,255,0.15); color:#fef08a; border:1px solid rgba(255,255,255,0.22); border-radius:99px; font-weight:700;" onclick="startMorningCardio()">${fcIcon('sunrise')} ${morningDone ? `เดินลู่เช้า (${morningM} น.) ` : 'เดินลู่เช้า Zone 2'}</button>
                <button class="btn sm" style="background:rgba(255,255,255,0.15); color:#ffffff; border:1px solid rgba(255,255,255,0.22); border-radius:99px; font-weight:700;" onclick="toggleShiftDutyMode()">${isShiftDuty ? " เข้าเวร/พัก (ON)" : " โหมดเข้าเวร"}</button>
            </div>
        </div>
    </div>`;

    // Always render weekBox in strict chronological order (Monday -> Sunday) even when D.schOffs > 0
    document.getElementById('weekBox').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(calDay => {
        const slotIdx = (calDay - (D.schOffs || 0) + 7) % 7;
        const k = activeSched[slotIdx];
        const isTodayRow = calDay === actualD;
        return `
    <div class="day ${isTodayRow ? 'today' : ''}" onclick="showW('${k}');go('prog')">
      <div class="dot">${W[k].ic}</div>
      <div style="flex:1"><h3 style="font-size:14px">${W[k].n}</h3><div class="sub">วัน${DN[calDay]} • ~${estMin(k)} นาที</div></div>
      ${isTodayRow ? '<span class="tag">วันนี้</span>' : '<span class="sub">›</span>'}</div>`;
    }).join('');

const hasShift = (D.schOffs || 0) > 0;
    document.getElementById('schCtrls').innerHTML = `
<button class="qbtn" onclick="shiftSchedule(1)" style="background:rgba(236,72,153,0.15);color:var(--acc2);border:1px solid rgba(236,72,153,0.3)"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><polygon points="13 19 22 12 13 5 13 19"/><polygon points="2 19 11 12 2 5 2 19"/></svg> เลื่อนชดเชยที่ขาด 1 วัน ${hasShift ? `(+${D.schOffs} วัน)` : ''}</button>
${hasShift ? `<button class="qbtn" onclick="resetScheduleShift()" style="background:rgba(148,163,184,0.15);color:var(--dim);border:1px solid rgba(148,163,184,0.3)"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> กลับตารางปกติ</button>` : ''}
<button class="qbtn" onclick="resetProgram()" style="background:rgba(14,165,233,0.15);color:var(--acc);border:1px solid rgba(14,165,233,0.3)"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg> รีเซ็ตโปรแกรมใหม่</button>
`;
    const verEl = document.getElementById('appVersionTxt');
    if (verEl) verEl.textContent = 'เวอร์ชัน ' + APP_VERSION + ' (PWA พร้อมใช้งาน)';

    const phases = getPhases();
    const curPh = phIdx();
    const renderPhaseCard = (p, i) => `
    <div class="card" style="${i === curPh ? 'border-color:var(--acc);margin-bottom:10px;' : 'margin-bottom:8px;'}">
      <div class="row"><h3>${p.n}</h3><span class="tag ${i === curPh ? '' : 'gr'}">${i === curPh ? 'กำลังฝึก • ' : ''}สัปดาห์ ${p.w}</span></div>
      <div class="sub" style="margin-top:6px">${p.d}</div>
      <div class="sub" style="margin-top:8px;color:var(--acc)">${fcIcon('settings')} ${p.v}</div>
      <div class="sub"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg> เป้าลด ${p.tgt}</div></div>`;
    const activePhaseHtml = phases[curPh] ? renderPhaseCard(phases[curPh], curPh) : '';
    const otherPhasesHtml = phases.map((p, i) => i === curPh ? '' : renderPhaseCard(p, i)).join('');
    document.getElementById('phaseList').innerHTML = `
        ${activePhaseHtml}
        <details class="fc-home-collapse">
            <summary class="fc-collapse-sum"><span>${fcIcon('file-text')} ดูภาพรวมโปรแกรมครบทั้ง 5 เฟส (Phase 1–5)</span><span class="sub" style="margin-left:auto;font-size:11px;font-weight:600;">แตะเพื่อกาง</span></summary>
            ${otherPhasesHtml}
        </details>`;
    document.getElementById('wSel').innerHTML = Object.keys(W).filter(k => !W[k].isExtra).map(k =>
        `<button data-w="${k}" onclick="showW('${k}')">${W[k].ic} ${W[k].n.split(' — ')[0]}</button>`).join('');

    document.getElementById('stDone').textContent = D.sessions.length;
    document.getElementById('stKcal').textContent = D.sessions.reduce((a, b) => a + (b.kcal || 0), 0).toLocaleString();
    const totalVolAll = (D.sets || []).reduce((a, b) => a + ((b.weight_kg || 0) * (b.reps || 0)), 0);
    const totalRepsAll = (D.sets || []).reduce((a, b) => a + (b.reps || 0), 0);
    const stVolEl = document.getElementById('stVol');
    if (stVolEl) stVolEl.textContent = totalVolAll.toLocaleString();
    const stRepsEl = document.getElementById('stReps');
    if (stRepsEl) stRepsEl.textContent = totalRepsAll.toLocaleString();
    const recentSessions = D.sessions.slice(-14).reverse();
    const renderLogRow = (s) => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);align-items:center;justify-content:space-between;gap:8px;">
     <div style="flex:1;min-width:0;">
       <div style="font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${W[s.workout_key] ? W[s.workout_key].ic : '•'} ${s.workout_name}</div>
       <div class="sub" style="margin-top:2px;font-size:11.5px;">${s.date.slice(5)} • ${s.kcal} kcal${s.total_volume_kg ? ` • ${fcIcon('dumbbell')} ${s.total_volume_kg.toLocaleString()} กก.` : ''}</div>
     </div>
     <button type="button" class="btn sm g" onclick="openWorkoutSummaryModal('${s.id}')" style="width:auto;flex:0 0 auto;white-space:nowrap;font-size:11px;padding:5px 10px;border-radius:8px;display:inline-flex;align-items:center;gap:4px;" title="ดูสรุป & สร้างการ์ดแชร์">
       <span>${fcIcon('camera')} การ์ดแชร์</span>
     </button>
   </div>`;
    const topLogs = recentSessions.slice(0, 5).map(renderLogRow).join('');
    const olderLogs = recentSessions.slice(5);
    const olderHtml = olderLogs.length ? `<details class="fc-home-collapse" style="margin-top:8px;margin-bottom:0;">
        <summary class="fc-collapse-sum" style="padding:8px 12px;font-size:12px;"><span>${fcIcon('file-text')} ดูประวัติเพิ่มเติมอีก ${olderLogs.length} รายการ</span></summary>
        <div>${olderLogs.map(renderLogRow).join('')}</div>
    </details>` : '';
    document.getElementById('log').innerHTML = recentSessions.length ? (topLogs + olderHtml) : '<div class="sub">ยังไม่มีบันทึก</div>';
    if (document.getElementById('aiKey')) document.getElementById('aiKey').value = D.cfg.aiKey || '';
    if (document.getElementById('aiKeyBackup')) document.getElementById('aiKeyBackup').value = D.cfg.aiKeyBackup || '';
    renderAuthUI();
    document.getElementById('localInfo').textContent = `เช็กอิน ${D.checks.length} วัน • เซสชัน ${D.sessions.length} • เซ็ตที่บันทึก ${D.sets.length}`;
    charts(); renderCheckHistory(); renderWeightProgressionUI(); renderSupplementsUI(); if (typeof renderHealthConnectStatsAnalytics === 'function') renderHealthConnectStatsAnalytics(); showW(document.querySelector('#wSel button.on')?.dataset.w || 'A'); renderChallengesAndBodyFocus();
}

let _activeBodyFocusId = 'abs';
function switchProgSubTab(tab) {
    const map = { plan: 'progTabPlan', extra: 'progTabExtra', recovery: 'progTabRecovery' };
    const btnMap = { plan: 'tabProgPlan', extra: 'tabProgExtra', recovery: 'tabProgRecovery' };
    Object.keys(map).forEach(k => {
        const panel = document.getElementById(map[k]);
        const btn = document.getElementById(btnMap[k]);
        if (panel) panel.style.display = (k === tab) ? 'block' : 'none';
        if (btn) btn.classList.toggle('active', k === tab);
    });
}
function selectBodyFocus(id) {
    _activeBodyFocusId = id;
    renderChallengesAndBodyFocus();
}

function setWeeklyDaysTarget(days) {
    const d = parseInt(days, 10);
    if (![3, 4, 5, 6].includes(d)) return;
    D.cfg = D.cfg || {};
    D.cfg.weeklyDays = d;
    if (D.cfg.bmrInfo) D.cfg.bmrInfo.weeklyDays = d;
    save();
    render();
    if (typeof autoSync === 'function') autoSync();
    if (typeof msg === 'function') msg(`${fcIcon('target')} ปรับเป้าหมายเป็น <b>${d} วัน/สัปดาห์</b> และอัปเดตตารางฝึกแล้ว`);
}

function renderChallengesAndBodyFocus() {
    const el = document.getElementById('v3ChallengesAndFocus');
    if (!el || typeof CHALLENGES === 'undefined' || typeof BODY_FOCUS_PROGRAMS === 'undefined') return;
    const chProgress = (typeof D !== 'undefined' && D.challenges) ? D.challenges : {};
    const targetDays = typeof getWeeklyDaysTarget === 'function' ? getWeeklyDaysTarget() : 5;
    const goalProfile = typeof getGoalTrainingProfile === 'function' ? getGoalTrainingProfile() : null;

    // Count unique active workout dates in the current calendar week (+07:00, including QW / FB10 / main sessions)
    const todayIsoWk = iso();
    const weekDates = new Set();
    for (let i = 0; i < 7; i++) {
        weekDates.add(typeof addDaysThaiIso === 'function' ? addDaysThaiIso(todayIsoWk, -i) : todayIsoWk);
    }
    const doneThisWeekSet = new Set();
    weekDates.forEach(ds => {
        if (typeof isActiveMovementDate === 'function') {
            if (isActiveMovementDate(ds)) doneThisWeekSet.add(ds);
        } else if ((D.sessions || []).some(s => s.date === ds && s.workout_key !== 'R')) {
            doneThisWeekSet.add(ds);
        }
    });
    const doneWeekCount = doneThisWeekSet.size;
    const weekPct = Math.min(100, Math.round((doneWeekCount / targetDays) * 100));

    const weeklyCardHtml = `
    <div class="card" style="margin-bottom:14px;border-color:rgba(14,165,233,0.35);">
        <div class="row" style="align-items:center;margin-bottom:6px;">
            <h2 style="margin:0;font-size:15.5px;">${fcIcon('target')} เป้าหมายรายสัปดาห์ & โปรแกรมตามสรีรวิทยา</h2>
            <span class="tag" style="font-weight:800;">${doneWeekCount} / ${targetDays} วัน</span>
        </div>
        <div style="height:6px;background:rgba(148,163,184,0.2);border-radius:999px;overflow:hidden;margin-bottom:10px;">
            <div style="height:100%;width:${weekPct}%;background:linear-gradient(90deg,#0284c7,#10b981);border-radius:999px;transition:width 0.3s ease;"></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <span class="sub">เลือกจำนวนวันฝึก/สัปดาห์:</span>
            <div style="display:flex;gap:6px;">
                ${[3, 4, 5, 6].map(d => {
                    const isOn = d === targetDays;
                    return `<button type="button" onclick="setWeeklyDaysTarget(${d})" style="border:1px solid ${isOn ? 'var(--acc)' : 'var(--line)'};background:${isOn ? 'var(--acc)' : 'transparent'};color:${isOn ? '#fff' : 'var(--tx)'};border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700;cursor:pointer;">${d} วัน</button>`;
                }).join('')}
            </div>
        </div>
        ${goalProfile ? `<div style="background:rgba(14,165,233,0.08);border:1px solid rgba(14,165,233,0.2);border-radius:10px;padding:9px 11px;font-size:12px;line-height:1.45;">
            <div style="font-weight:800;color:var(--acc);">${goalProfile.title}</div>
            <div class="sub" style="margin-top:2px;"> ${goalProfile.tip}</div>
        </div>` : ''}
    </div>`;

    const challengesHtml = CHALLENGES.map(c => {
        const doneDays = chProgress[c.id] || 0;
        const isCompleted = doneDays >= c.days;
        const nextDay = Math.min(doneDays + 1, c.days);
        const pct = Math.min(100, Math.round((doneDays / c.days) * 100));
        const btnLabel = isCompleted ? `${fcIcon('trophy')} ครบ ${c.days} วันแล้ว • ฝึกซ้ำ` : `${fcIcon('play')} เริ่มวันที่ ${nextDay} / ${c.days}`;
        return `
        <div style="min-width:278px;max-width:295px;flex:0 0 auto;scroll-snap-align:start;border-radius:14px;background:${c.bg};color:#fff;padding:14px;position:relative;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,0.22);display:flex;flex-direction:column;justify-content:space-between;">
            <img src="${c.img}" alt="${c.title}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:right center;pointer-events:none;">
            <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.58) 56%, rgba(15,23,42,0.12) 100%);pointer-events:none;"></div>
            <div style="position:relative;z-index:1;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
                    <span style="font-size:11px;font-weight:700;background:rgba(255,255,255,0.22);backdrop-filter:blur(4px);padding:2px 8px;border-radius:999px;">${c.tag}</span>
                    <span style="font-size:11px;font-weight:700;text-shadow:0 1px 3px rgba(0,0,0,0.6);">สำเร็จ ${doneDays}/${c.days} วัน</span>
                </div>
                <div style="font-size:16px;font-weight:800;line-height:1.25;margin-bottom:4px;padding-right:86px;text-shadow:0 1px 4px rgba(0,0,0,0.5);">${c.title}</div>
                <div style="font-size:12px;opacity:0.95;line-height:1.35;margin-bottom:10px;padding-right:86px;text-shadow:0 1px 3px rgba(0,0,0,0.5);">${c.sub}</div>
                <div style="height:5px;background:rgba(255,255,255,0.25);border-radius:999px;overflow:hidden;margin-bottom:10px;">
                    <div style="height:100%;width:${pct}%;background:#fff;border-radius:999px;transition:width 0.3s ease;"></div>
                </div>
            </div>
            <button type="button" onclick="startW('${c.wKey}')" style="position:relative;z-index:1;width:100%;border:none;border-radius:999px;background:#fff;color:#0f172a;font-weight:800;font-size:13px;padding:8px 12px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,0.22);">
                ${btnLabel}
            </button>
        </div>`;
    }).join('');

    const activeBf = BODY_FOCUS_PROGRAMS.find(b => b.id === _activeBodyFocusId) || BODY_FOCUS_PROGRAMS[0];
    const bfWorkout = W[activeBf.wKey];
    const bfItemsHtml = (bfWorkout?.items || []).map(it => {
        const effKey = typeof exOf === 'function' ? exOf(it.e) : it.e;
        const ex = EX[effKey] || EX[it.e];
        if (!ex) return '';
        const detail = it.type === 'time' ? `${it.sets || 1} × ${it.t} วินาที` : `${it.sets || 1} × ${it.r}`;
        return `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px dashed var(--line);font-size:12.5px;">
            <span>${ex.n}</span>
            <span class="sub" style="font-weight:600;white-space:nowrap;margin-left:8px;">${detail}</span>
        </div>`;
    }).join('');

    const bfTabsHtml = BODY_FOCUS_PROGRAMS.map(b => {
        const isOn = b.id === activeBf.id;
        return `<button type="button" onclick="selectBodyFocus('${b.id}')" style="flex:0 0 auto;border:1px solid ${isOn ? b.color : 'var(--line)'};background:${isOn ? b.color : 'var(--card)'};color:${isOn ? '#fff' : 'var(--tx)'};border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:700;cursor:pointer;transition:all 0.15s;">${b.label}</button>`;
    }).join('');

    const weeklyEl = document.getElementById('v3WeeklyGoalCard');
    if (weeklyEl) {
        weeklyEl.innerHTML = weeklyCardHtml;
    }

    el.innerHTML = `
    ${weeklyEl ? '' : weeklyCardHtml}
    <div class="card">
        <div class="row" style="align-items:center;margin-bottom:8px;">
            <h2 style="margin:0;">${fcIcon('trophy')} โปรแกรมเสริม & ชาเลนจ์เฉพาะจุด</h2>
            <span class="tag">ไม่กระทบตารางหลัก</span>
        </div>
        <div class="sub" style="margin-bottom:12px;">เลือกเล่นเพิ่มวันพัก/หลังเลิกงาน หรือทำต่อเนื่อง 14-30 วัน โดยนับแคลอรีและอัปเดตแผนที่กล้ามเนื้อให้อัตโนมัติ</div>

        <div style="font-size:13px;font-weight:700;margin-bottom:8px;">${fcIcon('flame')} คำท้าต่อเนื่อง (Challenges)</div>
        <div style="display:flex;gap:12px;overflow-x:auto;padding-bottom:8px;scroll-snap-type:x mandatory;">
            ${challengesHtml}
        </div>

        <div style="font-size:13px;font-weight:700;margin:14px 0 8px;">${fcIcon('target')} เน้นเฉพาะจุดแบบเร่งด่วน (10-15 นาที)</div>
        <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;">
            ${bfTabsHtml}
        </div>
        <div style="background:rgba(255,255,255,0.03);border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-top:4px;">
            <div style="position:relative;padding:16px 14px;min-height:118px;display:flex;flex-direction:column;justify-content:space-between;color:#fff;overflow:hidden;">
                ${activeBf.img ? `<img src="${activeBf.img}" alt="${activeBf.title}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:right center;pointer-events:none;">` : ''}
                <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(15,23,42,0.92) 0%, rgba(15,23,42,0.62) 55%, rgba(15,23,42,0.12) 100%);pointer-events:none;"></div>
                <div style="position:relative;z-index:1;padding-right:100px;">
                    <div style="font-weight:800;font-size:16px;text-shadow:0 1px 4px rgba(0,0,0,0.5);">${activeBf.title}</div>
                    <div style="font-size:12px;opacity:0.95;margin-top:3px;text-shadow:0 1px 3px rgba(0,0,0,0.5);">${activeBf.sub} • ${fcIcon('flame')} ~${bfWorkout?.kcal || 120} kcal</div>
                </div>
                <div style="position:relative;z-index:1;margin-top:12px;">
                    <button type="button" class="btn sm" onclick="startW('${activeBf.wKey}')" style="background:${activeBf.color};border-color:${activeBf.color};color:#fff;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,0.3);">${fcIcon('play')} เริ่มฝึกเฉพาะจุด</button>
                </div>
            </div>
            <div style="padding:10px 12px;">${bfItemsHtml}</div>
        </div>
    </div>`;
}


/* ============ PRO TRAINER BIOMETRIC EVALUATION & 10-COURSE SELECTOR (v3.5.3) ============ */
let _proCourseFilter = 'recommended';

function renderProCourseCardHtml(c, curCourseId, rankIdx) {
    const isCurrent = c.id === curCourseId;
    const isTop1 = rankIdx === 0;
    const matchColor = c.matchPct >= 88 ? '#15803d' : (c.matchPct >= 75 ? '#007aff' : '#6b7280');
    const matchBg = c.matchPct >= 88 ? 'rgba(52,199,89,0.14)' : (c.matchPct >= 75 ? 'rgba(0,122,255,0.12)' : '#f3f4f6');
    return `
    <div class="fc-pro-course-card" data-cat="${c.category || 'all'}" style="background:${isCurrent ? '#f0f7ff' : '#ffffff'}; border:1.5px solid ${isCurrent ? '#007aff' : (isTop1 ? '#34c759' : '#e5e7eb')}; border-radius:16px; padding:12px 13px; margin-bottom:9px;">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                <span style="width:34px; height:34px; border-radius:11px; background:${c.badgeColor}18; color:${c.badgeColor}; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0;">
                    ${fcIcon(c.icon || 'trophy', { size: 17 })}
                </span>
                <div style="min-width:0;">
                    <div style="font-size:13.5px; font-weight:900; color:#111827; line-height:1.25;">${c.title}</div>
                    <div style="font-size:11px; color:#6b7280; margin-top:2px;">${c.subtitle}</div>
                </div>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px; flex-shrink:0;">
                <span style="font-size:10.5px; font-weight:900; padding:2.5px 8px; border-radius:99px; background:${matchBg}; color:${matchColor}; font-variant-numeric:tabular-nums;">
                    ${c.matchPct}% Match
                </span>
                <span style="font-size:9.5px; font-weight:800; padding:2px 7px; border-radius:99px; background:${isCurrent ? '#007aff' : `${c.badgeColor}18`}; color:${isCurrent ? '#ffffff' : c.badgeColor};">
                    ${isCurrent ? 'กำลังฝึกอยู่' : (isTop1 ? '★ เทรนเนอร์แนะนำ #1' : c.badge)}
                </span>
            </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:8px; font-size:10.5px; font-weight:700; color:#374151;">
            <span style="background:#f3f4f6; padding:3px 8px; border-radius:99px;">${c.weeks} สัปดาห์</span>
            <span style="background:#f3f4f6; padding:3px 8px; border-radius:99px;">${c.weeklyDays} วัน/สัปดาห์</span>
            <span style="background:#f3f4f6; padding:3px 8px; border-radius:99px;">${c.calNote}</span>
            ${c.forceBackSafe ? '<span style="background:rgba(20,184,166,0.14); color:#0f766e; padding:3px 8px; border-radius:99px;">Back-Safe อัตโนมัติ</span>' : ''}
        </div>
        <div style="font-size:11.5px; color:#374151; line-height:1.45; margin-top:8px; background:#f8fafc; border-radius:10px; padding:7px 9px;">
            <b style="color:#111827;">วิเคราะห์จากเทรนเนอร์:</b> ${c.reason || c.trainerTip}
        </div>
        <button type="button" onclick="startNextProCourse('${c.id}')" style="margin-top:9px; width:100%; padding:9px 12px; border-radius:12px; border:none; background:${isCurrent ? '#e5e7eb' : '#111827'}; color:${isCurrent ? '#374151' : '#ffffff'}; font-size:12px; font-weight:800; cursor:pointer;">
            ${isCurrent ? 'รีเฟรชเริ่มสัปดาห์ที่ 1 คอร์สนี้ใหม่' : `เลือกเริ่มคอร์สนี้ (${c.weeks} สัปดาห์ • เก็บสถิติเดิมครบ)`}
        </button>
    </div>`;
}

function filterProCourses(cat) {
    _proCourseFilter = cat;
    const m = getActiveMissionInfo();
    const evalRes = m.evaluation || evaluateTrainerRecommendation();
    const listEl = document.getElementById('proCourseCardsMount');
    if (!listEl) return;

    const items = cat === 'recommended'
        ? evalRes.topRecommendations
        : (cat === 'all' ? evalRes.allScored : evalRes.allScored.filter(c => c.category === cat));

    listEl.innerHTML = items.map((c, idx) => renderProCourseCardHtml(c, m.courseId, cat === 'recommended' ? idx : evalRes.allScored.findIndex(x => x.id === c.id))).join('');

    document.querySelectorAll('.fc-course-filter-btn').forEach(btn => {
        const active = btn.getAttribute('data-f') === cat;
        btn.style.background = active ? '#111827' : '#f3f4f6';
        btn.style.color = active ? '#ffffff' : '#4b5563';
    });
}

function openProCourseSelectorModal() {
    if (typeof PRO_COURSES === 'undefined' || typeof getActiveMissionInfo !== 'function') return;
    _proCourseFilter = 'recommended';
    const m = getActiveMissionInfo();
    const evalRes = m.evaluation || evaluateTrainerRecommendation();
    const snap = evalRes.snapshot;
    const hist = Array.isArray(D.courseHistory) ? D.courseHistory : [];

    const signalsHtml = evalRes.signals.map(s => `
        <div style="background:${s.bg}; color:${s.tone}; border-radius:10px; padding:7px 9px; font-size:11.5px; font-weight:700; line-height:1.4;">
            • ${s.text}
        </div>
    `).join('');

    const historyHtml = hist.length > 0 ? `
        <div style="margin-bottom:10px; padding:9px 11px; border-radius:12px; background:#f8fafc; border:1px solid #e5e7eb;">
            <div style="font-size:11px; font-weight:800; color:#475569; margin-bottom:5px;">${fcIcon('award', { size: 13 })} ประวัติคอร์สที่ผ่านมา (${hist.length} รอบ)</div>
            <div style="display:flex; flex-direction:column; gap:4px;">
                ${hist.slice(-3).reverse().map(h => `
                    <div style="font-size:11px; color:#334155; display:flex; justify-content:space-between; gap:6px;">
                        <span style="font-weight:700;">• ${h.title}</span>
                        <span style="color:#64748b; white-space:nowrap;">${h.startWeight ? `${h.startWeight}→${h.endWeight} กก.` : `${h.weeks} สัปดาห์`}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    ` : '';

    const filters = [
        { id: 'recommended', label: 'แนะนำสำหรับคุณ (3)' },
        { id: 'all', label: `ทั้งหมด (${PRO_COURSES.length})` },
        { id: 'fatloss', label: 'ลดไขมัน' },
        { id: 'sculpt', label: 'หุ่นนายแบบ/กล้าม' },
        { id: 'health', label: 'สุขภาพ/ฟื้นฟู' }
    ];

    const html = `
        <div style="text-align:left; font-size:13px; max-height:75vh; overflow-y:auto; padding-right:2px;">
            <!-- Current Mission Status -->
            <div style="background:${m.isCompleted ? '#065f46' : '#111827'}; color:#ffffff; border-radius:16px; padding:12px 14px; margin-bottom:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                    <div style="font-size:11px; font-weight:700; opacity:0.85;">${m.isCompleted ? '🎉 จบคอร์สครบกำหนดแล้ว!' : 'คอร์สปัจจุบันของคุณ'}</div>
                    <span style="font-size:10.5px; font-weight:800; background:rgba(255,255,255,0.14); padding:2px 8px; border-radius:99px;">ความพร้อม ${evalRes.readinessScore}/100</span>
                </div>
                <div style="font-size:15px; font-weight:900; margin-top:3px;">${m.title}</div>
                <div style="font-size:11px; margin-top:3px; opacity:0.88;">สัปดาห์ ${m.curW}/${m.weeks} (${m.progressPct}%) • เป้าหมาย ${m.targetDateIso} ${m.daysLeft > 0 ? `(อีก ${m.daysLeft} วัน)` : '(ครบกำหนดแล้ว)'}</div>
            </div>

            <!-- Live Trainer Biometric & History Evaluation -->
            <div style="background:#ffffff; border:1px solid #e5e7eb; border-radius:16px; padding:11px 12px; margin-bottom:10px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span style="font-size:12.5px; font-weight:900; color:#111827;">${fcIcon('activity', { size: 14 })} ผลประเมินสุขภาพ & ประวัติล่าสุด</span>
                    <span style="font-size:10.5px; font-weight:800; color:#007aff;">${evalRes.readinessLabel}</span>
                </div>
                <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:6px; text-align:center; margin-bottom:8px;">
                    <div style="background:#f8fafc; border-radius:10px; padding:6px 4px;">
                        <div style="font-size:9.5px; color:#6b7280; font-weight:700;">น้ำหนัก/BMI</div>
                        <div style="font-size:12.5px; font-weight:900; color:#111827; font-variant-numeric:tabular-nums;">${snap.latestW.toFixed(1)}</div>
                        <div style="font-size:9.5px; color:#6b7280;">BMI ${snap.bmi}</div>
                    </div>
                    <div style="background:#f8fafc; border-radius:10px; padding:6px 4px;">
                        <div style="font-size:9.5px; color:#6b7280; font-weight:700;">ไขมัน / VF</div>
                        <div style="font-size:12.5px; font-weight:900; color:#111827; font-variant-numeric:tabular-nums;">${snap.bf.toFixed(1)}%</div>
                        <div style="font-size:9.5px; color:#6b7280;">VF ${snap.visceral}</div>
                    </div>
                    <div style="background:#f8fafc; border-radius:10px; padding:6px 4px;">
                        <div style="font-size:9.5px; color:#6b7280; font-weight:700;">ปวดหลัง/HRV</div>
                        <div style="font-size:12.5px; font-weight:900; color:${snap.avgPain >= 3 ? '#ef4444' : '#10b981'}; font-variant-numeric:tabular-nums;">${snap.avgPain}/10</div>
                        <div style="font-size:9.5px; color:#6b7280;">HRV ${snap.hrv}</div>
                    </div>
                    <div style="background:#f8fafc; border-radius:10px; padding:6px 4px;">
                        <div style="font-size:9.5px; color:#6b7280; font-weight:700;">ฝึก 14 วัน</div>
                        <div style="font-size:12.5px; font-weight:900; color:#007aff; font-variant-numeric:tabular-nums;">${snap.sessions14} วัน</div>
                        <div style="font-size:9.5px; color:#6b7280;">Streak ${snap.streak}</div>
                    </div>
                </div>
                <div style="display:flex; flex-direction:column; gap:5px;">
                    ${signalsHtml}
                </div>
            </div>

            ${historyHtml}

            <div style="margin-bottom:10px;">
                <label style="display:block; font-size:11px; font-weight:800; color:#4b5563; margin-bottom:4px;">ตั้งชื่อเป้าหมายเอง (ไม่บังคับ):</label>
                <input id="proCourseCustomName" type="text" placeholder="เช่น หุ่นนายแบบก่อนทริปญี่ปุ่น, ลีนรับปีใหม่..." style="width:100%; box-sizing:border-box; padding:8px 11px; border-radius:11px; border:1px solid #d1d5db; font-size:12.5px; font-weight:600; color:#111827; background:#f9fafb;">
            </div>

            <!-- Category Filter Pills -->
            <div style="display:flex; gap:6px; overflow-x:auto; padding-bottom:6px; margin-bottom:6px;">
                ${filters.map(f => `
                    <button type="button" class="fc-course-filter-btn" data-f="${f.id}" onclick="filterProCourses('${f.id}')" style="flex:0 0 auto; padding:6px 11px; border-radius:99px; border:none; font-size:11px; font-weight:800; cursor:pointer; background:${f.id === 'recommended' ? '#111827' : '#f3f4f6'}; color:${f.id === 'recommended' ? '#ffffff' : '#4b5563'};">
                        ${f.label}
                    </button>
                `).join('')}
            </div>

            <div id="proCourseCardsMount">
                ${evalRes.topRecommendations.map((c, idx) => renderProCourseCardHtml(c, m.courseId, idx)).join('')}
            </div>
        </div>
    `;
    fcAlert(html, `${fcIcon('trophy')} เทรนเนอร์ประเมิน & เลือกคอร์ส (${PRO_COURSES.length} โปรแกรม)`);
}

function startNextProCourse(courseId) {
    if (typeof getProCourseById !== 'function') return;
    const course = getProCourseById(courseId);
    const customInput = document.getElementById('proCourseCustomName');
    const customTitle = (customInput && customInput.value && customInput.value.trim()) ? customInput.value.trim() : course.title;

    // Archive current mission into D.courseHistory without deleting any sessions/weights/streaks
    const prevMission = (typeof getActiveMissionInfo === 'function') ? getActiveMissionInfo() : null;
    const latestW = (typeof getLatestValidWeight === 'function') ? getLatestValidWeight(77.0) : 77.0;
    if (prevMission && D.start) {
        if (!Array.isArray(D.courseHistory)) D.courseHistory = [];
        D.courseHistory.push({
            id: prevMission.courseId,
            title: prevMission.title,
            startDate: D.start,
            endDate: iso(),
            weeks: prevMission.weeks,
            completedWeeks: prevMission.curW,
            startWeight: (D.cfg && D.cfg.startWeight) ? Number(D.cfg.startWeight) : latestW,
            endWeight: Number(latestW)
        });
        if (D.courseHistory.length > 20) D.courseHistory = D.courseHistory.slice(-20);
    }

    // Apply new Pro Course settings seamlessly
    if (!D.cfg) D.cfg = {};
    D.start = iso();
    D.cfg.activeCourseId = course.id;
    D.cfg.missionName = customTitle;
    D.cfg.courseWeeks = course.weeks;
    D.cfg.goalType = course.goalType;
    D.cfg.weeklyDays = course.weeklyDays;
    D.cfg.rampUpMode = !!course.rampUpMode;
    D.cfg.startWeight = Number(latestW);
    if (course.forceBackSafe) {
        D.bs = true;
    }

    if (course.fixedTargetDate && course.fixedTargetDate > iso()) {
        D.cfg.missionTargetDate = course.fixedTargetDate;
    } else {
        const d = new Date(iso() + 'T00:00:00+07:00');
        d.setDate(d.getDate() + (course.weeks * 7));
        D.cfg.missionTargetDate = iso(d);
    }

    if (D.cfg.bmrInfo) {
        D.cfg.bmrInfo.goalType = course.goalType;
    }

    if (typeof applyDynamicDailyTargets === 'function') {
        applyDynamicDailyTargets();
    }
    save();
    if (typeof fcClose === 'function') fcClose(true);
    render();
    if (typeof msg === 'function') {
        msg(`${fcIcon('trophy')} เริ่มคอร์สใหม่: ${customTitle} (${course.weeks} สัปดาห์ • ปรับแคลอรี่และตารางฝึกแล้ว)`);
    }
}

// FitCoach v3.0 Render Hook: automatically refresh modular v3 widgets after core render()
const _origRenderV2 = render;
let _localAiBooted = false;
render = function() {
    _origRenderV2();
    if (typeof renderV3AllWidgets === 'function') {
        try { renderV3AllWidgets(); } catch (err) { console.warn('v3 widget render warning:', err); }
    }
    if (typeof renderLocalAiHomeCard === 'function') {
        try { renderLocalAiHomeCard(); } catch (err) { console.warn('Local AI card warning:', err); }
    }
    if (!_localAiBooted && typeof initLocalAiNotifications === 'function') {
        _localAiBooted = true;
        try { initLocalAiNotifications(); } catch (err) {}
    }
};

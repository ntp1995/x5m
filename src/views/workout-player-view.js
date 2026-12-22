/* FitCoach v3.0 — Guided Workout Player, Thai Voice Coach & Weight Progression */
/* ============ PLAYER ============ */
let ST = [], idx = 0, left = 0, up = 0, tick = null, playing = false, curK = '', t0 = 0, lock = null;
let stepDeadlineMs = 0, stepElapsedBaseSec = 0, stepResumedAtMs = 0, pausedTotalMs = 0, pauseStartedAtMs = 0, _lastAnnouncedLeft = -1, _isFinishing = false;

function acquireWakeLock() {
    try {
        if (lock && lock.release) { lock.release().catch(() => {}); lock = null; }
        if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
            navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => {});
        }
    } catch (e) {}
}

function releaseWakeLock() {
    try {
        if (lock && lock.release) { lock.release().catch(() => {}); }
    } catch (e) {}
    lock = null;
}

function pausePlayerIfRunning() {
    const pl = document.getElementById('pl');
    if (!pl || !pl.classList.contains('on') || !playing) return false;
    const s = ST[idx];
    if (s && !(s.k === 'work' && s.type === 'reps')) {
        left = Math.max(0, Math.ceil((stepDeadlineMs - Date.now()) / 1000));
        const mainBtn = document.getElementById('plMain');
        if (mainBtn) mainBtn.textContent = 'เล่นต่อ';
    } else if (s) {
        stepElapsedBaseSec = up;
    }
    playing = false;
    pauseStartedAtMs = Date.now();
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    document.querySelectorAll('#plFig video').forEach(v => v.pause());
    paint();
    return true;
}

function resumePlayerFromPause() {
    if (playing) return;
    if (pauseStartedAtMs > 0) {
        pausedTotalMs += Math.max(0, Date.now() - pauseStartedAtMs);
        pauseStartedAtMs = 0;
    }
    const s = ST[idx];
    stepDeadlineMs = Date.now() + Math.max(0, left) * 1000;
    stepResumedAtMs = Date.now();
    playing = true;
    if (s && !(s.k === 'work' && s.type === 'reps')) {
        const mainBtn = document.getElementById('plMain');
        if (mainBtn) mainBtn.textContent = 'หยุดชั่วคราว';
    }
    document.querySelectorAll('#plFig video').forEach(v => v.play().catch(() => {}));
    paint();
}

document.addEventListener('visibilitychange', () => {
    const pl = document.getElementById('pl');
    if (document.visibilityState === 'visible' && pl && pl.classList.contains('on')) {
        acquireWakeLock();
        if (playing) paint();
    }
});

function buildSteps(k) {
    const items = fullItems(k), out = [];
    items.forEach((it, ii) => {
        const e = EX[it.e];
        if (!e) return;
        const last = ii === items.length - 1;
        for (let s = 1; s <= (it.sets || 1); s++) {
            (e.side ? ['ขวา', 'ซ้าย'] : [null]).forEach((sd, si) => {
                out.push({
                    k: 'work', ph: it.ph, e: it.e, side: sd, name: e.n + (sd ? ' — ข้าง' + sd : ''), type: it.type, dur: it.t || 0,
                    tgt: it.type === 'time' ? fmt(it.t) : it.r, set: s, sets: it.sets || 1, log: it.log
                });
                if (sd && si === 0) out.push({ k: 'rest', ph: it.ph, dur: 15, name: 'สลับข้าง', next: e.n });
            });
            if (s < (it.sets || 1)) out.push({ k: 'rest', ph: it.ph, dur: it.rest || 45, name: 'พักระหว่างเซ็ต', next: e.n });
        }
        const nextEx = !last && items[ii + 1] ? EX[items[ii + 1].e] : null;
        if (!last && (it.after || 0) > 0 && nextEx) out.push({ k: 'rest', ph: it.ph, dur: it.after, name: 'พักก่อนท่าถัดไป', next: nextEx.n });
    });
    return out;
}
function startW(k) {
    if (!W[k]) return;
    curK = k; ST = buildSteps(k); idx = 0; t0 = Date.now();
    pausedTotalMs = 0; pauseStartedAtMs = 0; _isFinishing = false; _sid = '';
    document.getElementById('pl').classList.add('on');
    document.body.classList.add('workout-running');
    updateVoiceCoachBtn();
    adjustPlayerLayout();
    acquireWakeLock();
    playing = true;
    loadStep();
    run();
}
const PHL = { warm: ['WARM-UP', 'var(--warn)'], main: ['ส่วนหลัก', 'var(--acc)'], cool: ['COOL-DOWN', 'var(--vio)'] };

/* ============ ORIENTATION ADAPTER ============ */
function adjustPlayerLayout() {
    const isLandscape = window.innerWidth > window.innerHeight;
    const pl = document.getElementById('pl');
    if (pl) {
        pl.classList.toggle('landscape', isLandscape);
    }
    const fig = document.getElementById('plFig');
    const leftPane = document.getElementById('plLandLeft');
    const bodyPane = document.getElementById('plPortBody');
    if (!fig || !leftPane || !bodyPane) return;

    let moved = false;
    if (isLandscape) {
        if (fig.parentElement !== leftPane) {
            leftPane.appendChild(fig);
            moved = true;
        }
    } else {
        if (fig.parentElement !== bodyPane) {
            const target = document.getElementById('plTarget');
            if (target) {
                bodyPane.insertBefore(fig, target);
            } else {
                bodyPane.appendChild(fig);
            }
            moved = true;
        }
    }
    if (moved && typeof playing !== 'undefined' && playing) {
        const vid = fig.querySelector('video');
        if (vid && vid.paused) {
            vid.play().catch(() => {});
        }
    }
}
window.addEventListener('resize', adjustPlayerLayout);
window.addEventListener('orientationchange', adjustPlayerLayout);

function parseRepsTarget(tgt) {
    if (!tgt) return { num: '–', unit: '' };
    const str = String(tgt).trim();
    const m = str.match(/^(\d+(?:-\d+)?)\s*(.*)$/);
    if (m) {
        return {
            num: m[1],
            unit: m[2] || 'ครั้ง'
        };
    }
    return { num: str, unit: '' };
}


/* ============ THAI VOICE COACH ENGINE (Web Speech API) ============ */
let thaiVoiceSelected = null;
function initThaiVoice() {
    if (!('speechSynthesis' in window)) return;
    const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        thaiVoiceSelected = voices.find(v => v.lang === 'th-TH' || v.lang.startsWith('th')) || null;
    };
    updateVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
    }
}
initThaiVoice();

function speakCoach(text) {
    if (!text || (D.cfg && D.cfg.voiceCoach === false) || !('speechSynthesis' in window)) return;
    try {
        // Wake up Web Audio subsystem on iOS/iPadOS
        try {
            ac = ac || new (window.AudioContext || window.webkitAudioContext)();
            if (ac.state === 'suspended') ac.resume().catch(() => {});
        } catch (e) {}

        window.speechSynthesis.cancel(); // Stop prior utterance
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'th-TH';
        u.rate = 1.0; // Natural, clear pace
        u.pitch = 1.0;
        u.volume = 1.0; // Max hardware volume
        if (thaiVoiceSelected) u.voice = thaiVoiceSelected;
        window.speechSynthesis.speak(u);
    } catch (e) {
        console.log('Speech error:', e);
    }
}

function testAudioVolume() {
    beep(880, 150, 'triangle', 0.95);
    setTimeout(() => {
        speakCoach('ทดสอบระดับเสียงเตือนและความดังโค้ช ระดับหนึ่งร้อยเปอร์เซ็นต์ครับ');
    }, 250);
}

function toggleVoiceCoach() {
    if (!D.cfg) D.cfg = {};
    D.cfg.voiceCoach = D.cfg.voiceCoach === false ? true : false;
    save();
    updateVoiceCoachBtn();
    if (D.cfg.voiceCoach) {
        speakCoach('เปิดเสียงโค้ชแล้วครับ');
    } else {
        msg('ปิดเสียงโค้ชแล้ว');
    }
}

function updateVoiceCoachBtn() {
    const btn = document.getElementById('plVoiceBtn');
    if (btn) {
        const on = !D.cfg || D.cfg.voiceCoach !== false;
        btn.innerHTML = fcIcon(on ? 'volume-2' : 'volume-x');
        btn.style.opacity = on ? '1' : '0.55';
        btn.title = on ? 'เสียงโค้ช: เปิดอยู่ (แตะเพื่อปิด)' : 'เสียงโค้ช: ปิดอยู่ (แตะเพื่อเปิด)';
    }
}

function adjustLiveSetWeight(delta, ev) {
    if (ev) ev.stopPropagation();
    const s = ST[idx];
    if (!s) return;
    const curKg = s.actKg != null ? s.actKg : (getExerciseWeightInfo(s.e).kg || 6);
    const newKg = Math.max(0, Math.min(60, curKg + delta));
    s.actKg = newKg;
    const disp = document.getElementById('liveWeightDisplay');
    if (disp) disp.textContent = newKg + ' kg';
    // Save to exercise custom weight preference
    if (!D.cfg.weights) D.cfg.weights = {};
    D.cfg.weights[s.e] = newKg;
    save();
    beep(980, 50);
}

function loadStep(delaySpeechMs = 0) {
    const s = ST[idx]; if (!s) return finishW();
    left = s.dur || 0; up = 0; _lastAnnouncedLeft = -1;
    stepDeadlineMs = Date.now() + left * 1000;
    stepElapsedBaseSec = 0;
    stepResumedAtMs = Date.now();
    const isW = s.k === 'work', rest = !isW, col = PHL[s.ph][1];
    const pl = document.getElementById('pl');
    if (pl) pl.classList.toggle('is-rest', rest);

    // Phase Tag
    const tg = document.getElementById('plPhase');
    tg.textContent = PHL[s.ph][0];
    tg.className = 'tag ' + (s.ph === 'warm' ? 'o' : s.ph === 'cool' ? 'v' : '');

    // Step Counter: Exclude rest steps from total exercises count
    const totalWork = ST.filter(x => x.k === 'work').length;
    const currentWorkIdx = ST.slice(0, idx + 1).filter(x => x.k === 'work').length;
    if (isW) {
        document.getElementById('plProg').textContent = `ท่าที่ ${currentWorkIdx}/${totalWork}`;
    } else {
        const nextWorkIdx = currentWorkIdx + 1;
        document.getElementById('plProg').textContent = nextWorkIdx <= totalWork 
            ? `พักผ่อน (เตรียมท่า ${nextWorkIdx}/${totalWork})` 
            : `พักผ่อน`;
    }

    const e = isW ? EX[s.e] : null;
    document.getElementById('plEx').textContent = s.name;

    // Thai Voice Coach announcement with comprehensive cues and reps
    if (isW) {
        const speechParts = [];
        // 1. Exercise Name & Set Number
        const setTxt = s.sets > 1 ? (' เซ็ตที่ ' + s.set + ' จาก ' + s.sets + ' เซ็ต') : '';
        speechParts.push('ท่าต่อไป ' + s.name + setTxt);

        // 2. Goal: Reps + Equipment Weight or Duration
        if (s.type === 'reps') {
            const wInfo = getExerciseWeightInfo(s.e);
            const weightKg = s.actKg != null ? s.actKg : wInfo.kg;
            let targetText = 'เป้าหมาย ' + s.tgt;
            if (weightKg && weightKg > 0) {
                targetText += ' ใช้น้ำหนัก ' + weightKg + ' กิโลกรัม';
            }
            speechParts.push(targetText);
        } else if (s.dur) {
            const mins = Math.floor(s.dur / 60);
            const secs = s.dur % 60;
            let timeStr = 'ทำต่อเนื่อง ';
            if (mins > 0 && secs > 0) timeStr += mins + ' นาที ' + secs + ' วินาที';
            else if (mins > 0) timeStr += mins + ' นาที';
            else timeStr += secs + ' วินาที';
            speechParts.push(timeStr);
        }

        // 3. Technique Cues from the bottom box (keep concise on short <=25s intervals so TTS finishes cleanly)
        if (e && e.cue && e.cue.length && (s.type === 'reps' || !s.dur || s.dur > 25)) {
            const cleanCues = e.cue.slice(0, s.dur && s.dur <= 35 ? 2 : 4).map(c => c.replace(/[*#]/g, '').trim()).filter(Boolean);
            if (cleanCues.length) {
                speechParts.push('เทคนิคท่า: ' + cleanCues.join('. '));
            }
        }

        const fullSpeech = speechParts.join('. ');
        if (delaySpeechMs > 0) setTimeout(() => { if (playing && ST[idx] === s) speakCoach(fullSpeech); }, delaySpeechMs);
        else speakCoach(fullSpeech);
    } else {
        const nextWork = ST.slice(idx + 1).find(x => x.k === 'work');
        const nextName = nextWork ? nextWork.name : (s.next || '');
        const restSpeech = 'พักผ่อน ' + s.dur + ' วินาที ท่าต่อไปคือ ' + nextName;
        if (delaySpeechMs > 0) setTimeout(() => { if (playing && ST[idx] === s) speakCoach(restSpeech); }, delaySpeechMs);
        else speakCoach(restSpeech);
    }

    // Ring Mode & Display (Big, bold reps without overflowing or overlapping)
    const C = 678.6;
    if (isW && s.type === 'reps') {
        const repInfo = parseRepsTarget(s.tgt);
        document.getElementById('plMode').textContent = 'เป้าหมาย';
        document.getElementById('plMode').style.color = 'var(--acc)';
        document.getElementById('plTime').className = 'tim is-reps';
        document.getElementById('plTime').innerHTML = `<span class="rep-num">${repInfo.num}</span><span class="rep-unit">${repInfo.unit}</span>`;
        const setTxt = s.sets > 1 ? `เซ็ต ${s.set}/${s.sets}` : '';
        document.getElementById('plSet').innerHTML = `${setTxt ? `${setTxt} • ` : ''}<span style="color:var(--tx);font-weight:700;">${fcIcon('timer')} 00:00</span>`;
        document.getElementById('arc').setAttribute('stroke', col);
        document.getElementById('arc').style.strokeDashoffset = 0;
    } else if (isW) {
        document.getElementById('plMode').textContent = 'ทำต่อเนื่อง';
        document.getElementById('plMode').style.color = col;
        document.getElementById('plTime').className = 'tim';
        document.getElementById('plTime').textContent = fmt(left);
        document.getElementById('plSet').textContent = s.sets > 1 ? `เซ็ต ${s.set}/${s.sets}` : '';
        document.getElementById('arc').setAttribute('stroke', col);
        document.getElementById('arc').style.strokeDashoffset = C * (1 - (s.dur ? left / s.dur : 0));
    } else {
        document.getElementById('plMode').textContent = 'พักฟื้นตัว';
        document.getElementById('plMode').style.color = 'var(--dim)';
        document.getElementById('plTime').className = 'tim';
        document.getElementById('plTime').textContent = fmt(left);
        document.getElementById('plSet').textContent = 'นับถอยหลัง';
        document.getElementById('arc').setAttribute('stroke', '#4b5768');
        document.getElementById('arc').style.strokeDashoffset = C * (1 - (s.dur ? left / s.dur : 0));
    }

    // Target Pill: Large, prominent reps + equipment weight badge
    const targetEl = document.getElementById('plTarget');
    if (isW) {
        const wInfo = getExerciseWeightInfo(s.e);
        const eqDisplay = wInfo.label || (e && e.eq) || '';
        const eqText = eqDisplay ? ` • ${fcIcon('dumbbell')} <span style="color:var(--tx);font-weight:700;">${eqDisplay}</span>` : '';

        // Progressive Overload Coach Badge
        const pIdx = phIdx();
        const baseKg = (PHASE_WEIGHTS[s.e] && PHASE_WEIGHTS[s.e][pIdx] != null) ? PHASE_WEIGHTS[s.e][pIdx] : null;
        const isMcGillProtected = (D && D.bs) || (typeof todayCheck === 'function' && todayCheck()?.pain > 2);
        let coachHintHtml = '';
        if (baseKg != null) {
            if (isMcGillProtected && ['rdl', 'swing', 'goblet'].includes(s.e)) {
                coachHintHtml = `<div style="font-size:11px; font-weight:800; color:#0284c7; background:#e0f2fe; padding:2px 8px; border-radius:99px; margin-top:5px; display:inline-flex; align-items:center; gap:4px; border:1px solid #bae6fd;">${fcIcon('shield-check')} McGill Shield: เซฟหลัง โฟกัสฟอร์ม</div>`;
            } else if (wInfo.isCustom && wInfo.kg > baseKg) {
                coachHintHtml = `<div style="font-size:11px; font-weight:800; color:#ea580c; background:#fff7ed; padding:2px 8px; border-radius:99px; margin-top:5px; display:inline-flex; align-items:center; gap:4px; border:1px solid #fdba74;">${fcIcon('flame')} โค้ช Overload: +${wInfo.kg - baseKg}kg (เหนือเกณฑ์ Phase ${pIdx + 1})</div>`;
            } else {
                coachHintHtml = `<div style="font-size:11px; font-weight:800; color:#059669; background:#ecfdf5; padding:2px 8px; border-radius:99px; margin-top:5px; display:inline-flex; align-items:center; gap:4px; border:1px solid #a7f3d0;">${fcIcon('zap')} โค้ชแนะนำ: Phase ${pIdx + 1} (${baseKg} กก.)</div>`;
            }
        }

        if (s.type === 'reps') {
            s.actKg = s.actKg != null ? s.actKg : wInfo.kg;
            const weightStepper = (s.actKg != null) ? `
                <span style="display:inline-flex; align-items:center; gap:4px; margin-left:6px; background:rgba(0,0,0,0.06); padding:2px 6px; border-radius:8px;">
                    <button onclick="adjustLiveSetWeight(-1, event)" style="background:none; border:none; color:var(--acc); font-weight:900; font-size:14px; cursor:pointer; padding:0 3px;">−</button>
                    <span id="liveWeightDisplay" style="font-weight:800; color:var(--tx); font-size:12px;">${s.actKg} kg</span>
                    <button onclick="adjustLiveSetWeight(1, event)" style="background:none; border:none; color:var(--acc); font-weight:900; font-size:14px; cursor:pointer; padding:0 3px;">+</button>
                </span>` : eqText;

            targetEl.innerHTML = `<span class="pl-target-pill">${fcIcon('target')} <strong style="font-size:1.15em;">${s.tgt}</strong>${weightStepper}</span>${coachHintHtml ? '<br>' + coachHintHtml : ''}`;
        } else {
            targetEl.innerHTML = `<span class="pl-target-pill">${fcIcon('timer')} <strong style="font-size:1.15em;">${fmt(s.dur)}</strong>${eqText}</span>${coachHintHtml ? '<br>' + coachHintHtml : ''}`;
        }
        targetEl.style.display = 'block';
    } else {
        targetEl.innerHTML = '';
        targetEl.style.display = 'none';
    }

    // Media: Exclusive rendering (always apply single-media so WebP/GIF/video fills player cleanly)
    const figEl = document.getElementById('plFig');
    if (isW && e) {
        figEl.innerHTML = fig(s.e, 150);
        figEl.className = (figClass(s.e) + ' single-media').trim();
        figEl.style.display = 'flex';
        document.querySelectorAll('#plFig video').forEach(v => { v.muted = true; v.play().catch(()=>{}); });
    } else {
        figEl.innerHTML = '';
        figEl.style.display = 'none';
    }
    // Preload next 2 upcoming exercises' animated WebP in background for 0ms instant transitions
    try {
        if (typeof Image !== 'undefined' && typeof getVideoUrl === 'function') {
            window._fcPreloadedMedia = window._fcPreloadedMedia || new Set();
            const upcoming = ST.slice(idx + 1).filter(x => x && x.k === 'work' && x.e).slice(0, 2);
            upcoming.forEach(u => {
                const url = getVideoUrl(u.e) || (EX[u.e] && EX[u.e].img);
                if (url && !window._fcPreloadedMedia.has(url)) {
                    window._fcPreloadedMedia.add(url);
                    const im = new Image();
                    im.src = encodeURI(url);
                }
            });
        }
    } catch (pe) {}

    // Form Cues: High contrast, readable 15px font card
    const cueEl = document.getElementById('plCue');
    if (isW && e && e.cue && e.cue.length) {
        cueEl.innerHTML = e.cue.map(c => '<li>' + c + '</li>').join('');
        cueEl.style.display = 'block';
    } else {
        cueEl.innerHTML = '';
        cueEl.style.display = 'none';
    }

    // Video Sample Modal button
    const yt = document.getElementById('plYt');
    yt.style.display = (isW && e) ? 'inline-block' : 'none';
    if (isW && e) {
        yt.onclick = function(ev) { if (ev) ev.preventDefault(); showExModal(s.e); };
    }

    // Rest Screen: Preview of Next Exercise with Image/Thumbnail & Set Progress
    const restPreviewEl = document.getElementById('plRestPreview');
    if (restPreviewEl) {
        if (rest) {
            const nextWork = ST.slice(idx + 1).find(x => x.k === 'work');
            if (nextWork) {
                const nextE = nextWork.e;
                const nextExObj = EX[nextE] || {};
                const nextSetsRem = nextWork.sets - nextWork.set + 1;
                const nextWInfo = getExerciseWeightInfo(nextE); const nextEq = nextWInfo.label || nextExObj.eq || '';
                const nextCue = (nextExObj.cue && nextExObj.cue[0]) ? nextExObj.cue[0] : '';
                const vidUrl = getVideoUrl(nextE);
                const safeVidUrl = vidUrl ? encodeURI(vidUrl) : '';
                const safeImgUrl = nextExObj.img ? encodeURI(nextExObj.img) : '';
                const mediaHtml = vidUrl
                    ? (/\.(gif|webp)(\?.*)?$/i.test(vidUrl) ? `<img src="${safeVidUrl}" class="rest-thumb-media" />` : `<video src="${safeVidUrl}" poster="${safeImgUrl}" preload="auto" autoplay loop muted playsinline class="rest-thumb-media"></video>`)
                    : (nextExObj.img ? `<img src="${safeImgUrl}" alt="${nextWork.name}" class="rest-thumb-media" />` : '');

                restPreviewEl.innerHTML = `
                    <div class="rest-preview-card">
                        <div class="rest-header-row">
                            <span class="rest-badge-step">ท่าถัดไป</span>
                            <span class="rest-badge-set">${nextWork.sets > 1 ? `เซ็ตที่ ${nextWork.set} / ${nextWork.sets}` : '1 เซ็ต'}</span>
                            <span class="rest-badge-remain ${nextSetsRem === 1 ? 'last-set' : ''}">${nextSetsRem === 1 ? ' เซ็ตสุดท้าย!' : `เหลืออีก ${nextSetsRem} เซ็ต`}</span>
                        </div>
                        <div class="rest-card-content">
                            <div class="rest-media-box" onclick="showExModal('${nextE}')" title="แตะเพื่อดูวิธีเล่นแบบละเอียด">
                                ${mediaHtml}
                                <div class="rest-media-zoom">${fcIcon('search')} ขยาย</div>
                            </div>
                            <div class="rest-info-box">
                                <div class="rest-ex-title">${nextWork.name}</div>
                                <div class="rest-target-line">${fcIcon('target')} เป้าหมาย: <span class="rest-val-highlight">${nextWork.tgt}</span></div>
                                ${nextEq ? `<div class="rest-eq-line">${fcIcon('dumbbell')} อุปกรณ์: <span class="rest-val-highlight">${nextEq}</span></div>` : ''}
                                ${nextCue ? `<div class="rest-cue-hint">${fcIcon('lightbulb')} <span>${nextCue}</span></div>` : ''}
                            </div>
                        </div>
                    </div>
                `;
                restPreviewEl.style.display = 'block';
            } else {
                restPreviewEl.innerHTML = `
                    <div class="rest-preview-card" style="text-align:center;padding:16px;">
                        <div style="font-size:26px;margin-bottom:6px;">${fcIcon('flag')}</div>
                        <div style="font-weight:800;font-size:16px;color:var(--ok);">จบครบทุกท่าของการฝึกวันนี้แล้ว!</div>
                        <div style="font-size:13px;color:var(--dim);margin-top:4px;">พักฟื้นตัวตามสบาย แล้วกดเสร็จสิ้นเพื่อบันทึกผล</div>
                    </div>
                `;
                restPreviewEl.style.display = 'block';
            }
        } else {
            restPreviewEl.innerHTML = '';
            restPreviewEl.style.display = 'none';
        }
    }

    const nx = ST[idx + 1];
    document.getElementById('plNext').innerHTML = nx ? 'ถัดไป: ' + (nx.k === 'rest' ? 'พัก ' + nx.dur + ' วิ' + (nx.next ? ' → ' + nx.next : '') : nx.name) : '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg> ท่าสุดท้าย!';
    document.getElementById('plAdd').style.display = rest ? 'block' : 'none';
    document.getElementById('plMain').textContent = (isW && s.type === 'reps') ? ' เสร็จเซ็ตนี้' : 'หยุดชั่วคราว';
    paint();
}
function paint() {
    const s = ST[idx], C = 678.6;
    if (!s) return;
    if (s.k === 'work' && s.type === 'reps') {
        const setTxt = s.sets > 1 ? `เซ็ต ${s.set}/${s.sets}` : '';
        document.getElementById('plSet').innerHTML = `${setTxt ? `${setTxt} • ` : ''}<span style="color:var(--tx);font-weight:700;">${fcIcon('timer')} ${fmt(up)}</span>`;
        document.getElementById('arc').style.strokeDashoffset = 0;
    } else {
        document.getElementById('plTime').textContent = fmt(left);
        document.getElementById('arc').style.strokeDashoffset = C * (1 - (s.dur ? left / s.dur : 0));
        document.getElementById('plTime').className = 'tim' + (left <= 3 && left > 0 && s.dur && s.k !== 'reps' ? ' beat' : '');
    }
}
function run() {
    clearInterval(tick);
    tick = setInterval(() => {
        if (!playing) return;
        const s = ST[idx];
        if (!s) return;
        if (s.k === 'work' && s.type === 'reps') {
            up = stepElapsedBaseSec + Math.max(0, Math.floor((Date.now() - stepResumedAtMs) / 1000));
            paint();
            return;
        }
        const newLeft = Math.max(0, Math.ceil((stepDeadlineMs - Date.now()) / 1000));
        if (newLeft === _lastAnnouncedLeft) return;
        _lastAnnouncedLeft = newLeft;
        left = newLeft;

        // Feature 3: Mid-Set Voice Coach & Form Reminders (spaced so cues never cut each other off)
        if (D.cfg?.voiceCoach !== false && D.cfg?.voiceMidSet !== false && s.k === 'work' && s.dur) {
            const elapsed = s.dur - left;

            if (elapsed === 16 && s.dur >= 35) {
                const eKey = (s.e || '').toLowerCase();
                const eName = (s.name || '').toLowerCase();
                if (eKey.includes('plank') || eKey.includes('dog') || eKey.includes('curl') || eKey.includes('deadbug') || eKey.includes('bridge') || eName.includes('แพลงก์') || eName.includes('เบิร์ดด็อก')) {
                    speakCoach('เกร็งแกนกลางลำตัว หลังตรง หายใจสม่ำเสมอนะครับ');
                } else if (eKey.includes('walk') || eKey.includes('z2') || eKey.includes('hiit') || eName.includes('เดิน')) {
                    speakCoach('ยืดอก เปิดหัวไหล่ แกว่งแขนเป็นจังหวะครับ');
                } else if (eKey.includes('squat') || eKey.includes('lunge') || eName.includes('สควอท')) {
                    speakCoach('อกผาย ทิ้งสะโพกไปด้านหลัง น้ำหนักลงเต็มฝ่าเท้าครับ');
                }
            } else if (s.dur >= 55 && left === Math.floor(s.dur / 2)) {
                speakCoach('ผ่านไปครึ่งทางแล้วครับ รักษาฟอร์มและจังหวะหายใจไว้');
            } else if (s.dur >= 90 && left === 60) {
                speakCoach('เหลืออีกหนึ่งนาทีสุดท้าย รีดพลังออกมาครับ');
            }
        }

        if (left === 3) {
            if (D.cfg?.voiceCoach !== false) speakCoach('สาม');
            else beep(880, 120, 'triangle', 0.95);
        } else if (left === 2) {
            if (D.cfg?.voiceCoach !== false) speakCoach('สอง');
            else beep(880, 120, 'triangle', 0.95);
        } else if (left === 1) {
            if (D.cfg?.voiceCoach !== false) speakCoach('หนึ่ง');
            else beep(880, 120, 'triangle', 0.95);
        }
        if (left <= 0) {
            beep(1320, 300, 'square', 0.95);
            nextStep(0, 320);
            return;
        }
        paint();
    }, 350);
}
async function togglePlay() {
    const s = ST[idx];
    if (!s) return;
    if (s.k === 'work' && s.type === 'reps') {
        await logSet(s);
        nextStep(1);
        return;
    }
    if (playing) {
        pausePlayerIfRunning();
    } else {
        resumePlayerFromPause();
    }
}
function defaultWeightOf(eKey) {
    const e = EX[eKey];
    if (!e || !e.eq) return null;
    // Always return per-hand weight (matching PHASE_WEIGHTS semantics; getExerciseWeightInfo handles isPair * 2)
    const mPair = e.eq.match(/(\d+(?:\.\d+)?)\s*กก\.\s*[×x]\s*2/i);
    if (mPair) return parseFloat(mPair[1]);
    const mSingle = e.eq.match(/(\d+(?:\.\d+)?)\s*กก\./i);
    if (mSingle) return parseFloat(mSingle[1]);
    if (e.eq.includes('ดัมเบล 1 ตัว')) return 6;
    if (e.eq.includes('ดัมเบล')) return 6;
    return null;
}
async function logSet(s) {
    if (!s) return;
    const wInfo = getExerciseWeightInfo(s.e);
    if (!s.log && wInfo.kg == null) return;
    const historyList = (D.sets || []).filter(st => st.exercise_key === s.e && st.weight_kg != null);
    const historyW = historyList.length ? historyList[historyList.length - 1].weight_kg : null;
    const defW = s.actKg != null ? s.actKg : (wInfo.kg != null ? wInfo.kg : (historyW != null ? historyW : defaultWeightOf(s.e)));
    const defReps = parseInt(s.tgt, 10) || 12;
    const eqHint = wInfo.label ? ` • ${fcIcon('dumbbell')} ${wInfo.label}` : (EX[s.e]?.eq ? ` • ${fcIcon('dumbbell')} ${EX[s.e].eq}` : '');
    
    const promptMsg = `บันทึก: ${s.name} (เซ็ต ${s.set}/${s.sets})\nเป้าหมาย: ${s.tgt}${eqHint}\n\nใส่น้ำหนักต่อข้าง (กก.) หรือ "น้ำหนัก x ครั้ง" เช่น "${defW != null ? defW : 6} x ${defReps}"`;
    const inputVal = await fcPrompt(promptMsg, defW != null ? `${defW}` : '', fcIcon('dumbbell') + ' บันทึกน้ำหนัก & จำนวนครั้ง');
    if (inputVal === null) return;
    
    let w = defW != null ? Number(defW) : null, r = defReps;
    const str = String(inputVal).trim();
    if (str !== '') {
        const parts = str.split(/[xX*@,\s]+/);
        const p0 = parseFloat(parts[0]);
        if (Number.isFinite(p0) && p0 >= 0) w = p0;
        if (parts.length >= 2) {
            const p1 = parseInt(parts[1], 10);
            if (Number.isFinite(p1) && p1 > 0) r = p1;
        }
    }
    s.actKg = w;

    const setId = curSid() + '|' + s.e + '|' + s.set + (s.side ? '|' + s.side : '');
    const effLoadKg = (w != null && wInfo.isPair) ? (w * 2) : w;
    const rec = {
        id: setId,
        session_id: curSid(),
        date: iso(),
        code: D.cfg.code || 'local',
        exercise_key: s.e,
        exercise_name: s.name || EX[s.e]?.n || s.e,
        side: s.side || null,
        set_no: s.set,
        weight_kg: w,
        effective_weight_kg: effLoadKg,
        is_pair: !!wInfo.isPair,
        reps: r,
        seconds: null
    };
    D.sets = D.sets || [];
    const exIdx = D.sets.findIndex(x => x && x.id === setId);
    if (exIdx >= 0) D.sets[exIdx] = rec;
    else D.sets.push(rec);
    save();
}
let _sid = ''; function curSid() { return _sid || (_sid = (D.cfg.code || 'local') + '|' + iso() + '|' + curK + '|' + Date.now()) }
function nextStep(m, delaySpeechMs = 0) {
    if (m) beep(1046, 120);
    idx++;
    if (idx >= ST.length) {
        finishW();
    } else {
        if (pauseStartedAtMs > 0) {
            pausedTotalMs += Math.max(0, Date.now() - pauseStartedAtMs);
            pauseStartedAtMs = 0;
        }
        playing = true;
        loadStep(delaySpeechMs); // loadStep sets #plMain accurately ('เสร็จเซ็ตนี้' for reps, 'หยุดชั่วคราว' for timed)
    }
}
function prevStep() {
    if (idx > 0) {
        idx--;
        if (pauseStartedAtMs > 0) {
            pausedTotalMs += Math.max(0, Date.now() - pauseStartedAtMs);
            pauseStartedAtMs = 0;
        }
        playing = true;
        loadStep();
    }
}
function addTime() { left += 20; if (ST[idx]) ST[idx].dur += 20; stepDeadlineMs += 20000; paint() }
async function quitW() {
    const wasPlaying = playing;
    pausePlayerIfRunning();
    const completedWork = ST.slice(0, idx).filter(x => x && x.k === 'work').length;
    const totalWork = Math.max(1, ST.filter(x => x && x.k === 'work').length);

    if (completedWork > 0 && typeof fcChoice === 'function') {
        const pct = Math.max(5, Math.round((completedWork / totalWork) * 100));
        const choice = await fcChoice(
            fcIcon('pause-circle') + ' หยุดการฝึกก่อนจบ?',
            `คุณทำไปแล้ว <b>${completedWork}/${totalWork} ท่า (${pct}%)</b> • เลือกวิธีจัดการเซสชันนี้:`,
            [
                { id: 'partial', label: fcIcon('check-circle') + ` บันทึกเท่าที่ฝึกจริง (${pct}%)`, sub: 'เก็บสถิติ แคลอรี่ตามสัดส่วน และนับ Streak หากฝึก ≥ 10 นาที' },
                { id: 'discard', label: fcIcon('trash-2') + ' ออกโดยไม่บันทึกเซสชันนี้', sub: 'ล้างเซ็ตที่ค้างอยู่และกลับหน้าหลัก' }
            ]
        );
        if (!choice) {
            if (wasPlaying) resumePlayerFromPause();
            return;
        }
        if (choice === 'partial') {
            await finishW(completedWork / totalWork);
            return;
        }
    } else {
        const ok = await fcConfirm('ออกจากการฝึก? ความคืบหน้าจะไม่ถูกบันทึก');
        if (!ok) {
            if (wasPlaying) resumePlayerFromPause();
            return;
        }
    }

    // Discard cleanly: remove orphaned D.sets logged under _sid
    clearInterval(tick);
    if (_sid && Array.isArray(D.sets)) {
        const beforeLen = D.sets.length;
        D.sets = D.sets.filter(st => st && st.session_id !== _sid);
        if (D.sets.length !== beforeLen) save();
    }
    _sid = '';
    playing = false;
    ST = [];
    idx = 0;
    releaseWakeLock();
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
    document.querySelectorAll('#plFig video').forEach(v => v.pause());
    document.getElementById('pl').classList.remove('on');
    document.body.classList.remove('workout-running');
}
async function finishW(completionRatio = 1) {
    if (_isFinishing) return;
    _isFinishing = true;
    try {
        clearInterval(tick);
        if (pauseStartedAtMs > 0) {
            pausedTotalMs += Math.max(0, Date.now() - pauseStartedAtMs);
            pauseStartedAtMs = 0;
        }
        playing = false;
        try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) {}
        document.querySelectorAll('#plFig video').forEach(v => v.pause());
        document.getElementById('pl').classList.remove('on');
        document.body.classList.remove('workout-running');
        releaseWakeLock();

        const sid = curSid();
        const dur = Math.max(1, Math.round((Date.now() - t0 - pausedTotalMs) / 1000));
        const sessionSets = (D.sets || []).filter(st => st && st.session_id === sid);
        const totalVol = sessionSets.reduce((sum, st) => {
            const load = st.effective_weight_kg != null ? st.effective_weight_kg : (st.weight_kg || 0);
            return sum + (load * (st.reps || 0));
        }, 0);
        const totalReps = sessionSets.reduce((sum, st) => sum + (st.reps || 0), 0);

        const ratio = Math.max(0.1, Math.min(1, Number(completionRatio) || 1));
        let estKcal = Math.round((W[curK]?.kcal || 250) * ratio);
        if (totalVol > 0) {
            const volKcal = Math.round(totalVol * 0.035);
            estKcal = Math.max(estKcal, Math.round(estKcal * 0.85 + volKcal));
        }

        const wName = (W[curK]?.n || 'Workout') + (ratio < 0.99 ? ` (${Math.round(ratio * 100)}%)` : '');
        D.sessions = D.sessions || [];
        D.sessions.push({
            id: sid, code: D.cfg.code || 'local', date: iso(), workout_key: curK, workout_name: wName,
            duration_sec: dur, kcal: estKcal, total_volume_kg: totalVol, total_reps: totalReps,
            rpe: 7, back_safe: !!D.bs, pain_after: 0,
            partial_ratio: ratio
        });

        let challengeNote = '';
        const chId = W[curK]?.challengeId;
        if (chId && ratio >= 0.75) {
            D.challenges = D.challenges || {};
            D.challengeLastDates = D.challengeLastDates || {};
            const todayStr = iso();
            const chMeta = typeof CHALLENGES !== 'undefined' ? CHALLENGES.find(c => c.id === chId) : null;
            const maxDays = chMeta ? chMeta.days : 30;
            if (D.challengeLastDates[chId] !== todayStr) {
                const curVal = (D.challenges[chId] >= maxDays) ? 0 : (D.challenges[chId] || 0);
                const nextVal = Math.min(maxDays, curVal + 1);
                D.challenges[chId] = nextVal;
                D.challengeLastDates[chId] = todayStr;
                challengeNote = `\n${fcIcon('trophy')} ชาเลนจ์คืบหน้า: วันที่ ${nextVal}/${maxDays}`;
            }
        }

        _sid = '';
        ST = [];
        idx = 0;
        save(); render(); autoSync();
        beep(660, 150); setTimeout(() => beep(880, 150), 160); setTimeout(() => beep(1320, 300), 320);

        // Prefer sleek 1-screen Post-Workout Summary Modal (with 1-tap RPE & McGill Pain selectors!)
        const summaryModalEl = document.getElementById('fcWorkoutSummaryModal');
        if (summaryModalEl && typeof openWorkoutSummaryModal === 'function') {
            openWorkoutSummaryModal(sid);
        } else {
            const volSummary = totalVol > 0 ? `\n${fcIcon('dumbbell')} ยกสะสมรวม (Volume): ${totalVol.toLocaleString()} กก. (${totalReps} ครั้ง)` : '';
            await fcAlert(fcIcon('trophy') + ' จบ ' + wName + '!\n' + fcIcon('timer') + ' ใช้เวลา ' + fmt(dur) + ' • ' + fcIcon('flame') + ' ~' + estKcal + ' kcal' + volSummary + challengeNote + '\n\n' + fcIcon('utensils') + ' ดื่มเวย์/โปรตีน 30-40 g ภายใน 90 นาที');
        }
    } finally {
        _isFinishing = false;
    }
}
let ac;
function beep(f, d, type = 'triangle', vol = 0.95) {
    try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f, ac.currentTime);
        // Crisp linear attack, full punch hold, clean exponential ramp release
        g.gain.setValueAtTime(0.001, ac.currentTime);
        g.gain.linearRampToValueAtTime(vol, ac.currentTime + 0.012);
        g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (d / 1000));
        o.connect(g);
        g.connect(ac.destination);
        o.start(ac.currentTime);
        o.stop(ac.currentTime + (d / 1000) + 0.05);
    } catch (e) { }
    if (navigator.vibrate) navigator.vibrate(60);
}



/* ============ WEIGHT PROGRESSION & EVALUATION HELPERS ============ */
async function evaluateWorkoutWeights(workoutKey, painLevel) {
    if (painLevel >= 5) {
        await fcAlert(`${fcIcon('alert-triangle')} ระบบตรวจพบระดับปวดหลัง (${painLevel}/10)\n\nระบบแนะนำให้เปิด "โหมดหลังปลอดภัย" หรือลดน้ำหนักลง 20-30% ในครั้งถัดไป เพื่อให้กระดูกสันหลังและกล้ามเนื้อพยุงหลังได้ฟื้นตัวเต็มที่`);
        D.cfg.weightFeedback = D.cfg.weightFeedback || {};
        D.cfg.weightFeedback[workoutKey] = { date: iso(), status: 'pain_deload' };
        return 'pain_deload';
    }

    const choice = await fcChoice(
        ' ประเมินน้ำหนักอุปกรณ์ที่ใช้',
        `น้ำหนักที่ใช้ใน <b>${W[workoutKey]?.n || 'การฝึกวันนี้'}</b> ไหวจริงไหม? รู้สึกอย่างไรเพื่อปรับโปรแกรมให้เหมาะสมในครั้งถัดไป:`,
        [
            { id: 'light', label: fcIcon('check-circle') + ' เบาไป / ยกได้สบายมาก', sub: 'แนะนำปรับเพิ่มน้ำหนัก (+1 ถึง +2 กก.) ในครั้งถัดไป' },
            { id: 'ok', label: fcIcon('info') + ' พอดี / ท้าทายกำลังดี', sub: 'น้ำหนักเหมาะสมมาก ยึดตามโปรแกรมประจำสัปดาห์' },
            { id: 'heavy', label: fcIcon('alert-triangle') + ' หนักเกินไป / ฟอร์มเริ่มหลุด', sub: 'แนะนำปรับลดน้ำหนัก (-1 ถึง -2 กก.) ในครั้งถัดไปเพื่อเซฟฟอร์ม' }
        ]
    );

    if (!choice) return null;
    D.cfg.weightFeedback = D.cfg.weightFeedback || {};
    D.cfg.weights = D.cfg.weights || {};

    if (choice === 'light') {
        const adjust = await fcConfirm('ต้องการให้ระบบปรับเพิ่มน้ำหนัก (+2 กก.) สำหรับท่าหลักในเซสชันนี้อัตโนมัติเลยไหม?\n(สามารถปรับแต่งเองได้ในแท็บโปรแกรม)', fcIcon('zap') + ' ปรับเพิ่มน้ำหนักก้าวหน้า');
        if (adjust) {
            const changed = autoAdjustWorkoutWeights(workoutKey, +2);
            await fcAlert(`${fcIcon('trending-up')} ปรับเพิ่มน้ำหนัก (+2 กก.) เรียบร้อยแล้ว:\n\n• ${changed.join('\n• ')}\n\nในครั้งถัดไประบบจะแนะนำน้ำหนักใหม่นี้โดยอัตโนมัติ`);
        }
    } else if (choice === 'heavy') {
        const adjust = await fcConfirm('ต้องการให้ระบบปรับลดน้ำหนัก (-2 กก.) เพื่อเซฟฟอร์มและหลังในเซสชันถัดไปไหม?\n(สามารถปรับแต่งเองได้ในแท็บโปรแกรม)', fcIcon('shield-check') + ' ปรับลดน้ำหนักเซฟหลัง');
        if (adjust) {
            const changed = autoAdjustWorkoutWeights(workoutKey, -2);
            await fcAlert(`${fcIcon('sliders')} ปรับลดน้ำหนัก (-2 กก.) เรียบร้อยแล้ว:\n\n• ${changed.join('\n• ')}\n\nในครั้งถัดไประบบจะใช้น้ำหนักที่ปรับลดนี้เพื่อฟื้นฟูฟอร์ม`);
        }
    }

    D.cfg.weightFeedback[workoutKey] = { date: iso(), status: choice };
    save();
    return choice;
}

function autoAdjustWorkoutWeights(workoutKey, delta) {
    D.cfg.weights = D.cfg.weights || {};
    const items = fullItems(workoutKey);
    const touched = [];
    const isBackPain = (typeof todayCheck === 'function' && todayCheck()?.pain > 2) || (D && D.bs);

    items.forEach(it => {
        if (it.ph === 'main' && PHASE_WEIGHTS[it.e]) {
            // McGill Lower Back Shield: Don't increase weights on spinal loading lifts if back pain is present
            if (delta > 0 && isBackPain && ['rdl', 'swing', 'goblet'].includes(it.e)) {
                return;
            }
            const curWInfo = getExerciseWeightInfo(it.e);
            if (curWInfo.kg != null) {
                // Compound: delta (+2/-2), Isolation: half delta (+1/-1)
                const step = ['curl', 'lat'].includes(it.e) ? (delta > 0 ? 1 : -1) : delta;
                const newKg = Math.max(1, curWInfo.kg + step);
                D.cfg.weights[it.e] = newKg;
                touched.push(`${EX[it.e].n}: ${newKg} กก.`);
            }
        }
    });
    save(); render(); autoSync();
    return touched;
}

function applySmartOverload(delta) {
    D.cfg.weights = D.cfg.weights || {};
    const keys = Object.keys(PHASE_WEIGHTS);
    const isBackPain = (typeof todayCheck === 'function' && todayCheck()?.pain > 2) || (D && D.bs);
    const touched = [];

    keys.forEach(k => {
        if (delta > 0 && isBackPain && ['rdl', 'swing', 'goblet'].includes(k)) {
            return;
        }
        const curWInfo = getExerciseWeightInfo(k);
        if (curWInfo.kg != null) {
            const step = ['curl', 'lat'].includes(k) ? (delta > 0 ? 1 : -1) : delta;
            const newKg = Math.max(1, curWInfo.kg + step);
            D.cfg.weights[k] = newKg;
            touched.push(`${EX[k]?.n || k}: ${newKg} กก.`);
        }
    });
    save(); render(); autoSync();
    if (typeof msg === 'function') {
        msg(delta > 0 ? `${fcIcon('flame')} Overload สำเร็จ (+2 กก. ท่าหลัก / +1 กก. ท่าเล็ก)` : `${fcIcon('shield-check')} Deload เซฟฟอร์มและหลังเรียบร้อย (-2 กก.)`);
    }
    return touched;
}

function applyPhaseProgressionWeights(phaseIndex) {
    const pIdx = (phaseIndex != null) ? phaseIndex : phIdx();
    D.cfg.weights = D.cfg.weights || {};
    const keys = Object.keys(PHASE_WEIGHTS);
    keys.forEach(k => {
        if (PHASE_WEIGHTS[k] && PHASE_WEIGHTS[k][pIdx] != null) {
            D.cfg.weights[k] = PHASE_WEIGHTS[k][pIdx];
        }
    });
    save(); render(); autoSync();
    if (typeof msg === 'function') {
        msg(`${fcIcon('check-circle')} อัปเดตน้ำหนักทุกท่าตามเกณฑ์มาตรฐาน Phase ${pIdx + 1} เรียบร้อยแล้ว`);
    }
}

function adjustSingleExerciseWeight(k, delta) {
    const curWInfo = getExerciseWeightInfo(k);
    if (!curWInfo || curWInfo.kg == null) return;
    const newKg = Math.max(1, curWInfo.kg + delta);
    D.cfg.weights = D.cfg.weights || {};
    D.cfg.weights[k] = newKg;
    save(); render(); autoSync();
    if (typeof msg === 'function') {
        msg(`${fcIcon('dumbbell')} ${EX[k]?.n || k}: ${newKg} กก.`);
    }
}

async function editExerciseWeight(k) {
    const e = EX[k]; if (!e) return;
    const pIdx = phIdx();
    const baseKg = (PHASE_WEIGHTS[k] && PHASE_WEIGHTS[k][pIdx] != null) ? PHASE_WEIGHTS[k][pIdx] : (defaultWeightOf(k) || 10);
    const wInfo = getExerciseWeightInfo(k);
    const unitLabel = wInfo.isPair ? 'กก. ต่อข้าง (ดัมเบลคู่)' : 'กก.';
    const res = await fcPrompt(
        `กำหนดน้ำหนักสำหรับ ${e.n} (${unitLabel})\n\n• ค่ามาตรฐานโปรแกรม Phase ${pIdx + 1}: ${baseKg} กก.\n• ปัจจุบันของคุณ: ${wInfo.kg} กก.\n(ใส่ตัวเลขน้ำหนัก หรือกดตกลงโดยเว้นว่างเพื่อคืนค่าตามโปรแกรม)`,
        String(wInfo.kg),
        ' ปรับน้ำหนักอุปกรณ์เฉพาะตัว'
    );
    if (res === null) return;
    const val = parseFloat(res);
    if (isNaN(val) || val <= 0) {
        resetExerciseWeight(k);
        return;
    }
    D.cfg.weights = D.cfg.weights || {};
    D.cfg.weights[k] = val;
    save(); render(); autoSync();
    await fcAlert(`${fcIcon('check-circle')} บันทึกน้ำหนัก ${e.n} เป็น ${val} ${unitLabel} เรียบร้อยแล้ว!`);
}

function resetExerciseWeight(k) {
    if (D.cfg && D.cfg.weights && D.cfg.weights[k] != null) {
        delete D.cfg.weights[k];
        save(); render(); autoSync();
        msg(`${fcIcon('rotate-ccw')} คืนค่าน้ำหนัก ${EX[k]?.n || k} ตามโปรแกรมมาตรฐานแล้ว`);
    }
}

async function resetAllWeightsToProgram() {
    if (await fcConfirm('ต้องการรีเซ็ตน้ำหนักอุปกรณ์ทุกท่ากลับไปใช้ค่ามาตรฐานตามโปรแกรม 5 เฟสหรือไม่?', fcIcon('refresh-cw') + ' คืนค่าน้ำหนักมาตรฐาน')) {
        if (D.cfg) D.cfg.weights = {};
        save(); render(); autoSync();
        await fcAlert(fcIcon('rotate-ccw') + ' รีเซ็ตน้ำหนักทุกท่ากลับเป็นค่ามาตรฐานตามสัปดาห์และเฟสของโปรแกรมแล้ว');
    }
}

function showWeightTableModal() {
    const currentPhaseIdx = phIdx();
    const phases = getPhases();
    
    let html = `
        <div style="font-size:13px;color:var(--dim);margin-bottom:12px;line-height:1.5;">
            โปรแกรมแบ่งความหนักเป็น 5 เฟสเพื่อสร้างกล้ามเนื้อและลดไขมันอย่างต่อเนื่อง (Progressive Overload)
        </div>
        <div style="overflow-x:auto;margin-top:8px;">
            <table style="width:100%;font-size:12px;text-align:center;border-collapse:collapse;min-width:480px;">
                <thead>
                    <tr style="border-bottom:2px solid var(--line);color:var(--dim);">
                        <th style="text-align:left;padding:8px 6px;">ท่าออกกำลังกาย</th>
                        ${phases.map((p, i) => `<th style="padding:8px 6px;${i === currentPhaseIdx ? 'color:var(--acc);font-weight:800;background:rgba(242,78,30,0.12);border-radius:6px 6px 0 0;' : ''}">P${i+1}<br><span style="font-size:10px;font-weight:normal;">สัปดาห์ ${p.w}</span></th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${Object.keys(PHASE_WEIGHTS).map(k => {
                        const e = EX[k];
                        const isPair = getExerciseWeightInfo(k).isPair;
                        return `<tr style="border-bottom:1px solid var(--line);">
                            <td style="text-align:left;padding:8px 6px;font-weight:700;">${e ? e.n : k}</td>
                            ${PHASE_WEIGHTS[k].map((w, i) => `
                                <td style="padding:8px 6px;${i === currentPhaseIdx ? 'font-weight:800;color:var(--acc);background:rgba(242,78,30,0.12);' : 'color:var(--tx);'}">
                                    ${w} กก.${isPair ? '×2' : ''}
                                </td>
                            `).join('')}
                        </tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>
        <div style="margin-top:14px;font-size:12px;color:var(--dim);line-height:1.4;">
            ${fcIcon('lightbulb')} <b>คอลัมน์สีส้ม:</b> คือเฟสปัจจุบันของคุณ คุณสามารถแตะปุ่ม "${fcIcon('pencil')} ปรับ" ในแต่ละท่าเพื่อปรับแต่งน้ำหนักตามความพร้อมได้ทุกเวลา
        </div>
    `;

    fcAlert(html);
}

function renderWeightProgressionUI() {
    const container = document.getElementById('weightProgressionList');
    if (!container) return;
    const pIdx = phIdx();
    const curPhase = getPhases()[pIdx] || {};
    const phaseLabel = document.getElementById('weightProgPhaseLabel');
    if (phaseLabel) {
        phaseLabel.textContent = `สัปดาห์ที่ ${wkNo()}/${totalWeeks()} • Phase ${pIdx + 1} (${curPhase.n?.split(' · ')[1] || 'Progressive'})`;
    }

    const isBackPain = (typeof todayCheck === 'function' && todayCheck()?.pain > 2) || (D && D.bs);

    // Progressive Overload Coach Strategy Card
    const coachCardHtml = `
        <div style="background:linear-gradient(135deg, #1e293b 0%, #0f172a 100%); color:#fff; border-radius:14px; padding:14px; margin-bottom:12px; box-shadow:0 4px 14px rgba(15,23,42,0.18);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px;">
                <div>
                    <div style="font-size:11px; font-weight:800; color:#38bdf8; text-transform:uppercase; letter-spacing:0.5px;">${fcIcon('dumbbell')} PROGRESSIVE OVERLOAD COACH</div>
                    <div style="font-size:15px; font-weight:900; color:#fff; margin-top:2px;">
                        สัปดาห์ที่ ${wkNo()} · ${curPhase.n || 'Phase ' + (pIdx + 1)}
                    </div>
                </div>
                <span style="font-size:10.5px; font-weight:800; background:rgba(255,255,255,0.12); color:#cbd5e1; padding:3px 8px; border-radius:99px; border:1px solid rgba(255,255,255,0.2);">
                    เป้าหมาย: ${curPhase.tgt || '-1.5 กก.'}
                </span>
            </div>

            <div style="font-size:12px; color:#cbd5e1; line-height:1.45; margin-bottom:10px;">
                ${curPhase.d || 'เน้นการปรับตัวและเรียนรู้ฟอร์ม'} <br>
                <span style="color:#f97316; font-weight:700;">${fcIcon('zap')} รูปแบบ: ${curPhase.v || 'พัก 60 วิ'}</span>
            </div>

            <!-- McGill Back Shield Status -->
            <div style="background:rgba(255,255,255,0.06); border-radius:10px; padding:8px 10px; margin-bottom:10px; border:1px solid rgba(255,255,255,0.1); font-size:11.5px;">
                ${isBackPain 
                    ? '<span style="color:#38bdf8; font-weight:800;"> McGill Back Shield: เปิดใช้งาน (ตรวจพบอาการตึง/ปวดหลัง)</span><div style="color:#94a3b8; font-size:10.5px; margin-top:2px;">ระบบจะล็อคน้ำหนักท่า RDL / Swing ไม่ให้เพิ่มอัตโนมัติ เพื่อเซฟหมอนรองกระดูกและข้อต่อ</div>' 
                    : '<span style="color:#34d399; font-weight:800;"> หลังแข็งแรงสมบูรณ์ (McGill Shield Ready)</span><div style="color:#94a3b8; font-size:10.5px; margin-top:2px;">กล้ามเนื้อแกนกลางพร้อมรับแรงโหลด ท่า Compound สามารถเพิ่มน้ำหนักทีละ +2 กก. ได้อย่างปลอดภัย</div>'}
            </div>

            <!-- 1-Tap Coach Action Buttons -->
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
                <button type="button" class="btn sm" onclick="applyPhaseProgressionWeights()" style="padding:7px 4px; font-size:10.5px; font-weight:800; background:rgba(56,189,248,0.18); border:1px solid #38bdf8; color:#38bdf8; border-radius:8px; cursor:pointer;" title="ตั้งค่าน้ำหนักทุกท่าตามเกณฑ์มาตรฐาน Phase ปัจจุบัน">
                    ${fcIcon('zap')} ตาม Phase ${pIdx + 1}
                </button>
                <button type="button" class="btn sm" onclick="applySmartOverload(2)" style="padding:7px 4px; font-size:10.5px; font-weight:800; background:rgba(249,115,22,0.18); border:1px solid #f97316; color:#f97316; border-radius:8px; cursor:pointer;" title="เพิ่มน้ำหนักก้าวหน้า +2 กก. ท่าหลัก (+1 กก. ท่าเล็ก)">
                    ${fcIcon('flame')} Overload +2kg
                </button>
                <button type="button" class="btn sm" onclick="applySmartOverload(-2)" style="padding:7px 4px; font-size:10.5px; font-weight:800; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.2); color:#e2e8f0; border-radius:8px; cursor:pointer;" title="ปรับลดน้ำหนักลง 2 กก. เพื่อเน้นฟอร์มและลดความล้า">
                    ${fcIcon('shield-check')} Deload -2kg
                </button>
            </div>
        </div>
    `;

    // Grouping: Compound vs Isolation
    const compoundKeys = ['incline_bench', 'bench', 'goblet', 'rdl', 'bss', 'press', 'row', 'csrow', 'pullover', 'thrust', 'thruster', 'swing'];
    const isolationKeys = ['curl', 'lat'];

    function renderGroupHtml(title, subtitle, keysArr) {
        let itemsHtml = '';
        keysArr.forEach(k => {
            const e = EX[k];
            if (!e) return;
            const baseKg = PHASE_WEIGHTS[k] ? PHASE_WEIGHTS[k][pIdx] : null;
            const wInfo = getExerciseWeightInfo(k);
            const isCustom = wInfo.isCustom;
            const isHigher = isCustom && baseKg != null && wInfo.kg > baseKg;
            const isLower = isCustom && baseKg != null && wInfo.kg < baseKg;

            let tagHtml = `<span class="tag gr" style="font-size:9.5px; padding:1px 6px;">ตาม Phase ${pIdx + 1}</span>`;
            if (isHigher) tagHtml = `<span style="font-size:9.5px; padding:1px 6px; font-weight:800; background:#fff7ed; color:#ea580c; border:1px solid #fdba74; border-radius:6px;">${fcIcon('flame')} Overload (+${wInfo.kg - baseKg}kg)</span>`;
            else if (isLower) tagHtml = `<span style="font-size:9.5px; padding:1px 6px; font-weight:800; background:#f0fdf4; color:#059669; border:1px solid #bbf7d0; border-radius:6px;">${fcIcon('shield-check')} เซฟฟอร์ม (-${baseKg - wInfo.kg}kg)</span>`;

            itemsHtml += `
                <div style="background:var(--card2); border:1px solid var(--line); border-radius:12px; padding:10px 12px; margin-bottom:8px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
                    <div style="flex:1; min-width:0;">
                        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                            <strong style="font-size:13.5px; color:var(--tx);">${e.n}</strong>
                            ${tagHtml}
                        </div>
                        <div style="font-size:11.5px; color:var(--dim); margin-top:2px;">
                            เกณฑ์มาตรฐาน P${pIdx + 1}: <b>${baseKg != null ? baseKg : '-'} กก.</b> • กำลังใช้: <span style="color:var(--acc); font-weight:800;">${wInfo.label}</span>
                        </div>
                    </div>

                    <!-- 1-Tap Stepper & Actions -->
                    <div style="display:flex; align-items:center; gap:5px; flex-shrink:0;">
                        <div style="display:inline-flex; align-items:center; background:var(--card); border:1px solid var(--line); border-radius:8px; padding:2px;">
                            <button type="button" onclick="adjustSingleExerciseWeight('${k}', -1)" style="border:none; background:transparent; color:var(--tx); font-weight:800; font-size:13px; padding:3px 6px; cursor:pointer;" title="ลด 1 กก.">−</button>
                            <span style="font-size:11.5px; font-weight:800; color:var(--acc); padding:0 3px; min-width:26px; text-align:center;">${wInfo.kg || 0}</span>
                            <button type="button" onclick="adjustSingleExerciseWeight('${k}', 1)" style="border:none; background:transparent; color:var(--tx); font-weight:800; font-size:13px; padding:3px 6px; cursor:pointer;" title="เพิ่ม 1 กก.">+</button>
                        </div>
                        <button class="btn sm" onclick="editExerciseWeight('${k}')" style="padding:5px 8px; font-size:11.5px;" title="พิมพ์ค่าน้ำหนักเอง">${fcIcon('pencil')}</button>
                        ${isCustom ? `<button class="btn sm g" onclick="resetExerciseWeight('${k}')" style="padding:5px 7px; font-size:11.5px;" title="คืนค่ามาตรฐานตามโปรแกรม">${fcIcon('refresh-cw')}</button>` : ''}
                    </div>
                </div>
            `;
        });
        return `
            <div style="margin-top:10px; margin-bottom:14px;">
                <div style="font-size:12.5px; font-weight:800; color:var(--tx); margin-bottom:2px;">${title}</div>
                <div style="font-size:11px; color:var(--dim); margin-bottom:8px;">${subtitle}</div>
                ${itemsHtml}
            </div>
        `;
    }

    const compoundSection = renderGroupHtml(' ท่าหลักลำตัว & ขา (Compound Movements)', 'ท่าหลักหลายข้อต่อ ก้าวหน้าอย่างปลอดภัยทีละ +2 กก.', compoundKeys);
    const isolationSection = renderGroupHtml(' ท่าเฉพาะจุด (Arm & Shoulder Isolation)', 'ท่ากล้ามเนื้อมัดเล็ก ก้าวหน้าอย่างระมัดระวังทีละ +1 กก.', isolationKeys);

    container.innerHTML = coachCardHtml + compoundSection + isolationSection;
}

window.adjustSingleExerciseWeight = adjustSingleExerciseWeight;
window.applySmartOverload = applySmartOverload;
window.applyPhaseProgressionWeights = applyPhaseProgressionWeights;


/* ============================================================================
   POST-WORKOUT SUMMARY, HEATMAP & SHARE CARD CANVAS ENGINE (v3.5.0)
   ============================================================================ */
window._activeSummarySession = null;
window._shareCardRatio = 'story'; // 'story' (9:16) or 'square' (1:1)

const WORKOUT_MUSCLE_MAPPING = {
    'A': {
        name: 'อก ไหล่หน้า และหลังแขน (Push Day)',
        muscles: ['chest', 'shoulders', 'triceps', 'core'],
        labels: ['อก (Chest) 95%', 'ไหล่ (Delts) 85%', 'หลังแขน (Triceps) 80%', 'แกนกลาง (Core) 70%'],
        tip: fcIcon('drumstick') + ' เน้นโปรตีน 35-40g ภายใน 60 นาที และยืดเหยียดเปิดหน้าอกคลายความตึง'
    },
    'B': {
        name: 'หลัง บ่า และหน้าแขน (Pull Day)',
        muscles: ['upper_back', 'biceps', 'core'],
        labels: ['หลังบน/ปีก (Lats) 95%', 'หน้าแขน (Biceps) 85%', 'บ่า (Traps) 80%', 'แกนกลาง (Core) 65%'],
        tip: fcIcon('drumstick') + ' ทานโปรตีนเสริม และทำท่ายืดแขวนบาร์ (Dead Hang) 30 วินาที คลายแรงกดกระดูกสันหลัง'
    },
    'C': {
        name: 'ขา ก้น และแกนกลางลำตัว (Leg Day)',
        muscles: ['quads', 'glutes_hams', 'core', 'lower_back'],
        labels: ['ต้นขาหน้า (Quads) 95%', 'ก้น/ขาหลัง (Glutes/Hams) 90%', 'แกนกลาง (Core) 80%', 'หลังล่าง 65%'],
        tip: fcIcon('activity') + ' ยืด Hamstring และโฟมโรลเลอร์คลายกล้ามเนื้อขา พร้อมดื่มน้ำชดเชยเหงื่อ 600-800 ml'
    },
    'Z': {
        name: 'Zone 2 คาร์ดิโอ & หน้าท้อง',
        muscles: ['core', 'quads'],
        labels: ['ระบบหัวใจ Zone 2 100%', 'แกนกลาง (Core) 85%', 'ขา/น่อง 75%'],
        tip: fcIcon('droplets') + ' ดื่มน้ำชดเชยการสูญเสียเหงื่อ และเดินยืดขาเบาๆ 3 นาทีเพื่อ Cooldown สมบูรณ์'
    },
    'R': {
        name: 'Active Recovery & ฟื้นฟูหลัง (McGill Shield)',
        muscles: ['lower_back', 'core', 'glutes_hams'],
        labels: [' เกราะหลังล่าง McGill 100%', 'แกนกลางลำตัว 85%', 'การยืดเหยียด 90%'],
        tip: fcIcon('shield-check') + ' ทำท่า Cat-Camel และ Bird-Dog ต่อเนื่องสม่ำเสมอ ช่วยลดแรงกดทับหมอนรองกระดูกได้ดีที่สุด'
    },
    'CH_FATBURN30': {
        name: 'ชาเลนจ์ 30 วัน — ลดไขมันทั้งตัว & ช่องท้อง',
        muscles: ['quads', 'glutes_hams', 'chest', 'core'],
        labels: ['เผาผลาญทั้งตัว 95%', 'แกนกลาง & ช่องท้อง 90%', 'ขา/ก้น 85%'],
        tip: fcIcon('flame') + ' รักษาจังหวะต่อเนื่อง ดื่มน้ำ 500 ml และเดินคูลดาวน์ 3 นาทีเพื่อลดไขมันช่องท้องอย่างยั่งยืน'
    },
    'CH_ABS14': {
        name: 'ชาเลนจ์ 14 วัน — เบิร์นไขมันหน้าท้องเข้มข้น',
        muscles: ['core', 'lower_back'],
        labels: ['แกนกลางลำตัว (Core) 100%', 'หน้าท้องลึก 90%', 'เกราะหลังล่าง 80%'],
        tip: fcIcon('shield-check') + ' เกร็งหน้าท้องตลอดท่า Plank & Dead Bug โดยไม่แอ่นหลังล่าง เพื่อปั้นเอวคอดอย่างปลอดภัย'
    },
    'CH_UPPER28': {
        name: 'ชาเลนจ์ 28 วัน — ปั้นท่อนบน & ซิกแพค',
        muscles: ['chest', 'upper_back', 'shoulders', 'biceps', 'triceps', 'core'],
        labels: ['อก & หลังบน 95%', 'ไหล่ & แขน 85%', 'แกนกลาง 80%'],
        tip: fcIcon('drumstick') + ' เติมโปรตีนหลังฝึก และยืดเหยียดหน้าอก-หัวไหล่ 30 วินาทีเพื่อป้องกันอาการไหล่ห่อ'
    },
    'CH_POSTURE28': {
        name: 'ชาเลนจ์ 28 วัน — ยืดเหยียดจัดระเบียบหลัง & บุคลิกภาพ',
        muscles: ['lower_back', 'upper_back', 'core'],
        labels: ['จัดระเบียบกระดูกสันหลัง 100%', 'คลายสะโพก-อก 90%', 'แกนกลาง 75%'],
        tip: fcIcon('activity') + ' ฝึก Wall Angels และเก็บคางสม่ำเสมอ ช่วยแก้คอยื่น-ไหล่ห่อ และลดอาการปวดหลังเรื้อรัง'
    },
    'BF_ABS': {
        name: 'เน้นเฉพาะจุด — หน้าท้อง & แกนกลาง',
        muscles: ['core', 'lower_back'],
        labels: ['แกนกลางลำตัว (Core) 100%', 'หน้าท้อง 95%', 'หลังล่างปลอดภัย 85%'],
        tip: fcIcon('flame') + ' หายใจออกขณะเกร็งหน้าท้องทุกครั้ง ช่วยเพิ่มการกระตุ้นกล้ามเนื้อหน้าท้องชั้นลึกได้ดีขึ้น'
    },
    'BF_UPPER': {
        name: 'เน้นเฉพาะจุด — อก แขน และไหล่',
        muscles: ['chest', 'shoulders', 'biceps', 'triceps'],
        labels: ['หน้าอก (Chest) 95%', 'ไหล่ (Delts) 90%', 'แขนหน้า-หลัง 85%'],
        tip: fcIcon('dumbbell') + ' คุมจังหวะลงช้าๆ (Tempo 3-1-1) เพื่อสร้างแรงตึงกล้ามเนื้อท่อนบนให้คมชัดขึ้น'
    },
    'BF_LOWER': {
        name: 'เน้นเฉพาะจุด — ขา & ก้นกระชับ',
        muscles: ['quads', 'glutes_hams', 'core'],
        labels: ['ต้นขาหน้า (Quads) 95%', 'ก้น/ขาหลัง (Glutes/Hams) 95%', 'แกนกลาง 75%'],
        tip: fcIcon('flame') + ' ดันส้นเท้าขึ้นและบีบก้นทุกครั้งที่ยืนสุด ช่วยกระชับช่วงล่างและกระตุ้นการเผาผลาญสูง'
    },
    'BF_STRETCH': {
        name: 'เน้นเฉพาะจุด — ยืดเหยียดหลัง & คลายปวด',
        muscles: ['lower_back', 'glutes_hams', 'core'],
        labels: ['คลายหลังล่าง 100%', 'คลายสะโพก-ขาหลัง 90%', 'ฟื้นฟูระบบประสาท 85%'],
        tip: fcIcon('activity') + ' หายใจเข้าลึกออกยาวระหว่างค้างท่ายืด ช่วยลดคอร์ติซอลและฟื้นฟูกล้ามเนื้อได้เร็วขึ้น'
    }
};

function openWorkoutSummaryModal(sessionId) {
    let session = null;
    if (sessionId) {
        session = (D.sessions || []).find(s => s.id === sessionId);
    }
    if (!session) {
        session = (D.sessions || [])[D.sessions.length - 1];
    }
    if (!session) {
        if (typeof fcAlert === 'function') fcAlert('ยังไม่มีข้อมูลการฝึกซ้อม');
        return;
    }

    window._activeSummarySession = session;
    window._shareCardRatio = 'story';

    // Populate Headers & Bento Stats
    const wk = session.workout_key || 'A';
    const mapping = WORKOUT_MUSCLE_MAPPING[wk] || WORKOUT_MUSCLE_MAPPING['A'];

    const elTitle = document.getElementById('wsWorkoutTitle');
    const elDate = document.getElementById('wsDateSub');
    const elDur = document.getElementById('wsDurVal');
    const elKcal = document.getElementById('wsKcalVal');
    const elVol = document.getElementById('wsVolVal');
    const elSets = document.getElementById('wsSetsVal');
    const elTip = document.getElementById('wsRecoveryTipText');
    const elTags = document.getElementById('wsMuscleTags');

    if (elTitle) elTitle.textContent = session.workout_name || mapping.name;
    if (elDate) {
        const d = session.date || iso();
        elDate.textContent = `วันที่ ${d} • สำเร็จสมบูรณ์แบบ`;
    }
    if (elDur) elDur.textContent = Math.round((session.duration_sec || 0) / 60);
    if (elKcal) elKcal.textContent = (session.kcal || 350).toLocaleString();
    if (elVol) elVol.textContent = (session.total_volume_kg || 0).toLocaleString();
    if (elSets) elSets.textContent = session.total_reps ? `${session.total_reps} ครั้ง` : 'ผ่านครบเซ็ต';
    if (elTip) elTip.innerHTML = mapping.tip;

    // Render Muscle Tags
    if (elTags) {
        elTags.innerHTML = mapping.labels.map(l => `<span class="fc-summary-muscle-pill">${l}</span>`).join('');
    }

    // Render Heatmap Mini SVGs
    renderSummaryHeatmapSvgs(mapping.muscles);

    // Sync RPE & Pain buttons
    updateSummaryRpeButtons(session.rpe || 7);
    updateSummaryPainButtons(session.pain_after != null ? session.pain_after : 0);

    // Render Share Card Canvas
    renderShareCardCanvas();

    // Show Modal & Trigger Celebration Confetti + Count-up Numbers
    const modal = document.getElementById('fcWorkoutSummaryModal');
    if (modal) {
        modal.style.display = 'flex';
        setTimeout(() => {
            if (typeof fireConfetti === 'function') fireConfetti(2800, 70);
            if (typeof fcPlayLottie === 'function') fcPlayLottie('fcDoneLottie', 'celebrate', { size: 54, loop: false });
            if (typeof animateCountUp === 'function') {
                animateCountUp('wsDurVal', Math.round((session.duration_sec || 0) / 60), 900);
                animateCountUp('wsKcalVal', session.kcal || 350, 1100, true);
                animateCountUp('wsVolVal', session.total_volume_kg || 0, 1300, true);
            }
        }, 150);
    }
}

function closeWorkoutSummaryModal() {
    const modal = document.getElementById('fcWorkoutSummaryModal');
    if (modal) modal.style.display = 'none';
    window._activeSummarySession = null;
}

function renderSummaryHeatmapSvgs(activeMuscles) {
    const frontEl = document.getElementById('wsFrontHeatmap');
    const backEl = document.getElementById('wsBackHeatmap');
    if (!frontEl || !backEl) return;

    const coral = '#f43f5e';
    const has = (k) => activeMuscles.includes(k);

    frontEl.innerHTML = `
        <svg viewBox="0 0 120 200" width="100%" height="100%">
            <defs><clipPath id="wsFrontClip"><rect x="6" y="16" width="108" height="180" rx="10"/></clipPath></defs>
            <text x="60" y="11" fill="#94a3b8" font-size="10" font-weight="700" text-anchor="middle">ด้านหน้า</text>
            <rect x="6" y="16" width="108" height="180" rx="10" fill="#ffffff"/>
            <image href="body_front.jpg" x="-10" y="18" width="140" height="176" preserveAspectRatio="xMidYMid meet" clip-path="url(#wsFrontClip)"/>
            ${has('shoulders') ? `<rect x="35" y="54" width="12" height="16" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/><rect x="73" y="54" width="12" height="16" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
            ${has('chest') ? `<rect x="46" y="57" width="28" height="17" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
            ${has('biceps') ? `<rect x="32" y="71" width="10" height="20" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/><rect x="78" y="71" width="10" height="20" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
            ${has('core') ? `<rect x="48" y="76" width="24" height="26" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
            ${has('quads') ? `<rect x="45" y="112" width="13" height="34" rx="6" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/><rect x="62" y="112" width="13" height="34" rx="6" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
        </svg>
    `;

    backEl.innerHTML = `
        <svg viewBox="0 0 120 200" width="100%" height="100%">
            <defs><clipPath id="wsBackClip"><rect x="6" y="16" width="108" height="180" rx="10"/></clipPath></defs>
            <text x="60" y="11" fill="#94a3b8" font-size="10" font-weight="700" text-anchor="middle">ด้านหลัง</text>
            <rect x="6" y="16" width="108" height="180" rx="10" fill="#ffffff"/>
            <image href="body_back.jpg" x="-10" y="18" width="140" height="176" preserveAspectRatio="xMidYMid meet" clip-path="url(#wsBackClip)"/>
            ${has('upper_back') ? `<rect x="43" y="54" width="34" height="26" rx="6" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
            ${has('triceps') ? `<rect x="32" y="67" width="10" height="23" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/><rect x="78" y="67" width="10" height="23" rx="5" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
            ${has('lower_back') ? `<rect x="49" y="81" width="22" height="17" rx="5" fill="${coral}" fill-opacity="0.52" stroke="${coral}" stroke-width="1"/>` : ''}
            ${has('glutes_hams') ? `<rect x="44" y="100" width="14" height="42" rx="6" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/><rect x="62" y="100" width="14" height="42" rx="6" fill="${coral}" fill-opacity="0.48" stroke="${coral}" stroke-width="1"/>` : ''}
        </svg>
    `;
}

function setSummaryRpe(val) {
    if (window._activeSummarySession) {
        window._activeSummarySession.rpe = val;
        save();
        render();
        updateSummaryRpeButtons(val);
        renderShareCardCanvas();
    }
}

function updateSummaryRpeButtons(activeVal) {
    const group = document.getElementById('wsRpeBtnGroup');
    if (!group) return;
    const btns = group.querySelectorAll('.fc-rpe-btn');
    btns.forEach(b => {
        const num = parseInt(b.textContent);
        if (num === activeVal) b.classList.add('active');
        else b.classList.remove('active');
    });
}

function setSummaryPain(val) {
    if (window._activeSummarySession) {
        window._activeSummarySession.pain_after = val;
        // Also update today check pain
        const tc = todayCheck();
        if (tc) tc.pain = val;
        save();
        render();
        updateSummaryPainButtons(val);
        renderShareCardCanvas();
    }
}

function updateSummaryPainButtons(activeVal) {
    const group = document.getElementById('wsPainBtnGroup');
    if (!group) return;
    const btns = group.querySelectorAll('.fc-rpe-btn');
    btns.forEach(b => {
        const t = b.textContent;
        if (activeVal === 0 && t.startsWith('0')) b.classList.add('active');
        else if (activeVal >= 1 && activeVal <= 2 && t.startsWith('1-2')) b.classList.add('active');
        else if (activeVal >= 3 && activeVal <= 4 && t.startsWith('3-4')) b.classList.add('active');
        else if (activeVal >= 5 && t.startsWith('5+')) b.classList.add('active');
        else b.classList.remove('active');
    });
}

function setShareCardRatio(ratio) {
    window._shareCardRatio = ratio;
    const bStory = document.getElementById('btnShareRatioStory');
    const bSquare = document.getElementById('btnShareRatioSquare');
    if (ratio === 'square') {
        if (bSquare) bSquare.classList.add('active');
        if (bStory) bStory.classList.remove('active');
    } else {
        if (bStory) bStory.classList.add('active');
        if (bSquare) bSquare.classList.remove('active');
    }
    renderShareCardCanvas();
}

/* Canvas Painter for Athletic Share Card */
function renderShareCardCanvas() {
    const canvas = document.getElementById('fcShareCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const s = window._activeSummarySession || (D.sessions && D.sessions[D.sessions.length - 1]);
    if (!s) return;

    const isSquare = (window._shareCardRatio === 'square');
    const W = isSquare ? 720 : 540;
    const H = isSquare ? 720 : 960;

    canvas.width = W;
    canvas.height = H;

    // 1. Dark Athletic Gradient Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.5, '#1e293b');
    bgGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Decorative Glow Accents
    const glow = ctx.createRadialGradient(W * 0.8, H * 0.15, 10, W * 0.8, H * 0.15, 260);
    glow.addColorStop(0, 'rgba(0, 192, 112, 0.22)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2. FitCoach Brand Header
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('fitcoach.', 40, 60);

    ctx.fillStyle = '#00c070';
    ctx.beginPath();
    ctx.arc(148, 58, 4, 0, Math.PI * 2);
    ctx.fill();

    // Date Pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    roundRect(ctx, W - 180, 36, 140, 32, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 13px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.date || iso(), W - 110, 57);
    ctx.textAlign = 'left';

    // 3. Workout Title & Badge
    ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
    roundRect(ctx, 40, 100, 180, 30, 15);
    ctx.fillStyle = '#34d399';
    ctx.font = '800 12px -apple-system, sans-serif';
  ctx.fillText(' WORKOUT COMPLETED', 54, 120);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 32px -apple-system, sans-serif';
    const titleText = (s.workout_name || 'Workout A').split(' — ')[0];
    ctx.fillText(titleText, 40, 170);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 16px -apple-system, sans-serif';
    const subTitle = (s.workout_name || '').split(' — ')[1] || 'Strength Training';
    ctx.fillText(subTitle, 40, 198);

    // 4. Bento Grid (4 Cards)
    const durMins = Math.round((s.duration_sec || 0) / 60);
    const kcalVal = (s.kcal || 350).toLocaleString();
    const volVal = (s.total_volume_kg || 0).toLocaleString();
    const repsVal = s.total_reps ? s.total_reps + ' ครั้ง' : 'ครบตามเป้า';

    const bentoY = 230;
    const cardW = (W - 100) / 2;
    const cardH = 90;

    // Card 1: Duration
    drawBentoCard(ctx, 40, bentoY, cardW, cardH, ' ระยะเวลาฝึก', `${durMins}`, 'นาที', '#ffffff');
    // Card 2: Kcal
    drawBentoCard(ctx, 40 + cardW + 20, bentoY, cardW, cardH, ' เผาผลาญ', kcalVal, 'kcal', '#f59e0b');
    // Card 3: Volume
    drawBentoCard(ctx, 40, bentoY + cardH + 16, cardW, cardH, ' น้ำหนักสะสม (Volume)', volVal, 'กก.', '#38bdf8');
    // Card 4: Intensity / Reps
    drawBentoCard(ctx, 40 + cardW + 20, bentoY + cardH + 16, cardW, cardH, ' เซ็ต / RPE', `RPE ${s.rpe || 7}`, repsVal, '#10b981');

    // 5. Active Muscle Heatmap Card (if Story format or space permits)
    const heatY = bentoY + cardH * 2 + 40;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.6)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    const heatH = isSquare ? 180 : 280;
    roundRect(ctx, 40, heatY, W - 80, heatH, 20, true, true);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 16px -apple-system, sans-serif';
  ctx.fillText(' แผนผังกล้ามเนื้อที่ถูกกระตุ้น', 64, heatY + 36);

    const wk = s.workout_key || 'A';
    const mapping = WORKOUT_MUSCLE_MAPPING[wk] || WORKOUT_MUSCLE_MAPPING['A'];

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px -apple-system, sans-serif';
    ctx.fillText(mapping.name, 64, heatY + 62);

    // Draw active muscle pills
    let pillX = 64;
    let pillY = heatY + 88;
    mapping.labels.forEach((l) => {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.15)';
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.4)';
        roundRect(ctx, pillX, pillY, 130, 28, 14, true, true);
        ctx.fillStyle = '#fb7185';
        ctx.font = '700 11px -apple-system, sans-serif';
        ctx.fillText(l, pillX + 12, pillY + 18);
        pillX += 138;
        if (pillX > W - 180) {
            pillX = 64;
            pillY += 36;
        }
    });

    // 6. Footer Branding & Verified Badge
    const footerY = H - 50;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.fillRect(40, footerY - 20, W - 80, 1);

    ctx.fillStyle = '#64748b';
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillText('FitCoach Personal AI Assistant • Science-based Training', 40, footerY + 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#10b981';
    ctx.fillText(' VERIFIED WORKOUT', W - 40, footerY + 8);
    ctx.textAlign = 'left';
}

function drawBentoCard(ctx, x, y, w, h, label, val, unit, valColor) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, h, 16, true, true);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 12px -apple-system, sans-serif';
    ctx.fillText(label, x + 16, y + 28);

    ctx.fillStyle = valColor || '#ffffff';
    ctx.font = '900 24px -apple-system, sans-serif';
    ctx.fillText(val, x + 16, y + 64);

    if (unit) {
        const valW = ctx.measureText(val).width;
        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 13px -apple-system, sans-serif';
        ctx.fillText(' ' + unit, x + 16 + valW, y + 64);
    }
}

function roundRect(ctx, x, y, w, h, r, fill = true, stroke = false) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
}

function downloadShareCardPng() {
    const canvas = document.getElementById('fcShareCanvas');
    if (!canvas) return;
    const s = window._activeSummarySession || {};
    const d = s.date || iso();
    const link = document.createElement('a');
    link.download = `fitcoach-workout-${d}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    if (typeof msg === 'function') msg(fcIcon('image') + ' บันทึกรูปภาพการ์ดแชร์เรียบร้อยแล้ว');
}

async function shareCardViaWebShare() {
    const canvas = document.getElementById('fcShareCanvas');
    if (!canvas) return;
    const s = window._activeSummarySession || {};
    const d = s.date || iso();
    const wkName = s.workout_name || 'Workout';

    if (canvas.toBlob && navigator.canShare) {
        canvas.toBlob(async blob => {
            const file = new File([blob], `fitcoach-workout-${d}.png`, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({
                        title: `จบการฝึก ${wkName} บน FitCoach!`,
                        text: `สำเร็จการฝึก ${wkName} เรียบร้อยแล้ว! ใช้เวลา ${Math.max(1, Math.round((s.duration_sec||0)/60))} นาที • ~${s.kcal||250} kcal`,
                        files: [file]
                    });
                    return;
                } catch (e) {
                    console.log('Share dismissed or failed:', e);
                }
            }
            downloadShareCardPng();
        }, 'image/png');
    } else {
        downloadShareCardPng();
    }
}


/* ============================================================================
   CANVAS CONFETTI PARTICLE SYSTEM & COUNT-UP ROLLER ENGINE (v3.5.0)
   ============================================================================ */
let _confettiAnimId = null;

function fireConfetti(durationMs = 2800, particleCount = 70) {
    const canvas = document.getElementById('fcConfettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.display = 'block';

    const colors = ['#10b981', '#f59e0b', '#38bdf8', '#f43f5e', '#a855f7', '#34d399', '#fde047'];
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: canvas.width / 2 + (Math.random() - 0.5) * 80,
            y: canvas.height * 0.4 + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 16,
            vy: -(Math.random() * 12 + 6),
            size: Math.random() * 8 + 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            rotation: Math.random() * 360,
            rotSpeed: (Math.random() - 0.5) * 12,
            gravity: 0.35 + Math.random() * 0.15,
            drag: 0.98,
            alpha: 1,
            shape: Math.random() > 0.5 ? 'rect' : 'circle'
        });
    }

    const startTime = Date.now();
    if (_confettiAnimId) cancelAnimationFrame(_confettiAnimId);

    function loop() {
        const elapsed = Date.now() - startTime;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.vx *= p.drag;
            p.rotation += p.rotSpeed;
            if (elapsed > durationMs * 0.6) {
                p.alpha = Math.max(0, 1 - (elapsed - durationMs * 0.6) / (durationMs * 0.4));
            }

            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);

            if (p.shape === 'rect') {
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });

        if (elapsed < durationMs) {
            _confettiAnimId = requestAnimationFrame(loop);
        } else {
            canvas.style.display = 'none';
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    _confettiAnimId = requestAnimationFrame(loop);
}

function animateCountUp(elementOrId, targetNum, durationMs = 1200, isFormatted = false) {
    const el = typeof elementOrId === 'string' ? document.getElementById(elementOrId) : elementOrId;
    if (!el || isNaN(targetNum)) return;

    const startNum = 0;
    const startTime = performance.now();

    function step(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.round(startNum + (targetNum - startNum) * easeProgress);

        el.textContent = isFormatted ? currentVal.toLocaleString() : currentVal;

        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            el.textContent = isFormatted ? targetNum.toLocaleString() : targetNum;
        }
    }

    requestAnimationFrame(step);
}

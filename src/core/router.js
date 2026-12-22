/* FitCoach v3.0 — View Router, Exercise Modal, AI Food Vision & IF Timer Engine */
/* ============ NAV ============ */
function go(p) {
    document.querySelectorAll('.page').forEach(x => x.classList.remove('on'));
    document.getElementById('p-' + p).classList.add('on');
    document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.p === p)); window.scrollTo(0, 0)
}
document.querySelectorAll('nav button[data-p]').forEach(b => b.onclick = () => go(b.dataset.p));

/* ============ EXERCISE MODAL ============ */
function showExModal(k){
    const e=EX[k]; if(!e) return;
    if (typeof pausePlayerIfRunning === 'function') {
        pausePlayerIfRunning(); // Safely pause timed steps without finishing/skipping rep sets
    }
    const modalFig = document.getElementById('exModalFig');
    modalFig.innerHTML=fig(k,240);
    modalFig.className='modal-fig single-media';
    document.querySelectorAll('#exModalFig video').forEach(v => { v.muted = true; v.play().catch(()=>{}); });
    document.getElementById('exModalName').textContent=e.n;
    document.getElementById('exModalEq').innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M14.4 14.4l-4.8-4.8"/><path d="M6.5 10.8l-4.3 4.3a2 2 0 0 0 2.8 2.8l4.3-4.3"/><path d="M17.5 13.2l4.3-4.3a2 2 0 0 0-2.8-2.8l-4.3 4.3"/><path d="M2.2 16.2l3 3"/><path d="M18.8 4.8l-3 3"/><path d="M7 9l8 8"/><path d="M9 7l8 8"/></svg> ' + (e.eq || 'ไม่ต้องใช้อุปกรณ์');
    document.getElementById('exModalCue').innerHTML=e.cue.map(c=>'<li>'+c+'</li>').join('');
    const yt=document.getElementById('exModalYt');
    yt.href='https://www.youtube.com/results?search_query='+encodeURIComponent(e.yt);
    document.getElementById('exModal').classList.add('on');
}
function closeExModal(){
    document.getElementById('exModal').classList.remove('on');
    document.querySelectorAll('#exModalFig video').forEach(v => v.pause());
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeExModal()});

/* ==================================================
   ANIMATED FIGURE ENGINE
   pose = [hx,hy, nx,ny, px,py,  feX,feY,fwX,fwY,  neX,neY,nwX,nwY,
           fkX,fkY,faX,faY,  nkX,nkY,naX,naY]
   h=head n=neck p=pelvis  f=far n=near  e=elbow w=wrist k=knee a=ankle
   ================================================== */
const PR={
 tread:'<rect x="22" y="91" width="68" height="4" rx="2" class="pp"/><rect x="86" y="56" width="4" height="35" class="pp"/><rect x="80" y="50" width="16" height="6" rx="2" class="pp"/>',
 benchH:'<rect x="14" y="70" width="60" height="5" rx="2" class="pp"/><rect x="18" y="75" width="4" height="16" class="pp"/><rect x="64" y="75" width="4" height="16" class="pp"/>',
 benchE:'<rect x="6" y="62" width="30" height="6" rx="2" class="pp"/><rect x="9" y="68" width="4" height="22" class="pp"/>',
 chairR:'<rect x="54" y="66" width="34" height="5" rx="2" class="pp"/><rect x="57" y="71" width="4" height="19" class="pp"/><rect x="81" y="71" width="4" height="19" class="pp"/>',
 chairB:'<rect x="64" y="70" width="28" height="5" rx="2" class="pp"/><rect x="67" y="75" width="4" height="15" class="pp"/>',
 chairT:'<rect x="58" y="54" width="34" height="5" rx="2" class="pp"/><rect x="61" y="59" width="4" height="27" class="pp"/><rect x="86" y="59" width="4" height="27" class="pp"/>',
 incline:'<polygon points="38,90 70,40 78,45 46,92" class="pp"/>',
 wallL:'<rect x="36" y="5" width="4" height="89" class="pp"/>',
 wallR:'<rect x="76" y="5" width="4" height="89" class="pp"/>',
 door:'<rect x="26" y="5" width="4" height="89" class="pp"/>'
};
const AN={
 walk:{st:PR.tread,a:[50,15,50,26,50,54,55,39,59,47,45,38,41,32,57,70,61,88,43,70,37,84],b:[50,15,50,26,50,54,45,38,41,32,55,39,59,47,43,70,37,86,57,70,61,86]},
 run:{st:PR.tread,a:[50,14,50,25,50,53,57,38,62,44,43,36,38,28,60,66,68,84,40,72,32,80],b:[50,14,50,25,50,53,43,36,38,28,57,38,62,44,40,68,34,86,60,64,66,74]},
 catcow:{a:[76,50,68,54,42,58,70,68,72,86,70,68,72,86,40,74,38,88,40,74,38,88],b:[74,62,68,62,42,50,70,70,72,86,70,70,72,86,40,72,38,88,40,72,38,88]},
 thor:{st:PR.chairT,a:[70,58,62,56,40,60,68,52,78,50,68,52,78,50,38,74,32,84,38,74,32,84],b:[70,66,62,62,40,58,68,56,78,52,68,56,78,52,38,74,32,84,38,74,32,84]},
 p9090:{a:[46,40,46,50,46,70,40,60,36,70,40,60,36,70,34,78,22,72,60,76,74,72],b:[46,40,46,50,46,70,40,60,36,70,40,60,36,70,34,74,20,80,60,74,72,82]},
 hipflex:{a:[50,24,50,34,50,58,46,46,44,58,46,46,44,58,40,84,28,88,62,66,62,88],b:[52,20,52,30,55,56,50,36,48,22,50,36,48,22,38,86,26,90,60,66,60,88]},
 bridge:{a:[22,80,30,80,52,84,30,86,40,88,30,86,40,88,66,66,66,88,66,66,66,88],b:[22,78,30,78,52,68,30,84,40,88,30,84,40,88,66,60,66,88,66,60,66,88]},
 bmarch:{a:[22,78,30,78,52,68,30,84,40,88,30,84,40,88,66,60,66,88,66,60,66,88],b:[22,78,30,78,52,68,30,84,40,88,30,84,40,88,66,60,66,88,60,50,64,66]},
 birddog:{a:[76,52,68,56,42,58,70,66,72,86,70,66,72,86,40,74,38,88,40,74,38,88],b:[76,50,68,54,42,58,80,50,90,46,70,66,72,86,40,74,38,88,30,60,18,54]},
 deadbug:{a:[20,78,28,78,56,80,30,64,30,52,30,66,30,54,64,62,76,62,66,60,78,60],b:[20,78,28,78,56,80,26,60,18,50,30,66,30,54,70,72,86,78,66,60,78,60]},
 sideplank:{a:[76,50,70,54,44,74,70,74,62,80,70,74,62,80,30,84,20,90,30,84,20,90],b:[76,48,70,52,44,70,70,74,62,80,70,74,62,80,30,82,20,88,30,82,20,88]},
 wallslide:{st:PR.wallL,a:[48,18,48,28,48,56,40,38,40,26,40,38,40,26,48,74,48,90,48,74,48,90],b:[48,18,48,28,48,56,42,28,42,14,42,28,42,14,48,74,48,90,48,74,48,90]},
 child:{a:[74,74,66,70,38,66,78,72,88,76,78,72,88,76,34,80,26,84,34,80,26,84],b:[78,78,68,74,38,68,82,76,92,80,82,76,92,80,34,82,26,86,34,82,26,86]},
 fig4:{a:[18,80,26,80,54,82,34,74,46,68,34,74,46,68,62,68,74,64,66,64,60,50],b:[18,80,26,80,54,82,32,70,44,62,32,70,44,62,58,60,70,54,62,56,54,44]},
 hamstr:{dy:'strap',a:[18,80,26,80,54,82,34,74,48,68,34,74,48,68,64,80,78,82,66,72,78,74],b:[18,80,26,80,54,82,34,70,50,54,34,70,50,54,64,80,78,82,62,58,66,38]},
 thread:{a:[76,52,68,56,42,58,70,66,72,86,70,66,72,86,40,74,38,88,40,74,38,88],b:[70,72,64,66,42,58,56,72,44,76,70,66,72,86,40,74,38,88,40,74,38,88]},
 door:{st:PR.door,a:[48,18,48,28,48,56,40,38,34,32,40,38,34,32,48,74,48,90,48,74,48,90],b:[54,18,54,28,54,56,44,38,34,30,44,38,34,30,42,74,38,90,58,74,62,90]},
 twist:{a:[20,80,28,80,54,82,34,74,46,72,34,74,46,72,66,74,78,78,66,74,78,78],b:[20,80,28,80,54,80,34,72,46,70,34,72,46,70,62,64,72,58,62,64,72,58]},
 legswall:{st:PR.wallR,a:[18,84,26,84,54,86,32,78,44,74,32,78,44,74,64,64,70,44,64,64,70,44],b:[18,84,26,84,54,86,32,78,44,74,32,78,44,74,66,62,72,40,66,62,72,40]},
 goblet:{dy:'kb',a:[50,16,50,27,50,56,43,38,47,31,43,38,47,31,50,74,50,92,50,74,50,92],b:[46,30,47,40,44,64,40,50,45,43,40,50,45,43,57,72,50,92,57,72,50,92]},
 hinge:{dy:'db',a:[50,16,50,27,50,55,48,41,47,55,48,41,47,55,50,74,50,92,50,74,50,92],b:[64,32,58,38,42,54,55,52,55,68,55,52,55,68,47,74,50,92,47,74,50,92]},
 hipthrust:{st:PR.benchE,dy:'db',a:[26,62,33,60,52,76,33,68,42,74,33,68,42,74,62,62,62,88,62,62,62,88],b:[26,58,33,56,52,58,33,64,42,60,33,64,42,60,62,58,62,88,62,58,62,88]},
 benchpress:{st:PR.benchH,dy:'db',a:[24,64,32,64,58,66,40,64,34,58,40,64,34,58,70,66,74,88,70,66,74,88],b:[24,64,32,64,58,66,34,54,34,42,34,54,34,42,70,66,74,88,70,66,74,88]},
 bss:{st:PR.chairB,dy:'db',a:[50,18,50,28,50,56,48,42,47,56,48,42,47,56,62,66,74,70,44,74,42,92],b:[50,26,50,36,50,64,48,50,47,64,48,50,47,64,60,78,74,72,42,78,40,92]},
 ohp:{dy:'db',a:[50,17,50,28,50,56,42,40,45,30,42,40,45,30,50,74,50,92,50,74,50,92],b:[50,17,50,28,50,56,46,26,47,13,46,26,47,13,50,74,50,92,50,74,50,92]},
 row:{st:PR.chairR,dy:'db1',a:[74,44,68,48,42,54,66,56,72,64,66,64,66,80,34,70,34,90,42,72,42,90],b:[74,44,68,48,42,54,66,56,72,64,58,58,62,64,34,70,34,90,42,72,42,90]},
 csrow:{st:PR.incline,dy:'db',a:[66,38,62,46,44,64,62,60,62,76,62,60,62,76,44,78,44,92,46,78,46,92],b:[66,38,62,46,44,64,54,54,58,62,54,54,58,62,44,78,44,92,46,78,46,92]},
 pullover:{st:PR.benchH,dy:'db1',a:[26,62,34,62,60,66,30,52,24,44,30,52,24,44,72,66,76,88,72,66,76,88],b:[26,62,34,62,60,66,38,54,42,44,38,54,42,44,72,66,76,88,72,66,76,88]},
 curl:{dy:'db',a:[50,16,50,27,50,55,48,43,47,57,48,43,47,57,50,74,50,92,50,74,50,92],b:[50,16,50,27,50,55,48,43,44,33,48,43,44,33,50,74,50,92,50,74,50,92]},
 lat:{dy:'db',a:[50,16,50,27,50,55,53,42,54,55,47,42,46,55,50,74,50,92,50,74,50,92],b:[50,16,50,27,50,55,60,32,71,29,40,32,29,29,50,74,50,92,50,74,50,92]},
 swing:{dy:'kb',a:[62,34,58,40,42,56,54,56,52,70,54,56,52,70,46,74,50,92,46,74,50,92],b:[50,16,50,27,50,55,52,38,62,36,52,38,62,36,50,74,50,92,50,74,50,92]},
 thruster:{dy:'db',a:[46,30,47,40,44,64,40,50,45,43,40,50,45,43,57,72,50,92,57,72,50,92],b:[50,17,50,28,50,56,46,26,47,13,46,26,47,13,50,74,50,92,50,74,50,92]},
 pushup:{a:[76,58,70,60,46,68,72,72,74,86,72,72,74,86,30,76,22,88,30,76,22,88],b:[76,68,70,70,46,76,64,76,74,86,64,76,74,86,30,82,22,90,30,82,22,90]},
 abwheel:{dy:'wheel',a:[62,46,56,52,44,64,66,56,74,62,66,56,74,62,42,80,30,84,42,80,30,84],b:[74,62,68,64,46,70,80,68,90,74,80,68,90,74,32,84,22,88,32,84,22,88]},
 plank:{a:[76,62,70,64,44,70,70,80,60,86,70,80,60,86,28,78,20,88,28,78,20,88],b:[76,64,70,66,44,72,70,80,60,86,70,80,60,86,28,80,20,88,28,80,20,88]},
 mtn:{a:[76,58,70,60,46,68,72,72,74,86,72,72,74,86,30,76,22,88,30,76,22,88],b:[76,58,70,60,46,68,72,72,74,86,72,72,74,86,30,76,22,88,52,72,60,80]},
 hula:{dy:'hoop',a:[50,15,50,26,48,54,58,34,62,22,42,34,38,22,52,72,54,90,46,72,46,90],b:[50,15,50,26,52,54,58,34,62,22,42,34,38,22,56,72,56,90,50,72,48,90]}
};
/* จับคู่ท่า -> แอนิเมชัน */
const AMAP={w_walk:'walk',c_walk:'walk',walk:'walk',z2:'walk',hiitW:'walk',hiitR:'run',
 w_cat:'catcow',w_thor:'thor',w_9090:'p9090',w_hipflex:'hipflex',c_hip:'hipflex',
 w_bridge:'bridge',bmarch:'bmarch',w_bird:'birddog',w_deadbug:'deadbug',w_side:'sideplank',
 w_wall:'wallslide',c_child:'child',c_fig4:'fig4',c_ham:'hamstr',c_thread:'thread',
 c_door:'door',c_twist:'twist',c_legs:'legswall',goblet:'goblet',rdl:'hinge',thrust:'hipthrust',
 bench:'benchpress',bss:'bss',press:'ohp',row:'row',csrow:'csrow',pullover:'pullover',
 curl:'curl',lat:'lat',swing:'swing',thruster:'thruster',pushup:'pushup',wheel:'abwheel',
 plank:'plank',mtn:'mtn',hula:'hula'};

const VIDEO_MAP = {
    // Warm-up & Core (Animated WebP: ~93% smaller & 13x faster than GIF!)
    w_walk: 'video/walk.webp',
    w_cat: 'video/catcow.webp',
    w_thor: 'video/w_thor.webp',
    w_hipflex: 'video/w_hipflex.webp',
    w_bridge: 'video/w_bridge.webp',
    w_bird: 'video/birddog.webp',
    w_deadbug: 'video/deadbug.webp',
    w_side: 'video/sideplank.webp',
    w_wall: 'video/w_wall.webp',
    // Cool-down
    c_walk: 'video/walk.webp',
    c_child: 'video/childpose.webp',
    c_fig4: 'video/c_fig4.webp',
    c_ham: 'video/c_ham.webp',
    c_hip: 'video/c_hip.webp',
    c_thread: 'video/c_thread.webp',
    c_door: 'video/c_door.webp',
    c_legs: 'video/c_legs.webp',
    // Main Strength & Core Exercises
    goblet: 'video/squat_trainer.webp',
    rdl: 'video/rdl.webp',
    thrust: 'video/thrust.webp',
    bmarch: 'video/bmarch.webp',
    bench: 'video/bench.webp',
    incline_bench: 'video/Incline DB Bench Press.webp',
    bss: 'video/bss.webp',
    press: 'video/press.webp',
    row: 'video/row.webp',
    csrow: 'video/csrow.webp',
    pullover: 'video/pullover.webp',
    curl: 'video/curl.webp',
    lat: 'video/lat.webp',
    swing: 'video/swing.webp',
    thruster: 'video/thruster.webp',
    pushup: 'video/pushup.webp',
    bw_squat: 'video/bw_squat.webp',
    wheel: 'video/wheel.webp',
    plank: 'video/plank.webp',
    mtn: 'video/mtn.webp',
    // Cardio & Conditioning
    z2: 'video/z2.webp',
    hiitR: 'video/hiitR.webp',
    hiitW: 'video/walk.webp',
    hula: 'video/hula.webp',
    walk: 'video/walk.webp',
    // Outdoor Warm-up & Cool-down
    w_out_walk: 'video/w_out_walk.webp',
    w_out_hinge: 'video/w_out_hinge.webp',
    w_out_march: 'video/w_out_march.webp',
    w_out_lunge: 'video/w_out_lunge.webp',
    w_out_twist: 'video/w_out_twist.webp',
    c_out_walk: 'video/c_out_walk.webp',
    c_out_fig4: 'video/c_out_fig4.webp',
    c_out_ham: 'video/c_out_ham.webp',
    c_out_calf: 'video/c_out_calf.webp',
    c_out_chest: 'video/c_out_chest.webp'
};

function getVideoUrl(k) {
    if (VIDEO_MAP[k]) return VIDEO_MAP[k];
    const e = EX[k];
    if (e && e.vid) return e.vid;
    return null;
}

function figClass(k){return k.startsWith('w_')?'warm':k.startsWith('c_')?'cool':''}

function isAnimatedImageUrl(url) {
    return /\.(gif|webp)(\?.*)?$/i.test(url || '');
}

function fig(k,sz){
    const e=EX[k];
    if(!e) return '';
    const vid = getVideoUrl(k);
    
    // In small list view (sz <= 80), always show lightweight lazy .jpg thumbnail (prevents 8+ simultaneous MP4 downloads)
    if (sz <= 80) {
        if (e.img) {
            return `<img src="${encodeURI(e.img)}" loading="lazy" style="width:${sz}px;height:${sz}px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#f8fafc;flex:0 0 auto;" />`;
        } else if (vid && isAnimatedImageUrl(vid)) {
            return `<img src="${encodeURI(vid)}" loading="lazy" style="width:${sz}px;height:${sz}px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#f8fafc;flex:0 0 auto;" />`;
        }
        return '';
    }

    // In Player & Modal: support .gif/.webp animation or .mp4 video with instant poster fallback
    if (vid) {
        const safeVid = encodeURI(vid);
        const safePoster = e.img ? encodeURI(e.img) : '';
        if (isAnimatedImageUrl(vid)) {
            return `<img src="${safeVid}" alt="${e.n || ''}" />`;
        }
        return `<video src="${safeVid}" poster="${safePoster}" preload="auto" autoplay loop muted playsinline></video>`;
    }
    if (e.img) {
        return `<img src="${encodeURI(e.img)}" alt="${e.n || ''}" />`;
    }
    return '';
}

/* ============ IF TIMER LOGIC ============ */
D.if = D.if || { start: null, goal: 16 };



async function shiftSchedule(days = 1) {
    D.schOffs = (((D.schOffs || 0) + days) % 7 + 7) % 7;
    D.schOffsUpdatedAt = Date.now();
    save();
    render();
    if (currentUser && fbDb) {
        await pushToCloud();
    }
    const actualD = getThaiDayOfWeek();
    const dow = (actualD - (D.schOffs || 0) + 7) % 7;
    const activeSched = (typeof getActiveSchedule === 'function') ? getActiveSchedule() : SCHED;
    const targetWk = W[activeSched[dow]];
    msg(fcIcon('calendar') + ' เลื่อนชดเชยแล้ว •' + ' วันนี้เป็น: <b>' + (targetWk ? targetWk.n : 'ตารางใหม่') + '</b>');
}

async function resetScheduleShift() {
    D.schOffs = 0;
    D.schOffsUpdatedAt = Date.now();
    save();
    render();
    if (currentUser && fbDb) {
        await pushToCloud();
    }
    msg(fcIcon('rotate-ccw') + ' คืนค่าตารางปกติเรียบร้อยแล้ว');
}

async function applyCleanProgramResetState(res, clearStats = true) {
    const nowTs = Date.now();
    const todayStr = iso();
    const { w, targetCal, targetPro, targetWater, targetW, courseWeeks, bf, muscle, visceral, rhr, vo2max, hrv } = res;

    D.resetAt = nowTs;
    D.start = todayStr;
    D.schOffs = 0;
    D.schOffsUpdatedAt = nowTs;
    D.outdoorMode = false;
    D.forceFullCardio = false;
    D.forceEveningCardio = false;
    D.morningCardio = null;
    D.shiftDutyDate = null;
    D.challenges = {};
    D.challengeLastDates = {};
    D.if = { start: null, goal: (D.if && D.if.goal) ? D.if.goal : 16, updatedAt: nowTs };

    D.cfg = D.cfg || {};
    D.cfg.courseWeeks = courseWeeks || 16;
    D.cfg.weeklyDays = 4; // Weeks 1-2 auto step-up starts at 3 days/wk, Weeks 3+ steps up to 4 days/wk
    D.cfg.rampUpMode = true;
    D.cfg.startWeight = w;
    if (targetW) D.cfg.targetWeight = targetW;
    D.cfg.weights = {};
    D.cfg.weightFeedback = {};
    D.cfg.plateauRefeed = null;
    D.cfg.postProcedureRecovery = null;
    D.cfg.cfgUpdatedAt = nowTs;

    const prevWeighed = (D.checks || []).filter(c => c && Number(c.w) >= 30).slice(-1)[0] || null;
    const effBf = bf || prevWeighed?.bf || D.cfg.biometrics?.bf || null;
    const effMuscle = muscle || prevWeighed?.muscle || D.cfg.biometrics?.muscle || null;

    const rec = {
        d: todayStr,
        w: w,
        bf: effBf,
        muscle: effMuscle,
        visceral: visceral || D.cfg.biometrics?.visceral || null,
        rhr: rhr || D.cfg.biometrics?.rhr || null,
        vo2max: vo2max || D.cfg.biometrics?.vo2max || null,
        hrv: hrv || D.cfg.biometrics?.hrv || null,
        pain: 0,
        cal: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        sugar: 0,
        sodium: 0,
        water: 0,
        meals: [],
        supps: {},
        updatedAt: nowTs
    };

    const bioSnap = {
        d: todayStr,
        weight: w,
        bf: effBf,
        muscle: effMuscle,
        visceral: rec.visceral,
        rhr: rec.rhr,
        vo2max: rec.vo2max,
        hrv: rec.hrv,
        updatedAt: nowTs
    };

    if (clearStats) {
        D.checks = [rec];
        D.sessions = [];
        D.sets = [];
        D.bioHistory = [bioSnap];
    } else {
        D.sessions = [];
        D.sets = [];
        const existingIndex = (D.checks || []).findIndex(x => x && x.d === todayStr);
        if (existingIndex >= 0) {
            D.checks[existingIndex] = rec;
        } else {
            D.checks.push(rec);
        }
    }

    save();
    render();
    if (typeof updateIFUI === 'function') updateIFUI();
    if (currentUser && fbDb && typeof pushToCloud === 'function') {
        // forceInitial=true creates a pre-write Cloud Backup Snapshot of Round 1, then overwrites Firestore cleanly!
        await pushToCloud(true, clearStats ? 'program_reset_clean_songkran2570' : 'program_reset_keep_weights');
    }
}

async function resetProgram() {
    const modeChoice = await fcChoice(
        fcIcon('refresh-cw') + ' เริ่มโปรแกรมใหม่ (เป้าหมายสงกรานต์ 2570 • 16 สัปดาห์)',
        'ระบบจะ<b>สำรองข้อมูลรอบเก่าเข้า Cloud Snapshot อัตโนมัติ</b>ก่อนรีเซ็ต และเปิดโหมด <b>Ramp-Up ไต่ระดับ (สัปดาห์ 1-2 ซ้อม 3 วัน ~20-25 นาที)</b> ให้ทันที<br><br>เลือกรูปแบบการรีเซ็ต:',
        [
            { id: 'clean', label: fcIcon('sparkles') + ' สำรองรอบเก่า + ล้างกระดานเริ่มนับ 1 ใหม่หมดจด (แนะนำ)', sub: 'ล้างประวัติซ้อม มื้ออาหาร และกราฟเก่า ซิงก์ทับทุกเครื่องไม่ให้ข้อมูลเก่าเด้งกลับ' },
            { id: 'keep_weights', label: fcIcon('trending-down') + ' รีเซ็ตตารางซ้อม & Streak ใหม่ แต่เก็บกราฟน้ำหนักเดิม', sub: 'ล้างประวัติซ้อมและมื้ออาหารวันนี้ แต่เก็บจุดน้ำหนักในอดีตไว้ดูแนวโน้ม' }
        ]
    );
    if (!modeChoice) return;
    const clearStats = modeChoice === 'clean';

    // Pre-default courseWeeks to 16 weeks for Songkran 2570 before opening setup modal
    D.cfg = D.cfg || {};
    D.cfg.courseWeeks = 16;

    const calcFn = typeof window._legacyCalcBMR === 'function' ? window._legacyCalcBMR : calcBMR;
    const res = await calcFn(' ตั้งค่าคอร์สสงกรานต์ 2570 (16 สัปดาห์)', true, true);
    if (!res) return;

    const { w, targetCal, targetPro, targetWater, targetW, courseWeeks, lossPerWk, lossPerMonth } = res;
    await applyCleanProgramResetState(res, clearStats);

    setTimeout(() => {
        fcAlert(`
            <div style="font-size:16px;"><b>${fcIcon('trophy')} เริ่มคอร์สใหม่สู่สงกรานต์ 2570 สำเร็จ!</b></div><br>
            ระยะเวลาคอร์ส: <b>${courseWeeks} สัปดาห์ (~${(courseWeeks/4.33).toFixed(1)} เดือน • จบก่อนสงกรานต์พอดี)</b><br>
            โหมดไต่ระดับ: <b>สัปดาห์ 1-2 ซ้อม 3 วัน (~22 นาที) → สัปดาห์ 3+ ขยับเป็น 4 วัน</b><br>
            เป้าหมายน้ำหนัก: <b>${w.toFixed(1)} กก. → ${targetW.toFixed(1)} กก.</b> (ลด ${Math.max(0, w - targetW).toFixed(1)} กก.)<br>
            อัตราลดเป้าหมาย: <b>${lossPerWk.toFixed(2)} กก./สัปดาห์ (~${lossPerMonth.toFixed(1)} กก./เดือน)</b><br><br>
            <div style="color:var(--acc);font-weight:bold;">งบโภชนาการประจำวัน:</div>
            พลังงาน: <b>${targetCal}</b> kcal/วัน • โปรตีน: <b>${targetPro}</b> g/วัน<br>
            น้ำดื่ม: <b>${targetWater.toLocaleString()}</b> มล. (~${(targetWater/1000).toFixed(1)} ลิตร)<br><br>
            <span style="color:var(--ok);font-size:12.5px;font-weight:700;">✓ สำรองข้อมูลเก่าขึ้น Cloud Snapshot และซิงก์สถานะเริ่มใหม่เรียบร้อย</span>
        `);
    }, 250);
}

async function resetAllData() {
    const ok = await fcConfirm(fcIcon('alert-triangle') + ' ต้องการสำรองข้อมูลเก่าเข้า Cloud Snapshot แล้วล้างสถิติทั้งหมดเพื่อเริ่มต้นใหม่จากศูนย์ (16 สัปดาห์ สงกรานต์ 2570) หรือไม่?', fcIcon('alert-triangle') + ' ล้างข้อมูลเริ่มต้นใหม่');
    if (!ok) return;

    D.cfg = D.cfg || {};
    D.cfg.courseWeeks = 16;

    const calcFn = typeof window._legacyCalcBMR === 'function' ? window._legacyCalcBMR : calcBMR;
    const res = await calcFn(' ตั้งค่าน้ำหนักและเป้าหมายใหม่ (16 สัปดาห์)', true, true);
    if (!res) return;

    const { w, targetCal, targetPro } = res;
    await applyCleanProgramResetState(res, true);

    setTimeout(() => {
        fcAlert(`<div style="font-size:16px;"><b>${fcIcon('rotate-ccw')} ล้างข้อมูลและเริ่มต้นใหม่จากศูนย์เรียบร้อย!</b></div><br>น้ำหนักตั้งต้น: <b>${w}</b> กก.<br>เป้าหมายพลังงาน: <b>${targetCal}</b> kcal/วัน<br>เป้าหมายโปรตีน: <b>${targetPro}</b> g/วัน<br><span style="color:var(--ok);font-size:12.5px;">✓ สำรองรอบเก่าใน Cloud Snapshot เรียบร้อย</span>`);
    }, 250);
}

/* ============ INTERMITTENT FASTING (IF) LOGIC — WISEMEAL MODEL ============ */
D.if = D.if || { start: null, goal: 16, updatedAt: Date.now() };

let ifDraftGoal = 16;
let ifRollerState = {
    day: 'today', // 'yesterday', 'today', 'tomorrow'
    hour: 18,
    min: 0
};

const IF_PLANS_CATALOG = [
    {
        goal: 12, eat: 12,
        name: '12:12',
        desc: 'จังหวะเริ่มต้นที่สมดุล',
        icon: fcIcon('utensils'),
        clockColor: '#67e8f9',
        bowlColor: '#ccfbf1'
    },
    {
        goal: 14, eat: 10,
        name: '14:10',
        desc: 'ช่วงอดอาหารแบบเบา',
        icon: fcIcon('sun'),
        clockColor: '#fde047',
        bowlColor: '#fef9c3'
    },
    {
        goal: 16, eat: 8,
        name: '16:8',
        desc: 'แผนยอดนิยม ลดไขมันยั่งยืน',
        icon: fcIcon('utensils'),
        clockColor: '#38bdf8',
        bowlColor: '#e0f2fe'
    },
    {
        goal: 18, eat: 6,
        name: '18:6',
        desc: 'ช่วงอดอาหารที่นานขึ้น',
        icon: fcIcon('flame'),
        clockColor: '#f472b6',
        bowlColor: '#fce7f3'
    },
    {
        goal: 20, eat: 4,
        name: '20:4',
        desc: 'แผนอดอาหารขั้นสูง',
        icon: fcIcon('zap'),
        clockColor: '#c084fc',
        bowlColor: '#f3e8ff'
    }
];

function setIFGoal(hrs) {
    D.if.goal = hrs;
    D.if.updatedAt = Date.now();
    save();
    updateIFUI();
    if (currentUser && fbDb) pushToCloud();
    if (typeof msg === 'function') msg(fcIcon('timer') + ' ตั้งค่าเป้าหมาย IF เป็น ' + hrs + ':8 แล้ว');
}

function endFastingSession(endTimeMs, durationHours) {
    if (!D.if) D.if = { goal: 16 };
    const endMs = endTimeMs || Date.now();
    const dur = durationHours != null ? durationHours : (D.if.start ? Math.max(0, (endMs - D.if.start) / 3600000) : 0);
    D.if.lastFastEnd = endMs;
    D.if.lastFastDuration = dur;
    D.if.eatingWindowStart = endMs;
    D.if.start = null;
    D.if.updatedAt = Date.now();
    save();
    if (currentUser && fbDb) pushToCloud();
    const h = Math.floor(dur);
    const m = Math.floor((dur % 1) * 60);
    if (typeof msg === 'function') msg(`${fcIcon('utensils')} สิ้นสุดการอดอาหาร (${h} ชม. ${m} นาที) เริ่มช่วงเวลารับประทานอาหาร`);
    updateIFUI();
}
window.endFastingSession = endFastingSession;

function getMealTimeMs(m) {
    if (!m) return 0;
    if (m.ts) return Number(m.ts) || 0;
    if (m.time) {
        const match = String(m.time).match(/(\d{1,2})[:.](\d{2})/);
        if (match) {
            const d = new Date();
            d.setHours(parseInt(match[1], 10), parseInt(match[2], 10), 0, 0);
            return d.getTime();
        }
    }
    return 0;
}

function getMealsDuringFast(tc, startMs) {
    if (!tc || !tc.meals || !startMs) return [];
    return tc.meals.filter(m => {
        if ((Number(m.cal) || 0) <= 0) return false;
        return getMealTimeMs(m) > (startMs + 60000);
    });
}

function endFastingFromLoggedMeal() {
    const tc = typeof todayCheck === 'function' ? todayCheck() : null;
    const mealsDuring = getMealsDuringFast(tc, D.if && D.if.start);
    if (mealsDuring.length > 0) {
        const endMs = getMealTimeMs(mealsDuring[0]) || Date.now();
        const dur = (D.if && D.if.start) ? Math.max(0, (endMs - D.if.start) / 3600000) : 0;
        endFastingSession(endMs, dur);
    } else {
        endFastingSession();
    }
}
window.endFastingFromLoggedMeal = endFastingFromLoggedMeal;

async function toggleIF() {
    if (D.if.start) {
        const tc = typeof todayCheck === 'function' ? todayCheck() : null;
        const mealsDuring = getMealsDuringFast(tc, D.if.start);
        let promptMsg = 'สิ้นสุดการทำ IF รอบนี้ (เริ่มช่วงเวลากินอาหาร) ใช่หรือไม่?';
        let customEndTime = Date.now();
        let customDuration = (Date.now() - D.if.start) / 3600000;

        if (mealsDuring.length > 0) {
            const firstDuring = mealsDuring[0];
            const mealMs = getMealTimeMs(firstDuring);
            if (mealMs > D.if.start && mealMs <= Date.now()) {
                const durH = (mealMs - D.if.start) / 3600000;
                const h = Math.floor(durH);
                const m = Math.floor((durH % 1) * 60);
                promptMsg = `ตรวจพบว่าเริ่มทานอาหารมื้อแรก (${firstDuring.name}) เวลา ${firstDuring.time || ''} น.<br><br>ต้องการ <b>สิ้นสุดการอดอาหารที่เวลา ${firstDuring.time || ''} น.</b> (ทำได้ ${h} ชม. ${m} นาที) และเริ่มช่วงเวลากินอาหาร ใช่หรือไม่?`;
                customEndTime = mealMs;
                customDuration = durH;
            }
        }

        if (await fcConfirm(promptMsg, fcIcon('utensils') + ' สิ้นสุดการอดอาหาร')) {
            endFastingSession(customEndTime, customDuration);
        }
    } else {
        D.if.start = Date.now();
        D.if.notifiedComplete = false;
        D.if.eatingWindowStart = null;
        D.if.updatedAt = Date.now();
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
        save();
        if (currentUser && fbDb) pushToCloud();
        if (typeof msg === 'function') msg(fcIcon('timer') + ' เริ่มต้นจับเวลาการอดอาหารแล้ว');
        updateIFUI();
    }
}

/* ============ WISEMEAL IF MODAL HANDLERS ============ */
function openIfPlanModal() {
    ifDraftGoal = (D.if && D.if.goal) ? D.if.goal : 16;
    renderIfPlanCards();
    const sheet = document.getElementById('ifPlanModalSheet');
    if (sheet) sheet.classList.add('on');
}

function renderIfPlanCards() {
    const container = document.getElementById('ifPlanCardsContainer');
    if (!container) return;
    container.innerHTML = IF_PLANS_CATALOG.map(p => {
        const isSel = p.goal === ifDraftGoal;
        return `
            <div class="wm-if-plan-card ${isSel ? 'selected' : ''}" onclick="selectIfPlan(${p.goal})">
                <div style="display:flex; align-items:center;">
                    <div class="wm-if-plan-radio"></div>
                    <div>
                        <div style="font-size:18px; font-weight:900; color:#0f172a; line-height:1.2;">${p.name}</div>
                        <div style="font-size:12px; font-weight:600; color:#64748b; margin-top:2px;">${p.desc}</div>
                    </div>
                </div>
                <div style="width:48px; height:48px; border-radius:14px; background:${p.bowlColor}; display:flex; align-items:center; justify-content:center; font-size:24px; box-shadow:0 2px 8px rgba(15,23,42,0.04);">
                    ${p.icon}
                </div>
            </div>
        `;
    }).join('');
}

function selectIfPlan(hrs) {
    ifDraftGoal = hrs;
    renderIfPlanCards();
}

function confirmIfPlanSelection() {
    setIFGoal(ifDraftGoal);
    closeIfModal('ifPlanModalSheet');
}

const IF_WHEEL_ITEM_H = 44;
const IF_WHEEL_DAYS = [
    { key: 'yesterday', label: 'เมื่อวานนี้' },
    { key: 'today', label: 'วันนี้' },
    { key: 'tomorrow', label: 'พรุ่งนี้' }
];
let _ifWheelProgrammatic = false;

function buildIfTimeWheelsIfNeeded() {
    const dayEl = document.getElementById('ifDayWheel');
    const hrEl = document.getElementById('ifHourWheel');
    const minEl = document.getElementById('ifMinWheel');
    if (dayEl && !dayEl.dataset.built) {
        dayEl.innerHTML = IF_WHEEL_DAYS.map((d, i) =>
            `<div class="if-wheel-item" data-idx="${i}" onclick="selectIfWheelItem('day', ${i})">${d.label}</div>`
        ).join('');
        dayEl.dataset.built = '1';
    }
    if (hrEl && !hrEl.dataset.built) {
        let html = '';
        for (let h = 0; h < 24; h++) {
            html += `<div class="if-wheel-item" data-idx="${h}" onclick="selectIfWheelItem('hour', ${h})">${String(h).padStart(2, '0')}</div>`;
        }
        hrEl.innerHTML = html;
        hrEl.dataset.built = '1';
    }
    if (minEl && !minEl.dataset.built) {
        let html = '';
        for (let m = 0; m < 60; m++) {
            html += `<div class="if-wheel-item" data-idx="${m}" onclick="selectIfWheelItem('min', ${m})">${String(m).padStart(2, '0')}</div>`;
        }
        minEl.innerHTML = html;
        minEl.dataset.built = '1';
    }
}

function openIfTimeModal() {
    const baseDate = (D.if && D.if.start) ? new Date(D.if.start) : new Date();
    ifRollerState.hour = baseDate.getHours();
    ifRollerState.min = baseDate.getMinutes();

    const todayIso = iso(new Date());
    const startIso = iso(baseDate);
    ifRollerState.day = (startIso === todayIso) ? 'today' : (startIso > todayIso ? 'tomorrow' : 'yesterday');

    buildIfTimeWheelsIfNeeded();
    const sheet = document.getElementById('ifTimeModalSheet');
    if (sheet) sheet.classList.add('on');
    updateIfRollerDisplay(true);
}

function updateIfRollerDisplay(scrollWheels) {
    const dayIdx = Math.max(0, IF_WHEEL_DAYS.findIndex(d => d.key === ifRollerState.day));
    const syncCol = (elId, activeIdx) => {
        const el = document.getElementById(elId);
        if (!el) return;
        el.querySelectorAll('.if-wheel-item').forEach((it, idx) => {
            it.classList.toggle('selected', idx === activeIdx);
        });
        if (scrollWheels) {
            _ifWheelProgrammatic = true;
            el.scrollTop = activeIdx * IF_WHEEL_ITEM_H;
            setTimeout(() => { _ifWheelProgrammatic = false; }, 120);
        }
    };
    syncCol('ifDayWheel', dayIdx);
    syncCol('ifHourWheel', ifRollerState.hour);
    syncCol('ifMinWheel', ifRollerState.min);

    const directInp = document.getElementById('ifTimeDirectInput');
    if (directInp && document.activeElement !== directInp) {
        directInp.value = `${String(ifRollerState.hour).padStart(2, '0')}:${String(ifRollerState.min).padStart(2, '0')}`;
    }
}

function onIfWheelScroll(kind, el) {
    if (!el || _ifWheelProgrammatic) return;
    const rawIdx = Math.round(el.scrollTop / IF_WHEEL_ITEM_H);
    if (kind === 'day') {
        const idx = Math.max(0, Math.min(IF_WHEEL_DAYS.length - 1, rawIdx));
        ifRollerState.day = IF_WHEEL_DAYS[idx].key;
    } else if (kind === 'hour') {
        ifRollerState.hour = Math.max(0, Math.min(23, rawIdx));
    } else if (kind === 'min') {
        ifRollerState.min = Math.max(0, Math.min(59, rawIdx));
    }
    updateIfRollerDisplay(false);
}

function selectIfWheelItem(kind, idx) {
    if (kind === 'day') {
        const clamped = Math.max(0, Math.min(IF_WHEEL_DAYS.length - 1, idx));
        ifRollerState.day = IF_WHEEL_DAYS[clamped].key;
    } else if (kind === 'hour') {
        ifRollerState.hour = Math.max(0, Math.min(23, idx));
    } else if (kind === 'min') {
        ifRollerState.min = Math.max(0, Math.min(59, idx));
    }
    updateIfRollerDisplay(true);
}

function onIfDirectTimeInput(val) {
    const m = String(val || '').match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return;
    ifRollerState.hour = Math.max(0, Math.min(23, parseInt(m[1], 10)));
    ifRollerState.min = Math.max(0, Math.min(59, parseInt(m[2], 10)));
    updateIfRollerDisplay(true);
}

function setIfTimeDay(d) {
    ifRollerState.day = d;
    updateIfRollerDisplay(true);
}

function adjustIfTimeHour(delta) {
    let h = ifRollerState.hour + delta;
    if (h < 0) h = 23;
    if (h > 23) h = 0;
    ifRollerState.hour = h;
    updateIfRollerDisplay(true);
}

function adjustIfTimeMinute(delta) {
    let m = ifRollerState.min + delta;
    if (m < 0) m = 55;
    if (m > 59) m = 0;
    ifRollerState.min = m;
    updateIfRollerDisplay(true);
}

function saveIfRollerTime() {
    const now = new Date();
    const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (ifRollerState.day === 'yesterday') {
        targetDate.setDate(targetDate.getDate() - 1);
    } else if (ifRollerState.day === 'tomorrow') {
        targetDate.setDate(targetDate.getDate() + 1);
    }
    targetDate.setHours(ifRollerState.hour, ifRollerState.min, 0, 0);

    D.if.start = targetDate.getTime();
    D.if.updatedAt = Date.now();
    save();
    updateIFUI();
    if (currentUser && fbDb) pushToCloud();
    closeIfModal('ifTimeModalSheet');
    if (typeof msg === 'function') msg(fcIcon('clock') + ' บันทึกเวลาเริ่มอดอาหารเป็น ' + formatThaiTime(targetDate) + ' น.');
}

function openIfNoticeModal() {
    const sheet = document.getElementById('ifNoticeModalSheet');
    if (sheet) sheet.classList.add('on');
}

function closeIfModal(id) {
    const sheet = document.getElementById(id);
    if (sheet) sheet.classList.remove('on');
}

function openIfHistoryModal() {
    const lastCheck = (D && D.checks && D.checks.length) ? D.checks[D.checks.length - 1] : {};
    const goalHrs = (D && D.if && D.if.goal) ? D.if.goal : 16;
    fcAlert(`
        <div style="text-align:left; font-size:13.5px; line-height:1.6;">
            <div style="font-size:16px; font-weight:900; color:#0f172a; margin-bottom:8px;">${fcIcon('file-text')} ประวัติและสถิติ IF</div>
            <div style="background:#f8fafd; border-radius:12px; padding:12px; border:1px solid #e2e8f0; margin-bottom:10px;">
                <div>${fcIcon('target')} <b>แผนปัจจุบัน:</b> IF ${goalHrs}:${24 - goalHrs}</div>
                <div>${fcIcon('timer')} <b>สถานะล่าสุด:</b> ${D.if.start ? 'กำลังอดอาหาร' : 'ช่วงเวลารับประทาน (Feeding Window)'}</div>
                <div>${fcIcon('flame')} <b>การเผาผลาญไขมันตับ:</b> กำลังทำงานสมบูรณ์</div>
            </div>
            <div style="font-size:12px; color:#64748b;">ระบบบันทึกเวลา IF และซิงก์ตรงกับ Google Cloud อัตโนมัติทุกรอบ</div>
        </div>
    `);
}

function editIFStart() {
    openIfTimeModal();
}

/* ============ MAIN UPDATE IF UI (WISEMEAL REPLICA) ============ */
function updateIFUI() {
    const disp = document.getElementById('ifTimerDisplay');
    if (!disp) return;

    const cardTitle = document.getElementById('ifCardTitle');
    const timerSub = document.getElementById('ifTimerSub');
    const dayLabel = document.getElementById('ifDayLabel');
    const goalPill = document.getElementById('ifGoalPillText');
    const toggleBtn = document.getElementById('ifToggleBtn');
    const btnIcon = document.getElementById('ifToggleBtnIcon');
    const btnText = document.getElementById('ifToggleBtnText');
    const arcEl = document.getElementById('v3IfArcPath');

    const stTime = document.getElementById('ifStartTime');
    const startDayEl = document.getElementById('ifStartDayText');
    const endTimeEl = document.getElementById('ifEndTime');
    const endDayEl = document.getElementById('ifEndDayText');

    // Compatibility Elements
    const bar = document.getElementById('ifProgressBar');
    const stText = document.getElementById('ifStatusText');
    const goalTx = document.getElementById('ifGoalText');
    const eatWindowTx = document.getElementById('ifEatWindowText');
    const countdownTx = document.getElementById('ifCountdownText');

    const goalHrs = (D.if && D.if.goal) ? D.if.goal : 16;
    const goalSec = goalHrs * 3600;

    if (goalPill) goalPill.textContent = `${goalHrs}:${24 - goalHrs}`;
    if (goalTx) goalTx.textContent = goalHrs;
    if (eatWindowTx) eatWindowTx.textContent = `${24 - goalHrs} ชม.`;

    const now = Date.now();

    if (D.if && D.if.start) {
        const diffSec = Math.max(0, Math.floor((now - D.if.start) / 1000));
        const elapsedHours = diffSec / 3600;

        // Completion voice & notification
        if (diffSec >= goalSec && !D.if.notifiedComplete) {
            D.if.notifiedComplete = true;
            save();
            speakCoach('ยินดีด้วยครับ คุณอดอาหารครบ ' + goalHrs + ' ชั่วโมงแล้ว เริ่มรับประทานอาหารได้ครับ');
            if ('Notification' in window && Notification.permission === 'granted') {
                try {
                    new Notification(' FitCoach: อดอาหารครบเวลาแล้ว!', {
                        body: 'คุณอดอาหารครบ ' + goalHrs + ' ชั่วโมงแล้ว เริ่มช่วงเวลาทานอาหารได้เลยครับ',
                        icon: 'icon.svg'
                    });
                } catch(e) {}
            }
        }

        // Live Timer Readout (HH:MM:SS)
        const h = Math.floor(diffSec / 3600);
        const m = Math.floor((diffSec % 3600) / 60);
        const s = diffSec % 60;
        disp.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

        if (cardTitle) cardTitle.textContent = 'กำลังอดอาหาร';
        if (timerSub) timerSub.textContent = 'อดอาหารไปแล้ว';

        // Day label above time
        const startDate = new Date(D.if.start);
        const nowDate = new Date();
        const todayMidnightMs = new Date(iso(nowDate) + 'T00:00:00+07:00').getTime();
        const startMidnightMs = new Date(iso(startDate) + 'T00:00:00+07:00').getTime();
        const daysDiff = Math.round((todayMidnightMs - startMidnightMs) / 864e5);

        let startDayStr = 'วันนี้';
        if (daysDiff === 1) startDayStr = 'เมื่อวานนี้';
        else if (daysDiff > 1) startDayStr = `${startDate.getDate()}/${startDate.getMonth() + 1}`;
        if (dayLabel) dayLabel.textContent = startDayStr;
        if (startDayEl) startDayEl.textContent = startDayStr;
        if (stTime) stTime.textContent = formatThaiTime(startDate);

        // Calculated End Time
        const endDate = new Date(D.if.start + goalSec * 1000);
        const endMidnightMs = new Date(iso(endDate) + 'T00:00:00+07:00').getTime();
        const endDaysDiff = Math.round((endMidnightMs - todayMidnightMs) / 864e5);

        let endDayStr = 'วันนี้';
        if (endDaysDiff === 1) endDayStr = 'พรุ่งนี้';
        else if (endDaysDiff > 1) endDayStr = `${endDate.getDate()}/${endDate.getMonth() + 1}`;
        if (endDayEl) endDayEl.textContent = endDayStr;
        if (endTimeEl) endTimeEl.textContent = formatThaiTime(endDate);

        // Active Metabolic Stage Color & Live Status Badge
        const stageBadge = document.getElementById('ifStageStatusBadge');
        const stages = (typeof IF_METABOLIC_STAGES !== 'undefined') ? IF_METABOLIC_STAGES : null;
        let activeStage = stages ? stages[0] : { num: 1, icon: fcIcon('droplets') + '↓', badge: 'น้ำตาลและอินซูลินเริ่มลด', color: '#0284c7', bg: '#eff6ff', border: '#bfdbfe' };
        if (stages) {
            for (const st of stages) {
                if (elapsedHours >= st.minH && elapsedHours < st.maxH) { activeStage = st; break; }
                if (elapsedHours >= st.minH) activeStage = st;
            }
        }

        // Circular Dial Progress Arc (Total circumference 462)
        const pct = Math.min(1, Math.max(0.04, diffSec / goalSec));
        if (arcEl && typeof arcEl.setAttribute === 'function') {
            arcEl.setAttribute('stroke-dashoffset', String(Math.round(462 * (1 - pct))));
            arcEl.setAttribute('stroke-opacity', '1');
            arcEl.setAttribute('stroke', activeStage.color);
        }
        if (disp) disp.style.color = activeStage.color;
        if (stageBadge) {
            stageBadge.style.display = 'inline-flex';
            stageBadge.style.alignItems = 'center';
            stageBadge.style.gap = '5px';
            stageBadge.style.background = activeStage.bg;
            stageBadge.style.color = activeStage.color;
            stageBadge.style.border = `1px solid ${activeStage.border}`;
            stageBadge.innerHTML = `${activeStage.icon} ระยะที่ ${activeStage.num}: ${activeStage.badge}`;
        }
        if (bar) bar.style.width = (pct * 100) + '%';

        // Toggle Button State
        if (toggleBtn) {
            toggleBtn.classList.add('is-fasting');
            toggleBtn.style.background = '';
            if (btnIcon) btnIcon.innerHTML = fcIcon('pause-circle', { size: 16 });
            if (btnText) btnText.textContent = 'สิ้นสุดการอดอาหาร';
        }

        // 5 Milestone Beads on Dial
        updateIfBeads(elapsedHours);

        // Check if user has eaten meals AFTER the current fasting session started
        const conflictBanner = document.getElementById('ifMealConflictBanner');
        const tc = (typeof todayCheck === 'function') ? todayCheck() : null;
        const mealsDuringFast = getMealsDuringFast(tc, D.if.start);
        if (conflictBanner) {
            if (mealsDuringFast.length > 0) {
                const fMeal = mealsDuringFast[0];
                const mTimeMs = getMealTimeMs(fMeal) || Date.now();
                const actualFastH = Math.max(0, (mTimeMs - D.if.start) / 3600000);
                const fh = Math.floor(actualFastH);
                const fm = Math.floor((actualFastH % 1) * 60);
                const durText = `${fh} ชม. ${fm} นาที`;

                conflictBanner.style.display = 'block';
                conflictBanner.innerHTML = `
                    <div style="background:rgba(239,68,68,0.08); border:1.5px solid #ef4444; border-radius:14px; padding:12px 14px; text-align:left; box-shadow:0 4px 12px rgba(239,68,68,0.1);">
                        <div style="display:flex; flex-direction:column; gap:10px;">
                            <div>
                                <div style="font-size:13px; font-weight:800; color:#dc2626; display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                                    <span>${fcIcon('alert-triangle')} ตรวจพบการทานอาหารระหว่างอด</span>
                                    <span class="tag" style="background:#fee2e2; color:#b91c1c; font-size:10px; padding:1px 6px;">${fMeal.time || ''}</span>
                                </div>
                                <div style="font-size:12px; color:#475569; margin-top:4px; line-height:1.45;">
                                    บันทึก <b>${fMeal.name}</b> (${fMeal.cal} kcal) แล้ว — สภาวะ Fasting สิ้นสุดลงทางสรีรวิทยา
                                </div>
                            </div>
                            <button type="button" class="btn sm" onclick="endFastingFromLoggedMeal()" style="width:100%; background:#dc2626; color:#fff; border:none; border-radius:10px; font-size:12px; font-weight:800; padding:9px 12px; cursor:pointer; box-shadow:0 2px 8px rgba(220,38,38,0.25);">
                                ${fcIcon('zap')} ตัดรอบ Fast (${durText})
                            </button>
                        </div>
                    </div>
                `;
            } else {
                conflictBanner.style.display = 'none';
                conflictBanner.innerHTML = '';
            }
        }

        if (stText) stText.textContent = diffSec >= goalSec ? 'ครบเป้าหมายแล้ว' : 'กำลังอดอาหาร';
    } else {
        const conflictBanner = document.getElementById('ifMealConflictBanner');
        if (conflictBanner) {
            conflictBanner.style.display = 'none';
            conflictBanner.innerHTML = '';
        }

        const tc = (typeof todayCheck === 'function') ? todayCheck() : null;
        const mealsToday = (tc && tc.meals) ? tc.meals.filter(m => (Number(m.cal) || 0) > 0) : [];

        // Fasting Not Active — Check if currently within Feeding Window (e.g. 8h)
        const eatGoalHrs = 24 - goalHrs; // e.g. 8h for 16:8
        const eatGoalSec = eatGoalHrs * 3600;

        let eatStartMs = D.if?.eatingWindowStart;
        if (!eatStartMs && mealsToday.length > 0 && mealsToday[0].time) {
            const parts = mealsToday[0].time.split(':');
            const mDate = new Date();
            mDate.setHours(parseInt(parts[0], 10), parseInt(parts[1], 10), 0, 0);
            eatStartMs = mDate.getTime();
        }

        const elapsedEatSec = eatStartMs ? Math.max(0, Math.floor((now - eatStartMs) / 1000)) : 0;
        const isEatingWindow = eatStartMs && (elapsedEatSec < eatGoalSec);

        if (isEatingWindow) {
            const remainSec = Math.max(0, eatGoalSec - elapsedEatSec);
            const rh = Math.floor(remainSec / 3600);
            const rm = Math.floor((remainSec % 3600) / 60);
            const rs = remainSec % 60;

            if (cardTitle) cardTitle.textContent = 'ช่วงเวลารับประทานอาหาร (Eating Window)';
            if (timerSub) timerSub.textContent = 'เหลือเวลากินอาหารอีก';
            if (dayLabel) dayLabel.textContent = 'วันนี้';
            disp.textContent = `${String(rh).padStart(2, '0')}:${String(rm).padStart(2, '0')}:${String(rs).padStart(2, '0')}`;

            const eatStartDate = new Date(eatStartMs);
            const eatEndDate = new Date(eatStartMs + eatGoalSec * 1000);

            if (startDayEl) startDayEl.textContent = 'เริ่มกินอาหาร';
            if (stTime) stTime.textContent = formatThaiTime(eatStartDate);
            if (endDayEl) endDayEl.textContent = 'หมดเวลากิน';
            if (endTimeEl) endTimeEl.textContent = formatThaiTime(eatEndDate);

            const eatPct = Math.min(1, Math.max(0.04, elapsedEatSec / eatGoalSec));
            const stageBadge = document.getElementById('ifStageStatusBadge');
            if (stageBadge) stageBadge.style.display = 'none';
            if (disp) disp.style.color = '#0f172a';
            if (arcEl && typeof arcEl.setAttribute === 'function') {
                // Keep IF fasting arc hidden while in Eating Window (fasting hasn't started)
                arcEl.setAttribute('stroke-dashoffset', '462');
                arcEl.setAttribute('stroke-opacity', '0');
            }
            if (bar) bar.style.width = (eatPct * 100) + '%';

            if (toggleBtn) {
                toggleBtn.classList.remove('is-fasting');
                toggleBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
                if (btnIcon) btnIcon.innerHTML = fcIcon('play', { size: 16 });
                if (btnText) btnText.textContent = 'เริ่มอดอาหารรอบใหม่';
            }
            if (stText) stText.textContent = 'ช่วงเวลารับประทานอาหาร';
            updateIfBeads(0);
        } else {
            // Fasting Not Started (WiseMeal default view)
            const defaultStart = new Date();
            defaultStart.setHours(18, 0, 0, 0);

            if (cardTitle) cardTitle.textContent = 'พร้อมเริ่มอดอาหารหรือยัง?';
            if (timerSub) timerSub.textContent = 'เริ่มอดอาหาร';
            if (dayLabel) dayLabel.textContent = 'วันนี้';
            disp.textContent = '18:00';

            if (startDayEl) startDayEl.textContent = 'วันนี้';
            if (stTime) stTime.textContent = '18:00';

            const endH = (18 + goalHrs) % 24;
            const isNextDay = (18 + goalHrs) >= 24;
            if (endDayEl) endDayEl.textContent = isNextDay ? 'พรุ่งนี้' : 'วันนี้';
            if (endTimeEl) endTimeEl.textContent = `${String(endH).padStart(2, '0')}:00`;

            const stageBadge = document.getElementById('ifStageStatusBadge');
            if (stageBadge) stageBadge.style.display = 'none';
            if (disp) disp.style.color = '#0f172a';
            if (arcEl && typeof arcEl.setAttribute === 'function') {
                arcEl.setAttribute('stroke-dashoffset', '462');
                arcEl.setAttribute('stroke-opacity', '0');
                arcEl.setAttribute('stroke', '#0284c7');
            }
            if (bar) bar.style.width = '0%';

            if (toggleBtn) {
                toggleBtn.classList.remove('is-fasting');
                toggleBtn.style.background = '';
                if (btnIcon) btnIcon.innerHTML = fcIcon('play', { size: 16 });
                if (btnText) btnText.textContent = 'เริ่มอดอาหาร';
            }

            updateIfBeads(0);
            if (stText) stText.textContent = 'พร้อมเริ่มอดอาหาร';
        }
    }
}

function updateIfBeads(elapsedHours) {
    const thresholds = [0.001, 4, 8, 12, 16];
    const stages = (typeof IF_METABOLIC_STAGES !== 'undefined') ? IF_METABOLIC_STAGES : null;
    const isFasting = elapsedHours > 0;
    for (let i = 0; i < 5; i++) {
        const el = document.getElementById(`ifBead${i + 1}`);
        if (!el) continue;
        const isActive = isFasting && elapsedHours >= thresholds[i];
        el.classList.toggle('active', isActive);
        if (isActive && stages && stages[i]) {
            el.style.borderColor = stages[i].color;
            el.style.background = stages[i].bg;
            el.style.boxShadow = `0 0 10px ${stages[i].color}55`;
        } else {
            el.style.borderColor = '';
            el.style.background = '';
            el.style.boxShadow = '';
        }
    }
}

setInterval(() => {
    if (document.getElementById('p-if').classList.contains('on')) {
        updateIFUI();
    }
}, 1000);


const _origUpdateIFUIV2 = updateIFUI;
updateIFUI = function() {
    _origUpdateIFUIV2();
    if (typeof renderFastingMetabolicStages === 'function') {
        try { renderFastingMetabolicStages(); } catch (e) {}
    }
};

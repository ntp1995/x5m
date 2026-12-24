/* FitCoach v3.0 — Water Logging, Cloud Favorites & Firebase Cloud-First Sync */
/* ============ CLOUD FAVORITES & PROTEIN LIBRARY ============ */
function saveScannedToFavorites(portion) {
    const name = (document.getElementById('aiFoodName')?.value || 'อาหาร').trim();
    const cal = Math.round(Number(document.getElementById('aiCal')?.value) || 0);
    const pro = Math.round(Number(document.getElementById('aiPro')?.value) || 0);
    const carbs = Math.round(Number(document.getElementById('aiCarbs')?.value) || 0);
    const fat = Math.round(Number(document.getElementById('aiFat')?.value) || 0);
    const sugar = Math.round(Number(document.getElementById('aiSugar')?.value) || 0);
    const sodium = Math.round(Number(document.getElementById('aiSodium')?.value) || 0);
    const fiber = Math.round((Number(document.getElementById('aiFiber')?.value) || 0) * 10) / 10;
    const pStr = portion || '1 หน่วยบริโภค';
    const base = window._aiScanBase || {};

    if (!D.cfg.savedFoods) D.cfg.savedFoods = [];
    const existingIdx = D.cfg.savedFoods.findIndex(f => f.name.toLowerCase() === name.toLowerCase());
    const newFav = {
        id: 'fav_' + Date.now(),
        name: name,
        portion: pStr,
        cal: cal,
        pro: pro,
        carbs: carbs,
        fat: fat,
        sugar: sugar,
        sodium: sodium,
        fiber: fiber || base.fiber || 0,
        nutriGrade: base.nutriGrade || 'B',
        healthScore: base.healthScore || 7,
        satietyScore: base.satietyScore || 7,
        coachTip: base.coachTip || '',
        ingredients: base.ingredients || [],
        cat: (pro >= 20 || name.includes('โปรตีน') || name.includes('เวย์')) ? 'protein' : 'fav',
        updatedAt: Date.now()
    };
    if (existingIdx >= 0) {
        D.cfg.savedFoods[existingIdx] = newFav;
    } else {
        D.cfg.savedFoods.unshift(newFav);
    }
    save();
    if (currentUser && fbDb) pushToCloud();

    const btn = document.getElementById('btnSaveFavCloud');
    if (btn) {
        btn.textContent = ' อยู่ในคลังแล้ว';
        btn.style.background = 'rgba(16,185,129,0.15)';
        btn.style.borderColor = '#10b981';
        btn.style.color = '#10b981';
        btn.onclick = null;
    }
    msg(fcIcon('star') + ' บันทึก "' + name + '" (เกรด ' + (newFav.nutriGrade || 'A') + ') ลงคลังเมนูโปรด & ซิงก์คลาวด์แล้ว');
}

async function addNewCustomFavoriteFood() {
    fcClose();
    const name = await fcPrompt('ชื่อเมนูโปรดหรือเครื่องดื่ม (เช่น นมโปรตีน Hoppe รสกาแฟ):', '');
    if (!name) return setTimeout(() => openAddMealModal(), 200);
    const portion = await fcPrompt('ขนาด/หน่วยบริโภค (เช่น 1 ขวด 350ml):', '1 ขวด (~350ml)') || '1 ขวด';
    const cal = parseInt(await fcPrompt('พลังงานทั้งหมด (kcal):', '180')) || 0;
    const pro = parseInt(await fcPrompt('โปรตีน (กรัม):', '28')) || 0;
    const carbs = parseInt(await fcPrompt('คาร์โบไฮเดรต (กรัม):', '6')) || 0;
    const fat = parseInt(await fcPrompt('ไขมัน (กรัม):', '2')) || 0;

    if (!D.cfg.savedFoods) D.cfg.savedFoods = [];
    D.cfg.savedFoods.unshift({
        id: 'fav_' + Date.now(),
        name: name.trim(),
        portion: portion.trim(),
        cal: cal,
        pro: pro,
        carbs: carbs,
        fat: fat,
        cat: (pro >= 20 || name.includes('โปรตีน') || name.includes('เวย์')) ? 'protein' : 'fav',
        updatedAt: Date.now()
    });
    save();
    if (currentUser && fbDb) pushToCloud();
    setTimeout(() => {
        openAddMealModal();
        setFoodCategoryFilter('fav');
        fcAlert(fcIcon('check-circle') + ' เพิ่มเมนู "' + name + '" ลงในคลังคลาวด์เรียบร้อยแล้ว!');
    }, 300);
}

async function deleteFavoriteFood(id, event) {
    if (event) event.stopPropagation();
    const confirmed = await fcConfirm('ต้องการลบเมนูนี้ออกจากคลังคลาวด์ใช่หรือไม่?', fcIcon('trash') + ' ยืนยันการลบ');
    if (!confirmed) return;
    D.cfg.savedFoods = (D.cfg.savedFoods || []).filter(f => f.id !== id);
    save();
    if (currentUser && fbDb) pushToCloud();
    filterFoodListUI();
    msg(fcIcon('trash') + ' ลบเมนูออกจากคลังเรียบร้อยแล้ว');
}

function quickLogSavedFood(id) {
    const food = (D.cfg.savedFoods || []).find(f => f.id === id);
    if (!food) return;
    const mType = document.getElementById('modalMealTypeSelect')?.value || 'lunch';
    const extraMeta = {
        fiber: food.fiber || 0,
        nutriGrade: food.nutriGrade,
        healthScore: food.healthScore,
        satietyScore: food.satietyScore,
        coachTip: food.coachTip,
        ingredients: food.ingredients
    };
    addMealToToday(mType, food.name, food.portion, food.cal, food.pro, food.carbs, food.fat, food.sugar || 0, food.sodium || 0, extraMeta);
    fcClose();
    msg(fcIcon('check-circle') + ' บันทึก "' + food.name + '" ลงในมื้อแล้ว');
}

window.saveAIFoodAsFavorite = function(name, cal, event) {
    if (!D.cfg.myFoods) D.cfg.myFoods = [];
    D.cfg.myFoods.unshift({ n: name, c: cal });
    save();
    if (currentUser && fbDb) pushToCloud();
    if (event) {
        event.target.textContent = ' บันทึกลงเมนูโปรดแล้ว!';
        event.target.style.color = 'var(--acc)';
        event.target.style.borderColor = 'var(--acc)';
        event.target.onclick = null;
    }
};

async function addCustomFood() {
    fcClose();
    const name = await fcPrompt('ชื่อเมนูโปรดของคุณ (เช่น ข้าวผัด):', '');
    if (!name) return setTimeout(() => quickAdd('cal'), 300);
    const cal = await fcPrompt(`พลังงานของ ${name} (kcal):`, '350');
    if (!cal || isNaN(cal)) return setTimeout(() => quickAdd('cal'), 300);
    
    if (!D.cfg.myFoods) D.cfg.myFoods = [];
    D.cfg.myFoods.unshift({ n: name.trim(), c: parseInt(cal) });
    save();
    setTimeout(() => quickAdd('cal'), 300);
}

window.removeCustomFood = function(idx, event) {
    event.stopPropagation();
    D.cfg.myFoods.splice(idx, 1);
    save();
    fcClose();
    setTimeout(() => quickAdd('cal'), 300);
};


/* ============ WATER INTAKE LOGGING (ML / LITER) ============ */
function openWaterLogModal() {
    const tc = todayCheck();
    const curWat = tc?.water || 0;
    const tgt = WATER_TARGET || 2700;
    const pct = Math.min(100, Math.round((curWat / tgt) * 100));

    const html = `
        <style>
            .fc-modal-actions { display: none !important; }
            .water-quick-chip {
                background: var(--card2);
                border: 1px solid var(--line);
                color: var(--dim);
                font-size: 11.5px;
                font-weight: 700;
                padding: 5px 9px;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.15s;
            }
            .water-quick-chip:active {
                background: var(--vio);
                color: #fff;
                border-color: var(--vio);
                transform: scale(0.96);
            }
        </style>
        <div style="text-align:center; margin-bottom:14px;">
            <div style="font-size:32px; font-weight:900; color:var(--vio); line-height:1.2;">
                ${curWat.toLocaleString()} <span style="font-size:16px; font-weight:600; color:var(--dim);">/ ${tgt.toLocaleString()} มล.</span>
            </div>
            <div style="font-size:12.5px; color:var(--dim); margin-top:2px;">
                ~${(curWat / 1000).toFixed(2)} / ${(tgt / 1000).toFixed(1)} ลิตร (${pct}%)
            </div>
            <div style="background:var(--card2); border-radius:8px; height:8px; overflow:hidden; margin-top:10px; border:1px solid var(--line);">
                <div style="width:${pct}%; height:100%; background:var(--vio); border-radius:8px; transition:width 0.3s;"></div>
            </div>
        </div>

        <div style="font-size:12.5px; font-weight:700; color:var(--dim); margin-bottom:8px; text-align:left;">${fcIcon('zap')} เลือกขนาดภาชนะที่ดื่ม (กดเพื่อบวกทันที):</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:14px;">
            <button class="btn sm" onclick="addWaterMl(250)" style="padding:10px 8px; font-size:12.5px; background:var(--card2); border:1px solid var(--line); color:var(--tx); text-align:center; border-radius:12px;">
                ${fcIcon('droplets')} <b>+250 ml</b><br><span style="font-size:10.5px; color:var(--dim);">แก้วน้ำทั่วไป / กาแฟ</span>
            </button>
            <button class="btn sm" onclick="addWaterMl(350)" style="padding:10px 8px; font-size:12.5px; background:var(--card2); border:1px solid var(--line); color:var(--tx); text-align:center; border-radius:12px;">
                ${fcIcon('flame')} <b>+350 ml</b><br><span style="font-size:10.5px; color:var(--dim);">แก้วมัค / กระป๋อง</span>
            </button>
            <button class="btn sm" onclick="addWaterMl(500)" style="padding:10px 8px; font-size:12.5px; background:var(--card2); border:1px solid var(--line); color:var(--tx); text-align:center; border-radius:12px;">
                ${fcIcon('droplets')} <b>+500 ml</b><br><span style="font-size:10.5px; color:var(--dim);">ขวดน้ำเล็กมาตรฐาน</span>
            </button>
            <button class="btn sm" onclick="addWaterMl(600)" style="padding:10px 8px; font-size:12.5px; background:rgba(139,92,246,0.12); border:1px solid rgba(139,92,246,0.3); color:var(--vio); text-align:center; border-radius:12px;">
                ${fcIcon('droplets')} <b>+600 ml</b><br><span style="font-size:10.5px; color:var(--dim);">แก้ว Tyeso / ขวด 600</span>
            </button>
            <button class="btn sm" onclick="addWaterMl(750)" style="padding:10px 8px; font-size:12.5px; background:var(--card2); border:1px solid var(--line); color:var(--tx); text-align:center; border-radius:12px;">
                ${fcIcon('droplets')} <b>+750 ml</b><br><span style="font-size:10.5px; color:var(--dim);">กระบอกน้ำสปอร์ต</span>
            </button>
            <button class="btn sm" onclick="addWaterMl(1000)" style="padding:10px 8px; font-size:12.5px; background:rgba(16,185,129,0.12); border:1px solid rgba(16,185,129,0.3); color:#059669; text-align:center; border-radius:12px;">
                ${fcIcon('droplets')} <b>+1,000 ml (1L)</b><br><span style="font-size:10.5px; color:var(--dim);">ขวดลิตร / Yeti ใหญ่</span>
            </button>
        </div>

        <div style="border-top:1px solid var(--line); padding-top:12px; margin-top:8px;">
            <div style="font-size:12.5px; font-weight:700; color:var(--dim); margin-bottom:8px; text-align:left;">${fcIcon('pencil')} หรือกรอกปริมาณที่ดื่ม (มล. / ml):</div>
            <div style="display:flex; gap:8px; align-items:center;">
                <div style="position:relative; flex:1; min-width:0;">
                    <input type="number" id="customWaterInput" step="50" min="10" max="5000" placeholder="เช่น 300 หรือ 450" 
                        onkeyup="if(event.key==='Enter')addCustomWater()"
                        style="width:100% !important; margin:0 !important; padding:11px 40px 11px 14px; font-size:15px; font-weight:700; background:var(--bg); border:1.5px solid var(--line); color:var(--tx); border-radius:12px; box-sizing:border-box; text-align:left; -moz-appearance:textfield;">
                    <span style="position:absolute; right:12px; top:50%; transform:translateY(-50%); font-size:12px; color:var(--dim); pointer-events:none; font-weight:600;">มล.</span>
                </div>
                <button type="button" class="btn sm" onclick="addCustomWater()" 
                    style="width:auto !important; flex:0 0 auto; margin:0 !important; padding:11px 18px; font-size:13.5px; font-weight:800; background:var(--acc); color:#fff; border-radius:12px; white-space:nowrap; cursor:pointer;">
                    + เพิ่ม
                </button>
            </div>
            <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap; justify-content:flex-start;">
                <button type="button" class="water-quick-chip" onclick="setCustomWaterVal(150)">150</button>
                <button type="button" class="water-quick-chip" onclick="setCustomWaterVal(200)">200</button>
                <button type="button" class="water-quick-chip" onclick="setCustomWaterVal(300)">300</button>
                <button type="button" class="water-quick-chip" onclick="setCustomWaterVal(450)">450</button>
                <button type="button" class="water-quick-chip" onclick="setCustomWaterVal(800)">800</button>
                <span style="font-size:11px; color:var(--dim); align-self:center; margin-left:2px;">มล.</span>
            </div>
        </div>

        ${curWat > 0 ? `
        <div style="margin-top:14px; display:flex; justify-content:space-between; align-items:center; border-top:1px dashed var(--line); padding-top:10px;">
            <button type="button" onclick="subtractWaterMl(250)" style="background:transparent; border:none; color:var(--dim); font-size:12px; cursor:pointer; padding:4px 6px;">↺ ลบออก 250 ml</button>
            <button type="button" onclick="setWaterTotal(0)" style="background:transparent; border:none; color:var(--red); font-size:12px; cursor:pointer; padding:4px 6px;"> ล้างเป็น 0</button>
        </div>` : ''}

        <div style="margin-top:14px; text-align:center;">
            <button type="button" onclick="fcClose()" style="background:var(--card2); border:1px solid var(--line); color:var(--dim); font-size:13px; font-weight:700; padding:9px 24px; border-radius:99px; cursor:pointer; width:100%;">${fcIcon('x')} ปิดหน้าต่าง</button>
        </div>
    `;

    fcAlert(html, fcIcon('droplets') + ' บันทึกปริมาณน้ำดื่ม');
}

function setCustomWaterVal(val) {
    const inp = document.getElementById('customWaterInput');
    if (inp) {
        inp.value = val;
        inp.focus();
    }
}

function addWaterMl(ml) {
    if (!ml || isNaN(ml)) return;
    let rec = D.checks.find(x => x.d === iso());
    if (!rec) {
        rec = { d: iso(), w: null, bf: null, hrv: null, pain: null, cal: 0, protein: 0, water: 0, meals: [] };
        D.checks.push(rec);
    }
    rec.water = (rec.water || 0) + ml;
    rec.updatedAt = Date.now();
    save();
    render();
    if (currentUser && fbDb) {
        pushToCloud();
    }
    fcClose();
    msg(fcIcon('droplets') + ' ดื่มน้ำเพิ่ม +' + ml.toLocaleString() + ' ml แล้ว (รวมวันนี้: ' + rec.water.toLocaleString() + ' ml)');
}

function subtractWaterMl(ml) {
    let rec = D.checks.find(x => x.d === iso());
    if (rec && rec.water) {
        rec.water = Math.max(0, rec.water - ml);
        save();
        render();
        if (currentUser && fbDb) {
            pushToCloud();
        }
        fcClose();
        msg(fcIcon('droplets') + ' หักลบน้ำดื่ม -' + ml + ' ml แล้ว (เหลือ: ' + rec.water.toLocaleString() + ' ml)');
    }
}

function setWaterTotal(val) {
    let rec = D.checks.find(x => x.d === iso());
    if (rec) {
        rec.water = val;
        save();
        render();
        if (currentUser && fbDb) {
            pushToCloud();
        }
        fcClose();
        msg(fcIcon('droplets') + ' ปรับค่าน้ำดื่มเป็น ' + val + ' ml แล้ว');
    }
}

function addCustomWater() {
    const input = document.getElementById('customWaterInput');
    const val = parseInt(input?.value);
    if (!val || val <= 0) return fcAlert('กรุณากรอกปริมาณน้ำที่มากกว่า 0 มล.');
    addWaterMl(val);
}

async function quickAdd(type) {
    let val, label;
    if (type === 'cal') { 
        const TF = [
            {n: 'ข้าวกะเพราหมู/ไก่', c: 580}, {n: 'ข้าวกะเพราไข่ดาว', c: 120}, {n: 'ข้าวมันไก่', c: 600}, {n: 'ข้าวหมูแดง', c: 540},
            {n: 'ข้าวขาหมู', c: 690}, {n: 'ข้าวไข่เจียว', c: 450}, {n: 'ก๋วยเตี๋ยวน้ำใส', c: 350},
            {n: 'ก๋วยเตี๋ยวต้มยำ', c: 450}, {n: 'ผัดไทย', c: 600}, {n: 'ส้มตำไทย', c: 150},
            {n: 'ไก่ย่าง 1 ไม้', c: 150}, {n: 'หมูปิ้ง 1 ไม้', c: 130}, {n: 'ข้าวเหนียว', c: 160},
            {n: 'โจ๊กหมูไข่', c: 250}, {n: 'ชาบู/หมูกระทะ', c: 1000}, {n: 'อเมริกาโน่', c: 15},
            {n: 'ลาเต้เย็น', c: 150}, {n: 'ชานมไข่มุก', c: 350}, {n: 'เวย์โปรตีน 1 scoop', c: 120}
        ];
        const allFoods = [...(D.cfg.myFoods || []), ...TF];
        
        const html = `<div style="display:flex; gap:8px; margin-bottom:10px;">
            <button class="btn" style="flex:1; border:1px solid var(--acc); background:transparent; color:var(--acc); font-size:13px; padding:8px;" onclick="aiFoodScanner('image')">${fcIcon('camera')} ถ่ายรูปให้ AI ดู</button>
            <button class="btn" style="flex:1; border:1px solid var(--acc); background:transparent; color:var(--acc); font-size:13px; padding:8px;" onclick="aiFoodScanner('text')">${fcIcon('sparkles')} พิมพ์บอก AI</button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <div style="font-size:12px; color:var(--dim); text-align:left;">เมนูประจำ:</div>
            <button class="btn" style="padding:4px 8px; font-size:12px; border:1px solid var(--line); background:transparent; color:var(--tx);" onclick="addCustomFood()">${fcIcon('plus')} เพิ่มของโปรด</button>
        </div>
        <div style="text-align:left; font-size:14px; max-height:220px; overflow-y:auto; margin-bottom:10px; border:1px solid var(--line); border-radius:8px; padding:4px;">
            ${allFoods.map((f, i) => `<div onclick="document.getElementById('fcInput').value='${f.c}'; document.getElementById('fcOk').click();" style="display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid var(--line); cursor:pointer;">
                <span>${f.n}</span>
                <span style="color:var(--acc); font-weight:bold;">${f.c} ${i < (D.cfg.myFoods?.length||0) ? `<button onclick="removeCustomFood(${i}, event)" style="margin-left:8px; background:none; border:none; color:var(--red); font-size:12px; cursor:pointer; padding:0;">${fcIcon('x')}</button>` : ''}</span>
            </div>`).join('')}
        </div><div style="font-size:12px; color:var(--dim); text-align:left;">หรือพิมพ์ตัวเลข (kcal) ด้วยตัวเอง:</div>`;
        
        let r = await fcPrompt('บันทึกแคลอรี่มื้อนี้<br><br>' + html, '');
        if(r===null || r==='') return;
        val = parseInt(r); label = 'แคล'; 
    }
    else if (type === 'protein') { 
        let r = await fcPrompt('เพิ่มโปรตีนกี่กรัม?', '30');
        if(r===null) return;
        val = parseInt(r); label = 'โปรตีน'; 
    }
    else if (type === 'water') { openWaterLogModal(); return; }
    if (!val || isNaN(val) || val <= 0) return;
    let rec = D.checks.find(x => x.d === iso());
    if (!rec) {
        rec = { d: iso(), w: null, bf: null, hrv: null, pain: null, cal: 0, protein: 0, water: 0, meals: [] };
        D.checks.push(rec);
    }
    rec.meals = rec.meals || [];
    if (type === 'cal') {
        rec.meals.push({ id: 'qa_' + Date.now(), name: `บันทึกแคลอรี่ด่วน (${val} kcal)`, portion: '1 รายการ', time: formatThaiTime(), type: 'snack', cal: val, pro: 0, carbs: 0, fat: 0, sugar: 0, sodium: 0 });
        if (typeof recalculateDailyNutrition === 'function') recalculateDailyNutrition(rec);
        else rec.cal = (rec.cal || 0) + val;
    } else if (type === 'protein') {
        const estCal = Math.round(val * 4);
        rec.meals.push({ id: 'qa_' + Date.now(), name: `เสริมโปรตีนด่วน (+${val}g)`, portion: '1 รายการ', time: formatThaiTime(), type: 'snack', cal: estCal, pro: val, carbs: 0, fat: 0, sugar: 0, sodium: 0 });
        if (typeof recalculateDailyNutrition === 'function') recalculateDailyNutrition(rec);
        else { rec.protein = (rec.protein || 0) + val; rec.cal = (rec.cal || 0) + estCal; }
    } else if (type === 'water') {
        rec.water = (rec.water || 0) + val;
    }
    rec.updatedAt = Date.now();
    save(); render(); autoSync();
    setTimeout(()=>fcAlert(`+${val} ${label} แล้ว!`), 200);
}
function charts() {
    let limit = 40;
    if (window._weightChartFilter === 'week') limit = 7;
    else if (window._weightChartFilter === 'month') limit = 30;
    else if (window._weightChartFilter === 'quarter') limit = 90;

    const validChecks = (D.checks || []).filter(x => x && x.w != null && x.w >= 30).sort((a, b) => (a.d || '').localeCompare(b.d || ''));
    const d = validChecks.slice(-limit);
    const box = document.getElementById('chart');

    if (box) {
        if (d.length < 1) {
            box.innerHTML = '<div class="sub" style="text-align:center;padding:24px;">บันทึกน้ำหนักเพื่อเริ่มดูกราฟแนวโน้ม</div>';
        } else if (d.length === 1) {
            const singleW = (+d[0].w).toFixed(1);
            box.innerHTML = `
                <div style="background:var(--card2); border-radius:12px; padding:20px; text-align:center;">
                    <div style="font-size:24px; font-weight:900; color:#00c070; margin-bottom:4px;">${singleW} kg</div>
                    <div style="font-size:12.5px; color:var(--dim);">บันทึกน้ำหนักอีก 1 วันขึ้นไปเพื่อเริ่มแสดงเส้นแนวโน้ม</div>
                </div>`;
        } else {
            const targetW = D.cfg.targetWeight || 70.0;
            const Wd = 300, H = 130;
            const allW = d.map(x => Number(x.w));
            const maxVal = Math.max(...allW, targetW);
            const minVal = Math.min(...allW, targetW);
            const pad = Math.max(1, (maxVal - minVal) * 0.2);
            const mx = Math.ceil(maxVal + pad);
            const mn = Math.floor(minVal - pad);

            const pt = d.map((x, i) => [
                (i / (d.length - 1)) * Wd,
                H - ((x.w - mn) / Math.max(0.5, (mx - mn))) * H
            ]);
            const gy = H - ((targetW - mn) / Math.max(0.5, (mx - mn))) * H;

            // Generate Y-axis grid lines (every 2-4 kg)
            const stepY = (mx - mn) <= 6 ? 2 : Math.round((mx - mn) / 4);
            const gridLines = [];
            for (let v = mn; v <= mx; v += stepY) {
                const yPos = H - ((v - mn) / Math.max(0.5, (mx - mn))) * H;
                if (yPos >= 0 && yPos <= H) {
                    gridLines.push(`
                        <line x1="0" y1="${yPos.toFixed(1)}" x2="${Wd}" y2="${yPos.toFixed(1)}" stroke="var(--line)" stroke-width="0.8" opacity="0.6"/>
                        <text x="-4" y="${(yPos + 3).toFixed(1)}" fill="var(--dim)" font-size="8.5" text-anchor="end" font-weight="600">${v}</text>
                    `);
                }
            }

            // X-axis date labels
            const dateLabels = d.map((x, i) => {
                const parts = x.d.split('-');
                const label = `${parts[2]}/${parts[1]}`;
                const xPos = pt[i][0];
                return `<text x="${xPos.toFixed(1)}" y="${H + 18}" fill="var(--dim)" font-size="9" text-anchor="middle" font-weight="600">${label}</text>`;
            }).join('');

            // Latest point indicator & tooltip badge
            const lastIdx = pt.length - 1;
            const lastPt = pt[lastIdx];
            const latestW = (+d[lastIdx].w).toFixed(1);

            box.innerHTML = `
                <svg viewBox="-24 -16 ${Wd + 34} ${H + 42}" style="width:100%; overflow:visible;">
                    ${gridLines.join('')}
                    <!-- Target Line -->
                    <line x1="0" y1="${gy.toFixed(1)}" x2="${Wd}" y2="${gy.toFixed(1)}" stroke="#10b981" stroke-dasharray="4 4" stroke-width="1.5" opacity="0.85"/>
                    <text x="${Wd + 4}" y="${(gy + 3).toFixed(1)}" fill="#10b981" font-size="9" text-anchor="start" font-weight="700">เป้า ${targetW}</text>

                    <!-- Trend Line -->
                    <polyline points="${pt.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#00c070" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                    
                    <!-- Vertical Crosshair Line for Latest -->
                    <line x1="${lastPt[0].toFixed(1)}" y1="0" x2="${lastPt[0].toFixed(1)}" y2="${H}" stroke="#00c070" stroke-dasharray="3 3" stroke-width="1.2" opacity="0.6"/>

                    <!-- Data Points -->
                    ${pt.map((p, i) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === lastIdx ? '4.5' : '3'}" fill="#00c070" stroke="#ffffff" stroke-width="1.5"/>`).join('')}

                    <!-- Tooltip badge at latest point -->
                    <g transform="translate(${(lastPt[0] - 18).toFixed(1)}, ${(lastPt[1] - 22).toFixed(1)})">
                        <rect width="36" height="18" rx="5" fill="#00c070"/>
                        <text x="18" y="12" fill="#ffffff" font-size="9.5" font-weight="900" text-anchor="middle">${latestW}</text>
                    </g>

                    ${dateLabels}
                </svg>
            `;
        }
    }

    const pd = D.checks.filter(x => x.pain != null).slice(-40), pb = document.getElementById('painChart');
    if (pb) {
        if (pd.length < 2) pb.innerHTML = '<div class="sub">กรอกระดับปวดหลังทุกเช้าเพื่อดูแนวโน้ม (0-10)</div>';
        else {
            const Wd = 300, H = 80; const pt = pd.map((x, i) => [i / (pd.length - 1) * Wd, H - x.pain / 10 * H]);
            pb.innerHTML = `<svg viewBox="-4 -8 ${Wd + 8} ${H + 18}" style="width:100%">
        <polyline points="${pt.map(p => p.join(',')).join(' ')}" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
        ${pt.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#f59e0b"/>`).join('')}
        <text x="0" y="${H + 14}" fill="#8b98ab" font-size="9">0 = ไม่ปวด • 10 = ปวดมาก</text></svg>`;
        }
    }

    /* --- Calorie Chart --- */
    const cd = D.checks.filter(x => x.cal > 0).slice(-40), cb = document.getElementById('calChart');
    if (cb) {
        if (cd.length < 2) cb.innerHTML = '<div class="sub">บันทึกแคลอรี่อย่างน้อย 2 วันเพื่อดูกราฟ</div>';
        else {
            const Wd = 300, H = 90, mx = Math.max(...cd.map(x => x.cal), CAL_TARGET + 200);
            const pt = cd.map((x, i) => [i / (cd.length - 1) * Wd, H - x.cal / mx * H]);
            const tgtY = H - CAL_TARGET / mx * H;
            const avg7 = cd.slice(-7).reduce((a, x) => a + x.cal, 0) / Math.min(7, cd.length);
            cb.innerHTML = `<svg viewBox="-4 -8 ${Wd + 8} ${H + 28}" style="width:100%">
        <line x1="0" y1="${tgtY}" x2="${Wd}" y2="${tgtY}" stroke="#a78bfa" stroke-dasharray="4 4" stroke-width="1.5"/>
        <text x="${Wd}" y="${tgtY - 4}" fill="#a78bfa" font-size="9" text-anchor="end">เป้า ${CAL_TARGET}</text>
        <polyline points="${pt.map(p => p.join(',')).join(' ')}" fill="none" stroke="#a78bfa" stroke-width="2.5"/>
        ${pt.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#a78bfa"/>`).join('')}
        <text x="0" y="${H + 18}" fill="#8b98ab" font-size="9">เฉลี่ย 7 วัน: ${Math.round(avg7).toLocaleString()} kcal</text></svg>`;
        }
    }
}

/* ============ FIREBASE & GOOGLE AUTH SYNC ============ */
const firebaseConfig = {
    apiKey: "AIzaSyBzvOYLYqCLsISDFxMP190RJ-c_UoZ5-cE",
    authDomain: "fitcoachx5.firebaseapp.com",
    projectId: "fitcoachx5",
    storageBucket: "fitcoachx5.firebasestorage.app",
    messagingSenderId: "829215967374",
    appId: "1:829215967374:web:02f87a90452a65a61361df"
};

let fbApp = (typeof window !== 'undefined' && window.fbApp) ? window.fbApp : null;
let fbAuth = (typeof window !== 'undefined' && window.fbAuth) ? window.fbAuth : null;
let fbDb = (typeof window !== 'undefined' && window.fbDb) ? window.fbDb : null;
let currentUser = null, fbUnsubscribe = null;
let isSyncing = false;

try {
    if (typeof firebase !== 'undefined') {
        fbApp = firebase.initializeApp(firebaseConfig);
        fbAuth = firebase.auth();
        fbDb = firebase.firestore();
        if (fbDb && typeof fbDb.enablePersistence === 'function') {
            fbDb.enablePersistence({ synchronizeTabs: true }).catch(err => {
                console.warn("Firestore offline persistence:", err.code);
            });
        }
    }
} catch (e) {
    console.error("Firebase init error:", e);
}

/* ============ HYDRATION LIFECYCLE & DEVICE TRACKING ============ */
if (typeof window !== 'undefined') {
    if (!window.__fcCloudHydrationState) window.__fcCloudHydrationState = 'IDLE';
}

function isDeviceHydratedForUser(uid) {
    if (!uid) return false;
    const isHydratedState = (typeof window !== 'undefined' && window.__fcCloudHydrationState === 'HYDRATED');
    let hydratedUid = null;
    try {
        hydratedUid = localStorage.getItem('fc_hydrated_uid');
    } catch(e) {}
    return (isHydratedState || (typeof window !== 'undefined' && window.__fcDeviceHydrated === true)) && hydratedUid === uid;
}

function markDeviceHydrated(uid) {
    if (!uid) return;
    if (typeof window !== 'undefined') {
        window.__fcCloudHydrationState = 'HYDRATED';
        window.__fcDeviceHydrated = true;
        window.__fcInitialCloudSyncDone = true;
    }
    try {
        localStorage.setItem('fc_hydrated_uid', uid);
    } catch(e) {}
}

function setHydrationState(state) {
    if (typeof window !== 'undefined') {
        window.__fcCloudHydrationState = state;
        if (state === 'HYDRATED') {
            window.__fcDeviceHydrated = true;
            window.__fcInitialCloudSyncDone = true;
        } else if (state === 'HYDRATING' || state === 'IDLE') {
            window.__fcDeviceHydrated = false;
        }
    }
}

function isLocalDummyState() {
    if (!D || !D.checks || D.checks.length === 0) return true;
    if (D.checks.length === 1 && D.checks[0].w === 77.3 && D.checks[0].bf === 25.9 && (!D.checks[0].meals || D.checks[0].meals.length === 0)) {
        return true;
    }
    return false;
}

function getOrCreateDeviceId() {
    try {
        let id = localStorage.getItem('fc_device_id');
        if (!id) {
            if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
                id = 'dev_' + crypto.randomUUID();
            } else {
                id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
            }
            localStorage.setItem('fc_device_id', id);
        }
        return id;
    } catch (e) {
        if (typeof window !== 'undefined') {
            if (!window._fcMemDeviceId) {
                window._fcMemDeviceId = 'dev_mem_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
            }
            return window._fcMemDeviceId;
        }
        return 'dev_unknown';
    }
}

function getDevicePlatform() {
    if (typeof navigator === 'undefined') return 'Unknown';
    const ua = navigator.userAgent || '';
    if (/iPad/i.test(ua) || (typeof document !== 'undefined' && /Macintosh/i.test(ua) && 'ontouchend' in document)) return 'iPad';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/Android/i.test(ua)) return 'Android';
    if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
    if (/Windows/i.test(ua)) return 'Windows PC';
    if (/Linux/i.test(ua)) return 'Linux';
    return 'Web Browser';
}

function getDeviceMetadata(triggerAction) {
    const devId = getOrCreateDeviceId();
    const platform = getDevicePlatform();
    return {
        id: devId,
        platform: platform,
        appVersion: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '3.5.0',
        userAgent: (typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent.slice(0, 160) : 'Browser'),
        lastSyncTimestamp: Date.now(),
        lastSyncAt: new Date().toISOString(),
        lastAction: triggerAction || 'sync'
    };
}

function msg(t) {
    const el = document.getElementById('syncMsg');
    if (el) el.innerHTML = t;
}

function toggleKeyVisibility(inputId, btnEl) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    if (inp.type === 'password') {
        inp.type = 'text';
        if (btnEl) btnEl.textContent = ' ซ่อนคีย์';
    } else {
        inp.type = 'password';
        if (btnEl) btnEl.textContent = ' แสดงคีย์';
    }
}

function saveCfg() {
    if (document.getElementById('aiKey')) {
        D.cfg.aiKey = document.getElementById('aiKey').value.trim();
        if (document.getElementById('aiKeyBackup')) {
            D.cfg.aiKeyBackup = document.getElementById('aiKeyBackup').value.trim();
        }
        save();
        autoSync();
        renderAiQuotaWidget();
        fcAlert(fcIcon('check-circle') + ' บันทึก Gemini API Key ลงเครื่องและซิงก์เข้า Firebase เรียบร้อยแล้ว!');
    }
}

/* ============ GEMINI API KEY & QUOTA INSPECTOR ============ */
async function testGeminiKey(keyType = 'primary') {
    const inputId = keyType === 'backup' ? 'aiKeyBackup' : 'aiKey';
    const inputEl = document.getElementById(inputId);
    const keyVal = inputEl ? inputEl.value.trim() : (keyType === 'backup' ? (D.cfg.aiKeyBackup || '') : (D.cfg.aiKey || ''));
    const statusBox = document.getElementById('aiKeyStatusBox');

    if (!keyVal) {
        if (statusBox) {
            statusBox.style.display = 'block';
            statusBox.className = 'ai-key-status-box warn';
            statusBox.innerHTML = `${fcIcon('alert-triangle')} กรุณากรอก <b>${keyType === 'backup' ? 'Gemini API Key สำรอง' : 'Gemini API Key หลัก'}</b> ก่อนทำการทดสอบ`;
        }
        return;
    }

    if (statusBox) {
        statusBox.style.display = 'block';
        statusBox.className = 'ai-key-status-box loading';
        statusBox.innerHTML = `
            <div style="display:flex; align-items:center; gap:8px;">
                <span class="ai-spin">${fcIcon('clock')}</span>
                <span>กำลังเชื่อมต่อทดสอบกับ Google Generative Language API (${keyType === 'backup' ? 'คีย์สำรอง' : 'คีย์หลัก'})...</span>
            </div>
        `;
    }

    const tStart = Date.now();
    try {
        const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(keyVal)}`, {
            method: 'GET'
        });
        const latency = Date.now() - tStart;

        if (resp.ok) {
            const data = await resp.json();
            const modelCount = data && Array.isArray(data.models) ? data.models.length : 0;
            if (typeof recordAiUsage === 'function') {
                recordAiUsage(`ทดสอบสถานะคีย์ (${keyType === 'backup' ? 'สำรอง' : 'หลัก'})`, true);
            }
            if (statusBox) {
                statusBox.className = 'ai-key-status-box ok';
                statusBox.innerHTML = `
                    <div style="font-weight:800; font-size:12.5px; color:#059669; display:flex; align-items:center; gap:6px;">
                        <span>${fcIcon('check-circle')} คีย์ถูกต้องและพร้อมใช้งาน 100%!</span>
                        <span style="font-size:11px; font-weight:700; background:#dcfce7; color:#15803d; padding:2px 7px; border-radius:99px;">Ping ${latency}ms</span>
                    </div>
                    <div style="font-size:11.5px; color:#334155; margin-top:4px; line-height:1.4;">
                        เชื่อมต่อเซิร์ฟเวอร์ Google สำเร็จ เข้าถึงได้ <b>${modelCount} โมเดล</b> (รองรับ gemini-1.5-flash / gemini-2.0 / gemini-2.5)
                    </div>
                `;
            }
        } else if (resp.status === 429) {
            if (typeof recordAiUsage === 'function') {
                recordAiUsage(`ทดสอบคีย์ (${keyType === 'backup' ? 'สำรอง' : 'หลัก'}) - 429`, false);
            }
            if (statusBox) {
                statusBox.className = 'ai-key-status-box warn';
                statusBox.innerHTML = `
                    <div style="font-weight:800; font-size:12.5px; color:#d97706;">
                        ${fcIcon('alert-triangle')} โควต้าชนเพดานชั่วคราว (429 Rate Limit / Quota Exhausted)
                    </div>
                    <div style="font-size:11.5px; color:#475569; margin-top:4px; line-height:1.4;">
                        คำขอเกินเพดาน 15 ครั้ง/นาที (RPM) หรือครบ 1,500 ครั้ง/วัน (RPD) แนะนำให้รอ 1 นาที หรือสลับใช้คีย์สำรอง
                    </div>
                `;
            }
        } else if (resp.status === 400 || resp.status === 403) {
            if (statusBox) {
                statusBox.className = 'ai-key-status-box error';
                statusBox.innerHTML = `
                    <div style="font-weight:800; font-size:12.5px; color:#dc2626;">
                        ${fcIcon('alert-triangle')} คีย์ไม่ถูกต้องหรือไม่มีสิทธิ์ใช้งาน (HTTP ${resp.status} Invalid API Key)
                    </div>
                    <div style="font-size:11.5px; color:#475569; margin-top:4px; line-height:1.4;">
                        กรุณาตรวจสอบว่าคัดลอกคีย์มาครบถ้วน (ขึ้นต้นด้วย AIzaSy...) หรือสร้างคีย์ใหม่ใน Google AI Studio
                    </div>
                `;
            }
        } else {
            const errTxt = await resp.text();
            if (statusBox) {
                statusBox.className = 'ai-key-status-box warn';
                statusBox.innerHTML = `
                    <div style="font-weight:800; font-size:12.5px; color:#d97706;">
                        ${fcIcon('alert-triangle')} ผลการทดสอบ: HTTP ${resp.status}
                    </div>
                    <div style="font-size:11px; color:#475569; margin-top:2px;">${errTxt.substring(0, 100)}</div>
                `;
            }
        }
    } catch (netErr) {
        if (statusBox) {
            statusBox.className = 'ai-key-status-box error';
            statusBox.innerHTML = `
                <div style="font-weight:800; font-size:12.5px; color:#dc2626;">
                    ${fcIcon('alert-triangle')} ไม่สามารถเชื่อมต่อกับ Google ได้
                </div>
                <div style="font-size:11.5px; color:#475569; margin-top:2px;">
                    กรุณาตรวจสอบสัญญาณอินเทอร์เน็ต (${netErr.message})
                </div>
            `;
        }
    }
}

function renderAiQuotaWidget() {
    const el = document.getElementById('aiQuotaWidget');
    if (!el) return;
    const u = (typeof getAiUsageToday === 'function') ? getAiUsageToday() : { count: 0, dailyLimit: 500, remaining: 500, lastTime: '' };
    const pct = Math.min(100, Math.round((u.count / u.dailyLimit) * 100));

    el.innerHTML = `
        <div style="background:#f8fafd; border:1px solid #e2e8f0; border-radius:12px; padding:12px; margin-top:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <div style="display:flex; align-items:center; gap:6px;">
                    <span style="font-size:14px;">${fcIcon('bar-chart')}</span>
                    <span style="font-size:12.5px; font-weight:800; color:#0f172a;">สถิติการใช้งาน & โควต้าวันนี้</span>
                </div>
                <span style="font-size:11px; font-weight:800; color:${u.remaining > 50 ? '#059669' : '#d97706'}; background:${u.remaining > 50 ? '#ecfdf5' : '#fffbeb'}; padding:2px 8px; border-radius:99px; border:1px solid ${u.remaining > 50 ? '#a7f3d0' : '#fde68a'};">
                    เหลืออีก ~${u.remaining.toLocaleString()} ครั้ง
                </span>
            </div>

            <!-- Active Model Badge -->
            <div style="display:flex; align-items:center; gap:6px; background:#eff6ff; border:1px solid #bfdbfe; border-radius:8px; padding:6px 10px; margin-bottom:10px; font-size:11.5px; color:#1d4ed8; font-weight:700;">
                <span>${fcIcon('zap')} โมเดลหลัก: <b>Gemini 3.1 Flash Lite</b> (โควต้าสูงสุด 500 ครั้ง/วัน)</span>
            </div>

            <!-- Progress Bar -->
            <div style="display:flex; justify-content:space-between; font-size:11.5px; margin-bottom:4px;">
                <span style="color:#64748b; font-weight:600;">เรียกใช้ AI วันนี้</span>
                <span style="color:#0f172a; font-weight:800;">${u.count} / ${u.dailyLimit.toLocaleString()} คำขอ (${pct}%)</span>
            </div>
            <div style="height:7px; background:#e2e8f0; border-radius:99px; overflow:hidden; margin-bottom:10px;">
                <div style="width:${Math.max(2, pct)}%; height:100%; background:linear-gradient(90deg, #10b981, #059669); border-radius:99px; transition:width 0.3s ease;"></div>
            </div>

            <!-- Quota Specs Grid -->
            <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; text-align:center; margin-bottom:10px;">
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:6px 4px;">
                    <div style="font-size:10px; color:#64748b; font-weight:700;">จำกัดต่อนาที</div>
                    <div style="font-size:12px; font-weight:900; color:#2563eb; margin-top:2px;">15 RPM</div>
                </div>
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:6px 4px;">
                    <div style="font-size:10px; color:#64748b; font-weight:700;">จำกัดต่อวัน</div>
                    <div style="font-size:12px; font-weight:900; color:#10b981; margin-top:2px;">500 RPD</div>
                </div>
                <div style="background:#ffffff; border:1px solid #e2e8f0; border-radius:8px; padding:6px 4px;">
                    <div style="font-size:10px; color:#64748b; font-weight:700;">โทเคนต่อนาที</div>
                    <div style="font-size:12px; font-weight:900; color:#8b5cf6; margin-top:2px;">250K TPM</div>
                </div>
            </div>

            <!-- External Link Button -->
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
                <a href="https://aistudio.google.com/app/plan_information" target="_blank" rel="noopener" style="flex:1; min-width:180px; text-decoration:none; display:flex; align-items:center; justify-content:center; gap:6px; background:#ffffff; color:#1e293b; border:1px solid #cbd5e1; font-size:11.5px; font-weight:700; padding:8px 10px; border-radius:8px; cursor:pointer; box-shadow:0 1px 2px rgba(0,0,0,0.04);">
                    <span>${fcIcon('bar-chart')} ดูโควต้าจริงบน Google AI Studio</span>
                    <span style="font-size:11px; color:#64748b;">↗</span>
                </a>
            </div>
            ${u.lastTime ? `<div style="font-size:10.5px; color:#94a3b8; text-align:right; margin-top:6px;">ใช้งานล่าสุดวันนี้: ${u.lastTime} น.</div>` : ''}
        </div>
    `;
}

function renderAuthUI() {
    const authCard = document.getElementById('authCard');
    const userBadge = document.getElementById('userHeaderBadge');
    if (!authCard) return;

    if (currentUser) {
        const photo = currentUser.photoURL || 'icon.svg';
        const name = currentUser.displayName || 'ผู้ใช้งาน Google';
        const email = currentUser.email || '';
        try { localStorage.setItem('fc_user_profile', JSON.stringify({ photo, name, email })); } catch (e) {}
        authCard.innerHTML = `
            <div style="display:flex; align-items:center; gap:12px;">
                <img src="${photo}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icon.svg';" style="width:48px; height:48px; border-radius:50%; object-fit:cover; border:2px solid var(--acc); background:#f3f4f6;" alt="Avatar">
                <div style="flex:1; min-width:0;">
                    <div style="font-weight:700; font-size:16px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${name}</div>
                    <div style="font-size:12.5px; color:var(--dim); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${email}</div>
                </div>
            </div>
            <div style="margin-top:12px; padding:9px 12px; background:rgba(16,185,129,0.12); border-radius:10px; display:flex; align-items:center; gap:8px; font-size:13px; color:#059669; font-weight:600;">
                <span style="font-size:16px; line-height:1;">${fcIcon('check-circle')}</span> เชื่อมต่อ Google สำเร็จแล้ว
            </div>
            <div class="sub" id="syncMsg" style="margin-top:8px; font-size:12px;">ซิงก์ข้อมูลอัตโนมัติ</div>
            <div class="g2" style="margin-top:12px;">
                <button class="btn sm" onclick="syncNow()">⇅ ซิงก์ขึ้น Cloud</button>
                <button class="btn sm" onclick="forcePullFromCloud()" style="background:#007aff; color:#fff;">↓ ดึงจาก Cloud</button>
            </div>
            <div class="g2" style="margin-top:8px;">
                <button type="button" class="btn sm" onclick="openCloudBackupsModal()" style="font-size:12px; background:var(--card2); border:1px solid var(--line); color:var(--tx);">⏱ จุดสำรองคลาวด์</button>
                <button class="btn g sm" onclick="logoutGoogle()">ออกจากระบบ</button>
            </div>
        `;
        if (userBadge) {
            userBadge.innerHTML = `<img src="${photo}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icon.svg';" style="width:100%; height:100%; border-radius:50%; object-fit:cover; display:block; background:#f3f4f6;" title="${name}" alt="Profile">`;
            userBadge.style.display = 'block';
        }
    } else {
        let cachedProf = null;
        try {
            if (localStorage.getItem('fc_has_auth') === '1') {
                cachedProf = JSON.parse(localStorage.getItem('fc_user_profile') || 'null');
            }
        } catch (e) {}
        authCard.innerHTML = `
            <h3>เข้าสู่ระบบด้วย Google</h3>
            <div class="sub" style="margin:6px 0 14px">กดปุ่มเดียวเพื่อเชื่อมต่อ ข้อมูลจะซิงก์ตรงกันทุกอุปกรณ์ทันที ไม่ต้องจำรหัส</div>
            <button type="button" class="btn" onclick="loginWithGoogle()" style="background:#ffffff; color:#374151; border:1px solid #d1d5db; font-weight:600; display:flex; align-items:center; justify-content:center; gap:10px; width:100%; padding:12px; border-radius:10px; cursor:pointer; font-size:15px; box-shadow:0 1px 3px rgba(0,0,0,0.08);">
                <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.55 10.78l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
                <span>เข้าสู่ระบบด้วย Google</span>
            </button>
            <div class="sub" id="syncMsg" style="margin-top:12px; font-size:12.5px; text-align:center;">ยังไม่ได้เชื่อมต่อบัญชี</div>
        `;
        if (userBadge) {
            if (cachedProf && cachedProf.photo) {
                userBadge.innerHTML = `<img src="${cachedProf.photo}" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='icon.svg';" style="width:100%; height:100%; border-radius:50%; object-fit:cover; display:block; background:#f3f4f6;" title="${cachedProf.name || 'Profile'}" alt="Profile">`;
                userBadge.style.display = 'block';
            } else {
                userBadge.innerHTML = `<span style="font-size:11px; font-weight:700; padding:3px 8px; border-radius:99px; background:#eff6ff; color:#2563eb; border:1px solid #bfdbfe; display:inline-flex; align-items:center; gap:3px;">${fcIcon('user')} ล็อกอิน</span>`;
                userBadge.style.display = 'inline-flex';
            }
        }
    }
    const kInp = document.getElementById('aiKey');
    if (kInp && D && D.cfg && D.cfg.aiKey && !kInp.value) {
        kInp.value = D.cfg.aiKey;
    }
    const kbInp = document.getElementById('aiKeyBackup');
    if (kbInp && D && D.cfg && D.cfg.aiKeyBackup && !kbInp.value) {
        kbInp.value = D.cfg.aiKeyBackup;
    }
    renderAiQuotaWidget();
    renderWearablesSyncUI();
    updateCloudSyncPill();
}

async function loginWithGoogle() {
    if (!fbAuth) return fcAlert('Firebase SDK ยังไม่พร้อมทำงาน กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต');
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const isNativeCapacitor = !!(typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
    const nativeAuthPlugin = (isNativeCapacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication) ? window.Capacitor.Plugins.FirebaseAuthentication : null;
    try {
        msg('กำลังเข้าสู่ระบบ Google...');
        if (nativeAuthPlugin) {
            // Native Android 1-Tap Google Account Picker -> Firebase JS Credential (zero WebView popup/redirect issues!)
            const result = await nativeAuthPlugin.signInWithGoogle();
            const idToken = result && result.credential && result.credential.idToken;
            if (!idToken) {
                throw new Error('ไม่ได้รับ Google ID Token จาก Android กรุณาลองใหม่อีกครั้ง');
            }
            const credential = firebase.auth.GoogleAuthProvider.credential(idToken);
            try { localStorage.removeItem('fc_offline_bypass'); } catch (e) {}
            await fbAuth.signInWithCredential(credential);
            return;
        }
        if (isNativeCapacitor) {
            await fbAuth.signInWithRedirect(provider);
            return;
        }
        await fbAuth.signInWithPopup(provider);
    } catch (err) {
        console.error('Google Sign-in error:', err);
        const errMsg = String((err && err.message) || err || '');
        if (err && err.code === 'auth/popup-blocked') {
            await fbAuth.signInWithRedirect(provider);
        } else if (err && err.code === 'auth/configuration-not-found') {
            fcAlert(`ยังไม่ได้เปิดใช้งาน Google Sign-In ใน Firebase!\n\nวิธีแก้ไข:\n1. ไปที่ Firebase Console (โปรเจกต์ fitcoachx5)\n2. ไปที่เมนู Authentication > แท็บ "Sign-in method"\n3. กดเปิดใช้งาน (Enable) Google แล้วกด Save ครับ`);
        } else if (err && err.code === 'auth/unauthorized-domain') {
            fcAlert(`โดเมนนี้ (${window.location.hostname}) ยังไม่ได้รับอนุญาตใน Firebase!\n\nกรุณาไปที่ Firebase Console > Authentication > Settings > Authorized domains แล้วเพิ่ม ${window.location.hostname} เข้าไปครับ`);
        } else if ((err && err.code !== 'auth/popup-closed-by-user') && !/cancel/i.test(errMsg)) {
            fcAlert('เข้าสู่ระบบไม่สำเร็จ: ' + errMsg);
        }
        renderAuthUI();
    }
}

function continueOfflineMode() {
    try { localStorage.setItem('fc_offline_bypass', '1'); } catch (e) {}
    if (typeof updateAuthGateState === 'function') updateAuthGateState(null);
    if (typeof render === 'function') render();
    if (typeof msg === 'function') msg('เข้าใช้งานโหมดในเครื่องแล้ว (สามารถเชื่อมต่อ Google Cloud ภายหลังได้ที่หน้าตั้งค่า)');
}

async function logoutGoogle() {
    const ok = await fcConfirm('ต้องการออกจากระบบ Google หรือไม่? (ข้อมูลในเครื่องจะยังอยู่)');
    if (!ok) return;
    if (fbUnsubscribe) { fbUnsubscribe(); fbUnsubscribe = null; }
    setHydrationState('IDLE');
    try {
        localStorage.removeItem('fc_has_auth');
        localStorage.removeItem('fc_user_profile');
        localStorage.removeItem('fc_hydrated_uid');
        localStorage.removeItem('fc_offline_bypass');
        if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication) {
            await window.Capacitor.Plugins.FirebaseAuthentication.signOut();
        }
    } catch(e) {}
    await fbAuth.signOut();
    currentUser = null;
    updateAuthGateState(null);
    renderAuthUI();
    msg('ออกจากระบบแล้ว');
}

function mergeCloudData(cloud) {
    if (!cloud) return;

    const cloudResetAt = Number(cloud.resetAt) || 0;
    const localResetAt = Number(D.resetAt) || 0;

    // If local device just performed a newer Program Reset, NEVER let older cloud state resurrect pre-reset data!
    if (localResetAt > cloudResetAt) {
        return;
    }

    // ================= CLOUD-FIRST ARCHITECTURE =================
    // Force 100% pure cloud adoption if another device performed a newer Program Reset OR started a newer program date!
    const isNewerCloudProgram = !!(cloud.start && D.start && String(cloud.start) > String(D.start));
    const isNewerCloudReset = (cloudResetAt > localResetAt) || (isNewerCloudProgram && localResetAt === 0);
    const isDummy = typeof isLocalDummyState === 'function' ? isLocalDummyState() : false;
    const isHydrated = currentUser ? isDeviceHydratedForUser(currentUser.uid) : true;
    const isDirty = !isNewerCloudReset && (localStorage.getItem('fc_dirty') === '1') && !isDummy && isHydrated;

    if (!isDirty) {
        // 100% PURE CLOUD-FIRST ADOPTION
        if (cloudResetAt) D.resetAt = cloudResetAt;
        if (cloud.start) D.start = cloud.start;
        if (cloud.bs !== undefined) D.bs = !!cloud.bs;
        if (cloud.schOffs !== undefined) {
            D.schOffs = cloud.schOffs;
            D.schOffsUpdatedAt = cloud.schOffsUpdatedAt || 0;
        }
        if (cloud.forceFullCardio !== undefined) D.forceFullCardio = !!cloud.forceFullCardio;
        if (cloud.morningCardio !== undefined) D.morningCardio = cloud.morningCardio;
        if (cloud.shiftDutyDate !== undefined) D.shiftDutyDate = cloud.shiftDutyDate;
        if (cloud.challenges && typeof cloud.challenges === 'object') D.challenges = JSON.parse(JSON.stringify(cloud.challenges));
        if (cloud.challengeLastDates && typeof cloud.challengeLastDates === 'object') D.challengeLastDates = JSON.parse(JSON.stringify(cloud.challengeLastDates));

        if (Array.isArray(cloud.checks)) {
            D.checks = JSON.parse(JSON.stringify(cloud.checks));
        }
        if (Array.isArray(cloud.sessions)) {
            D.sessions = JSON.parse(JSON.stringify(cloud.sessions));
        }
        if (Array.isArray(cloud.sets)) {
            D.sets = JSON.parse(JSON.stringify(cloud.sets));
        }
        if (cloud.bio && typeof cloud.bio === 'object') {
            D.bio = { ...(D.bio || {}), ...JSON.parse(JSON.stringify(cloud.bio)) };
        }
        if (Array.isArray(cloud.bioHistory)) {
            D.bioHistory = JSON.parse(JSON.stringify(cloud.bioHistory));
        }
        if (cloud.cfg) {
            D.cfg = { ...(D.cfg || {}), ...cloud.cfg };
            if (D.cfg.calTarget) CAL_TARGET = D.cfg.calTarget;
            if (D.cfg.proteinTarget) PROTEIN_TARGET = D.cfg.proteinTarget;
            if (D.cfg.fatTarget) FAT_TARGET = D.cfg.fatTarget;
            if (D.cfg.carbsTarget) CARBS_TARGET = D.cfg.carbsTarget;
            if (D.cfg.sugarTarget) SUGAR_TARGET = D.cfg.sugarTarget;
            if (D.cfg.sodiumTarget) SODIUM_TARGET = D.cfg.sodiumTarget;
            if (D.cfg.waterTarget) WATER_TARGET = D.cfg.waterTarget <= 50 ? D.cfg.waterTarget * 250 : D.cfg.waterTarget;
        }
        // Existing cloud account with history has already onboarded
        if ((D.checks && D.checks.length > 0) || (D.sessions && D.sessions.length > 0)) {
            if (!D.cfg) D.cfg = {};
            D.cfg.onboardingDone = true;
        }
        if (cloud.if) {
            D.if = JSON.parse(JSON.stringify(cloud.if));
        }

        // Auto-recalculate macros from meals for all checks
        (D.checks || []).forEach(c => {
            if (c.water != null && c.water > 0 && c.water <= 50) {
                c.water = Math.round(c.water * 250);
            }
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

        try {
            localStorage.setItem('fit', JSON.stringify(D));
            localStorage.removeItem('fc_dirty');
        } catch (e) {}
        render();
        updateIFUI();
        if (cloud.outdoorMode !== undefined) D.outdoorMode = !!cloud.outdoorMode;
        const timeStr = typeof formatThaiTime === 'function' ? formatThaiTime(new Date()) : new Date().toLocaleTimeString('th-TH');
        lastCloudSyncTime = timeStr;
        updateCloudSyncPill('synced');
        if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();
        msg('<span style="color:#10b981;font-weight:600;">' + fcIcon('cloud') + ' โหลดข้อมูลคลาวด์ล่าสุดเรียบร้อย (' + timeStr + ' น.)</span>');
        return;
    }

    // ================= OFFLINE CONFLICT RESOLUTION =================
    // Only runs if user logged changes on THIS device while offline (fc_dirty === '1')
    if (cloud.start) D.start = cloud.start;
    if (cloud.bs !== undefined) D.bs = cloud.bs;
    if (cloud.schOffs !== undefined) {
        const localSchUpdated = D.schOffsUpdatedAt || 0;
        const cloudSchUpdated = cloud.schOffsUpdatedAt || 0;
        if (cloudSchUpdated > localSchUpdated) {
            D.schOffs = cloud.schOffs;
            D.schOffsUpdatedAt = cloudSchUpdated;
        }
    }
    if (cloud.forceFullCardio !== undefined) D.forceFullCardio = cloud.forceFullCardio;
    if (cloud.morningCardio !== undefined) D.morningCardio = cloud.morningCardio;

    if (cloud.checks && Array.isArray(cloud.checks)) {
        const checkMap = new Map();
        (D.checks || []).forEach(c => checkMap.set(c.d, { ...c }));
        cloud.checks.forEach(c => {
            if (!checkMap.has(c.d)) {
                checkMap.set(c.d, { ...c });
            } else {
                const ex = checkMap.get(c.d);
                const isCloudNewer = (c.updatedAt || 0) >= (ex.updatedAt || 0);
                
                let mergedW = null;
                if (c.w != null && c.w >= 30 && ex.w != null && ex.w >= 30) {
                    mergedW = isCloudNewer ? c.w : ex.w;
                } else if (c.w != null && c.w >= 30) {
                    mergedW = c.w;
                } else if (ex.w != null && ex.w >= 30) {
                    mergedW = ex.w;
                }

                let mergedBf = null;
                if (c.bf != null && c.bf > 0 && ex.bf != null && ex.bf > 0) {
                    mergedBf = isCloudNewer ? c.bf : ex.bf;
                } else {
                    mergedBf = (c.bf != null && c.bf > 0) ? c.bf : (ex.bf ?? null);
                }

                let mergedMuscle = null;
                if (c.muscle != null && c.muscle > 0 && ex.muscle != null && ex.muscle > 0) {
                    mergedMuscle = isCloudNewer ? c.muscle : ex.muscle;
                } else {
                    mergedMuscle = (c.muscle != null && c.muscle > 0) ? c.muscle : (ex.muscle ?? null);
                }

                const mergedHrv = (c.hrv != null && c.hrv > 0) ? c.hrv : (ex.hrv ?? null);
                const mergedPain = (c.pain != null) ? (isCloudNewer ? c.pain : ex.pain) : (ex.pain ?? null);
                const mergedWater = Math.max(ex.water || 0, c.water || 0);
                const mergedSteps = Math.max(ex.steps || 0, c.steps || 0);

                const mealMap = new Map();
                (ex.meals || []).forEach(m => { if (m) mealMap.set(m.id || (m.name + '_' + m.time), m); });
                (c.meals || []).forEach(m => { if (m) mealMap.set(m.id || (m.name + '_' + m.time), m); });
                const mergedMeals = [...mealMap.values()];

                checkMap.set(c.d, {
                    ...ex,
                    ...c,
                    w: mergedW,
                    bf: mergedBf,
                    muscle: mergedMuscle,
                    hrv: mergedHrv,
                    pain: mergedPain,
                    water: mergedWater > 0 ? mergedWater : (c.water ?? ex.water ?? null),
                    steps: mergedSteps > 0 ? mergedSteps : (c.steps ?? ex.steps ?? null),
                    meals: mergedMeals,
                    supps: { ...(ex.supps || {}), ...(c.supps || {}) },
                    suppMode: isCloudNewer ? (c.suppMode ?? ex.suppMode ?? (c.suppShiftMode ? 'shift' : 'workout')) : (ex.suppMode ?? c.suppMode ?? (ex.suppShiftMode ? 'shift' : 'workout')),
                    suppShiftMode: isCloudNewer ? (c.suppShiftMode ?? ex.suppShiftMode ?? false) : (ex.suppShiftMode ?? c.suppShiftMode ?? false),
                    suppOmadMode: isCloudNewer ? (c.suppOmadMode ?? ex.suppOmadMode ?? false) : (ex.suppOmadMode ?? c.suppOmadMode ?? false),
                    updatedAt: Math.max(ex.updatedAt || 0, c.updatedAt || 0)
                });
            }
        });
        D.checks = [...checkMap.values()].sort((a, b) => a.d.localeCompare(b.d));
    }

    (D.checks || []).forEach(c => {
        if (c.water != null && c.water > 0 && c.water <= 50) {
            c.water = Math.round(c.water * 250);
        }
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

    const sessionMap = new Map();
    (D.sessions || []).forEach(s => sessionMap.set(s.id, s));
    (cloud.sessions || []).forEach(s => sessionMap.set(s.id, s));
    D.sessions = [...sessionMap.values()].sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    const setMap = new Map();
    (D.sets || []).forEach(st => setMap.set(st.id, st));
    (cloud.sets || []).forEach(st => setMap.set(st.id, st));
    D.sets = [...setMap.values()];

    if (cloud.bio && typeof cloud.bio === 'object') {
        D.bio = { ...cloud.bio, ...(D.bio || {}) };
    }
    if (Array.isArray(cloud.bioHistory)) {
        const bioHistMap = new Map();
        cloud.bioHistory.forEach(b => { if (b && b.d) bioHistMap.set(b.d, { ...b }); });
        (D.bioHistory || []).forEach(b => {
            if (!b || !b.d) return;
            const ex = bioHistMap.get(b.d);
            if (!ex || (b.updatedAt || 0) >= (ex.updatedAt || 0)) bioHistMap.set(b.d, { ...b });
        });
        D.bioHistory = [...bioHistMap.values()].sort((a, b) => a.d.localeCompare(b.d)).slice(-90);
    }

    if (cloud.cfg) {
        const localCfgTs = Number(D.cfg && D.cfg.cfgUpdatedAt) || 0;
        const cloudCfgTs = Number(cloud.cfg.cfgUpdatedAt) || 0;
        D.cfg = cloudCfgTs >= localCfgTs ? { ...(D.cfg || {}), ...cloud.cfg } : { ...cloud.cfg, ...(D.cfg || {}) };
        if (D.cfg.calTarget) CAL_TARGET = D.cfg.calTarget;
        if (D.cfg.proteinTarget) PROTEIN_TARGET = D.cfg.proteinTarget;
        if (D.cfg.fatTarget) FAT_TARGET = D.cfg.fatTarget;
        if (D.cfg.carbsTarget) CARBS_TARGET = D.cfg.carbsTarget;
        if (D.cfg.waterTarget) WATER_TARGET = D.cfg.waterTarget <= 50 ? D.cfg.waterTarget * 250 : D.cfg.waterTarget;
    }
    if (cloud.challenges && typeof cloud.challenges === 'object') {
        D.challenges = { ...(cloud.challenges || {}), ...(D.challenges || {}) };
    }
    if (cloud.challengeLastDates && typeof cloud.challengeLastDates === 'object') {
        D.challengeLastDates = { ...(cloud.challengeLastDates || {}), ...(D.challengeLastDates || {}) };
    }
    if (cloud.shiftDutyDate !== undefined && !D.shiftDutyDate) {
        D.shiftDutyDate = cloud.shiftDutyDate;
    }

    if (cloud.if) {
        if (!D.if) D.if = cloud.if;
        else {
            if (cloud.if.goal) D.if.goal = cloud.if.goal;
            const localIfUpdated = D.if.updatedAt || 0;
            const cloudIfUpdated = cloud.if.updatedAt || 0;
            if (cloudIfUpdated >= localIfUpdated) {
                if (cloud.if.start !== undefined) D.if.start = cloud.if.start;
                if (cloud.if.notifiedComplete !== undefined) D.if.notifiedComplete = cloud.if.notifiedComplete;
                D.if.updatedAt = cloudIfUpdated;
            }
        }
    }

    try {
        localStorage.setItem('fit', JSON.stringify(D));
    } catch (e) {}
    if (cloud.outdoorMode !== undefined) D.outdoorMode = !!cloud.outdoorMode;
    if (cloud.cfg && cloud.cfg.savedFoods && Array.isArray(cloud.cfg.savedFoods)) {
        D.cfg.savedFoods = cloud.cfg.savedFoods;
    }
    render();
    updateIFUI();
    // Cloud adoption and offline merge are strictly read-only; NEVER push back to cloud inside mergeCloudData
}

function deepCleanForFirestore(val) {
    if (val === undefined) return null;
    if (val === null || typeof val !== 'object') return val;
    if (Array.isArray(val)) {
        return val.map(item => (item === undefined ? null : deepCleanForFirestore(item)));
    }
    const res = {};
    for (const [k, v] of Object.entries(val)) {
        if (v !== undefined) {
            res[k] = deepCleanForFirestore(v);
        }
    }
    return res;
}

let isSyncPending = false;
let lastCloudSyncTime = '';

function updateCloudSyncPill(status, customTxt) {
    const pill = document.getElementById('cloudSyncPill');
    const dot = document.getElementById('cloudSyncDot');
    const txt = document.getElementById('cloudSyncTxt');
    if (!pill || !dot || !txt) return;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
        dot.style.background = '#ef4444';
        dot.style.boxShadow = 'none';
        txt.style.color = '#ef4444';
        txt.textContent = 'ออฟไลน์';
        pill.title = 'ไม่ได้เชื่อมต่ออินเทอร์เน็ต — ข้อมูลถูกบันทึกในเครื่องปลอดภัย';
        return;
    }

    if (!currentUser) {
        dot.style.background = 'var(--dim)';
        dot.style.boxShadow = 'none';
        txt.style.color = 'var(--dim)';
        txt.textContent = 'ยังไม่ล็อกอิน';
        pill.title = 'แตะเพื่อเข้าสู่ระบบ Google เพื่อเปิดระบบซิงก์คลาวด์อัตโนมัติ';
        return;
    }

    if (status === 'syncing') {
        dot.style.background = '#f59e0b';
        dot.style.boxShadow = '0 0 6px #f59e0b';
        txt.style.color = '#d97706';
        txt.textContent = 'กำลังซิงก์...';
        pill.title = 'กำลังอัปเดตข้อมูลขึ้น Google Cloud...';
    } else if (status === 'dirty' || localStorage.getItem('fc_dirty') === '1') {
        dot.style.background = '#f59e0b';
        dot.style.boxShadow = 'none';
        txt.style.color = '#d97706';
        txt.textContent = 'รอซิงก์';
        pill.title = 'มีข้อมูลใหม่ในเครื่องรอส่งขึ้นคลาวด์ แตะเพื่อซิงก์ทันที';
    } else {
        dot.style.background = '#10b981';
        dot.style.boxShadow = '0 0 5px #10b981';
        txt.style.color = '#059669';
        txt.textContent = customTxt || (lastCloudSyncTime ? 'ซิงก์แล้ว ' + lastCloudSyncTime : 'ซิงก์แล้ว');
        pill.title = 'ข้อมูลซิงก์กับ Google Cloud สมบูรณ์ ' + (lastCloudSyncTime ? '(ล่าสุด ' + lastCloudSyncTime + ' น.)' : '') + ' แตะเพื่อซิงก์ซ้ำ';
    }
}

async function handleCloudSyncPillClick() {
    if (!currentUser) {
        go('sync');
        return;
    }
    updateCloudSyncPill('syncing');
    const ok = await pushToCloud();
    if (ok) {
        lastCloudSyncTime = typeof formatThaiTime === 'function' ? formatThaiTime(new Date()) : new Date().toLocaleTimeString('th-TH');
        updateCloudSyncPill('synced');
        msg(fcIcon('cloud') + ' ซิงก์คลาวด์สำเร็จ (' + lastCloudSyncTime + ' น.)');
    } else {
        updateCloudSyncPill('dirty');
    }
}

if (typeof window !== 'undefined') {
    window.addEventListener('online', () => updateCloudSyncPill());
    window.addEventListener('offline', () => updateCloudSyncPill());
}

/* ============ FIREBASE PRE-WRITE BACKUPS & RECOVERY ENGINE ============ */
async function createPreWriteBackupSnapshot(userDocRef, cloudData, triggerAction, devMeta) {
    try {
        if (!userDocRef || !cloudData) return null;
        const checksCount = Array.isArray(cloudData.checks) ? cloudData.checks.length : 0;
        const sessionsCount = Array.isArray(cloudData.sessions) ? cloudData.sessions.length : 0;
        if (checksCount === 0 && sessionsCount === 0) return null;

        const devId = (devMeta && devMeta.id) ? devMeta.id : getOrCreateDeviceId();
        const platform = (devMeta && devMeta.platform) ? devMeta.platform : getDevicePlatform();
        const snapId = 'snap_' + Date.now() + '_' + devId.slice(-6);
        const backupRef = userDocRef.collection('backups').doc(snapId);

        let totalMeals = 0;
        (cloudData.checks || []).forEach(c => {
            if (Array.isArray(c.meals)) totalMeals += c.meals.length;
        });

        const snapshot = {
            id: snapId,
            uid: currentUser ? currentUser.uid : (cloudData.uid || 'unknown'),
            createdTimestamp: Date.now(),
            createdIso: new Date().toISOString(),
            triggerAction: triggerAction || 'pre_write_backup',
            triggerDeviceId: devId,
            triggerDevicePlatform: platform,
            summary: {
                checksCount: checksCount,
                totalMeals: totalMeals,
                sessionsCount: sessionsCount,
                setsCount: Array.isArray(cloudData.sets) ? cloudData.sets.length : 0,
                savedFoodsCount: Array.isArray(cloudData.cfg?.savedFoods) ? cloudData.cfg.savedFoods.length : 0,
                previousUpdatedAt: cloudData.updatedAt || null,
                previousDeviceId: cloudData.lastDeviceId || null
            },
            data: deepCleanForFirestore(cloudData)
        };

        await backupRef.set(snapshot);
        await pruneOldBackups(userDocRef);
        return snapId;
    } catch (e) {
        console.warn('[Backup] Snapshot creation error:', e);
        return null;
    }
}

async function pruneOldBackups(userDocRef) {
    try {
        if (!userDocRef) return;
        const backupsCol = userDocRef.collection('backups');
        let snaps = null;
        if (typeof backupsCol.orderBy === 'function') {
            try {
                snaps = await backupsCol.orderBy('createdTimestamp', 'desc').limit(25).get();
            } catch (e) {
                snaps = await backupsCol.get();
            }
        } else {
            snaps = await backupsCol.get();
        }

        if (snaps && snaps.docs && snaps.docs.length > 15) {
            const docs = [...snaps.docs].sort((a, b) => {
                const aData = typeof a.data === 'function' ? a.data() : a.data;
                const bData = typeof b.data === 'function' ? b.data() : b.data;
                return (bData?.createdTimestamp || 0) - (aData?.createdTimestamp || 0);
            });
            const docsToDelete = docs.slice(15);
            if (fbDb && typeof fbDb.batch === 'function') {
                const batch = fbDb.batch();
                docsToDelete.forEach(doc => batch.delete(doc.ref));
                await batch.commit();
            } else {
                for (const doc of docsToDelete) {
                    if (doc.ref && typeof doc.ref.delete === 'function') {
                        await doc.ref.delete();
                    }
                }
            }
        }
    } catch (e) {
        console.warn('[Backup] Pruning warning:', e);
    }
}

async function restoreFromCloudBackup(backupId) {
    if (!currentUser || !fbDb) {
        if (typeof fcAlert === 'function') fcAlert('กรุณาเข้าสู่ระบบ Google ก่อนทำการกู้คืน');
        return false;
    }
    const confirmFn = typeof fcConfirm === 'function' ? fcConfirm : () => Promise.resolve(true);
    const confirmed = await confirmFn('ต้องการกู้คืนข้อมูลจากจุดสำรองนี้ใช่หรือไม่?\n\nข้อมูลปัจจุบันในเครื่องและคลาวด์จะถูกแทนที่ด้วยข้อมูลจากจุดสำรองนี้');
    if (!confirmed) return false;

    try {
        msg('กำลังกู้คืนข้อมูลจากคลาวด์...');
        const userDocRef = fbDb.collection('users').doc(currentUser.uid);
        const snapDoc = await userDocRef.collection('backups').doc(backupId).get();
        if (!snapDoc.exists) {
            if (typeof fcAlert === 'function') fcAlert('ไม่พบจุดสำรองข้อมูลที่เลือก');
            return false;
        }

        const snapVal = typeof snapDoc.data === 'function' ? snapDoc.data() : snapDoc.data;
        const backupData = snapVal ? snapVal.data : null;
        if (!backupData) {
            if (typeof fcAlert === 'function') fcAlert('ข้อมูลในจุดสำรองไม่สมบูรณ์');
            return false;
        }

        try {
            localStorage.removeItem('fc_dirty');
        } catch (e) {}

        if (backupData.start) D.start = backupData.start;
        if (backupData.bs !== undefined) D.bs = !!backupData.bs;
        if (backupData.schOffs !== undefined) {
            D.schOffs = backupData.schOffs;
            D.schOffsUpdatedAt = backupData.schOffsUpdatedAt || 0;
        }
        if (backupData.forceFullCardio !== undefined) D.forceFullCardio = !!backupData.forceFullCardio;
        if (backupData.morningCardio !== undefined) D.morningCardio = backupData.morningCardio;
        if (Array.isArray(backupData.checks)) {
            D.checks = JSON.parse(JSON.stringify(backupData.checks));
        }
        if (Array.isArray(backupData.sessions)) {
            D.sessions = JSON.parse(JSON.stringify(backupData.sessions));
        }
        if (Array.isArray(backupData.sets)) {
            D.sets = JSON.parse(JSON.stringify(backupData.sets));
        }
        if (backupData.cfg) {
            D.cfg = { ...(D.cfg || {}), ...backupData.cfg };
        }
        if (backupData.if) {
            D.if = JSON.parse(JSON.stringify(backupData.if));
        }

        try {
            localStorage.setItem('fit', JSON.stringify(D));
        } catch (e) {}

        markDeviceHydrated(currentUser.uid);
        await pushToCloud(true, 'restore_from_backup');
        if (typeof render === 'function') render();
        if (typeof updateIFUI === 'function') updateIFUI();
        if (typeof fcAlert === 'function') {
            fcAlert((typeof fcIcon === 'function' ? fcIcon('check-circle') : '✓') + ' กู้คืนข้อมูลสำเร็จเรียบร้อยแล้ว!');
        }
        return true;
    } catch (e) {
        console.error('Restore error:', e);
        if (typeof fcAlert === 'function') fcAlert('กู้คืนไม่สำเร็จ: ' + e.message);
        return false;
    }
}

async function openCloudBackupsModal() {
    if (!currentUser || !fbDb) {
        if (typeof fcAlert === 'function') fcAlert('กรุณาเข้าสู่ระบบ Google ก่อนดูจุดสำรองข้อมูล');
        return;
    }
    msg('กำลังโหลดจุดสำรองข้อมูล...');
    try {
        const userDocRef = fbDb.collection('users').doc(currentUser.uid);
        const backupsCol = userDocRef.collection('backups');
        let snap = null;
        if (typeof backupsCol.orderBy === 'function') {
            try {
                snap = await backupsCol.orderBy('createdTimestamp', 'desc').limit(15).get();
            } catch (e) {
                snap = await backupsCol.get();
            }
        } else {
            snap = await backupsCol.get();
        }

        const docs = snap && snap.docs ? [...snap.docs] : [];
        docs.sort((a, b) => {
            const aD = typeof a.data === 'function' ? a.data() : a.data;
            const bD = typeof b.data === 'function' ? b.data() : b.data;
            return (bD?.createdTimestamp || 0) - (aD?.createdTimestamp || 0);
        });

        let listHtml = '';
        if (docs.length === 0) {
            listHtml = '<div style="text-align:center; padding:30px 10px; color:var(--dim); font-size:13px;">ยังไม่มีจุดสำรองข้อมูล (ระบบจะสร้างสำรองอัตโนมัติก่อนเขียนข้อมูลทุกครั้ง)</div>';
        } else {
            listHtml = '<div style="display:flex; flex-direction:column; gap:10px; max-height:360px; overflow-y:auto; padding-right:4px;">';
            docs.forEach(d => {
                const b = typeof d.data === 'function' ? d.data() : d.data;
                const dTime = b.createdIso ? new Date(b.createdIso).toLocaleString('th-TH') : 'ไม่ระบุเวลา';
                const meals = b.summary?.totalMeals ?? 0;
                const checks = b.summary?.checksCount ?? 0;
                const platform = b.triggerDevicePlatform || 'Unknown';
                const action = b.triggerAction || 'update';
                const snapId = b.id || d.id;
                listHtml += `
                    <div style="background:var(--card2, #f8fafc); border:1px solid var(--line, #e2e8f0); border-radius:10px; padding:12px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
                        <div style="min-width:0; flex:1;">
                            <div style="font-weight:700; font-size:13px; color:var(--tx);">${dTime}</div>
                            <div style="font-size:11.5px; color:var(--dim); margin-top:2px;">
                                ${platform} • เหตุการณ์: ${action}
                            </div>
                            <div style="font-size:11px; color:#10b981; font-weight:600; margin-top:3px;">
                                อาหาร ${meals} มื้อ • ข้อมูลชั่งน้ำหนัก ${checks} วัน
                            </div>
                        </div>
                        <button type="button" class="btn sm" onclick="fcClose(); restoreFromCloudBackup('${snapId}')" style="white-space:nowrap; padding:6px 12px; font-size:12px;">กู้คืน</button>
                    </div>
                `;
            });
            listHtml += '</div>';
        }

        const m = document.getElementById('fcModal');
        const t = document.getElementById('fcTitle');
        const d = document.getElementById('fcDesc');
        const inpBox = document.getElementById('fcInputContainer');
        const okBtn = document.getElementById('fcOk');
        const cancelBtn = document.getElementById('fcCancel');
        if (t) t.innerHTML = '⏱ จุดสำรองข้อมูลคลาวด์อัตโนมัติ';
        if (inpBox) inpBox.style.display = 'none';
        if (okBtn) okBtn.style.display = 'none';
        if (cancelBtn) cancelBtn.textContent = 'ปิด';
        if (d) d.innerHTML = listHtml;
        if (m) m.classList.add('on');
    } catch (err) {
        console.error('Backups modal error:', err);
        if (typeof fcAlert === 'function') fcAlert('ไม่สามารถโหลดรายการสำรองข้อมูลได้: ' + err.message);
    }
}

/* ============ HARDENED CLOUD SYNC & OVERWRITE PREVENTION ============ */
async function pushToCloud(forceInitial, triggerAction = 'save') {
    if (typeof forceInitial === 'string') {
        triggerAction = forceInitial;
        forceInitial = false;
    }
    if (!currentUser || !fbDb) {
        updateCloudSyncPill();
        return false;
    }
    // STRICT HYDRATION GUARD: Block push from unhydrated device
    if (!forceInitial && !isDeviceHydratedForUser(currentUser.uid)) {
        console.warn('[Sync Guard] Blocked pushToCloud: device is not hydrated from cloud for user', currentUser.uid);
        return false;
    }
    if (isSyncing) {
        isSyncPending = true;
        return false;
    }
    isSyncing = true;
    updateCloudSyncPill('syncing');

    try {
        const userDocRef = fbDb.collection('users').doc(currentUser.uid);
        const devMeta = getDeviceMetadata(triggerAction);

        let existingDevices = {};
        const cloudSnap = await userDocRef.get();
        if (cloudSnap.exists) {
            const cloudData = (typeof cloudSnap.data === 'function' ? cloudSnap.data() : cloudSnap.data) || {};
            existingDevices = cloudData.devices || {};

            // Shrinkage check: Bypass when forceInitial is set OR local performed a newer Program Reset
            const cloudChecksCount = Array.isArray(cloudData.checks) ? cloudData.checks.length : 0;
            const localChecksCount = Array.isArray(D.checks) ? D.checks.length : 0;
            const isLocalNewerReset = (Number(D.resetAt) || 0) > (Number(cloudData.resetAt) || 0);
            if (!forceInitial && !isLocalNewerReset && cloudChecksCount > 1 && localChecksCount < cloudChecksCount) {
                console.warn(`[Sync Guard] Potential data loss detected: Cloud has ${cloudChecksCount} checks, local has ${localChecksCount}. Merging cloud first!`);
                mergeCloudData(cloudData);
            }

            // Create pre-write backup snapshot (always archives Round 1 before a reset overwrite!)
            if (cloudChecksCount > 0 || (Array.isArray(cloudData.sessions) && cloudData.sessions.length > 0)) {
                await createPreWriteBackupSnapshot(userDocRef, cloudData, triggerAction, devMeta);
            }
        }

        const rawPayload = {
            resetAt: D.resetAt || 0,
            start: D.start || iso(),
            bs: !!D.bs,
            outdoorMode: !!D.outdoorMode,
            schOffs: D.schOffs || 0,
            schOffsUpdatedAt: D.schOffsUpdatedAt || (D.schOffs ? Date.now() : 0),
            forceFullCardio: !!D.forceFullCardio,
            morningCardio: D.morningCardio || null,
            shiftDutyDate: D.shiftDutyDate || null,
            challenges: D.challenges || {},
            challengeLastDates: D.challengeLastDates || {},
            checks: D.checks || [],
            sessions: D.sessions || [],
            sets: D.sets || [],
            bio: D.bio || {},
            bioHistory: D.bioHistory || [],
            if: D.if || { goal: 16, start: null },
            cfg: {
                ...(D.cfg || {})
            },
            updatedAt: new Date().toISOString(),
            lastSyncTimestamp: devMeta.lastSyncTimestamp,
            lastSyncAt: devMeta.lastSyncAt,
            lastDeviceId: devMeta.id,
            lastDevicePlatform: devMeta.platform,
            devices: {
                ...existingDevices,
                [devMeta.id]: devMeta
            }
        };

        const cleanPayload = deepCleanForFirestore(rawPayload);
        await userDocRef.set(cleanPayload, forceInitial ? undefined : { merge: true });
        localStorage.removeItem('fc_dirty');
        const timeStr = typeof formatThaiTime === 'function' ? formatThaiTime(new Date()) : new Date().toLocaleTimeString('th-TH');
        lastCloudSyncTime = timeStr;
        updateCloudSyncPill('synced');
        if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();
        msg(`<span style="color:#10b981;font-weight:600;">${fcIcon('cloud')} ซิงก์สมบูรณ์เวลา ${timeStr} น.</span>`);
        return true;
    } catch (err) {
        console.error("Cloud push error:", err);
        updateCloudSyncPill('dirty');
        if (err.code === 'permission-denied' || (err.message && err.message.includes('permission'))) {
            msg(fcIcon('alert-triangle') + ' ซิงก์ไม่สำเร็จ: ยังไม่ได้ตั้งค่า Rules ใน Firestore');
        } else {
            msg('<span style="color:#ef4444;font-weight:600;">ซิงก์ขัดข้อง: ' + (err.message || 'ไม่สามารถบันทึกข้อมูลได้') + '</span>');
        }
        return false;
    } finally {
        isSyncing = false;
        if (isSyncPending) {
            isSyncPending = false;
            setTimeout(() => pushToCloud(false, 'pending_queue'), 150);
        }
    }
}

let syncDebounceTimer = null;
function autoSync() {
    if (!currentUser || !fbDb) return;
    if (!isDeviceHydratedForUser(currentUser.uid)) return;
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
        pushToCloud();
    }, 600);
}

async function forcePullFromCloud(silent) {
    if (!currentUser || !fbDb) {
        if (!silent) fcAlert('กรุณาเข้าสู่ระบบ Google ก่อนดึงข้อมูลจาก Cloud ครับ');
        return false;
    }
    if (!silent) msg('<span style="color:#007aff;font-weight:600;">' + fcIcon('cloud') + ' กำลังดึงข้อมูลล่าสุดจาก Google Cloud...</span>');
    updateCloudSyncPill('syncing');
    try {
        const userDocRef = fbDb.collection('users').doc(currentUser.uid);
        let docSnap = null;
        try {
            docSnap = await userDocRef.get({ source: 'server' });
        } catch (e) {
            docSnap = await userDocRef.get();
        }
        if (!docSnap || !docSnap.exists) {
            updateCloudSyncPill('synced');
            if (!silent) fcAlert('ยังไม่พบข้อมูลสำรองบน Google Cloud ของบัญชีนี้ครับ (กรุณากดซิงก์จากเครื่องหลักที่มีข้อมูลก่อน)');
            return false;
        }
        try { localStorage.removeItem('fc_dirty'); } catch (e) {}
        D.resetAt = 0;
        mergeCloudData(docSnap.data());
        markDeviceHydrated(currentUser.uid);
        if (!silent) fcAlert(fcIcon('check-circle') + ' ดึงข้อมูลล่าสุดจาก Google Cloud มาอัปเดตเครื่องนี้เรียบร้อยแล้ว!');
        return true;
    } catch (err) {
        console.error('forcePullFromCloud error:', err);
        updateCloudSyncPill('dirty');
        if (!silent) fcAlert('ดึงข้อมูลจาก Cloud ไม่สำเร็จ: ' + (err.message || 'กรุณาตรวจสอบอินเทอร์เน็ต'));
        return false;
    }
}

async function syncNow() {
    if (!currentUser) return fcAlert('กรุณาเข้าสู่ระบบ Google ก่อนทำการซิงก์');
    msg('<span style="color:var(--warn);font-weight:600;">' + fcIcon('clock') + ' กำลังซิงก์ข้อมูล...</span>');
    const ok = await pushToCloud(false, 'manual_sync_button');
    if (ok) {
        fcAlert(fcIcon('cloud') + ' ซิงก์ข้อมูลขึ้น Google Cloud เรียบร้อยแล้ว!');
    } else {
        fcAlert(fcIcon('alert-triangle') + ' ซิงก์ไม่สำเร็จ กรุณาดูรายละเอียดที่ข้อความแจ้งเตือนสีแดงด้านล่างปุ่ม');
    }
}

if (fbAuth) {
    if (typeof fbAuth.getRedirectResult === 'function') {
        fbAuth.getRedirectResult().then(async (result) => {
            if (result && result.credential && result.credential.accessToken) {
                const token = result.credential.accessToken;
                if (!D.cfg) D.cfg = {};
                if (!D.cfg.googleFit) D.cfg.googleFit = {};
                D.cfg.googleFit.connected = true;
                D.cfg.googleFit.token = token;
                setSessionToken('google_fit_token', token);
                save();
                if (typeof renderWearablesSyncUI === 'function') renderWearablesSyncUI();
                if (typeof syncGoogleFitData === 'function') await syncGoogleFitData(false);
            }
        }).catch(e => console.warn('[GoogleFit] Redirect result check:', e));
    }

    fbAuth.onAuthStateChanged(async (user) => {
        currentUser = user;
        try {
            if (user) {
                localStorage.setItem('fc_has_auth', '1');
            } else {
                localStorage.removeItem('fc_has_auth');
            }
        } catch (e) {}
        updateAuthGateState(user);
        renderAuthUI();
        if (user) {
            setHydrationState('HYDRATING');
            msg('กำลังเชื่อมต่อฐานข้อมูล...');
            try {
                localStorage.setItem('fc_has_auth', '1');
                const userDocRef = fbDb.collection('users').doc(user.uid);
                let docSnap = null;
                try {
                    docSnap = await userDocRef.get({ source: 'server' });
                } catch (e) {
                    docSnap = await userDocRef.get();
                }
                if (docSnap.exists) {
                    mergeCloudData(docSnap.data());
                    markDeviceHydrated(user.uid);
                    // CLOUD-FIRST: NEVER pushToCloud() on startup! Cloud is already master.
                } else {
                    // Brand-new users without a Firestore doc: mark hydrated but DO NOT push default/empty state to Firestore!
                    markDeviceHydrated(user.uid);
                    msg(fcIcon('cloud') + ' บัญชีใหม่พร้อมใช้งาน (จะซิงก์เมื่อบันทึกข้อมูล)');
                }
                if (typeof openOnboardingWizard === 'function' && D && D.cfg && !D.cfg.onboardingDone && (!D.checks || D.checks.length === 0)) {
                    openOnboardingWizard(1);
                }

                if (fbUnsubscribe) fbUnsubscribe();
                fbUnsubscribe = userDocRef.onSnapshot((snap) => {
                    if (snap.exists && !snap.metadata.hasPendingWrites) {
                        mergeCloudData(snap.data());
                    }
                });
            } catch (err) {
                setHydrationState('ERROR');
                console.error("Auth state handling error:", err);
                if (err.code === 'permission-denied' || (err.message && err.message.includes('permission'))) {
                    msg(fcIcon('alert-triangle') + ' ยังไม่ได้ตั้งค่า Rules ใน Firestore: ไปที่ Firebase Console > Firestore Database > Rules');
                } else {
                    msg('ดึงข้อมูลไม่สำเร็จ: ' + err.message.slice(0, 100));
                }
            }
        } else {
            setHydrationState('IDLE');
            if (fbUnsubscribe) { fbUnsubscribe(); fbUnsubscribe = null; }
        }
    });
}

function exportJSON() {
    const b = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'fitcoach-backup-' + iso() + '.json'; a.click()
}


/* ============================================================================
   FITCOACH CLOUD PUSH & NOTIFICATIONS CLIENT ENGINE (v3.5.0)
   ============================================================================ */
let fbMessaging = null;

function getNotificationPermissionStatus() {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission; // 'default', 'granted', 'denied'
}

function getBodyNativeNotifsPlugin() {
    try {
        if (typeof window !== 'undefined' && window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) {
            return (window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
        }
    } catch (e) {}
    return null;
}

async function syncBodyReminderNotifications() {
    const plugin = getBodyNativeNotifsPlugin();
    if (!plugin) return false;
    try {
        const perm = await plugin.checkPermissions();
        if (!perm || perm.display !== 'granted') return false;
        await plugin.cancel({ notifications: [{ id: 1011 }, { id: 1012 }] });
        const toSchedule = [];
        if (!D.cfg || D.cfg.weightReminder !== false) {
            toSchedule.push({
                id: 1011,
                title: 'FitCoach • ได้เวลาชั่งน้ำหนักยามเช้า',
                body: 'ชั่งน้ำหนักหลังตื่นนอนและปัสสาวะ เพื่อติดตามแนวโน้มลดเอวได้แม่นยำที่สุดครับ',
                schedule: { on: { hour: 7, minute: 0 }, repeats: true, allowWhileIdle: true }
            });
        }
        if (!D.cfg || D.cfg.measureReminder !== false) {
            toSchedule.push({
                id: 1012,
                title: 'FitCoach • รอบวัดสัดส่วนวันอาทิตย์',
                body: 'เช้าวันอาทิตย์: แตะเพื่อวัดรอบเอว รอบอก และสัดส่วนประจำสัปดาห์ครับ',
                schedule: { on: { weekday: 1, hour: 8, minute: 0 }, repeats: true, allowWhileIdle: true }
            });
        }
        if (toSchedule.length > 0) {
            await plugin.schedule({ notifications: toSchedule });
        }
        return true;
    } catch (e) {
        console.warn('Native body reminders sync warning:', e);
        return false;
    }
}

async function updatePushStatusUI() {
    const badge = document.getElementById('pushStatusBadge');
    const btn = document.getElementById('btnRequestPushPerm');
    if (!badge) return;

    const nativePlugin = getBodyNativeNotifsPlugin();
    let status = getNotificationPermissionStatus();
    if (nativePlugin) {
        try {
            const p = await nativePlugin.checkPermissions();
            status = (p && p.display === 'granted') ? 'granted' : ((p && p.display === 'denied') ? 'denied' : 'default');
        } catch (e) {}
    }

    if (status === 'granted') {
        badge.textContent = nativePlugin ? 'เปิดแล้ว (Native)' : 'เปิดใช้งานแล้ว';
        badge.style.background = 'rgba(52,199,89,0.16)';
        badge.style.color = '#15803d';
        if (btn) {
            btn.innerHTML = '<span>✓ เปิดแจ้งเตือนแล้ว</span>';
            btn.style.background = '#34c759';
            btn.style.color = '#ffffff';
            btn.disabled = true;
            btn.style.opacity = '0.92';
        }
    } else if (status === 'denied') {
        badge.textContent = 'ถูกปิดสิทธิ์ไว้';
        badge.style.background = '#fee2e2';
        badge.style.color = '#991b1b';
        if (btn) {
            btn.innerHTML = '<span>เปิดสิทธิ์ในตั้งค่าเครื่อง</span>';
            btn.style.background = '#6b7280';
            btn.style.color = '#ffffff';
            btn.disabled = false;
            btn.style.opacity = '1';
        }
    } else {
        badge.textContent = 'ยังไม่เปิดใช้งาน';
        badge.style.background = '#fef3c7';
        badge.style.color = '#b45309';
        if (btn) {
            btn.innerHTML = '<span>เปิดรับแจ้งเตือน</span>';
            btn.style.background = '#111827';
            btn.style.color = '#ffffff';
            btn.disabled = false;
            btn.style.opacity = '1';
        }
    }
}

async function requestPushNotificationPermission() {
    const nativePlugin = getBodyNativeNotifsPlugin();
    if (nativePlugin) {
        try {
            const req = await nativePlugin.requestPermissions();
            await updatePushStatusUI();
            if (req && req.display === 'granted') {
                await syncBodyReminderNotifications();
                if (typeof fcAlert === 'function') {
                    fcAlert(fcIcon('bell') + ' เปิดรับแจ้งเตือน Native Android สำเร็จ! ระบบจะเตือนชั่งน้ำหนัก (07:00) และวัดสัดส่วน (วันอาทิตย์ 08:00) แม้ปิดแอปครับ');
                }
            } else if (typeof fcAlert === 'function') {
                fcAlert('ยังไม่ได้เปิดสิทธิ์การแจ้งเตือน — กรุณาไปที่ ตั้งค่ามือถือ > แอป > FitCoach > การแจ้งเตือน แล้วเปิดอนุญาตครับ');
            }
        } catch (e) {
            if (typeof fcAlert === 'function') fcAlert('ไม่สามารถขอสิทธิ์แจ้งเตือนได้: ' + (e.message || e));
        }
        return;
    }

    if (!('Notification' in window)) {
        if (typeof fcAlert === 'function') fcAlert('อุปกรณ์หรือเบราว์เซอร์นี้ยังไม่รองรับ Web Push Notifications ครับ');
        return;
    }

    try {
        const perm = await Notification.requestPermission();
        updatePushStatusUI();

        if (perm === 'granted') {
            await initFcmPushMessaging();
            if (typeof fcAlert === 'function') {
                fcAlert(fcIcon('bell') + ' เปิดรับการแจ้งเตือนสำเร็จ! ระบบพร้อมเตือนชั่งน้ำหนักและสัดส่วนทุกเช้าครับ');
            }
        } else if (perm === 'denied') {
            if (typeof fcAlert === 'function') {
                fcAlert('สิทธิ์การแจ้งเตือนถูกปฏิเสธ หากต้องการเปิด กรุณากดรูปแม่กุญแจ ' + fcIcon('lock') + ' ที่แถบ URL ของเบราว์เซอร์เพื่ออนุญาตการแจ้งเตือนครับ');
            }
        }
    } catch (e) {
        console.warn('Notification permission error:', e);
    }
}

async function initFcmPushMessaging() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    try {
        if (typeof firebase !== 'undefined' && firebase.messaging && firebase.messaging.isSupported()) {
            if (!fbMessaging) {
                fbMessaging = firebase.messaging();
            }

            // Register service worker and get token
            const reg = await navigator.serviceWorker.ready;
            const token = await fbMessaging.getToken({
                serviceWorkerRegistration: reg
            }).catch(err => {
                console.log('[FCM] Token retrieve info:', err.message);
                return null;
            });

            if (token) {
                D.cfg.fcmToken = token;
                save();
                await saveFcmTokenToCloud(token);
            }

            // Listen for foreground messages
            fbMessaging.onMessage(payload => {
                console.log('[FCM] Foreground message received:', payload);
                const title = payload.notification?.title || 'FitCoach';
                const body = payload.notification?.body || '';
                const action = payload.data?.action || 'weigh';
                if (typeof fcConfirm === 'function') {
                    fcConfirm(`${body}\n\nต้องการเปิดหน้าบันทึกทันทีใช่หรือไม่?`, title).then(ok => {
                        if (ok) handleNotificationDeepLink(action);
                    });
                }
            });
        }
    } catch (err) {
        console.warn('[FCM] Init error:', err);
    }
}

async function saveFcmTokenToCloud(token) {
    if (!token) return;
    if (!currentUser || !fbDb) return;

    try {
        await fbDb.collection('users').doc(currentUser.uid).set({
            fcmToken: token,
            fcmUpdatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            reminders: {
                weight: D.cfg.weightReminder !== false,
                measure: D.cfg.measureReminder !== false
            }
        }, { merge: true });
        console.log('[FCM] Token synced to Firestore for user:', currentUser.uid);
    } catch (e) {
        console.warn('[FCM] Cloud token sync warning:', e);
    }
}

async function sendTestNotificationNow() {
    const isSunday = (new Date().getDay() === 0);
    const testTitle = isSunday ? 'FitCoach • รอบวัดสัดส่วน (ทดสอบ)' : 'FitCoach • ได้เวลาชั่งน้ำหนักยามเช้า (ทดสอบ)';
    const testBody = isSunday
        ? 'เช้าวันอาทิตย์: แตะเพื่อเปิดสายวัดสัดส่วนรอบเอว รอบอก รอบสะโพกทันที'
        : 'ชั่งน้ำหนักหลังตื่นนอนและปัสสาวะ เพื่อผลลัพธ์ที่แม่นยำที่สุดครับ';

    const nativePlugin = getBodyNativeNotifsPlugin();
    if (nativePlugin) {
        try {
            let p = await nativePlugin.checkPermissions();
            if (!p || p.display !== 'granted') {
                p = await nativePlugin.requestPermissions();
                await updatePushStatusUI();
            }
            if (!p || p.display !== 'granted') {
                if (typeof fcAlert === 'function') fcAlert('กรุณาอนุญาตสิทธิ์การแจ้งเตือนของแอป FitCoach ในตั้งค่ามือถือก่อนครับ');
                return;
            }
            await nativePlugin.schedule({
                notifications: [{
                    id: 1019,
                    title: testTitle,
                    body: testBody,
                    schedule: { at: new Date(Date.now() + 1500), allowWhileIdle: true }
                }]
            });
            await syncBodyReminderNotifications();
            if (typeof msg === 'function') msg(fcIcon('bell') + ' ส่งแจ้งเตือนทดสอบเข้า Android แล้ว (จะเด้งใน 2 วินาที)');
        } catch (err) {
            if (typeof fcAlert === 'function') fcAlert('ส่งแจ้งเตือนทดสอบไม่สำเร็จ: ' + (err.message || err));
        }
        return;
    }

    if (!('Notification' in window)) {
        if (typeof fcAlert === 'function') fcAlert('อุปกรณ์นี้ไม่รองรับการแจ้งเตือน');
        return;
    }

    if (Notification.permission !== 'granted') {
        const ok = await fcConfirm('ต้องเปิดรับสิทธิ์การแจ้งเตือนก่อนส่งทดสอบ ต้องการเปิดสิทธิ์ทันทีใช่หรือไม่?', fcIcon('bell') + ' ขอสิทธิ์การแจ้งเตือน');
        if (ok) await requestPushNotificationPermission();
        if (Notification.permission !== 'granted') return;
    }

    try {
        const reg = await navigator.serviceWorker.ready;
        const testAction = isSunday ? 'measure' : 'weigh';

        await reg.showNotification(testTitle, {
            body: testBody,
            icon: './icon.svg',
            badge: './icon.svg',
            vibrate: [100, 50, 100],
            data: {
                action: testAction,
                url: `./index.html?action=${testAction}`
            },
            actions: [
                { action: 'open', title: fcIcon('pencil') + ' บันทึกทันที' },
                { action: 'snooze', title: fcIcon('clock') + ' เลื่อน 15 นาที' }
            ]
        });

        if (typeof msg === 'function') msg(fcIcon('bell') + ' ส่งการแจ้งเตือนทดสอบเข้ามือถือเรียบร้อยแล้ว');
    } catch (err) {
        console.warn('Test notification error:', err);
        new Notification('ได้เวลาชั่งน้ำหนักยามเช้า (FitCoach)', {
            body: 'ระบบแจ้งเตือนทำงานได้สมบูรณ์แบบบนอุปกรณ์ของคุณ!',
            icon: './icon.svg'
        });
    }
}

/* Deep Linking Handler */
function handleNotificationDeepLink(action) {
    if (!action) return;
    console.log('[DeepLink] Handling notification action:', action);

    if (action === 'weigh') {
        if (typeof go === 'function') go('stat');
        if (typeof switchBodySubTab === 'function') switchBodySubTab('weight');
        if (typeof openMorningWeighInModal === 'function') {
            setTimeout(() => openMorningWeighInModal(), 300);
        }
    } else if (action === 'measure') {
        if (typeof go === 'function') go('stat');
        if (typeof switchBodySubTab === 'function') switchBodySubTab('body');
        if (typeof openMeasureTapeModal === 'function') {
            setTimeout(() => openMeasureTapeModal(), 300);
        }
    }
}

// Global Message Listener from Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', event => {
        if (event.data && event.data.type === 'TRIGGER_DEEP_LINK') {
            handleNotificationDeepLink(event.data.action);
        }
    });
}

// Initial Deep Link Check on Startup
window.addEventListener('DOMContentLoaded', () => {
    try {
        const params = new URLSearchParams(window.location.search);
        const actionParam = params.get('action');
        if (actionParam) {
            setTimeout(() => handleNotificationDeepLink(actionParam), 400);
        }
    } catch (e) {}
});

/* ============================================================================
   GOOGLE FIT REST API — GARMIN & ZEPP LIFE AUTO-SYNC ENGINE (v3.5.0)
   ============================================================================ */
const GOOGLE_FIT_SCOPES = [
    'https://www.googleapis.com/auth/fitness.activity.read',
    'https://www.googleapis.com/auth/fitness.body.read',
    'https://www.googleapis.com/auth/fitness.heart_rate.read'
];

function getSessionToken(k) {
    try {
        if (typeof sessionStorage !== 'undefined') return sessionStorage.getItem(k);
    } catch(e) {}
    return null;
}
function setSessionToken(k, v) {
    try {
        if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(k, v);
    } catch(e) {}
}
function removeSessionToken(k) {
    try {
        if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(k);
    } catch(e) {}
}

function isGoogleFitConnected() {
    return false; // Google Fit REST API deprecated by Google; replaced by AI Screenshot, Web Bluetooth Mi Scale 2 & CSV Import
}

function getGoogleFitToken() {
    return null;
}

function renderWearablesSyncUI() {
    const card = document.getElementById('wearablesSyncCard');
    if (!card) return;

    if (!D.cfg) D.cfg = {};
    if (!D.cfg.wearableSync) {
        D.cfg.wearableSync = { lastSync: null, lastSource: null, bleConnected: false, bleName: '' };
    }
    const ws = D.cfg.wearableSync;
    const bio = D.bio || {};
    const bioCfg = D.cfg.biometrics || {};

    let lastSyncTxt = 'ยังไม่เคยซิงก์';
    const lastSyncRaw = ws.lastSync || ws.lastSyncAt || (ws.lastHcSummary && ws.lastHcSummary.syncedAt);
    if (lastSyncRaw) {
        const d = new Date(lastSyncRaw);
        lastSyncTxt = `${formatThaiTime(d)} น.${ws.lastSource ? ' (' + ws.lastSource + ')' : ''}`;
    }

    const tc = (typeof todayCheck === 'function') ? todayCheck() : null;
    const curSteps = tc?.steps || 0;
    const curWeight = (tc && tc.w >= 30) ? tc.w : (typeof getLatestValidWeight === 'function' ? getLatestValidWeight(78.0) : 78.0);
    const curBf = (tc && tc.bf > 0) ? tc.bf : (bioCfg.bf || 25.0);
    const curMuscle = (tc && tc.muscle > 0) ? tc.muscle : (bioCfg.muscle || 54.1);
    const curRhr = (tc && tc.rhr > 0) ? tc.rhr : (bioCfg.rhr || bio.rhr || 58);
    const curHrv = (tc && tc.hrv > 0) ? tc.hrv : (bioCfg.hrv || bio.hrv || 70);
    const curBattery = bio.bodyBattery || bioCfg.bodyBattery || 75;
    const curCardio = typeof getMorningCardioMinutesToday === 'function' ? getMorningCardioMinutesToday() : 0;
    const hasBle = typeof navigator !== 'undefined' && !!navigator.bluetooth;

    const hasHealthConnect = isNativeHealthConnectAvailable();
    const hcConnected = !!(ws && ws.healthConnectConnected);
    const hcSum = (ws && ws.lastHcSummary) ? ws.lastHcSummary : null;
    const hcTimeTxt = hcSum && hcSum.syncedAt
        ? new Date(hcSum.syncedAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'
        : 'ยังไม่เคยซิงก์';
    const hcAuditHtml = hcSum ? `
        <div style="background:rgba(255,255,255,0.85); border:1px solid rgba(16,185,129,0.25); border-radius:10px; padding:8px 10px; margin-bottom:8px; font-size:11px; color:#1f2937;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <b style="color:#047857;">✓ ยืนยันข้อมูลซิงก์ล่าสุด (${hcTimeTxt})</b>
                <span style="font-size:10px; color:#6b7280; font-weight:700;">เก็บย้อนหลัง ${hcSum.daysSynced || 1} วัน</span>
            </div>
            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:6px; text-align:center;">
                <div style="background:#f8fafc; border-radius:8px; padding:5px 4px;">
                    <div style="font-size:9.5px; color:#6b7280;">ก้าวเดินวันนี้</div>
                    <div style="font-size:12.5px; font-weight:900; color:#111827;">${Number(hcSum.steps || 0).toLocaleString()}</div>
                </div>
                <div style="background:#f8fafc; border-radius:8px; padding:5px 4px;">
                    <div style="font-size:9.5px; color:#6b7280;">เผาผลาญ Active</div>
                    <div style="font-size:12.5px; font-weight:900; color:#ea580c;">${Number(hcSum.activeKcal || 0).toLocaleString()} kcal</div>
                </div>
                <div style="background:#f8fafc; border-radius:8px; padding:5px 4px;">
                    <div style="font-size:9.5px; color:#6b7280;">ฝึก / คาร์ดิโอ</div>
                    <div style="font-size:12.5px; font-weight:900; color:#0284c7;">${Number(hcSum.cardioMin || 0)} น.${hcSum.avgHr ? ` • ${hcSum.avgHr}bpm` : ''}</div>
                </div>
                <div style="background:#f8fafc; border-radius:8px; padding:5px 4px;">
                    <div style="font-size:9.5px; color:#6b7280;">น้ำหนัก / ไขมัน</div>
                    <div style="font-size:12px; font-weight:900; color:#059669;">${hcSum.weight ? `${Number(hcSum.weight).toFixed(1)} กก.` : '—'}${hcSum.bf ? ` (${hcSum.bf}%)` : ''}</div>
                </div>
                <div style="background:#f8fafc; border-radius:8px; padding:5px 4px;">
                    <div style="font-size:9.5px; color:#6b7280;">การนอนล่าสุด</div>
                    <div style="font-size:12px; font-weight:900; color:#6366f1;">${hcSum.sleepHrs ? `${hcSum.sleepHrs} ชม.` : '—'}</div>
                </div>
                <div style="background:#f8fafc; border-radius:8px; padding:5px 4px;">
                    <div style="font-size:9.5px; color:#6b7280;">RHR / HRV</div>
                    <div style="font-size:12px; font-weight:900; color:#0284c7;">${hcSum.rhr || '—'} / ${hcSum.hrv ? `${hcSum.hrv}ms` : '—'}</div>
                </div>
            </div>
        </div>
    ` : '';
    const hcBlock = hasHealthConnect ? `
        <div style="background:linear-gradient(135deg, rgba(16,185,129,0.10), rgba(0,122,255,0.10)); border:1px solid rgba(0,122,255,0.22); border-radius:12px; padding:11px 12px; margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
                <div style="font-size:12.5px; font-weight:800; color:#111827; display:flex; align-items:center; gap:6px;">
                    ${fcIcon('activity', { size: 15 })} Android Health Connect
                </div>
                <span style="font-size:10px; font-weight:800; padding:2px 8px; border-radius:99px; background:${hcConnected ? 'rgba(52,199,89,0.18)' : 'rgba(0,122,255,0.14)'}; color:${hcConnected ? '#15803d' : '#007aff'};">
                    ${hcConnected ? 'เชื่อมต่อแล้ว' : 'พร้อมเชื่อม'}
                </span>
            </div>
            ${hcAuditHtml}
            <div style="font-size:11px; color:#4b5563; line-height:1.45; margin-bottom:8px;">
                ดึงครบทุกค่าที่โค้ชใช้: <b>ก้าวเดิน, เผาผลาญ Active, การฝึก (Garmin) + น้ำหนัก, %ไขมัน, กล้ามเนื้อ, BMR (Zepp Life → Fit) + การนอน, RHR, HRV</b> ย้อนหลังอัตโนมัติครับ
            </div>
            <div style="display:grid; grid-template-columns:1fr auto; gap:8px; align-items:stretch;">
                <button type="button" class="btn sm" onclick="connectAndSyncHealthConnect(false)" style="width:100%; background:#111827; color:#ffffff; font-weight:800; border-radius:10px; padding:10px 12px; border:none; font-size:12px; white-space:nowrap;">
                    ${hcConnected ? '↻ ดึงข้อมูล Health Connect ตอนนี้' : '🔗 เชื่อม Android Health Connect'}
                </button>
                <button type="button" class="btn sm g" onclick="openNativeHealthConnectSettings()" style="width:auto; padding:10px 12px; border-radius:10px; font-size:11.5px; font-weight:800; white-space:nowrap;">
                    ตั้งค่าสิทธิ์
                </button>
            </div>
        </div>
    ` : '';

    card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px; flex-wrap:wrap;">
            <div style="display:flex; align-items:center; gap:8px;">
                <span style="font-size:20px;">${fcIcon('watch')}</span>
                <h3 style="margin:0; font-size:16px; font-weight:800; color:var(--tx);">ซิงก์นาฬิกา & เครื่องชั่ง (ใช้งานได้จริง)</h3>
            </div>
            <span style="font-size:11px; font-weight:800; padding:3px 10px; border-radius:99px; background:#d1fae5; color:#047857;">
                ${hcConnected ? 'Health Connect เชื่อมแล้ว' : (ws.bleConnected ? 'BLE: ' + (ws.bleName || 'Mi Scale') : 'พร้อมซิงก์')}
            </span>
        </div>
        ${hcBlock}
        <div style="font-size:12px; color:var(--dim); line-height:1.45; margin-bottom:12px;">
            รองรับ <b>Android Health Connect (Garmin)</b>, <b>สแกนรูปแคปหน้าจอ Zepp Life / Garmin ด้วย AI</b>, <b>เชื่อมต่อ Mi Scale 2 ผ่าน Bluetooth</b> และ <b>นำเข้าไฟล์ CSV</b> ครับ
        </div>

        <!-- Devices Live Bento Grid -->
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:12px;">
            <!-- Garmin Box -->
            <div style="background:var(--card); border:1px solid var(--line); border-radius:12px; padding:10px 12px;">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
                    <span style="font-size:12px; font-weight:800; color:var(--tx); display:flex; align-items:center; gap:4px;">${fcIcon('footprints')} Garmin</span>
                    <button type="button" onclick="openQuickWearableModal()" style="background:none; border:none; cursor:pointer; color:var(--acc); padding:2px;" title="กรอกค่าด่วน">${fcIcon('pencil')}</button>
                </div>
                <div style="font-size:11.5px; color:var(--dim);">ก้าวเดิน: <b style="color:#00c070; font-size:13px;">${Number(curSteps).toLocaleString()}</b></div>
                <div style="font-size:11px; color:var(--dim); margin-top:2px;">RHR / HRV: <b style="color:#38bdf8;">${curRhr}</b> / <b>${curHrv} ms</b></div>
                <div style="font-size:11px; color:var(--dim); margin-top:2px;">Battery / คาร์ดิโอ: <b>${curBattery}</b> • <b>${curCardio} น.</b></div>
            </div>

            <!-- Mi Scale / Zepp Life Box -->
            <div style="background:var(--card); border:1px solid var(--line); border-radius:12px; padding:10px 12px;">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
                    <span style="font-size:12px; font-weight:800; color:var(--tx); display:flex; align-items:center; gap:4px;">${fcIcon('scale')} Mi Scale 2</span>
                    <button type="button" onclick="openMorningWeighInModal()" style="background:none; border:none; cursor:pointer; color:var(--acc); padding:2px;" title="ชั่งน้ำหนัก">${fcIcon('pencil')}</button>
                </div>
                <div style="font-size:11.5px; color:var(--dim);">น้ำหนัก: <b style="color:#00c070; font-size:13px;">${(+curWeight).toFixed(1)}</b> กก.</div>
                <div style="font-size:11px; color:var(--dim); margin-top:2px;">ไขมัน: <b style="color:var(--tx);">${curBf}%</b></div>
                <div style="font-size:11px; color:var(--dim); margin-top:2px;">กล้ามเนื้อ: <b style="color:var(--tx);">${curMuscle} กก.</b></div>
            </div>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; font-size:11px; color:var(--dim); margin-bottom:10px;">
            <span>ซิงก์ล่าสุด: <b>${lastSyncTxt}</b></span>
            <span>${hasHealthConnect ? 'Android Health Connect' : (hasBle ? 'รองรับ Bluetooth' : 'iOS/Safari: ใช้ AI สแกนรูป')}</span>
        </div>

        <!-- Primary Action: AI Screenshot Scan (Works 100% on iPhone, iPad, Android, PC) -->
        <input type="file" id="wearableAiFileInput" accept="image/*" multiple style="display:none;" onchange="handleWearableScreenshotUpload(this)">
        <input type="file" id="wearableCsvFileInput" accept=".csv,text/csv" style="display:none;" onchange="handleWearableCsvUpload(this)">

        <button type="button" class="btn sm" onclick="document.getElementById('wearableAiFileInput').click()" style="width:100%; background:linear-gradient(135deg, #059669 0%, #0284c7 100%); color:#fff; font-weight:800; border-radius:10px; padding:11px 12px; border:none; display:flex; align-items:center; justify-content:center; gap:6px; margin-bottom:8px; box-shadow:0 3px 10px rgba(2,132,199,0.22);">
            ${fcIcon('camera')} สแกนภาพแคปหน้าจอ Zepp Life / Garmin (AI อ่านทุกค่าใน 3 วิ)
        </button>

        <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:6px;">
            <button type="button" class="btn sm g" onclick="connectMiScaleBluetooth()" style="font-size:11px; padding:8px 6px; border-radius:9px; font-weight:800; color:${hasBle ? '#0284c7' : 'var(--dim)'}; border-color:${hasBle ? 'rgba(2,132,199,0.35)' : 'var(--line)'};">
                ${fcIcon('bluetooth')} ชั่งสด BLE
            </button>
            <button type="button" class="btn sm g" onclick="document.getElementById('wearableCsvFileInput').click()" style="font-size:11px; padding:8px 6px; border-radius:9px; font-weight:800;">
                ${fcIcon('upload')} นำเข้า CSV
            </button>
            <button type="button" class="btn sm g" onclick="openQuickWearableModal()" style="font-size:11px; padding:8px 6px; border-radius:9px; font-weight:800;">
                ${fcIcon('sliders')} กรอกด่วน
            </button>
        </div>
    `;
}

/* ============ METHOD 1: AI SCREENSHOT SYNC (ZEPP LIFE & GARMIN CONNECT) ============ */
function compressImageFileToJpegDataUrl(file, maxDim = 1080) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                let w = img.width, h = img.height;
                if (w > maxDim || h > maxDim) {
                    if (w > h) { h = Math.round(h * maxDim / w); w = maxDim; }
                    else { w = Math.round(w * maxDim / h); h = maxDim; }
                }
                const c = document.createElement('canvas');
                c.width = w; c.height = h;
                c.getContext('2d').drawImage(img, 0, 0, w, h);
                resolve(c.toDataURL('image/jpeg', 0.85));
            };
            img.onerror = reject;
            img.src = reader.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

async function handleWearableScreenshotUpload(inputEl) {
    const files = Array.from(inputEl?.files || []).slice(0, 2);
    if (inputEl) inputEl.value = '';
    if (!files.length) return;

    const keysToTry = [
        (D.cfg?.aiKey || '').trim(),
        (D.cfg?.aiKeyBackup || '').trim()
    ].filter((k, i, arr) => k && arr.indexOf(k) === i);

    if (keysToTry.length === 0) {
        fcAlert('กรุณากรอก Gemini API Key ในส่วนตั้งค่า AI ด้านบนก่อนใช้ระบบสแกนภาพหน้าจอครับ (หรือใช้ปุ่ม "กรอกด่วน" / "นำเข้า CSV" ได้เลย)');
        return;
    }

    msg(fcIcon('sparkles') + ' กำลังให้ AI อ่านค่าจากภาพแคปหน้าจอ Zepp Life / Garmin...');
    try {
        const dataUrls = await Promise.all(files.map(f => compressImageFileToJpegDataUrl(f, 1080)));
        const parts = [{
            text: 'Extract health and body composition metrics from these screenshot(s) of Zepp Life / Xiaomi Mi Scale 2 and/or Garmin Connect. Return ONLY valid JSON (no markdown, no backticks). Use null for any metric not visible in the screenshot(s): {"source":"Zepp Life / Garmin","weight":77.5,"bf":24.8,"muscle":54.2,"bone":2.9,"water":51.2,"visceral":10,"bmrCustom":1640,"bodyAge":33,"bodyScore":68,"steps":8500,"cardioMin":30,"rhr":56,"hrv":72,"vo2max":45,"sleepScore":82,"bodyBattery":78,"stress":25}'
        }];
        dataUrls.forEach(du => {
            const b64 = du.split(',')[1];
            if (b64) parts.push({ inlineData: { mimeType: 'image/jpeg', data: b64 } });
        });

        const models = ['gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-2.5-flash-lite'];
        let res = null;
        keyLoop: for (const apiKey of keysToTry) {
            for (const model of models) {
                try {
                    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ contents: [{ parts }] })
                    });
                    if (r.ok) { res = r; break keyLoop; }
                    if (r.status === 429 && keysToTry.length > 1) break;
                } catch (e) {}
            }
        }
        if (!res) throw new Error('ไม่สามารถเชื่อมต่อ Gemini AI ได้ชั่วคราว');
        const json = await res.json();
        const rawTxt = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        const match = rawTxt.match(/\{[\s\S]*\}/);
        if (!match) throw new Error('AI ไม่พบตัวเลขสุขภาพในภาพที่อัปโหลด');
        const parsed = JSON.parse(match[0]);
        if (typeof recordAiUsage === 'function') recordAiUsage('ซิงก์ภาพอุปกรณ์สุขภาพ', true);
        openQuickWearableModal(parsed, parsed.source || 'AI Screenshot');
    } catch (err) {
        console.error('Wearable AI scan error:', err);
        fcAlert(`สแกนภาพไม่สำเร็จ: ${err.message || 'กรุณาลองใหม่อีกครั้ง'}`);
    }
}

/* ============ METHOD 2: DIRECT WEB BLUETOOTH (XIAOMI MI SCALE 2 / BLE WEIGHT SCALE) ============ */
async function connectMiScaleBluetooth() {
    if (typeof navigator === 'undefined' || !navigator.bluetooth) {
        fcAlert(`
            <div style="text-align:left; font-size:13.5px; line-height:1.5;">
                <div style="font-weight:900; font-size:15.5px; color:#d97706; margin-bottom:6px;">${fcIcon('bluetooth')} เบราว์เซอร์นี้ไม่รองรับ Web Bluetooth</div>
                <div>• <b>iPhone / iPad (Safari):</b> Apple ยังไม่เปิดให้เว็บเข้าถึง Bluetooth โดยตรง</div>
                <div style="margin-top:4px;">• <b>Android Chrome / Windows / Mac:</b> รองรับการเชื่อมต่อ Mi Scale 2 สดๆ</div>
                <div style="margin-top:10px; padding:10px; border-radius:10px; background:#eff6ff; color:#0369a1; font-weight:700;">
                    แนะนำสำหรับ iPhone/iPad: แคปหน้าจอแอป Zepp Life แล้วกดปุ่ม <b>"สแกนภาพแคปหน้าจอ AI"</b> ใช้เวลาแค่ 3 วินาทีและได้ครบทุกค่า (%ไขมัน, กล้ามเนื้อ, Visceral Fat)!
                </div>
            </div>
        `);
        return;
    }

    try {
        msg(fcIcon('bluetooth') + ' กำลังค้นหาเครื่องชั่ง Mi Scale 2 (กรุณาขึ้นเหยียบเครื่องชั่งเพื่อปลุก Bluetooth)...');
        const device = await navigator.bluetooth.requestDevice({
            filters: [
                { services: [0x181B] }, // Body Composition Service (Mi Body Composition Scale 2)
                { services: [0x181D] }, // Weight Scale Service (Mi Smart Scale 2)
                { namePrefix: 'MIBFS' },
                { namePrefix: 'MIBCS' },
                { namePrefix: 'MI_SCALE' },
                { namePrefix: 'XMTZC' }
            ],
            optionalServices: [0x181B, 0x181D]
        });

        const server = await device.gatt.connect();
        D.cfg.wearableSync = { ...(D.cfg.wearableSync || {}), bleConnected: true, bleName: device.name || 'Mi Scale 2' };
        renderWearablesSyncUI();
        msg(fcIcon('scale') + ` เชื่อมต่อ ${device.name || 'Mi Scale 2'} แล้ว! กรุณายืนนิ่งบนเครื่องชั่ง...`);

        let service = null, charUuid = null;
        try { service = await server.getPrimaryService(0x181B); charUuid = 0x2A9C; } catch (e) {}
        if (!service) { service = await server.getPrimaryService(0x181D); charUuid = 0x2A9D; }

        const characteristic = await service.getCharacteristic(charUuid);
        await characteristic.startNotifications();

        characteristic.addEventListener('characteristicvaluechanged', ev => {
            const dv = ev.target.value;
            if (!dv || dv.byteLength < 3) return;
            let kg = null;
            if (charUuid === 0x2A9C && dv.byteLength >= 13) {
                // Xiaomi Mi Body Composition Scale 2 (0x2A9C): bytes 11-12 little-endian weight
                const ctrl0 = dv.getUint8(0);
                const ctrl1 = dv.getUint8(1);
                const isStabilized = (ctrl1 & (1 << 5)) !== 0;
                const isLbs = (ctrl0 & 0x01) !== 0;
                const isCatty = (ctrl1 & 0x40) !== 0;
                const rawW = dv.getUint16(11, true);
                kg = isLbs ? (rawW * 0.01 / 2.20462) : (isCatty ? (rawW * 0.01 / 2) : (rawW / 200));
                if (!isStabilized) {
                    msg(`${fcIcon('scale')} กำลังวัดน้ำหนัก: ${kg.toFixed(1)} กก. (ยืนนิ่งสักครู่...)`);
                    return;
                }
            } else {
                // Standard BLE Weight Measurement (0x2A9D)
                const flags = dv.getUint8(0);
                const isImperial = (flags & 0x01) !== 0;
                const rawW = dv.getUint16(1, true);
                kg = isImperial ? (rawW * 0.01 / 2.20462) : (rawW * 0.005);
            }
            if (kg && kg >= 30 && kg <= 250) {
                const finalW = Math.round(kg * 10) / 10;
                characteristic.stopNotifications().catch(() => {});
                if (device.gatt.connected) device.gatt.disconnect();
                applyWearableMetrics({ weight: finalW }, 'Mi Scale 2 BLE');
                fcAlert(`${fcIcon('check-circle')} อ่านค่าน้ำหนักจากเครื่องชั่งสำเร็จ!\n\nน้ำหนักวันนี้: <b>${finalW.toFixed(1)} กก.</b>`);
            }
        });
    } catch (err) {
        if (err && err.name === 'NotFoundError') return; // User cancelled picker
        console.warn('[BLE Scale] Error:', err);
        fcAlert(`เชื่อมต่อ Bluetooth ไม่สำเร็จ: ${err.message || 'กรุณาเปิด Bluetooth และขึ้นเหยียบเครื่องชั่งก่อนกดเชื่อมต่อ'}`);
    }
}

/* ============ METHOD 3: CSV IMPORT (ZEPP LIFE BODY.CSV / GARMIN CSV) ============ */
function handleWearableCsvUpload(inputEl) {
    const file = inputEl?.files?.[0];
    if (inputEl) inputEl.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = String(reader.result || '').trim();
            const lines = text.split(/\r?\n/).filter(l => l.trim());
            if (lines.length < 2) throw new Error('ไฟล์ CSV ไม่มีข้อมูล');
            const headers = lines[0].toLowerCase().split(',').map(h => h.replace(/"/g, '').trim());
            const findCol = (...names) => headers.findIndex(h => names.some(n => h.includes(n)));

            const dateCol = findCol('date', 'time', 'วันที่');
            const wCol = findCol('weight', 'น้ำหนัก');
            const bfCol = findCol('fat', 'bf');
            const musCol = findCol('muscle', 'กล้าม');
            const stepCol = findCol('step', 'ก้าว');
            if (dateCol < 0 || (wCol < 0 && stepCol < 0)) {
                throw new Error('ไม่พบคอลัมน์ date และ weight/steps ในไฟล์ CSV');
            }

            let imported = 0;
            for (let i = 1; i < lines.length; i++) {
                const cols = lines[i].split(',').map(c => c.replace(/"/g, '').trim());
                const rawDate = cols[dateCol] || '';
                const dm = rawDate.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
                if (!dm) continue;
                const dStr = `${dm[1]}-${dm[2].padStart(2, '0')}-${dm[3].padStart(2, '0')}`;
                const wVal = wCol >= 0 ? parseFloat(cols[wCol]) : NaN;
                const bfVal = bfCol >= 0 ? parseFloat(cols[bfCol]) : NaN;
                const musVal = musCol >= 0 ? parseFloat(cols[musCol]) : NaN;
                const stVal = stepCol >= 0 ? parseInt(cols[stepCol], 10) : NaN;

                let rec = D.checks.find(x => x && x.d === dStr);
                if (!rec) {
                    rec = { d: dStr, w: null, bf: null, muscle: null, steps: null, cal: 0, protein: 0, water: 0, meals: [] };
                    D.checks.push(rec);
                }
                if (Number.isFinite(wVal) && wVal >= 30 && wVal <= 250) rec.w = Math.round(wVal * 10) / 10;
                if (Number.isFinite(bfVal) && bfVal > 3 && bfVal < 65) rec.bf = Math.round(bfVal * 10) / 10;
                if (Number.isFinite(musVal) && musVal > 15 && musVal < 120) rec.muscle = Math.round(musVal * 10) / 10;
                if (Number.isFinite(stVal) && stVal >= 0 && stVal < 150000) rec.steps = stVal;
                rec.updatedAt = Date.now();
                imported++;
            }
            D.checks.sort((a, b) => (a.d || '').localeCompare(b.d || ''));
            D.cfg.wearableSync = { ...(D.cfg.wearableSync || {}), lastSync: Date.now(), lastSource: 'CSV Import' };
            save(); render(); renderWearablesSyncUI();
            if (currentUser && fbDb) pushToCloud();
            fcAlert(`${fcIcon('check-circle')} นำเข้าข้อมูลจากไฟล์ CSV สำเร็จ <b>${imported} วัน</b>!`);
        } catch (err) {
            fcAlert(`นำเข้า CSV ไม่สำเร็จ: ${err.message}`);
        }
    };
    reader.readAsText(file, 'utf-8');
}

/* ============ UNIFIED QUICK WEARABLE FORM & APPLY ENGINE ============ */
function applyWearableMetrics(m, sourceLabel = 'Manual Sync') {
    const todayStr = iso();
    let rec = D.checks.find(x => x && x.d === todayStr);
    if (!rec) {
        rec = { d: todayStr, w: null, bf: null, muscle: null, hrv: null, pain: null, steps: null, cal: 0, protein: 0, carbs: 0, fat: 0, water: 0, meals: [] };
        D.checks.push(rec);
    }
    if (!D.bio) D.bio = {};
    if (!D.cfg) D.cfg = {};
    if (!D.cfg.biometrics) D.cfg.biometrics = {};

    const num = v => (v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v))) ? Number(v) : null;
    const w = num(m.weight); if (w && w >= 30 && w <= 250) { rec.w = Math.round(w * 10) / 10; D.cfg.biometrics.weight = rec.w; }
    const bf = num(m.bf); if (bf && bf > 3 && bf < 65) { rec.bf = Math.round(bf * 10) / 10; D.cfg.biometrics.bf = rec.bf; }
    const muscle = num(m.muscle); if (muscle && muscle > 15 && muscle < 120) { rec.muscle = Math.round(muscle * 10) / 10; D.cfg.biometrics.muscle = rec.muscle; }
    const steps = num(m.steps); if (steps !== null && steps >= 0) rec.steps = Math.round(steps);
    const hrv = num(m.hrv); if (hrv && hrv > 0) { rec.hrv = Math.round(hrv); D.bio.hrv = rec.hrv; D.cfg.biometrics.hrv = rec.hrv; }
    const rhr = num(m.rhr); if (rhr && rhr > 25) { D.bio.rhr = Math.round(rhr); D.cfg.biometrics.rhr = D.bio.rhr; }
    const sleepScore = num(m.sleepScore); if (sleepScore && sleepScore > 0) { D.bio.sleepScore = Math.round(sleepScore); D.cfg.biometrics.sleepScore = D.bio.sleepScore; }
    const bodyBattery = num(m.bodyBattery); if (bodyBattery && bodyBattery > 0) { D.bio.bodyBattery = Math.round(bodyBattery); D.cfg.biometrics.bodyBattery = D.bio.bodyBattery; }
    const stress = num(m.stress); if (stress !== null && stress >= 0) { D.bio.stress = Math.round(stress); D.cfg.biometrics.stress = D.bio.stress; }
    const vo2max = num(m.vo2max); if (vo2max && vo2max > 15) { D.bio.vo2max = Math.round(vo2max); D.cfg.biometrics.vo2max = D.bio.vo2max; }
    const visceral = num(m.visceral); if (visceral && visceral > 0) { D.bio.visceralFat = Math.round(visceral); D.cfg.biometrics.visceral = D.bio.visceralFat; }
    const bone = num(m.bone); if (bone && bone > 0) { D.bio.boneMass = Math.round(bone * 100) / 100; D.cfg.biometrics.bone = D.bio.boneMass; }
    const waterPct = num(m.water); if (waterPct && waterPct > 0) { D.bio.waterPct = Math.round(waterPct * 10) / 10; D.cfg.biometrics.water = D.bio.waterPct; }
    const bmrCustom = num(m.bmrCustom); if (bmrCustom && bmrCustom >= 1000) { D.cfg.biometrics.bmrCustom = Math.round(bmrCustom); }
    const cardioMin = num(m.cardioMin);
    if (cardioMin && cardioMin >= 5) {
        D.morningCardio = { date: todayStr, mins: Math.round(cardioMin), kcal: Math.round(cardioMin * 7.5) };
    }

    rec.updatedAt = Date.now();
    D.cfg.wearableSync = { ...(D.cfg.wearableSync || {}), lastSync: Date.now(), lastSource: sourceLabel };

    if (!Array.isArray(D.bioHistory)) D.bioHistory = [];
    const snap = {
        d: todayStr,
        weight: rec.w || D.cfg.biometrics.weight || null,
        bf: rec.bf || D.cfg.biometrics.bf || null,
        muscle: rec.muscle || D.cfg.biometrics.muscle || null,
        visceral: D.bio.visceralFat || null,
        rhr: D.bio.rhr || null,
        hrv: D.bio.hrv || null,
        sleepScore: D.bio.sleepScore || null,
        bodyBattery: D.bio.bodyBattery || null,
        updatedAt: Date.now()
    };
    const bi = D.bioHistory.findIndex(x => x && x.d === todayStr);
    if (bi >= 0) D.bioHistory[bi] = { ...D.bioHistory[bi], ...snap };
    else D.bioHistory.push(snap);

    save(); render(); renderWearablesSyncUI();
    if (currentUser && fbDb) pushToCloud();
}

async function openQuickWearableModal(prefill = null, sourceLabel = 'กรอกด่วนอุปกรณ์') {
    const tc = todayCheck() || {};
    const bio = D.bio || {};
    const bioCfg = D.cfg?.biometrics || {};
    const v = (k, fb) => (prefill && prefill[k] != null) ? prefill[k] : (fb ?? '');

    const html = `
        <div style="text-align:left; font-size:13px; max-height:76vh; overflow-y:auto;">
            <div style="font-weight:900; font-size:15.5px; color:var(--acc); margin-bottom:4px;">${fcIcon('watch')} ยืนยันข้อมูล Garmin & Mi Scale 2</div>
            <div style="font-size:11.5px; color:var(--dim); margin-bottom:10px;">แหล่งข้อมูล: <b>${sourceLabel}</b> (แก้ไขได้ทุกช่องก่อนบันทึก)</div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
                <div><label style="font-size:11px;font-weight:700;">น้ำหนัก (กก.)</label><input id="qwW" type="number" step="0.1" value="${v('weight', tc.w)}" placeholder="เช่น 77.5" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">ไขมัน (%BF)</label><input id="qwBf" type="number" step="0.1" value="${v('bf', tc.bf || bioCfg.bf)}" placeholder="เช่น 24.8" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">กล้ามเนื้อ (กก.)</label><input id="qwMus" type="number" step="0.1" value="${v('muscle', tc.muscle || bioCfg.muscle)}" placeholder="เช่น 54.2" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">ก้าวเดิน (Garmin)</label><input id="qwSteps" type="number" value="${v('steps', tc.steps)}" placeholder="เช่น 8500" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">RHR (bpm)</label><input id="qwRhr" type="number" value="${v('rhr', bio.rhr || bioCfg.rhr)}" placeholder="เช่น 56" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">HRV (ms)</label><input id="qwHrv" type="number" value="${v('hrv', tc.hrv || bio.hrv)}" placeholder="เช่น 72" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">Sleep Score</label><input id="qwSleep" type="number" value="${v('sleepScore', bio.sleepScore)}" placeholder="0-100" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">Body Battery</label><input id="qwBat" type="number" value="${v('bodyBattery', bio.bodyBattery)}" placeholder="0-100" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">Visceral Fat</label><input id="qwVis" type="number" value="${v('visceral', bio.visceralFat)}" placeholder="เช่น 10" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
                <div><label style="font-size:11px;font-weight:700;">คาร์ดิโอวันนี้ (นาที)</label><input id="qwCardio" type="number" value="${v('cardioMin', '')}" placeholder="เว้นว่างได้" style="width:100%;padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--tx);box-sizing:border-box;"></div>
            </div>
        </div>
    `;

    const ok = await fcConfirm(html, 'บันทึก & ซิงก์ข้อมูลอุปกรณ์');
    if (!ok) return;

    applyWearableMetrics({
        ...(prefill || {}),
        weight: document.getElementById('qwW')?.value,
        bf: document.getElementById('qwBf')?.value,
        muscle: document.getElementById('qwMus')?.value,
        steps: document.getElementById('qwSteps')?.value,
        rhr: document.getElementById('qwRhr')?.value,
        hrv: document.getElementById('qwHrv')?.value,
        sleepScore: document.getElementById('qwSleep')?.value,
        bodyBattery: document.getElementById('qwBat')?.value,
        visceral: document.getElementById('qwVis')?.value,
        cardioMin: document.getElementById('qwCardio')?.value
    }, sourceLabel);
    msg(fcIcon('check-circle') + ' บันทึกและซิงก์ข้อมูลจากอุปกรณ์เรียบร้อยแล้ว!');
}

async function connectGoogleFit() { openQuickWearableModal(); }
async function disconnectGoogleFit() {}
/* ============ METHOD 0: NATIVE ANDROID HEALTH CONNECT (GARMIN / HEALTH CONNECT) ============ */
function getNativeHealthPlugin() {
    try {
        if (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
            return (window.Capacitor.Plugins && window.Capacitor.Plugins.HealthPlugin) || null;
        }
    } catch (e) {}
    return null;
}

function isNativeHealthConnectAvailable() {
    return !!getNativeHealthPlugin();
}

async function openNativeHealthConnectSettings() {
    const hp = getNativeHealthPlugin();
    if (!hp) {
        fcAlert('ฟีเจอร์ Android Health Connect ใช้งานได้เฉพาะในแอป Android (APK) ครับ');
        return;
    }
    try {
        await hp.isHealthAvailable();
        await hp.openHealthConnectSettings();
    } catch (e) {
        try { await hp.showHealthConnectInPlayStore(); } catch (_) {}
    }
}

async function connectAndSyncHealthConnect(silent = false) {
    const hp = getNativeHealthPlugin();
    if (!hp) {
        if (!silent) fcAlert('กรุณาติดตั้งและเปิดใช้งานผ่านแอป FitCoach Android APK เพื่อเชื่อมต่อ Android Health Connect ครับ');
        return false;
    }

    const perms = [
        'READ_STEPS', 'READ_ACTIVE_CALORIES', 'READ_WORKOUTS', 'READ_HEART_RATE', 'READ_DISTANCE',
        'READ_WEIGHT', 'READ_BODY_FAT', 'READ_LEAN_BODY_MASS', 'READ_BMR',
        'READ_SLEEP', 'READ_RESTING_HEART_RATE', 'READ_HRV'
    ];
    try {
        const avail = await hp.isHealthAvailable();
        if (!avail || !avail.available) {
            if (!silent) {
                const openStore = await fcConfirm('เครื่องนี้ยังไม่ได้เปิดหรือยังไม่ได้ติดตั้ง Google Health Connect\nต้องการเปิดหน้าติดตั้งใน Play Store หรือไม่?');
                if (openStore) {
                    try { await hp.showHealthConnectInPlayStore(); } catch (e) {}
                }
            }
            return false;
        }

        let anyGranted = false;
        let needMorePerms = false;
        try {
            const chk = await hp.checkHealthPermissions({ permissions: perms });
            const pObj = chk && chk.permissions ? chk.permissions : {};
            anyGranted = !!(pObj.READ_STEPS || pObj.READ_ACTIVE_CALORIES || pObj.READ_WORKOUTS || pObj.READ_WEIGHT || pObj.READ_SLEEP);
            // If user taps manual sync and new Coach permissions (Weight/Sleep/HRV) aren't granted yet, request once
            needMorePerms = !pObj.READ_WEIGHT || !pObj.READ_SLEEP || !pObj.READ_RESTING_HEART_RATE;
        } catch (e) {}

        if (!anyGranted || (!silent && needMorePerms)) {
            if (silent && !anyGranted) return false;
            try {
                const req = await hp.requestHealthPermissions({ permissions: perms });
                const rObj = req && req.permissions ? req.permissions : {};
                anyGranted = !!(rObj.READ_STEPS || rObj.READ_ACTIVE_CALORIES || rObj.READ_WORKOUTS || rObj.READ_WEIGHT || rObj.READ_SLEEP);
            } catch (e) {}
            if (!anyGranted) {
                if (!silent) {
                    const openSet = await fcConfirm('ยังไม่ได้รับสิทธิ์อ่านข้อมูลจาก Health Connect\nต้องการเปิดหน้าตั้งค่า Health Connect เพื่ออนุญาต FitCoach หรือไม่?');
                    if (openSet) {
                        try { await hp.openHealthConnectSettings(); } catch (e) {}
                    }
                }
                return false;
            }
        }

        if (!silent) msg(fcIcon('activity') + ' กำลังดึงข้อมูลสุขภาพครบชุดจาก Android Health Connect...');

        // Query 7-day activity + 14-day body/sleep/recovery window (Thai local time)
        const todayStr = typeof iso === 'function' ? iso() : new Date().toISOString().slice(0, 10);
        const start7Date = new Date(todayStr + 'T00:00:00+07:00');
        start7Date.setDate(start7Date.getDate() - 6);
        const start7Iso = start7Date.toISOString();
        const start14Date = new Date(todayStr + 'T00:00:00+07:00');
        start14Date.setDate(start14Date.getDate() - 13);
        const start14Iso = start14Date.toISOString();
        const todayStartIso = new Date(todayStr + 'T00:00:00+07:00').toISOString();
        const endIso = new Date().toISOString();

        const toThaiDateKey = (rawTs) => {
            try {
                const s = String(rawTs || '');
                if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
                // LocalDateTime without Z from queryAggregated (already system local date)
                if (/^\d{4}-\d{2}-\d{2}T/.test(s) && !/[Zz]|[+-]\d{2}:?\d{2}$/.test(s)) {
                    return s.slice(0, 10);
                }
                const d = new Date(s);
                if (!isNaN(d.getTime())) {
                    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
                }
            } catch (e) {}
            return todayStr;
        };

        const byDay = {};
        const ensureDay = (dKey) => {
            if (!byDay[dKey]) byDay[dKey] = { steps: 0, activeKcal: 0, w: 0, bf: 0, muscle: 0, bmr: 0, sleepMin: 0, rhr: 0, hrv: 0 };
            return byDay[dKey];
        };

        try {
            const sRes = await hp.queryAggregated({ startDate: start7Iso, endDate: endIso, dataType: 'steps', bucket: 'day' });
            const arr = (sRes && Array.isArray(sRes.aggregatedData)) ? sRes.aggregatedData : [];
            arr.forEach(x => {
                const v = Math.round(Number(x && x.value) || 0);
                if (v > 0) ensureDay(toThaiDateKey(x.startDate)).steps += v;
            });
        } catch (e) { console.warn('HC steps query:', e); }

        try {
            const cRes = await hp.queryAggregated({ startDate: start7Iso, endDate: endIso, dataType: 'active-calories', bucket: 'day' });
            const arr = (cRes && Array.isArray(cRes.aggregatedData)) ? cRes.aggregatedData : [];
            arr.forEach(x => {
                const v = Math.round(Number(x && x.value) || 0);
                if (v > 0) ensureDay(toThaiDateKey(x.startDate)).activeKcal += v;
            });
        } catch (e) { console.warn('HC active-calories query:', e); }

        // Full Coach Biometrics (Weight, BodyFat, LeanMass, BMR, Sleep, RHR, HRV)
        let latestWeight = 0, latestBf = 0, latestMuscle = 0, latestBmr = 0, latestSleepHrs = 0, latestRhr = 0, latestHrv = 0;
        if (typeof hp.queryCoachBiometrics === 'function') {
            try {
                const bioRes = await hp.queryCoachBiometrics({ startDate: start14Iso, endDate: endIso });
                const sortByTs = (arr, k = 'timestamp') => (Array.isArray(arr) ? [...arr].sort((a, b) => String(a[k] || '').localeCompare(String(b[k] || ''))) : []);

                sortByTs(bioRes && bioRes.weights).forEach(r => {
                    const kg = +(Number(r.kg) || 0).toFixed(2);
                    if (kg >= 30 && kg <= 250) { ensureDay(toThaiDateKey(r.timestamp)).w = kg; latestWeight = kg; }
                });
                sortByTs(bioRes && bioRes.bodyFats).forEach(r => {
                    const pct = +(Number(r.pct) || 0).toFixed(1);
                    if (pct >= 3 && pct <= 65) { ensureDay(toThaiDateKey(r.timestamp)).bf = pct; latestBf = pct; }
                });
                sortByTs(bioRes && bioRes.leanMasses).forEach(r => {
                    const kg = +(Number(r.kg) || 0).toFixed(1);
                    if (kg >= 20 && kg <= 150) { ensureDay(toThaiDateKey(r.timestamp)).muscle = kg; latestMuscle = kg; }
                });
                sortByTs(bioRes && bioRes.bmrs).forEach(r => {
                    const kc = Math.round(Number(r.kcal) || 0);
                    if (kc >= 900 && kc <= 4000) { ensureDay(toThaiDateKey(r.timestamp)).bmr = kc; latestBmr = kc; }
                });
                sortByTs(bioRes && bioRes.sleeps, 'endDate').forEach(r => {
                    const mins = Math.round(Number(r.durationMin) || 0);
                    if (mins >= 20 && mins <= 960) {
                        const dk = toThaiDateKey(r.endDate || r.startDate);
                        ensureDay(dk).sleepMin += mins;
                    }
                });
                sortByTs(bioRes && bioRes.rhrs).forEach(r => {
                    const bpm = Math.round(Number(r.bpm) || 0);
                    if (bpm >= 35 && bpm <= 130) { ensureDay(toThaiDateKey(r.timestamp)).rhr = bpm; latestRhr = bpm; }
                });
                sortByTs(bioRes && bioRes.hrvs).forEach(r => {
                    const ms = Math.round(Number(r.ms) || 0);
                    if (ms >= 10 && ms <= 250) { ensureDay(toThaiDateKey(r.timestamp)).hrv = ms; latestHrv = ms; }
                });
            } catch (e) { console.warn('HC coach biometrics query:', e); }
        }

        let totalCardioMin = 0;
        let workoutCount = 0;
        let hrSum = 0, hrCount = 0;
        try {
            const wRes = await hp.queryWorkouts({ startDate: todayStartIso, endDate: endIso, includeHeartRate: true, includeRoute: false, includeSteps: true });
            const workouts = (wRes && Array.isArray(wRes.workouts)) ? wRes.workouts : [];
            workoutCount = workouts.length;
            workouts.forEach(w => {
                const durSec = Number(w && w.duration) || 0;
                totalCardioMin += Math.round(durSec / 60);
                if (Array.isArray(w && w.heartRate)) {
                    w.heartRate.forEach(hr => {
                        const bpm = Number(hr && hr.bpm) || 0;
                        if (bpm >= 35 && bpm <= 220) { hrSum += bpm; hrCount++; }
                    });
                }
            });
        } catch (e) { console.warn('HC workouts query:', e); }

        // Persist each synced day cleanly into D.checks (preserving existing meals!)
        const nowMs = Date.now();
        if (!Array.isArray(D.checks)) D.checks = [];
        const syncedDays = Object.keys(byDay).sort();
        syncedDays.forEach(dKey => {
            const vals = byDay[dKey];
            let rec = D.checks.find(c => c && c.d === dKey);
            if (!rec) {
                rec = { d: dKey, meals: [], cal: 0, protein: 0, carbs: 0, fat: 0, sugar: 0, sodium: 0, water: 0 };
                D.checks.push(rec);
            }
            if (vals.steps > 0) rec.steps = vals.steps;
            if (vals.activeKcal > 0) rec.activeKcal = vals.activeKcal;
            if (vals.w >= 30) rec.w = vals.w;
            if (vals.bf > 0) rec.bf = vals.bf;
            if (vals.muscle > 0) rec.muscle = vals.muscle;
            if (vals.sleepMin > 0) {
                const hrs = +(vals.sleepMin / 60).toFixed(1);
                rec.sleepHrs = hrs;
                latestSleepHrs = hrs;
            }
            if (vals.rhr > 0) rec.rhr = vals.rhr;
            if (vals.hrv > 0) rec.hrv = vals.hrv;
            rec.hcSyncAt = nowMs;
            rec.hcSource = 'Health Connect';
            rec.updatedAt = nowMs;
        });
        D.checks.sort((a, b) => String(a.d || '').localeCompare(String(b.d || '')));

        const todayVals = byDay[todayStr] || { steps: 0, activeKcal: 0 };
        const tc = typeof todayCheck === 'function' ? todayCheck() : null;
        const avgHr = hrCount > 0 ? Math.round(hrSum / hrCount) : 0;
        if (tc) {
            if (todayVals.steps > 0) tc.steps = todayVals.steps;
            if (todayVals.activeKcal > 0) tc.activeKcal = todayVals.activeKcal;
            if (totalCardioMin > 0) tc.cardioMin = Math.max(Number(tc.cardioMin || 0), totalCardioMin);
            if (avgHr > 0) tc.avgWorkoutHr = avgHr;
            tc.hcSyncAt = nowMs;
            tc.hcSource = 'Health Connect';
            tc.updatedAt = nowMs;
        }

        const totalSteps = tc ? Number(tc.steps || todayVals.steps || 0) : todayVals.steps;
        const totalActiveKcal = tc ? Number(tc.activeKcal || todayVals.activeKcal || 0) : todayVals.activeKcal;

        if (!D.cfg) D.cfg = {};
        if (!D.cfg.biometrics) D.cfg.biometrics = {};
        if (latestBf > 0) D.cfg.biometrics.bf = latestBf;
        if (latestMuscle > 0) D.cfg.biometrics.muscle = latestMuscle;
        if (latestBmr > 0) D.cfg.biometrics.bmrCustom = latestBmr;
        if (latestRhr > 0) D.cfg.biometrics.rhr = latestRhr;
        if (latestHrv > 0) D.cfg.biometrics.hrv = latestHrv;
        if (latestSleepHrs > 0) D.cfg.biometrics.sleepHrs = latestSleepHrs;

        if (!D.cfg.wearableSync) D.cfg.wearableSync = {};
        D.cfg.wearableSync.healthConnectConnected = true;
        D.cfg.wearableSync.lastSyncAt = new Date().toISOString();
        D.cfg.wearableSync.lastSource = 'Android Health Connect';
        D.cfg.wearableSync.lastHcSummary = {
            syncedAt: nowMs,
            steps: totalSteps,
            activeKcal: totalActiveKcal,
            cardioMin: totalCardioMin,
            workoutCount,
            avgHr,
            weight: latestWeight || (tc && Number(tc.w)) || 0,
            bf: latestBf || (tc && Number(tc.bf)) || 0,
            sleepHrs: latestSleepHrs || (tc && Number(tc.sleepHrs)) || 0,
            rhr: latestRhr || (tc && Number(tc.rhr)) || 0,
            hrv: latestHrv || (tc && Number(tc.hrv)) || 0,
            daysSynced: Math.max(1, syncedDays.length)
        };

        if (typeof save === 'function') save();
        if (typeof renderWearablesSyncUI === 'function') renderWearablesSyncUI();
        if (typeof scheduleReactiveUIRefresh === 'function') scheduleReactiveUIRefresh();

        if (!silent) {
            const parts = [`ก้าวเดิน ${totalSteps.toLocaleString()}`];
            if (latestWeight > 0) parts.push(`น้ำหนัก ${latestWeight.toFixed(1)} กก.`);
            if (latestBf > 0) parts.push(`ไขมัน ${latestBf}%`);
            if (latestSleepHrs > 0) parts.push(`นอน ${latestSleepHrs} ชม.`);
            if (totalActiveKcal > 0) parts.push(`Active ${totalActiveKcal} kcal`);
            msg(fcIcon('check-circle') + ' ซิงก์ Health Connect สำเร็จ: ' + parts.join(' • '));
        }
        return true;
    } catch (err) {
        console.error('Health Connect sync error:', err);
        if (!silent) fcAlert('ซิงก์ Android Health Connect ไม่สำเร็จ: ' + (err.message || 'กรุณาตรวจสอบสิทธิ์ในแอป Health Connect'));
        return false;
    }
}

async function syncGoogleFitData(silent = true) {
    if (isNativeHealthConnectAvailable() && D && D.cfg && D.cfg.wearableSync && D.cfg.wearableSync.healthConnectConnected) {
        return await connectAndSyncHealthConnect(!!silent);
    }
    return false;
}

/* FitCoach v3.0 — Exercise Database, Warmups, Workouts & 5-Phase Periodization */
/* ============ EXERCISE DB ============ */
const EX = {
    /* ---------- WARM-UP (เน้นหลัง/คนนั่งนาน) ---------- */
    w_walk: { img: 'walk.jpg', n: 'เดินอุ่นเครื่อง', eq: 'ลู่วิ่ง • ชัน 2%', cue: ['5.5 km/h ชัน 2% ให้เลือดไปเลี้ยงกล้ามเนื้อ', 'แกว่งแขนเต็มช่วง เปิดหัวไหล่', 'เป้าหมาย HR 105-120 bpm'], yt: 'treadmill warm up walk' },
    w_cat: { img: 'catcow.jpg', n: 'Cat-Cow', eq: 'พื้น', cue: ['คุกเข่า 4 จุด มือใต้ไหล่ เข่าใต้สะโพก', 'หายใจออก+โก่งหลังขึ้น → หายใจเข้า+แอ่นลง', 'เคลื่อนไหวทีละข้อกระดูก ช้าๆ 8-10 รอบ', 'ท่านี้ปลุกน้ำหล่อเลี้ยงหมอนรองกระดูก'], yt: 'cat cow stretch spine' },
    w_thor: { img: 'w_thor.jpg', n: 'Thoracic Extension (พาดเก้าอี้)', eq: 'เก้าอี้', cue: ['คุกเข่า วางศอกบนเบาะเก้าอี้ มือประกบกัน', 'ดันหน้าอกลงพื้น ก้นค้างอยู่เหนือส้นเท้า', 'รู้สึกยืดที่หลังส่วนบน ไม่ใช่หลังล่าง', 'คลายท่าค้อมหน้าคอมโดยตรง'], yt: 'thoracic extension chair stretch' },
    w_9090: { img: 'w_9090.jpg', n: '90/90 Hip Switch', eq: 'พื้น', cue: ['นั่งพื้น เข่าหน้า 90° เข่าหลัง 90°', 'สลับข้างโดยหมุนสะโพก อกตั้งตรง', 'ห้ามใช้มือช่วยดัน ใช้แรงสะโพกล้วน', '8 ครั้ง/ข้าง ช้าๆ'], yt: '90 90 hip switch mobility' },
    w_hipflex: { img: 'w_hipflex.jpg', n: 'Kneeling Hip Flexor Stretch', eq: 'พื้น', cue: ['คุกเข่าข้างเดียว เท้าหน้าตั้ง 90°', 'เก็บก้น (posterior tilt) แล้วดันสะโพกไปหน้า', 'ยกแขนข้างเดียวกับเข่าที่คุกขึ้นเหนือหัว', 'นี่คือท่าสำคัญที่สุดสำหรับคนนั่งนาน'], yt: 'kneeling hip flexor stretch', side: 1 },
    w_bridge: { img: 'w_bridge.jpg', n: 'Glute Bridge', eq: 'พื้น', cue: ['นอนหงาย ชันเข่า เท้าห่างเท่าสะโพก', 'ดันสะโพกขึ้นด้วยการ "บีบก้น" ไม่ใช่แอ่นหลัง', 'ค้างบนสุด 2 วินาที ลงช้า 15 ครั้ง', 'ปลุกกล้ามเนื้อก้นที่หลับจากการนั่ง'], yt: 'glute bridge form' },
    w_bird: { img: 'birddog.jpg', n: 'Bird Dog (McGill Big 3)', eq: 'พื้น', cue: ['ท่า 4 จุด เหยียดแขนขวา + ขาซ้ายพร้อมกัน', 'ลำตัวนิ่งสนิท วางแก้วน้ำบนหลังไม่ให้หก', 'ค้าง 6 วินาที/ครั้ง 8 ครั้ง/ข้าง', 'สร้างความมั่นคงหลังล่างก่อนยกน้ำหนัก'], yt: 'bird dog exercise mcgill', side: 1 },
    w_deadbug: { img: 'deadbug.jpg', n: 'Dead Bug (McGill Big 3)', eq: 'พื้น', cue: ['นอนหงาย แขนชี้เพดาน เข่างอ 90°', 'กดหลังล่างแนบพื้นตลอด ห้ามมีช่องว่าง', 'เหยียดแขน+ขาตรงข้ามช้าๆ 8 ครั้ง/ข้าง'], yt: 'dead bug exercise' },
    w_side: { img: 'sideplank.jpg', n: 'Side Plank (McGill Big 3)', eq: 'พื้น', cue: ['ตะแคง ศอกใต้ไหล่ เข่างอ (ระดับง่าย) หรือขาเหยียด', 'ดันสะโพกขึ้นเป็นเส้นตรง บีบก้น', 'ค้าง 20-30 วินาที/ข้าง', 'ฝึกกล้ามเนื้อข้างลำตัวที่พยุงหลัง'], yt: 'side plank form', side: 1 },
    w_wall: { img: 'w_wall.jpg', n: 'Wall Slide + Chin Tuck', eq: 'ผนัง', cue: ['ยืนพิงผนัง หลังล่างแนบ ศอกและหลังมือแตะผนัง', 'เลื่อนแขนขึ้น-ลงโดยไม่ให้หลุดจากผนัง 12 ครั้ง', 'จบด้วยเก็บคาง (ดันท้ายทอยไปหลัง) ค้าง 5 วิ × 8', 'แก้ท่าไหล่ห่อ-คอยื่นจากจอคอม'], yt: 'wall slide scapular exercise' },
    /* ---------- COOL-DOWN ---------- */
    c_walk: { img: 'walk.jpg', n: 'เดินคูลดาวน์', eq: 'ลู่วิ่ง', cue: ['4.5 km/h ไม่มีความชัน', 'หายใจเข้าจมูก 4 จังหวะ ออก 6 จังหวะ', 'ให้ HR ค่อยๆ ลงต่ำกว่า 110 bpm'], yt: 'cool down walk' },
    c_child: { img: 'childpose.jpg', n: "Child's Pose + เอื้อมข้าง", eq: 'พื้น', cue: ['นั่งทับส้นเท้า เหยียดแขนไปหน้าให้สุด', 'หายใจเข้าไปที่หลังส่วนล่างให้รู้สึกขยาย', 'เอื้อมแขนไปด้านซ้าย 20 วิ แล้วขวา 20 วิ'], yt: 'childs pose stretch' },
    c_fig4: { img: 'c_fig4.jpg', n: 'Supine Figure-4 (ยืดสะโพก/ก้น)', eq: 'พื้น', cue: ['นอนหงาย ไขว้ข้อเท้าขวาบนเข่าซ้าย', 'ดึงต้นขาซ้ายเข้าหาอกจนตึงก้นขวา', 'ค้าง 40 วินาที หายใจลึก', 'กล้ามเนื้อก้นตึงคือสาเหตุปวดหลังอันดับต้นๆ'], yt: 'figure 4 piriformis stretch', side: 1 },
    c_ham: { img: 'c_ham.jpg', n: 'Hamstring Stretch (ใช้ผ้าขนหนู)', eq: 'ผ้าขนหนู', cue: ['นอนหงาย คล้องผ้าที่ฝ่าเท้า ยกขาขึ้นตรง', 'เข่างอเล็กน้อยได้ หลังล่างแนบพื้นเสมอ', 'ค้าง 40 วินาที/ข้าง', 'ต้นขาหลังตึงจะดึงเชิงกรานทำให้หลังล่างเจ็บ'], yt: 'supine hamstring stretch strap', side: 1 },
    c_hip: { img: 'c_hip.jpg', n: 'Couch Stretch (สะโพกหน้า)', eq: 'เก้าอี้/ผนัง', cue: ['คุกเข่า วางหลังเท้าพาดเก้าอี้ด้านหลัง', 'เก็บก้นแล้วดันสะโพกไปหน้า อกตั้งตรง', 'ค้าง 45 วินาที/ข้าง หายใจช้า'], yt: 'couch stretch hip flexor', side: 1 },
    c_thread: { img: 'c_thread.jpg', n: 'Thread the Needle', eq: 'พื้น', cue: ['ท่า 4 จุด สอดแขนขวาลอดใต้ลำตัวไปทางซ้าย', 'วางไหล่และแก้มขวาลงพื้น', 'ค้าง 30 วินาที/ข้าง คลายหลังส่วนอก'], yt: 'thread the needle stretch', side: 1 },
    c_door: { img: 'c_door.jpg', n: 'Doorway Chest Stretch', eq: 'กรอบประตู', cue: ['วางแขนบนกรอบประตู ศอก 90° ระดับไหล่', 'ก้าวขาไปหน้า 1 ก้าว เปิดหน้าอก', 'ค้าง 40 วินาที/ข้าง แก้ไหล่ห่อ'], yt: 'doorway pec stretch', side: 1 },
    c_twist: { img: 'c_twist.jpg', n: 'Supine Spinal Twist (เบามาก)', eq: 'พื้น', cue: ['นอนหงาย ดึงเข่าขวาข้ามไปทางซ้ายช้าๆ', 'ไหล่ทั้งสองข้างแนบพื้น หันหน้าไปทางขวา', 'ค้าง 40 วินาที ห้ามฝืนถ้ารู้สึกจี๊ด'], yt: 'supine spinal twist stretch', side: 1 },
    c_legs: { img: 'c_legs.jpg', n: 'Legs Up The Wall + หายใจ 4-7-8', eq: 'ผนัง', cue: ['นอนหงาย ยกขาพาดผนัง ก้นชิดผนัง', 'หายใจเข้า 4 วิ กลั้น 7 วิ ออก 8 วิ', 'ทำ 8-10 รอบ ลดแรงกดหมอนรองกระดูก', 'ช่วยดึง HRV กลับขึ้นเร็วขึ้นหลังฝึกหนัก'], yt: 'legs up the wall pose' },
    /* ---------- MAIN ---------- */
    goblet: { n: 'Goblet Squat', eq: 'เคทเทิลเบล 8 กก. (หรือดัมเบล 6 กก.)', img: 'squat_trainer.jpg', cue: ['ถือเคทเทิลเบล 8 กก. ชิดอก ศอกชี้ลง', 'เท้ากว้างเท่าไหล่ ปลายเท้าเฉียง 15°', 'ลงช้า 3 วิ ค้างล่าง 1 วิ (Tempo 3-1-1) จนต้นขาขนานพื้น', 'ดันส้นเท้า บีบก้นบนสุด'], yt: 'goblet squat form' },
    rdl: { n: 'DB Romanian Deadlift', eq: 'ดัมเบล 6 กก.×2', img: 'rdl.jpg', cue: ['ดัมเบลชิดต้นขา เข่างอเล็กน้อยค้างไว้', 'ดันสะโพกไปหลัง ช้า 3 วิ ค้างตึงสุด 1 วิ', 'หยุดที่กลางหน้าแข้ง หลังตรงเป็นไม้บรรทัด', 'ถ้ารู้สึกตึงหลังล่างแทนต้นขาหลัง = ฟอร์มผิด'], yt: 'dumbbell romanian deadlift form' },
    thrust: { n: 'DB Hip Thrust', eq: 'เคทเทิลเบล 8 กก. (หรือดัมเบล 6 กก.) + เก้าอี้', img: 'thrust.jpg', cue: ['พิงสะบักบนขอบเก้าอี้ วางน้ำหนักบนสะโพก', 'เก็บคาง เก็บซี่โครง ดันขึ้นด้วยการบีบก้น', 'ค้างบนสุด 2 วินาที ลงช้า 3 วิ ห้ามแอ่นหลัง', 'ปลอดภัยต่อหลังล่างที่สุดในบรรดาท่าก้น'], yt: 'dumbbell hip thrust form' },
    bmarch: { img: 'bmarch.jpg', n: 'Glute Bridge March', eq: 'พื้น', cue: ['ยกสะพานก้นค้างไว้', 'ยกเข่าสลับข้างช้าๆ สะโพกไม่บิดตก', '10 ครั้ง/ข้าง ควบคุมทุกจังหวะ'], yt: 'glute bridge march' },
    bench: { n: 'DB Bench Press', eq: 'ดัมเบล 6 กก.×2 + เก้าอี้', img: 'bench.jpg', cue: ['นอนบนเก้าอี้ เท้าแนบพื้น บีบสะบัก', 'ลงช้า 3 วินาที ค้างอก 1 วินาที ศอก 45° กับลำตัว', 'ดันขึ้นจนแขนเกือบตรง ไม่ล็อกศอก'], yt: 'dumbbell bench press form' },
    incline_bench: { n: 'Incline DB Bench Press (ปั้นอกบน)', eq: 'ดัมเบล 6 กก.×2 + เก้าอี้เอียง 30–45°', img: 'Incline DB Bench Press.jpg', cue: ['ปรับเบาะเอียง 30–45° บีบสะบัก อกเชิด', 'ลงช้า 3 วินาที เหนือไหปลาร้า (อกบน) ศอก 45°', 'ดันขึ้นบีบกล้ามเนื้ออกบน ช่วยยกทรงอกให้เต็มไม่แหลม'], yt: 'incline dumbbell bench press form' },
    bss: { n: 'Bulgarian Split Squat', eq: 'KB 4 กก.×2 (หรือ DB 6 กก.) + เก้าอี้', img: 'bss.jpg', cue: ['วางหลังเท้าบนเก้าอี้ เท้าหน้าห่าง 60-70 ซม.', 'ย่อลงช้า 3 วิ เข่าหลังเกือบแตะพื้น', 'เอนลำตัวหน้าเล็กน้อยเพื่อเน้นก้น'], yt: 'bulgarian split squat form', side: 1 },
    press: { n: 'DB Shoulder Press (นั่ง)', eq: 'KB 4 กก.×2 (หรือ DB 6 กก.) + เก้าอี้', img: 'press.jpg', cue: ['นั่งพิงพนัก เกร็งแกนกลาง เก็บซี่โครง', 'ยกน้ำหนักระดับหู ดันขึ้นเหนือศีรษะ ลงช้า 3 วิ', 'ห้ามแอ่นหลังเพื่อดันน้ำหนัก'], yt: 'seated dumbbell shoulder press' },
    row: { n: 'One-Arm DB Row', eq: 'ดัมเบล 6 กก. (หรือ KB 8 กก.) + เก้าอี้', img: 'row.jpg', cue: ['เข่าและมือวางบนเก้าอี้ หลังขนานพื้น', 'ดึงดัมเบลเข้าหาสะโพก ศอกชิดลำตัว', 'บีบสะบักค้างบน 1-2 วินาที แล้วผ่อนลงช้า 3 วิ'], yt: 'one arm dumbbell row', side: 1 },
    csrow: { img: 'csrow.jpg', n: 'Chest-Supported Row', eq: 'ดัมเบล 6 กก.×2 + เก้าอี้เอียง', cue: ['นอนคว่ำอกบนพนักเก้าอี้เอียง 45°', 'ดึงดัมเบลขึ้นพร้อมบีบสะบักค้าง 1-2 วิ ผ่อนลงช้า 3 วิ', 'หลังไม่ต้องรับภาระเลย — เหมาะกับคนปวดหลัง'], yt: 'chest supported dumbbell row' },
    pullover: { img: 'pullover.jpg', n: 'DB Pullover', eq: 'ดัมเบล 6 กก. (หรือ KB 8 กก.) + เก้าอี้', cue: ['นอนหงาย ถือน้ำหนัก 2 มือเหนืออก', 'ลดลงหลังศีรษะช้า 3 วิ จนตึง หลังล่างแนบเบาะ', 'ดึงกลับด้วยกล้ามเนื้อหลัง'], yt: 'dumbbell pullover form' },
    curl: { img: 'curl.jpg', n: 'DB Hammer Curl', eq: 'เคทเทิลเบล 4 กก.×2', cue: ['ฝ่ามือหันเข้าหากันตลอด', 'ศอกล็อกข้างลำตัว ไม่แกว่งตัวช่วย', 'บีบสุด 1 วิ แล้วผ่อนลงช้า 3 วินาที'], yt: 'hammer curl form' },
    triceps_ext: { img: 'Overhead DB Triceps Extension.jpg', n: 'DB Overhead Triceps Extension', eq: 'ดัมเบล 6 กก. (จับ 2 มือ)', cue: ['นั่งหลังตรงพิงพนักหรือยืนเกร็งแกนกลาง ถือดัมเบล 1 อันด้วยสองมือเหนือศีรษะ', 'ล็อกข้อศอกชี้ตรงไปด้านหน้า ไม่กางศอกออก', 'ลดดัมเบลลงหลังศีรษะช้าๆ 3 วินาที จนรู้สึกตึงหลังแขนเต็มที่', 'เหยียดแขนขึ้นบีบกล้ามเนื้อหลังแขน (Long Head) เน้นขนาดแขนให้เต็ม'], yt: 'overhead dumbbell triceps extension form' },
    lat: { img: 'lat.jpg', n: 'DB Lateral Raise', eq: 'เคทเทิลเบล 4 กก.×2', cue: ['ยกออกข้างถึงระดับไหล่', 'ศอกงอเล็กน้อย ลงช้ามาก 3-4 วินาที'], yt: 'lateral raise form' },
    swing: { img: 'swing.jpg', n: 'Kettlebell Swing', eq: 'เคทเทิลเบล 8 กก.', cue: ['Hip hinge ไม่ใช่ squat — ดีดด้วยสะโพก', 'เคทเทิลเบลลอยถึงระดับอกด้วยแรงสะโพก', 'บีบก้นสุดตอนยืนตรง หลังตรงตลอด', 'ถ้าปวดหลังอยู่ ให้ข้ามไปใช้โหมดหลังปลอดภัย'], yt: 'kettlebell swing hardstyle' },
    thruster: { img: 'thruster.jpg', n: 'DB Thruster', eq: 'เคทเทิลเบล 4 กก.×2', cue: ['ถือน้ำหนักระดับไหล่ → ย่อสควอท', 'ยืนขึ้นแล้วดันเหนือหัวเป็นจังหวะเดียว', 'ท่าเผาผลาญสูงสุดของโปรแกรม'], yt: 'dumbbell thruster form' },
    pushup: { img: 'pushup.jpg', n: 'Push-Up', eq: 'ไม่ใช้อุปกรณ์', cue: ['มือกว้างกว่าไหล่เล็กน้อย ลำตัวตรง บีบก้น', 'ลงจนอกเกือบแตะพื้น', 'หนักเกินให้ยันมือบนเก้าอี้'], yt: 'push up proper form' },
    bw_squat: { img: 'bw_squat.jpg', n: 'Bodyweight Squat (สควอทตัวเปล่า)', eq: 'ไม่ใช้อุปกรณ์', cue: ['ยืนเท้ากว้างกว่าไหล่เล็กน้อย ปลายเท้าชี้ออก 15°', 'พับสะโพกและงอเข่าลงช้าๆ ให้ต้นขาขนานพื้น', 'ดันส้นเท้ากลับขึ้น บีบก้นด้านบน', 'ปลอดภัยต่อเข่าและหลังล่าง เหมาะสำหรับฝึกในห้องพัก'], yt: 'bodyweight squat proper form' },
    wheel: { img: 'wheel.jpg', n: 'Ab Wheel Rollout', eq: 'ลูกกลิ้งออกกำลัง', cue: ['คุกเข่าบนผ้าขนหนู เกร็งหน้าท้องก่อนออกตัว', 'กลิ้งออกเท่าที่หลังไม่แอ่นเด็ดขาด', 'ดึงกลับด้วยหน้าท้อง ไม่ใช่แขน'], yt: 'ab wheel rollout beginner' },
    plank: { n: 'Plank', eq: 'ไม่ใช้อุปกรณ์', img: 'plank.jpg', cue: ['ศอกใต้ไหล่ ลำตัวเป็นเส้นตรง', 'บีบก้น+หน้าท้อง สะโพกไม่ตก', 'หายใจสม่ำเสมอ ห้ามกลั้น'], yt: 'plank proper form' },
    mtn: { img: 'mtn.jpg', n: 'Mountain Climber', eq: 'ไม่ใช้อุปกรณ์', cue: ['ท่าแพลงก์มือเหยียด สะโพกไม่ยกสูง', 'ดึงเข่าเข้าอกสลับเร็ว หลังไม่แอ่น'], yt: 'mountain climbers form' },
    z2: { img: 'z2.jpg', n: 'เดินชัน/วิ่งเบา Zone 2', eq: 'ลู่วิ่ง', cue: ['คุมชีพจร 130-144 bpm ตลอด', 'เกินให้ลดความเร็ว/ความชันทันที', 'ควรพูดเป็นประโยคได้แต่ร้องเพลงไม่ได้', 'ปรับชัน 2-4% ลดแรงกระแทกเข่าและหลังล่าง'], yt: 'zone 2 training treadmill' },
    hiitR: { img: 'hiitR.jpg', n: 'Interval — ไต่ชันเร่ง HR', eq: 'ลู่วิ่ง', cue: ['ปรับชัน 6-10% เดินเร็ว 5.5-6.5 km/h หรือวิ่งเหยาะ', 'เร่งจน HR แตะ 158-172 bpm โดยไม่กระแทกเข่า/หลัง', 'ลำตัวตั้งตรง ไม่โหนราวจับ'], yt: 'incline treadmill hiit intervals' },
    hiitW: { img: 'walk.jpg', n: 'Interval — เดินฟื้นตัว', eq: 'ลู่วิ่ง', cue: ['ลดความชันเหลือ 0-2% เดิน 4.5-5 km/h', 'ให้ HR ลงต่ำกว่า 140 bpm ก่อนรอบถัดไป', 'เดินต่อเนื่อง อย่าหยุดนิ่งทันที'], yt: 'active recovery walking' },
    hula: { img: 'hula.jpg', n: 'ฮูล่าฮูป', eq: 'ฮูล่าฮูป', cue: ['ดันสะโพกหน้า-หลัง ไม่ใช่หมุนวน', 'สลับทิศทุก 2 นาที', 'ถ้าปวดหลังเพิ่มขึ้นให้หยุดทันที'], yt: 'hula hoop workout' },
    walk: { img: 'walk.jpg', n: 'เดินฟื้นตัว', eq: 'ลู่วิ่ง / นอกบ้าน', cue: ['ชีพจร 100-120 bpm', 'เพิ่ม NEAT โดยไม่กระทบการฟื้นตัว'], yt: 'recovery walk' },
    /* ---------- OUTDOOR PARK ACTIVE RECOVERY & MOBILITY ---------- */
    w_out_walk: { img: 'w_out_walk.jpg', n: 'เดินปรับจังหวะในสวน (Brisk Walk)', eq: 'ทางเดินสวน', cue: ['ก้าวสั้นๆ ช้าๆ กวัดแกว่งแขนผ่อนคลาย', 'สูดหายใจลึกยาว ปรับอุณหภูมิร่างกาย', 'กระจายน้ำไขข้อ (Synovial Fluid) ในหมอนรองกระดูกและข้อต่อ'], yt: 'brisk walk warmup' },
    w_out_hinge: { img: 'w_out_hinge.jpg', n: 'Standing Hip Hinge (ท่ายืนดันสะโพก)', eq: 'ไม่ต้องใช้อุปกรณ์', cue: ['ยืนขากว้างเท่าสะโพก มือแตะหน้าขา', 'แขม่วพุง ล็อกหลังตรง ดันก้นไปข้างหลัง 45°', 'ห้ามโก่งหลัง รู้สึกตึงก้นและต้นขาหลัง', 'เกร็งก้นดันตัวกลับมายืนตรง 10-12 ครั้ง ปลุกก้นโดยไม่กดทับหลัง'], yt: 'standing hip hinge warmup' },
    w_out_march: { img: 'w_out_march.jpg', n: 'Standing March with Core Brace', eq: 'ไม่ต้องใช้อุปกรณ์', cue: ['ยืนตัวตรง แขม่วหน้าท้องเก็บซี่โครง', 'ยกเข่าขึ้นช้าๆ ทีละข้างระดับสะโพก ค้าง 1 วินาที', 'ลำตัวตรงไม่เอียง ล็อกแกนกลางแนวดิ่ง', 'กระตุ้นกล้ามเนื้อหน้าท้องเหมือนเดินจริงโดยไม่ต้องนอนเสื่อ'], yt: 'standing high knee march core' },
    w_out_lunge: { img: 'w_out_lunge.jpg', side: 1, n: 'Standing Staggered Lunge Stretch', eq: 'ไม่ต้องใช้อุปกรณ์', cue: ['ก้าวขาไปข้างหลัง ยืนบนปลายเท้า ย่อเข่าหน้าเล็กน้อย', 'เกร็งก้นข้างหลัง แล้วดันสะโพกไปข้างหน้าเบาๆ', 'ยืดตัวตรง ไม่แอ่นหลังล่าง', 'คลายกล้ามเนื้อหน้างอสะโพก (Hip Flexor) โดยเข่าไม่แตะพื้นดิน'], yt: 'standing hip flexor lunge stretch' },
    w_out_twist: { img: 'w_out_twist.jpg', n: 'Standing Thoracic Twist (หมุนอก)', eq: 'ไม่ต้องใช้อุปกรณ์', cue: ['ยืนกางขา มือประสานที่อกหรือแตะไหล่ตรงข้าม', 'ล็อกสะโพกและเชิงกรานให้นิ่ง หมุนเฉพาะช่วงอกซ้าย-ขวา', 'หมุนช้าๆ นุ่มนวล ไม่สะบัดเอว', 'เปิดการเคลื่อนไหวของกระดูกสันหลังส่วนอก หายใจโล่งขึ้น'], yt: 'standing thoracic rotation' },
    c_out_walk: { img: 'c_out_walk.jpg', n: 'เดินชะลอความเร็ว (Deceleration Walk)', eq: 'ทางเดินสวน', cue: ['ลดความเร็วลงเรื่อยๆ ก้าวสบายๆ', 'หายใจเข้า 4 วินาที ออกยาว 6 วินาที', 'ให้ชีพจรค่อยๆ ลงต่ำกว่า 100 bpm อย่างปลอดภัย'], yt: 'cool down walk' },
    c_out_fig4: { img: 'c_out_fig4.jpg', side: 1, n: 'Seated Park Bench Figure-4 (ยืดสลักเพชร)', eq: 'ม้านั่งสวนสาธารณะ', cue: ['นั่งหลังตรงบนม้านั่ง ยกข้อเท้าพาดบนเข่าตรงข้าม', 'ยืดอก โน้มตัวตรงจากข้อพับสะโพกไปข้างหน้า (ห้ามงอหลัง)', 'รู้สึกตึงลึกๆ ที่ก้น/สะโพก ค้าง 30 วินาที/ข้าง', 'คลายกล้ามเนื้อ Piriformis ป้องกันปวดสะโพกร้าวลงขา'], yt: 'seated figure 4 stretch bench' },
    c_out_ham: { img: 'c_out_ham.jpg', side: 1, n: 'Bench / Curb Hamstring Stretch', eq: 'ม้านั่งเตี้ย / ขอบทางเดิน', cue: ['วางส้นเท้าข้างหนึ่งบนขอบม้านั่งเตี้ยหรือขอบทาง ปลายเท้าชี้ขึ้น', 'งอเข่าขาหลักเล็กน้อย ดันก้นไปข้างหลัง โน้มตัวตรงไปข้างหน้าเบาๆ', 'รู้สึกตึงที่ต้นขาหลัง ค้าง 20 วินาที/ข้าง', 'ยืดแฮมสตริงโดยแนวกระดูกสันหลังตรง ปลอดภัยต่อหมอนรองกระดูก'], yt: 'standing hamstring stretch bench' },
    c_out_calf: { img: 'c_out_calf.jpg', side: 1, n: 'Tree / Post Calf Stretch (ยันต้นไม้ยืดน่อง)', eq: 'ต้นไม้ / เสา', cue: ['เอามือยันต้นไม้หรือเสา ก้าวขาข้างหนึ่งไปข้างหลัง', 'กดส้นเท้าแนบพื้น ปลายเท้าชี้ตรงไปข้างหน้า', 'โน้มตัวไปข้างหน้าเล็กน้อยจนรู้สึกตึงน่อง ค้าง 30 วินาที/ข้าง', 'คลายกล้ามเนื้อน่องจากการเดินบนพื้นแข็ง ป้องกันรองช้ำ'], yt: 'standing calf stretch tree' },
    c_out_chest: { img: 'c_out_chest.jpg', n: 'Tree / Post Chest & Lat Opener', eq: 'ต้นไม้ / เสา', cue: ['มือเกาะต้นไม้หรือเสาระดับอก ถอยเท้าไปข้างหลัง ดันสะโพกไปหลัง', 'ก้มศีรษะลงเบาๆ ให้ลำตัวขนานพื้น ยืดแผงอก ปีก และหลังส่วนบน', 'หายใจเข้า-ออกช้าๆ ลึกๆ ค้าง 30 วินาที', 'คลายกล้ามเนื้อหลังส่วนบนและสะบักจากการเดินแกว่งแขน'], yt: 'tree chest lat stretch' }
};

/* ============ WARM-UP / COOL-DOWN BLOCKS ============ */
const WARM_FULL = [
    { e: 'w_walk', sets: 1, type: 'time', t: 180, after: 10 },
    { e: 'w_cat', sets: 1, type: 'time', t: 60, after: 10 },
    { e: 'w_thor', sets: 1, type: 'time', t: 60, after: 10 },
    { e: 'w_9090', sets: 1, type: 'time', t: 60, after: 10 },
    { e: 'w_hipflex', sets: 1, type: 'time', t: 40, after: 10 },
    { e: 'w_bridge', sets: 1, type: 'reps', r: '15 ครั้ง', after: 10 },
    { e: 'w_bird', sets: 1, type: 'reps', r: '8 ครั้ง/ข้าง', after: 10 },
    { e: 'w_deadbug', sets: 1, type: 'reps', r: '8 ครั้ง/ข้าง', after: 10 },
    { e: 'w_side', sets: 1, type: 'time', t: 25, after: 10 },
    { e: 'w_wall', sets: 1, type: 'reps', r: '12 + เก็บคาง 8', after: 45 }
];
const WARM_LITE = [
    { e: 'w_walk', sets: 1, type: 'time', t: 240, after: 10 },
    { e: 'w_cat', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'w_hipflex', sets: 1, type: 'time', t: 35, after: 10 },
    { e: 'w_bridge', sets: 1, type: 'reps', r: '15 ครั้ง', after: 10 },
    { e: 'w_deadbug', sets: 1, type: 'reps', r: '8 ครั้ง/ข้าง', after: 30 }
];
const COOL = [
    { e: 'c_walk', sets: 1, type: 'time', t: 180, after: 10 },
    { e: 'c_child', sets: 1, type: 'time', t: 60, after: 10 },
    { e: 'c_fig4', sets: 1, type: 'time', t: 40, after: 10 },
    { e: 'c_ham', sets: 1, type: 'time', t: 40, after: 10 },
    { e: 'c_hip', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'c_thread', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_door', sets: 1, type: 'time', t: 40, after: 10 },
    { e: 'c_twist', sets: 1, type: 'time', t: 40, after: 10 },
    { e: 'c_legs', sets: 1, type: 'time', t: 180, after: 0 }
];
const WARM_OUTDOOR = [
    { e: 'w_out_walk', sets: 1, type: 'time', t: 120, after: 10 },
    { e: 'w_out_hinge', sets: 1, type: 'reps', r: '12 ครั้ง', after: 10 },
    { e: 'w_out_march', sets: 1, type: 'reps', r: '10 ครั้ง/ข้าง', after: 10 },
    { e: 'w_out_lunge', sets: 1, type: 'time', t: 20, after: 10 },
    { e: 'w_out_twist', sets: 1, type: 'reps', r: '10 ครั้ง', after: 20 }
];
const COOL_OUTDOOR = [
    { e: 'c_out_walk', sets: 1, type: 'time', t: 90, after: 10 },
    { e: 'c_out_fig4', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_out_ham', sets: 1, type: 'time', t: 20, after: 10 },
    { e: 'c_out_calf', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_out_chest', sets: 1, type: 'time', t: 30, after: 0 }
];
/* 3-Stage Progressive Warm-up & Cool-down Blocks (Songkran 16-Week Ramp-Up) */
const WARM_MICRO = [
    { e: 'w_cat', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'w_hipflex', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'w_bridge', sets: 1, type: 'reps', r: '12 ครั้ง', after: 10 },
    { e: 'w_deadbug', sets: 1, type: 'reps', r: '6 ครั้ง/ข้าง', after: 20 }
];
const WARM_STAGE2 = [
    { e: 'w_walk', sets: 1, type: 'time', t: 120, after: 10 },
    { e: 'w_cat', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'w_hipflex', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'w_bridge', sets: 1, type: 'reps', r: '15 ครั้ง', after: 20 }
];
const WARM_STAGE3 = [
    { e: 'w_walk', sets: 1, type: 'time', t: 150, after: 10 },
    { e: 'w_cat', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'w_thor', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'w_hipflex', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'w_bridge', sets: 1, type: 'reps', r: '15 ครั้ง', after: 10 },
    { e: 'w_bird', sets: 1, type: 'reps', r: '6 ครั้ง/ข้าง', after: 25 }
];
const COOL_MICRO = [
    { e: 'c_child', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'c_fig4', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_door', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_legs', sets: 1, type: 'time', t: 90, after: 0 }
];
const COOL_MID = [
    { e: 'c_child', sets: 1, type: 'time', t: 45, after: 10 },
    { e: 'c_fig4', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_ham', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_door', sets: 1, type: 'time', t: 30, after: 10 },
    { e: 'c_legs', sets: 1, type: 'time', t: 90, after: 0 }
];
/* โหมดหลังปลอดภัย: ท่าเดิม -> ท่าแทน */
const SAFE = { rdl: 'thrust', swing: 'bmarch', wheel: 'w_deadbug', row: 'csrow' };

/* ============ WORKOUTS (ส่วนหลักเท่านั้น) ============ */
                        const W = {
    A: {
        n: 'Strength A — อกบน + ไหล่กว้าง + ขา', ic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--acc)"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>', warm: 'full', kcal: 300, items: [
            { e: 'incline_bench', sets: 4, type: 'reps', r: '10-12 ครั้ง', rest: 60, after: 75, log: 1 },
            { e: 'bench', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 60, after: 75, log: 1 },
            { e: 'press', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 60, after: 75, log: 1 },
            { e: 'lat', sets: 4, type: 'reps', r: '15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'goblet', sets: 3, type: 'reps', r: '10-15 ครั้ง', rest: 60, after: 75, log: 1 },
            { e: 'rdl', sets: 3, type: 'reps', r: '10-15 ครั้ง', rest: 60, after: 60, log: 1 },
            { e: 'w_deadbug', sets: 2, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 45, after: 30 }]
    },
    B: {
        n: 'Strength B — หลังกว้าง + ไหล่ข้าง + แขน + ก้น', ic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--acc)"><path d="M14.4 14.4l-4.8-4.8"/><path d="M6.5 10.8l-4.3 4.3a2 2 0 0 0 2.8 2.8l4.3-4.3"/><path d="M17.5 13.2l4.3-4.3a2 2 0 0 0-2.8-2.8l-4.3 4.3"/><path d="M2.2 16.2l3 3"/><path d="M18.8 4.8l-3 3"/><path d="M7 9l8 8"/><path d="M9 7l8 8"/></svg>', warm: 'full', kcal: 310, items: [
            { e: 'row', sets: 3, type: 'reps', r: '12-15 ครั้ง/ข้าง', rest: 60, after: 75, log: 1 },
            { e: 'csrow', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 60, after: 75, log: 1 },
            { e: 'pullover', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 60, after: 60, log: 1 },
            { e: 'lat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'curl', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 45, log: 1 },
            { e: 'triceps_ext', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 50, log: 1 },
            { e: 'thrust', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 55, after: 55, log: 1 },
            { e: 'w_deadbug', sets: 2, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 40, after: 30 }]
    },
    C: {
        n: 'Metabolic Circuit + ขาข้างเดียว', ic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f24e1e"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>', warm: 'full', kcal: 360, items: [
            { e: 'swing', sets: 4, type: 'time', t: 40, rest: 20, after: 20 },
            { e: 'goblet', sets: 4, type: 'time', t: 40, rest: 20, after: 20 },
            { e: 'bss', sets: 3, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 45, after: 45, log: 1 },
            { e: 'pushup', sets: 4, type: 'time', t: 40, rest: 20, after: 20 },
            { e: 'press', sets: 4, type: 'time', t: 40, rest: 20, after: 20 },
            { e: 'mtn', sets: 4, type: 'time', t: 30, rest: 90, after: 90 },
            { e: 'plank', sets: 3, type: 'time', t: 45, rest: 40, after: 45 }]
    },
    Z: {
        n: 'Cardio Zone 2', ic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--ok)"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>', warm: 'lite', kcal: 360, items: [
            { e: 'z2', sets: 1, type: 'time', t: 2400, after: 60 },
            { e: 'w_side', sets: 3, type: 'time', t: 30, rest: 30, after: 45 },
            { e: 'plank', sets: 3, type: 'time', t: 45, rest: 40, after: 45 }]
    },
    H: { n: 'HIIT Intervals', ic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f24e1e"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>', warm: 'lite', kcal: 340, items: (() => { const a = []; for (let i = 0; i < 8; i++) { a.push({ e: 'hiitR', sets: 1, type: 'time', t: 60, after: 0 }); a.push({ e: 'hiitW', sets: 1, type: 'time', t: 90, after: i === 7 ? 30 : 0 }) } return a })() },
    M: {
        n: 'Morning Cardio — เดินลู่ตอนเช้า', ic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:#f59e0b"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="4.22" x2="19.78" y2="5.64"/></svg>', warm: 'lite', kcal: 180, items: [
            { e: 'z2', sets: 1, type: 'time', t: 1500, after: 30 }]
    },
    R: {
        n: 'Active Recovery', ic: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--vio)"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>', warm: 'lite', kcal: 180, items: [
            { e: 'walk', sets: 1, type: 'time', t: 1800, after: 60 }]
    },
    QW: {
        n: 'Quick Win 10 นาที (โหมดวันล้า/ขี้เกียจ)', ic: '', warm: 'none', cool: 'none', kcal: 85, items: [
            { e: 'bw_squat', sets: 2, type: 'reps', r: '15 ครั้ง', rest: 30, after: 30 },
            { e: 'pushup', sets: 2, type: 'reps', r: '10-12 ครั้ง', rest: 30, after: 30 },
            { e: 'w_bird', sets: 2, type: 'reps', r: '8 ครั้ง/ข้าง', rest: 25, after: 0 }]
    },
    FB10: {
        n: 'Micro Fat-Burn 10 นาที (ไร้ดัมเบล)', ic: '', warm: 'none', cool: 'none', kcal: 130, items: [
            { e: 'bw_squat', sets: 2, type: 'time', t: 40, rest: 20, after: 25 },
            { e: 'pushup', sets: 2, type: 'time', t: 35, rest: 25, after: 25 },
            { e: 'mtn', sets: 3, type: 'time', t: 30, rest: 25, after: 25 },
            { e: 'bmarch', sets: 2, type: 'time', t: 35, rest: 20, after: 25 },
            { e: 'plank', sets: 2, type: 'time', t: 35, rest: 25, after: 0 }]
    },
    T: {
        n: 'Hotel / Travel Bodyweight (ไร้ดัมเบล)', ic: '', warm: 'lite', kcal: 155, items: [
            { e: 'bw_squat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 40, after: 45 },
            { e: 'pushup', sets: 3, type: 'reps', r: '10-12 ครั้ง', rest: 45, after: 45 },
            { e: 'bmarch', sets: 3, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 35, after: 45 },
            { e: 'w_bird', sets: 2, type: 'reps', r: '8 ครั้ง/ข้าง', rest: 30, after: 35 },
            { e: 'plank', sets: 3, type: 'time', t: 35, rest: 30, after: 0 }]
    },
    /* ---------- EXTRA CHALLENGES (14-30 DAYS) & BODY FOCUS (10-15 MIN) ---------- */
    CH_FATBURN30: {
        n: 'ชาเลนจ์ 30 วัน — ลดไขมันทั้งตัว & ช่องท้อง', ic: '', isExtra: true, challengeId: 'fatburn30', warm: 'none', cool: 'none', kcal: 220, items: [
            { e: 'w_out_walk', sets: 1, type: 'time', t: 120, after: 15 },
            { e: 'goblet', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'pushup', sets: 3, type: 'reps', r: '10-12 ครั้ง', rest: 45, after: 60 },
            { e: 'swing', sets: 3, type: 'time', t: 30, rest: 30, after: 60 },
            { e: 'mtn', sets: 3, type: 'time', t: 30, rest: 30, after: 45 },
            { e: 'plank', sets: 3, type: 'time', t: 40, rest: 30, after: 30 },
            { e: 'c_legs', sets: 1, type: 'time', t: 120, after: 0 }]
    },
    CH_ABS14: {
        n: 'ชาเลนจ์ 14 วัน — เบิร์นพุง & แกนกลางเข้มข้น', ic: '', isExtra: true, challengeId: 'abs14', warm: 'none', cool: 'none', kcal: 140, items: [
            { e: 'w_cat', sets: 1, type: 'time', t: 60, after: 10 },
            { e: 'w_deadbug', sets: 3, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 30, after: 40 },
            { e: 'w_bird', sets: 3, type: 'reps', r: '8 ครั้ง/ข้าง', rest: 30, after: 40 },
            { e: 'w_side', sets: 3, type: 'time', t: 25, rest: 25, after: 40 },
            { e: 'plank', sets: 3, type: 'time', t: 40, rest: 30, after: 40 },
            { e: 'mtn', sets: 3, type: 'time', t: 30, rest: 30, after: 0 }]
    },
    CH_UPPER28: {
        n: 'ชาเลนจ์ 28 วัน — ปั้นท่อนบน & ซิกแพค', ic: '', isExtra: true, challengeId: 'upper28', warm: 'none', cool: 'none', kcal: 180, items: [
            { e: 'w_wall', sets: 1, type: 'reps', r: '12 + เก็บคาง 8', after: 20 },
            { e: 'bench', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'csrow', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'press', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'curl', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 40, after: 45, log: 1 },
            { e: 'lat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 40, after: 45, log: 1 },
            { e: 'plank', sets: 3, type: 'time', t: 40, rest: 30, after: 0 }]
    },
    CH_POSTURE28: {
        n: 'ชาเลนจ์ 28 วัน — ยืดเหยียดจัดระเบียบหลัง & บุคลิกภาพ', ic: '', isExtra: true, challengeId: 'posture28', warm: 'none', cool: 'none', kcal: 90, items: [
            { e: 'w_cat', sets: 1, type: 'time', t: 60, after: 10 },
            { e: 'w_thor', sets: 1, type: 'time', t: 60, after: 10 },
            { e: 'w_wall', sets: 1, type: 'reps', r: '12 + เก็บคาง 8', after: 20 },
            { e: 'w_hipflex', sets: 1, type: 'time', t: 40, after: 15 },
            { e: 'c_thread', sets: 1, type: 'time', t: 30, after: 15 },
            { e: 'c_door', sets: 1, type: 'time', t: 40, after: 15 },
            { e: 'c_child', sets: 1, type: 'time', t: 60, after: 15 },
            { e: 'c_legs', sets: 1, type: 'time', t: 180, after: 0 }]
    },
    BF_ABS: {
        n: 'เน้นเฉพาะจุด — หน้าท้อง & แกนกลาง', ic: '', isExtra: true, warm: 'none', cool: 'none', kcal: 120, items: [
            { e: 'w_deadbug', sets: 3, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 30, after: 40 },
            { e: 'w_bird', sets: 3, type: 'reps', r: '8 ครั้ง/ข้าง', rest: 30, after: 40 },
            { e: 'w_side', sets: 2, type: 'time', t: 30, rest: 25, after: 35 },
            { e: 'plank', sets: 3, type: 'time', t: 40, rest: 30, after: 30 },
            { e: 'mtn', sets: 2, type: 'time', t: 30, rest: 30, after: 0 }]
    },
    BF_UPPER: {
        n: 'เน้นเฉพาะจุด — อก แขน และไหล่', ic: '', isExtra: true, warm: 'none', cool: 'none', kcal: 160, items: [
            { e: 'pushup', sets: 3, type: 'reps', r: '10-12 ครั้ง', rest: 45, after: 60 },
            { e: 'bench', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'press', sets: 3, type: 'reps', r: '12 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'curl', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 40, after: 45, log: 1 },
            { e: 'lat', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 40, after: 0, log: 1 }]
    },
    BF_LOWER: {
        n: 'เน้นเฉพาะจุด — ขา & ก้นกระชับ', ic: '', isExtra: true, warm: 'none', cool: 'none', kcal: 175, items: [
            { e: 'goblet', sets: 3, type: 'reps', r: '12-15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'bss', sets: 3, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 45, after: 60, log: 1 },
            { e: 'thrust', sets: 3, type: 'reps', r: '15 ครั้ง', rest: 45, after: 60, log: 1 },
            { e: 'w_bridge', sets: 2, type: 'reps', r: '15 ครั้ง', rest: 30, after: 30 },
            { e: 'bmarch', sets: 2, type: 'reps', r: '10 ครั้ง/ข้าง', rest: 30, after: 0 }]
    },
    BF_STRETCH: {
        n: 'เน้นเฉพาะจุด — ยืดเหยียดหลัง & คลายปวด', ic: '', isExtra: true, warm: 'none', cool: 'none', kcal: 65, items: [
            { e: 'w_cat', sets: 1, type: 'time', t: 60, after: 10 },
            { e: 'w_thor', sets: 1, type: 'time', t: 60, after: 10 },
            { e: 'c_fig4', sets: 1, type: 'time', t: 40, after: 10 },
            { e: 'c_ham', sets: 1, type: 'time', t: 40, after: 10 },
            { e: 'c_hip', sets: 1, type: 'time', t: 45, after: 10 },
            { e: 'c_legs', sets: 1, type: 'time', t: 180, after: 0 }]
    }
};

const CHALLENGES = [
    { id: 'fatburn30', wKey: 'CH_FATBURN30', days: 30, title: 'ลดไขมันทั้งตัว & ช่องท้อง', sub: 'เผาผลาญไขมันในอวัยวะ คุม HR ไม่กระแทกหลัง', bg: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)', img: 'cover_ch_fatburn30.jpg', tag: 'แนะนำสำหรับคุณ' },
    { id: 'abs14', wKey: 'CH_ABS14', days: 14, title: 'เบิร์นไขมันหน้าท้องเข้มข้น', sub: 'กระชับรอบเอว & แกนกลางแบบ McGill Spine Safe', bg: 'linear-gradient(135deg, #78716c 0%, #57534e 100%)', img: 'cover_ch_abs14.jpg', tag: '14 วัน' },
    { id: 'upper28', wKey: 'CH_UPPER28', days: 28, title: 'ชาเลนจ์ปั้นท่อนบน & ซิกแพค', sub: 'อก-หลัง-ไหล่-แขนชัด ด้วยดัมเบล 6 กก. & KB 4 กก.', bg: 'linear-gradient(135deg, #1e3a8a 0%, #334155 100%)', img: 'cover_ch_upper28.jpg', tag: '28 วัน' },
    { id: 'posture28', wKey: 'CH_POSTURE28', days: 28, title: 'ยืดเหยียด-จัดระเบียบหลัง & ตัวตรง', sub: 'คลายหมอนรองกระดูก แก้คอยื่น-ไหล่ห่อ เพิ่มบุคลิกภาพ', bg: 'linear-gradient(135deg, #0f766e 0%, #10b981 100%)', img: 'cover_ch_posture28.jpg', tag: '28 วัน' }
];

const BODY_FOCUS_PROGRAMS = [
    { id: 'abs', wKey: 'BF_ABS', label: fcIcon('flame') + ' หน้าท้อง', title: 'หน้าท้อง & แกนกลาง', sub: 'McGill Safe • 10-12 นาที', color: '#ea580c', img: 'cover_bf_abs.jpg' },
    { id: 'upper', wKey: 'BF_UPPER', label: fcIcon('dumbbell') + ' อก-แขน-ไหล่', title: 'อก แขน และไหล่', sub: 'DB 6 กก. / KB 4 กก. • 14 นาที', color: '#2563eb', img: 'cover_bf_upper.jpg' },
    { id: 'lower', wKey: 'BF_LOWER', label: fcIcon('flame') + ' ขา-ก้น', title: 'ขา & ก้นกระชับ', sub: 'KB 8 กก. / เก้าอี้ • 14 นาที', color: '#059669', img: 'cover_bf_lower.jpg' },
    { id: 'stretch', wKey: 'BF_STRETCH', label: fcIcon('activity') + ' ยืดเหยียดหลัง', title: 'ยืดเหยียดหลัง & คลายปวด', sub: 'คลายสะโพก-หลังล่าง • 10 นาที', color: '#7c3aed', img: 'cover_bf_stretch.jpg' }
];
/* ============ PERIODIZED WEIGHT PROGRESSION (5 PHASES) ============ */
const PHASE_WEIGHTS = {
    // Phase 1 (เริ่มต้นคุมฟอร์มด้วยดัมเบล 4 และ 6 กก.), Phase 2 (ขยับใช้ 6 กก. และเคทเทิลเบล 8 กก.), Phase 3-5 (เพิ่มเซ็ต & Tempo)
    goblet:        [4,   6,   8,   8,   6],   // ดัมเบลเดี่ยว 4-6 กก. (Phase 3 ใช้เคทเทิลเบล 8 กก.)
    rdl:           [4,   6,   6,   6,   4],   // ดัมเบลคู่ 4 กก. (Phase 2 ขยับเป็น 6 กก.)
    bench:         [4,   6,   6,   6,   6],   // ดัมเบลคู่ 4 กก. (Phase 2 ขยับเป็น 6 กก.)
    incline_bench: [4,   6,   6,   6,   6],   // ดัมเบลคู่ 4 กก. (Phase 2 ขยับเป็น 6 กก.)
    bss:           [4,   4,   6,   6,   4],   // เคทเทิลเบล/ดัมเบลคู่ 4 กก.
    press:         [4,   4,   6,   6,   4],   // ดัมเบลคู่ 4 กก. (เซฟหลังและไหล่)
    row:           [6,   6,   6,   8,   6],   // ดัมเบลเดี่ยว 6 กก. (ท่าดึงมีแรงมากกว่า)
    csrow:         [4,   6,   6,   6,   4],   // ดัมเบลคู่ 4 กก. (Phase 2 ขยับเป็น 6 กก.)
    pullover:      [6,   6,   6,   8,   6],   // ดัมเบลเดี่ยว 6 กก.
    curl:          [4,   4,   6,   6,   4],   // เคทเทิลเบล/ดัมเบลคู่ 4 กก.
    triceps_ext:   [4,   6,   6,   8,   6],   // ดัมเบลเดี่ยว 4-8 กก. (จับ 2 มือเหนือหัว)
    lat:           [4,   4,   4,   4,   4],   // เคทเทิลเบล/ดัมเบลคู่ 4 กก. (คุมจังหวะลงช้าๆ)
    swing:         [4,   6,   8,   8,   6],   // เคทเทิลเบล 4-8 กก.
    thruster:      [4,   4,   6,   6,   4],   // เคทเทิลเบล/ดัมเบลคู่ 4 กก.
    thrust:        [6,   6,   8,   8,   6]    // เคทเทิลเบล/ดัมเบลเดี่ยว 6-8 กก.
};

function getExerciseWeightInfo(k) {
    const e = EX[k];
    if (!e) return { kg: null, totalKg: null, isPair: false, label: '', isCustom: false, baseKg: null };
    
    const pIdx = phIdx();
    const baseKg = (PHASE_WEIGHTS[k] && PHASE_WEIGHTS[k][pIdx] != null) ? PHASE_WEIGHTS[k][pIdx] : (typeof defaultWeightOf === 'function' ? defaultWeightOf(k) : null);
    const userKg = (D.cfg && D.cfg.weights && D.cfg.weights[k] != null) ? D.cfg.weights[k] : null;
    const activeKg = userKg != null ? userKg : baseKg;
    
    if (activeKg == null) {
        return { kg: null, totalKg: null, isPair: false, label: e.eq || 'ไม่ต้องใช้อุปกรณ์', isCustom: false, baseKg: null };
    }

    const origEq = e.eq || '';
    const isPair = origEq.includes('×2') || origEq.includes('x2') || origEq.includes('ดัมเบล +') ||
                   ['bench', 'incline_bench', 'rdl', 'press', 'bss', 'curl', 'lat', 'thruster', 'csrow'].includes(k);
    const isKB = origEq.includes('เคทเทิลเบล') || origEq.includes('เคทเทิลบอล') || /\bKB\b/i.test(origEq) || ['goblet', 'swing'].includes(k);
    
    let label = '';
    if (isKB && isPair && activeKg === 4) {
        label = `เคทเทิลเบล ${activeKg} กก.×2 (รวม ${activeKg * 2} กก.)`;
    } else if (isKB && !isPair) {
        label = `เคทเทิลเบล ${activeKg} กก.`;
    } else if (isPair) {
        label = `ดัมเบล ${activeKg} กก.×2 (รวม ${activeKg * 2} กก.)`;
    } else {
        label = `ดัมเบล ${activeKg} กก.`;
    }
    
    return {
        kg: activeKg,
        totalKg: isPair ? activeKg * 2 : activeKg,
        isPair,
        label,
        baseKg,
        isCustom: userKg != null && userKg !== baseKg
    };
}

// Minimum Effective Dose (4 days/week default: 3 Strength + 1 Zone 2 + 3 true Rest days to prevent CNS burnout)
const SCHED = ['R', 'A', 'R', 'B', 'Z', 'R', 'C'];
const DN = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

const GOAL_TRAINING_PROFILES = {
    recomp: {
        id: 'recomp',
        title: fcIcon('zap') + ' Body Recomp (ลดไขมัน+รักษากล้ามเนื้อ)',
        restDelta: 0,
        compoundExtraSets: 0,
        cardioSecDelta: 0,
        tip: 'สมดุลเวท + Zone 2 ลดไขมันช่องท้องและรักษากล้ามเนื้อ'
    },
    cut: {
        id: 'cut',
        title: fcIcon('flame') + ' Fat Loss Cut (เร่งเบิร์นไขมัน)',
        restDelta: -10,
        compoundExtraSets: 0,
        cardioSecDelta: 600,
        tip: 'เพิ่มเดินลู่ Zone 2 +10 นาที & ลดเวลาพัก -10 วิ เร่งออกซิเดชันไขมัน'
    },
    slow_cut: {
        id: 'slow_cut',
        title: fcIcon('leaf') + ' Slow Cut (ลดช้าๆ ยั่งยืน ไม่ล้า)',
        restDelta: 0,
        compoundExtraSets: 0,
        cardioSecDelta: -300,
        tip: 'คาร์ดิโอพอเหมาะ (-5 นาที) + พักเต็มที่ ไม่กระทบงาน/การเข้าเวร'
    },
    lean_bulk: {
        id: 'lean_bulk',
        title: fcIcon('dumbbell') + ' Lean Bulk (เพิ่มกล้ามเนื้อลีน)',
        restDelta: 15,
        compoundExtraSets: 1,
        cardioSecDelta: -600,
        tip: 'เพิ่ม +1 เซ็ตท่าหลัก & พัก +15 วิ ลดคาร์ดิโอลงเพื่อเก็บพลังงานสร้างกล้าม'
    }
};

function normalizeGoalType(g) {
    const raw = String(g || '').toLowerCase();
    if (raw === 'fatloss' || raw === 'fastcut' || raw === 'cut') return 'cut';
    if (raw === 'slowcut' || raw === 'slow_cut') return 'slow_cut';
    if (raw === 'bulk' || raw === 'lean_bulk') return 'lean_bulk';
    if (raw === 'maintain') return 'maintain';
    return 'recomp';
}

function getWeeklyDaysTarget() {
    const raw = (typeof D !== 'undefined' && D.cfg && D.cfg.weeklyDays) ? parseInt(D.cfg.weeklyDays, 10) : 4;
    const baseDays = [3, 4, 5, 6].includes(raw) ? raw : 4;
    // Step-up Ramp-Up Mode: Weeks 1-2 automatically start at 3 days/week so user builds habit first!
    const isRampUp = (typeof D !== 'undefined' && D.cfg && D.cfg.rampUpMode !== false);
    if (isRampUp && typeof wkNo === 'function' && wkNo() <= 2) {
        return Math.min(3, baseDays);
    }
    return baseDays;
}

function getGoalTrainingProfile(goalType) {
    const g = normalizeGoalType(goalType || (typeof D !== 'undefined' && D.cfg && D.cfg.goalType) || 'recomp');
    return GOAL_TRAINING_PROFILES[g] || GOAL_TRAINING_PROFILES.recomp;
}

function getActiveSchedule() {
    const days = getWeeklyDaysTarget();
    const g = normalizeGoalType((typeof D !== 'undefined' && D.cfg && D.cfg.goalType) || 'recomp');
    const courseId = (typeof D !== 'undefined' && D.cfg && D.cfg.activeCourseId) ? D.cfg.activeCourseId : 'songkran_recomp';

    // Course-specific weekly splits (respecting Ramp-Up 3-day start when active)
    if (courseId === 'athletic_vo2_hybrid' && days >= 5) {
        return ['R', 'A', 'Z', 'B', 'H', 'C', 'R'];
    }
    if ((courseId === 'v_taper_sculpt' || courseId === 'upper_body_v_sculpt') && days >= 4) {
        return days >= 5 ? ['R', 'A', 'B', 'Z', 'A', 'B', 'R'] : ['R', 'A', 'R', 'B', 'Z', 'A', 'R'];
    }
    if (courseId === 'metabolic_liver_reset' && days >= 4) {
        return ['R', 'A', 'Z', 'B', 'Z', 'R', 'R'];
    }
    if (courseId === 'spine_core_armor') {
        return ['R', 'A', 'R', 'B', 'R', 'Z', 'R'];
    }

    if (days === 3) {
        return ['R', 'A', 'R', 'B', 'R', 'C', 'R'];
    }
    if (days === 4) {
        return g === 'lean_bulk' ? ['R', 'A', 'B', 'R', 'C', 'Z', 'R'] : ['R', 'A', 'Z', 'B', 'R', 'C', 'R'];
    }
    if (days === 5) {
        return g === 'lean_bulk' ? ['R', 'A', 'B', 'Z', 'C', 'A', 'R'] : ['R', 'A', 'Z', 'B', 'Z', 'C', 'R'];
    }
    if (days === 6) {
        return g === 'lean_bulk' ? ['R', 'A', 'B', 'C', 'Z', 'A', 'B'] : ['R', 'A', 'Z', 'B', 'H', 'C', 'Z'];
    }
    return SCHED;
}

function totalWeeks() { return (typeof D !== 'undefined' && D.cfg && D.cfg.courseWeeks) ? Number(D.cfg.courseWeeks) : 16; }
function rawWeekElapsed() {
    const startIso = (typeof D !== 'undefined' && D.start) ? D.start : iso();
    return Math.max(1, Math.floor((new Date(iso() + 'T00:00:00+07:00') - new Date(startIso + 'T00:00:00+07:00')) / 864e5 / 7) + 1);
}
function wkNo() { return Math.min(totalWeeks(), rawWeekElapsed()); }

function getRampUpStageInfo(weekNum) {
    const w = weekNum || wkNo();
    const enabled = (typeof D !== 'undefined' && D.cfg && D.cfg.rampUpMode !== false);
    if (!enabled) {
        return { stage: 3, active: false, label: 'Full Program (~40-45 นาที)', shortLabel: 'โหมดปกติ', targetMin: '40-45' };
    }
    if (w <= 2) {
        return { stage: 1, active: true, label: 'Stage 1 · Ramp-Up ปั้นนิสัย (3 วัน/สัปดาห์ • ~20-25 นาที)', shortLabel: 'Ramp-Up สัปดาห์ 1-2 (~22 นาที)', targetMin: '20-25' };
    }
    if (w <= 6) {
        return { stage: 2, active: true, label: 'Stage 2 · Build เพิ่มความฟิต (4 วัน/สัปดาห์ • ~30-35 นาที)', shortLabel: 'Build สัปดาห์ 3-6 (~32 นาที)', targetMin: '30-35' };
    }
    return { stage: 3, active: true, label: 'Stage 3 · Lean Peak สู่สงกรานต์ (4 วัน/สัปดาห์ • ~40-45 นาที)', shortLabel: 'Lean Peak สัปดาห์ 7+ (~42 นาที)', targetMin: '40-45' };
}

function getPhases() {
    const tw = Math.max(5, totalWeeks());
    const firstValidW = (typeof D !== 'undefined' && D.checks) ? (D.checks.find(c => c && c.w > 0)?.w) : null;
    const startW = (typeof D !== 'undefined' && D.cfg && D.cfg.startWeight > 0) ? D.cfg.startWeight : (firstValidW || 77.3);
    const targetW = (typeof D !== 'undefined' && D.cfg && D.cfg.targetWeight > 0) ? D.cfg.targetWeight : 70.0;
    const lossTgt = Math.max(0.5, startW - targetW);
    const perPhase = (lossTgt / 5).toFixed(1);

    // Monotonic cumulative boundaries guaranteed non-overlapping for any tw >= 5 (including 8, 12, 16, 20, 24)
    const bounds = [1, 2, 3, 4, 5].map(i => Math.round((tw * i) / 5));
    for (let i = 1; i < 5; i++) {
        if (bounds[i] <= bounds[i - 1]) bounds[i] = bounds[i - 1] + 1;
    }
    bounds[4] = Math.max(bounds[3], tw);
    const [p1, p2, p3, p4, p5] = bounds;
    const fmtRange = (s, e) => s >= e ? `${e}` : `${s}-${e}`;

    return [
        { w: fmtRange(1, p1), endW: p1, n: 'Phase 1 · Foundation & Habit', d: 'ปั้นนิสัยเริ่มง่าย 20-25 นาที + ฟื้นฟูแกนกลาง McGill Big 3', v: 'สัปดาห์ 1-2 ซ้อม 3 วัน • พัก 45-60 วิ', tgt: `-${perPhase} กก.` },
        { w: fmtRange(p1 + 1, p2), endW: p2, n: 'Phase 2 · Build & Fat Oxidation', d: 'ขยับเป็น 4 วัน (~30-35 นาที) + เดิน Zone 2 สม่ำเสมอ', v: '3 เซ็ตท่าหลัก • Zone 2 25-32 นาที', tgt: `-${perPhase} กก.` },
        { w: fmtRange(p2 + 1, p3), endW: p3, n: 'Phase 3 · Metabolic Acceleration', d: 'ปลดล็อกตาราง 40-45 นาที สลายไขมันช่องท้องเต็มระบบ', v: 'พัก 45-55 วิ • เซอร์กิต 4 รอบ', tgt: `-${perPhase} กก.` },
        { w: fmtRange(p3 + 1, p4), endW: p4, n: 'Phase 4 · Muscle Definition', d: 'เน้น Tempo คุมจังหวะกล้ามเนื้อ ล็อกทรงอกบน-ไหล่-หลัง', v: 'Tempo 3-1-1 • รักษามวลกล้ามเนื้อ', tgt: `-${perPhase} กก.` },
        { w: fmtRange(p4 + 1, p5), endW: p5, n: (typeof getActiveMissionInfo === 'function' ? getActiveMissionInfo().peakPhaseName : 'Phase 5 · Songkran Peak Cut'), d: (typeof getActiveMissionInfo === 'function' ? getActiveMissionInfo().peakPhaseDesc : 'ลีนโค้งสุดท้ายก่อนสงกรานต์ 2570 หุ่นเฟิร์มชัดและฟิตเต็มร้อย'), v: 'คุมโภชนาการนิ่ง • ฝึกสม่ำเสมอ', tgt: `-${perPhase} กก.` }
    ];
}

/* ============ PRO TRAINER 10-COURSE CATALOG & BIOMETRIC EVALUATION ENGINE (v3.5.3) ============ */
const PRO_COURSES = [
    {
        id: 'songkran_recomp',
        category: 'fatloss',
        title: 'ภารกิจสงกรานต์ 2570: ลดน้ำหนัก ลดเอว & แข็งแรง',
        shortTitle: 'สงกรานต์ 2570 (ลดเอว+แข็งแรง)',
        subtitle: 'ลดน้ำหนัก ลดรอบเอว + ปูพื้นความแข็งแรง (20→45 นาที)',
        badge: 'ภารกิจหลักตอนนี้',
        badgeColor: '#007aff',
        icon: 'trophy',
        goalType: 'recomp',
        weeks: 16,
        weeklyDays: 4,
        rampUpMode: true,
        forceBackSafe: false,
        fixedTargetDate: '2027-04-13',
        calNote: 'Deficit -400 kcal • โปรตีนสูง',
        peakPhaseName: 'Phase 5 · Songkran Waist & Strength Peak',
        peakPhaseDesc: 'รอบเอวลดลงชัดเจน ร่างกายแข็งแรงฟิตขึ้น พร้อมต่อยอดสู่คอร์ส V-Taper หลังสงกรานต์',
        trainerTip: 'สเต็ป 1 ก่อนสงกรานต์: ค่อยๆ ไต่ระดับ 3→4 วัน/สัปดาห์ ลดพุง ลดรอบเอว และสร้างความแข็งแรงพื้นฐานแบบไม่ฝืน'
    },
    {
        id: 'shred_cut',
        category: 'fatloss',
        title: 'คอร์สลีนไขมันเร่งด่วน & ลดพุง (Shred)',
        shortTitle: 'Fat Loss & Shred',
        subtitle: 'เวท 3 วัน + คาร์ดิโอเผาไขมัน 2 วัน (5 วัน/สัปดาห์)',
        badge: 'เผาผลาญสูงสุด',
        badgeColor: '#fa114f',
        icon: 'flame',
        goalType: 'cut',
        weeks: 12,
        weeklyDays: 5,
        rampUpMode: false,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Deficit -500 kcal • โปรตีนเข้มข้น',
        peakPhaseName: 'Phase 5 · Final Shred Peak',
        peakPhaseDesc: 'รีดไขมันหน้าท้องและไขมันช่องท้องโค้งสุดท้ายให้ลีนชัดที่สุด',
        trainerTip: 'เหมาะเมื่อร่างกายฟิตและสม่ำเสมอแล้ว ต้องการเร่งลดไขมัน 0.5–0.7 กก./สัปดาห์อย่างชัดเจน'
    },
    {
        id: 'metabolic_liver_reset',
        category: 'health',
        title: 'ล้างไขมันพอกตับ & ลดไขมันช่องท้อง',
        shortTitle: 'Metabolic & Visceral Reset',
        subtitle: 'เน้น Zone 2 เผาไขมันในตับ + เวท 3 วัน + คุมน้ำตาลต่ำ',
        badge: 'ลดไขมันช่องท้อง',
        badgeColor: '#0ea5e9',
        icon: 'heart-pulse',
        goalType: 'cut',
        weeks: 12,
        weeklyDays: 4,
        rampUpMode: true,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Deficit -450 kcal • น้ำตาลต่ำ/ไฟเบอร์สูง',
        peakPhaseName: 'Phase 5 · Metabolic Clean Peak',
        peakPhaseDesc: 'ดึงค่าไตรกลีเซอไรด์และไขมันช่องท้อง (Visceral Fat) ลงสู่เกณฑ์ปลอดภัย',
        trainerTip: 'ออกแบบเฉพาะทางสำหรับผู้ที่ไขมันช่องท้อง ≥ 10 หรือต้องการฟื้นฟูค่าตับและไขมันในเลือด'
    },
    {
        id: 'v_taper_sculpt',
        category: 'sculpt',
        title: 'คอร์สปั้นสัดส่วน V-Taper (ไหล่กว้าง อกบนเต็ม เอวคอด)',
        shortTitle: 'ปั้นสัดส่วน V-Taper',
        subtitle: 'โฟกัสอกบน (Incline) + ไหล่ข้าง + หลังกว้าง + ล็อกเอวคอด (4 วัน/สัปดาห์)',
        badge: 'V-Taper พิเศษ',
        badgeColor: '#ec4899',
        icon: 'sparkles',
        goalType: 'slow_cut',
        weeks: 12,
        weeklyDays: 4,
        rampUpMode: false,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Deficit เบา -250 kcal • โปรตีนสูงปั้นช่วงบน',
        peakPhaseName: 'Phase 5 · Iconic V-Taper Ratio',
        peakPhaseDesc: 'ช่วงบนไหล่ผาย-อกบนตั้ง-หลังกว้าง ตัดกับเอวที่คอดลง ใส่เสื้อผ้าดูสง่าและมีทรงชัดเจน',
        trainerTip: 'สเต็ป 2 ต่อยอดหลังจบคอร์สลดเอวสงกรานต์! เน้นขยายไหล่ข้าง-อกบน-หลังกว้างโดยไม่ให้ตัวดูตัน'
    },
    {
        id: 'model_physique',
        category: 'sculpt',
        title: 'คอร์สปั้นหุ่นนายแบบ (V-Taper Sculpt)',
        shortTitle: 'หุ่นนายแบบ V-Taper',
        subtitle: 'เน้นไหล่กว้าง อกคม เอวคอด ซิกแพคชัด (5 วัน/สัปดาห์)',
        badge: 'หุ่นนายแบบ',
        badgeColor: '#8b5cf6',
        icon: 'sparkles',
        goalType: 'slow_cut',
        weeks: 12,
        weeklyDays: 5,
        rampUpMode: false,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Deficit เบา -250 kcal • คงกล้ามเนื้อเต็มร้อย',
        peakPhaseName: 'Phase 5 · Aesthetic Peak',
        peakPhaseDesc: 'คมชัดทุกมัดกล้ามเนื้อ ไหล่-อก-แกนกลางสมส่วนสไตล์นายแบบฟิตเนส',
        trainerTip: 'เหมาะเมื่อ %ไขมันเริ่มลงมา < 20% แล้ว ต้องการรีดให้คมชัดแบบไม่เสียขนาดกล้ามเนื้อ'
    },
    {
        id: 'upper_body_v_sculpt',
        category: 'sculpt',
        title: 'คอร์สขยายไหล่-อกบน-หลังกว้าง (V-Frame)',
        shortTitle: 'Upper V-Frame Hypertrophy',
        subtitle: 'โฟกัสอกบน ไหล่ข้าง หลังรูปตัว V และแขน (4 วัน/สัปดาห์)',
        badge: 'ขยายช่วงบน',
        badgeColor: '#6366f1',
        icon: 'award',
        goalType: 'lean_bulk',
        weeks: 10,
        weeklyDays: 4,
        rampUpMode: false,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Surplus เบา +200 kcal • โปรตีนสูง',
        peakPhaseName: 'Phase 5 · V-Frame Width Peak',
        peakPhaseDesc: 'ใส่เสื้อยืด/เชิ้ตสวย ไหล่ผาย อกบนเต็ม เอวดูเล็กลงชัดเจน',
        trainerTip: 'เหมาะเมื่อพุงยุบแล้วและอยากปั้นสัดส่วนช่วงบนให้ดูสง่าและมีมิติแบบนายแบบ'
    },
    {
        id: 'lean_bulk',
        category: 'sculpt',
        title: 'คอร์สสร้างกล้ามเนื้อ & เพิ่มความแข็งแรง',
        shortTitle: 'Lean Hypertrophy',
        subtitle: 'เพิ่มน้ำหนักเวท + โปรตีนและคาร์บสะอาด (4 วัน/สัปดาห์)',
        badge: 'เพิ่มกล้ามเนื้อ',
        badgeColor: '#10b981',
        icon: 'dumbbell',
        goalType: 'lean_bulk',
        weeks: 12,
        weeklyDays: 4,
        rampUpMode: false,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Surplus +250 kcal • ไม่บวมไขมัน',
        peakPhaseName: 'Phase 5 · Strength & Size Peak',
        peakPhaseDesc: 'ทดสอบสถิติน้ำหนักเวทใหม่พร้อมมวลกล้ามเนื้อที่หนาและแข็งแรงขึ้น',
        trainerTip: 'เหมาะเมื่อไขมันอยู่ในเกณฑ์ดี (< 18%) และพร้อมเพิ่มมวลกล้ามเนื้อกับพลังยก'
    },
    {
        id: 'athletic_vo2_hybrid',
        category: 'sculpt',
        title: 'คอร์สฟิตปอด & ไฮบริดแอธลีท (VO2Max)',
        shortTitle: 'Hybrid Athlete & VO2Max',
        subtitle: 'เวทแกร่ง 3 วัน + คาร์ดิโอ Zone 2/HIIT 2 วัน อึดและคล่องตัว',
        badge: 'อึด & ฟิตปอด',
        badgeColor: '#f97316',
        icon: 'zap',
        goalType: 'recomp',
        weeks: 10,
        weeklyDays: 5,
        rampUpMode: false,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Deficit เบา -250 kcal • คาร์บเติมแรง',
        peakPhaseName: 'Phase 5 · Hybrid Engine Peak',
        peakPhaseDesc: 'หัวใจแข็งแรง VO2Max พุ่งขึ้น เหนื่อยยากทั้งวิ่งและเวทเทรนนิ่ง',
        trainerTip: 'เหมาะสำหรับคนใช้ Garmin ที่อยากดันค่า VO2Max และความฟิตของหัวใจควบคู่หุ่นลีน'
    },
    {
        id: 'spine_core_armor',
        category: 'health',
        title: 'เกราะป้องกันหลังล่าง & แกนกลางแกร่ง',
        shortTitle: 'McGill Spine & Core Armor',
        subtitle: 'เปิด Back-Safe อัตโนมัติ + เสริมแกนกลางลึก (3 วัน/สัปดาห์)',
        badge: 'ฟื้นฟูหลังล่าง',
        badgeColor: '#14b8a6',
        icon: 'shield-check',
        goalType: 'slow_cut',
        weeks: 8,
        weeklyDays: 3,
        rampUpMode: true,
        forceBackSafe: true,
        fixedTargetDate: null,
        calNote: 'Deficit เบา -250 kcal • ลดอักเสบ',
        peakPhaseName: 'Phase 5 · Pain-Free Core Peak',
        peakPhaseDesc: 'หลังล่างแข็งแรง นั่งทำงานนานไม่ปวด พร้อมกลับไปยกเวทหนักได้อย่างปลอดภัย',
        trainerTip: 'เทรนเนอร์แนะนำทันทีหากมีอาการปวดหลัง ≥ 3/10 หรือเพิ่งพักฟื้นอาการตึงหลังล่าง'
    },
    {
        id: 'busy_executive_20',
        category: 'health',
        title: 'คนทำงานเวลาน้อย 20 นาทีฟิต (Express)',
        shortTitle: 'Express 20-Min Consistency',
        subtitle: 'สั้น กระชับ 20–25 นาที 3 วัน/สัปดาห์ ป้องกันล้มเลิกกลางทาง',
        badge: 'เวลาน้อย / ปูนิสัย',
        badgeColor: '#64748b',
        icon: 'clock',
        goalType: 'slow_cut',
        weeks: 8,
        weeklyDays: 3,
        rampUpMode: true,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'Deficit -300 kcal • ทำได้จริงทุกสัปดาห์',
        peakPhaseName: 'Phase 5 · Unbreakable Habit',
        peakPhaseDesc: 'สร้างนิสัยออกกำลังกายอัตโนมัติโดยไม่กระทบเวลางานหรือเวลาพัฒนาโค้ด',
        trainerTip: 'เหมาะที่สุดช่วงงานยุ่ง หรือเพิ่งกลับมาเริ่มต้นใหม่เพื่อรักษาวินัยให้ครบ 8 สัปดาห์'
    },
    {
        id: 'maintain_reverse',
        category: 'health',
        title: 'คอร์สรักษาหุ่น & ฟื้นฟูระบบเผาผลาญ',
        shortTitle: 'Maintain & กันโยโย่',
        subtitle: 'Reverse Diet ปรับแคลอรี่สู่จุดสมดุล (3 วัน/สัปดาห์)',
        badge: 'กันโยโย่หลังจบคอร์ส',
        badgeColor: '#f59e0b',
        icon: 'refresh-cw',
        goalType: 'maintain',
        weeks: 8,
        weeklyDays: 3,
        rampUpMode: false,
        forceBackSafe: false,
        fixedTargetDate: null,
        calNote: 'สมดุล TDEE (0 kcal) • ฟื้นฟูฮอร์โมน',
        peakPhaseName: 'Phase 5 · Sustainable Lifestyle',
        peakPhaseDesc: 'รักษารูปร่างที่ปั้นมาให้คงอยู่ถาวรโดยไม่ต้องอดอาหารหนัก',
        trainerTip: 'เทรนเนอร์แนะนำหลังจบคอร์สลดไขมัน 12–16 สัปดาห์ หรือช่วงน้ำหนักค้างเพื่อรีเซ็ตระบบเผาผลาญ'
    }
];

function getProCourseById(id) {
    return PRO_COURSES.find(c => c.id === id) || PRO_COURSES[0];
}

function evaluateTrainerRecommendation() {
    const cfg = (typeof D !== 'undefined' && D.cfg) ? D.cfg : {};
    const bio = cfg.biometrics || {};
    const checks = (typeof D !== 'undefined' && Array.isArray(D.checks)) ? D.checks : [];
    const sessions = (typeof D !== 'undefined' && Array.isArray(D.sessions)) ? D.sessions : [];
    const hist = (typeof D !== 'undefined' && Array.isArray(D.courseHistory)) ? D.courseHistory : [];
    const todayIso = iso();

    // 1. Live Biometrics Snapshot
    const latestW = (typeof getLatestValidWeight === 'function') ? getLatestValidWeight(Number(bio.weight) || 77.0) : (Number(bio.weight) || 77.0);
    const heightCm = Number(bio.height || (cfg.bmrInfo && cfg.bmrInfo.height) || 168);
    const bmi = heightCm > 0 ? +(latestW / Math.pow(heightCm / 100, 2)).toFixed(1) : 25.0;

    const latestBfCheck = [...checks].reverse().find(c => c && Number(c.bf) > 0);
    const bf = Number((latestBfCheck && latestBfCheck.bf) || bio.bf || 24.0);
    const latestVfCheck = [...checks].reverse().find(c => c && Number(c.visceral) > 0);
    const visceral = Number((latestVfCheck && latestVfCheck.visceral) || bio.visceral || 10);
    const latestHrvCheck = [...checks].reverse().find(c => c && Number(c.hrv) > 0);
    const hrv = Number((latestHrvCheck && latestHrvCheck.hrv) || bio.hrv || 70);
    const vo2max = Number(bio.vo2max || 42);

    // 2. Last 7-14 Days Pain & Consistency History
    const d7 = new Date(todayIso + 'T00:00:00+07:00'); d7.setDate(d7.getDate() - 6);
    const d14 = new Date(todayIso + 'T00:00:00+07:00'); d14.setDate(d14.getDate() - 13);
    const iso7 = iso(d7);
    const iso14 = iso(d14);

    const painChecks7 = checks.filter(c => c && c.d >= iso7 && c.pain != null);
    const avgPain = painChecks7.length > 0 ? +(painChecks7.reduce((s, c) => s + Number(c.pain || 0), 0) / painChecks7.length).toFixed(1) : 0;

    const sess14Dates = new Set(sessions.filter(s => s && s.date >= iso14).map(s => s.date));
    const sessions14 = sess14Dates.size;
    const weeklyAvgSessions = +(sessions14 / 2).toFixed(1);

    const wStreak = (typeof workoutStreakInfo === 'function') ? workoutStreakInfo() : { streak: 0 };
    const diag = (typeof diagnoseWeightPlateau === 'function') ? diagnoseWeightPlateau() : { status: 'ok' };
    const isPlateau = diag && diag.status === 'plateau';
    const curCourseId = cfg.activeCourseId || 'songkran_recomp';
    const curWeeksElapsed = rawWeekElapsed();
    const curTotalWeeks = totalWeeks();
    const justFinishedCut = (curWeeksElapsed >= curTotalWeeks) && ['songkran_recomp', 'shred_cut', 'metabolic_liver_reset'].includes(curCourseId);

    // 3. Health Signals & Readiness Score
    const signals = [];
    let readinessScore = 82;

    if (avgPain >= 3) {
        readinessScore -= 25;
        signals.push({ tone: '#ef4444', bg: '#fef2f2', text: `ปวดหลังเฉลี่ย ${avgPain}/10 — เทรนเนอร์แนะนำโหมดฟื้นฟูหลังล่าง (Back-Safe) ก่อนเพิ่มน้ำหนัก` });
    } else {
        signals.push({ tone: '#10b981', bg: '#ecfdf5', text: `สุขภาพหลังล่างดีเยี่ยม (${avgPain}/10) — พร้อมฝึกเวทและปั้นกล้ามเนื้อได้เต็มที่` });
    }

    if (visceral >= 10 || bf >= 23) {
        signals.push({ tone: '#f59e0b', bg: '#fffbeb', text: `ไขมัน ${bf.toFixed(1)}% • ไขมันช่องท้องระดับ ${visceral} (BMI ${bmi}) — โฟกัสลดไขมันควบคู่รักษากล้ามเนื้อคุ้มค่าที่สุด` });
    } else if (bf >= 16) {
        signals.push({ tone: '#8b5cf6', bg: '#f5f3ff', text: `ไขมัน ${bf.toFixed(1)}% (BMI ${bmi}) — อยู่ในโซนทองคำ เหมาะมากสำหรับ "ปั้นหุ่นนายแบบ" หรือ "รีดคมชัด"` });
    } else {
        signals.push({ tone: '#10b981', bg: '#ecfdf5', text: `ไขมันลีนมากแล้ว (${bf.toFixed(1)}%) — พร้อมเข้าสู่โหมดสร้างกล้ามเนื้อ (Lean Bulk) หรือขยายช่วงบน V-Frame` });
    }

    if (hrv < 58) {
        readinessScore -= 12;
        signals.push({ tone: '#f97316', bg: '#fff7ed', text: `HRV ค่อนข้างต่ำ (${hrv} ms) — ระวังความล้าสะสม ควรเลือกตาราง 3–4 วัน/สัปดาห์` });
    }

    if (isPlateau || justFinishedCut) {
        signals.push({ tone: '#007aff', bg: '#eff6ff', text: justFinishedCut ? `เพิ่งจบคอร์สลดไขมัน ${curTotalWeeks} สัปดาห์ — เหมาะมากกับ Reverse Diet ฟื้นฟูระบบเผาผลาญกันโยโย่` : `ตรวจพบน้ำหนักค้าง (Plateau) — แนะนำเปลี่ยนจังหวะคอร์สหรือพักฟื้นระบบเผาผลาญ` });
    }

    if (sessions14 <= 3) {
        readinessScore -= 8;
        signals.push({ tone: '#64748b', bg: '#f8fafc', text: `ความสม่ำเสมอ 14 วันล่าสุด: ${sessions14} วัน — แนะนำคอร์สที่มี Ramp-up 20–25 นาทีเพื่อสร้างนิสัยไม่ให้ท้อ` });
    } else {
        readinessScore = Math.min(98, readinessScore + 8);
        signals.push({ tone: '#10b981', bg: '#ecfdf5', text: `ความสม่ำเสมอดีมาก (${sessions14} วันใน 14 วันล่าสุด • Streak ${wStreak.streak} วัน) — พร้อมลุยคอร์สระดับเข้มข้น 4–5 วัน/สัปดาห์` });
    }

    readinessScore = Math.max(40, Math.min(99, readinessScore));
    const readinessLabel = readinessScore >= 80 ? 'ความพร้อมสูง • ลุยได้เต็มที่' : (readinessScore >= 65 ? 'ความพร้อมปานกลาง • ปรับสมดุล' : 'ควรเน้นฟื้นฟู & ค่อยเป็นค่อยไป');

    // 4. Score Every Course in PRO_COURSES Based on Live Health & History
    const scored = PRO_COURSES.map(c => {
        let score = 62;
        let reason = c.trainerTip;

        if (c.id === 'spine_core_armor') {
            if (avgPain >= 3) { score += 35; reason = `เหมาะอันดับ 1 เพราะค่าปวดหลังเฉลี่ย ${avgPain}/10 ควรสร้างเกราะแกนกลางให้หายขาดก่อน`; }
            else if (D && D.bs) { score += 12; reason = 'คุณเปิดโหมด Back-Safe อยู่ คอร์สนี้จะช่วยให้หลังล่างแกร่งขึ้นระยะยาว'; }
            else score -= 12;
        }
        if (c.id === 'maintain_reverse') {
            if (justFinishedCut) { score += 34; reason = `คุณเพิ่งผ่านการลดไขมันมา ${curTotalWeeks} สัปดาห์ ควรปรับแคลอรี่ขึ้นสู่ TDEE เพื่อล็อกหุ่นไม่ให้โยโย่`; }
            else if (isPlateau) { score += 26; reason = 'น้ำหนักนิ่งมานาน แนะนำฟื้นฟูระบบเผาผลาญ 4–8 สัปดาห์ก่อนลีนรอบใหม่'; }
            else if (bf < 18) { score += 14; reason = 'รูปร่างอยู่ในเกณฑ์ดีแล้ว สามารถเข้าโหมดรักษาหุ่นแบบยั่งยืนได้'; }
        }
        if (c.id === 'metabolic_liver_reset') {
            if (visceral >= 10) { score += 26; reason = `ไขมันช่องท้องระดับ ${visceral} — คอร์สนี้เน้น Zone 2 + คุมน้ำตาลเพื่อลดไขมันในตับและพุงโดยตรง`; }
            if (bf >= 24) score += 8;
        }
        if (c.id === 'songkran_recomp') {
            if (bf >= 20 && sessions14 <= 4) { score += 24; reason = `ไขมัน ${bf.toFixed(1)}% และกำลังสร้างวินัยใหม่ คอร์สนี้ค่อยๆ ไต่ 20→45 นาทีจึงทำได้จนจบ`; }
            else if (bf >= 20) { score += 15; }
        }
        if (c.id === 'shred_cut') {
            if (bf >= 21 && sessions14 >= 5 && avgPain < 3) { score += 28; reason = `ความสม่ำเสมอดีเยี่ยม (${sessions14} วัน/2 สัปดาห์) และหลังปกติ พร้อมเร่งลีนไขมัน 5 วัน/สัปดาห์`; }
            else if (bf >= 22) { score += 14; }
            else score -= 10;
        }
        if (c.id === 'v_taper_sculpt') {
            if (justFinishedCut && avgPain < 3) { score += 36; reason = 'สเต็ป 2 ที่ลงตัวที่สุดหลังจบคอร์สลดเอวสงกรานต์! ขยายไหล่-อกบน-หลังกว้างควบคู่ล็อกรอบเอวให้คอดทรง V-Taper'; }
            else if (bf <= 22 && avgPain < 3) { score += 30; reason = `ไขมัน ${bf.toFixed(1)}% กำลังสวยสำหรับปั้นสัดส่วน V-Taper ให้ไหล่กว้าง อกบนเต็ม และเอวคอดชัด`; }
            else if (avgPain < 3) { score += 16; reason = 'เริ่มวางฐานช่วงบนได้เลย หรือเก็บไว้เป็นคอร์สต่อยอดทันทีหลังลีนรอบเอวสงกรานต์สำเร็จ'; }
        }
        if (c.id === 'model_physique') {
            if (bf >= 15 && bf <= 23 && avgPain < 3) { score += 28; reason = `ไขมัน ${bf.toFixed(1)}% กำลังเหมาะกับการรีดให้คมชัดแบบ V-Taper โดยไม่เสียมวลกล้ามเนื้อ`; }
            else if (bf < 15) { score += 18; }
            if (sessions14 >= 5) score += 6;
        }
        if (c.id === 'upper_body_v_sculpt') {
            if (bf <= 20 && avgPain < 3) { score += 25; reason = `ไขมันเริ่มคุมได้ดี (${bf.toFixed(1)}%) พร้อมโฟกัสขยายไหล่-อกบน-หลังกว้างให้หุ่นทรงนายแบบ`; }
        }
        if (c.id === 'lean_bulk') {
            if (bf <= 18 && avgPain < 3) { score += 32; reason = `ไขมันลีนมากแล้ว (${bf.toFixed(1)}%) เป็นจังหวะดีที่สุดในการเติม +250 kcal สร้างมวลกล้ามเนื้อใหม่`; }
            else if (bf >= 24) { score -= 18; reason = 'แนะนำลดไขมันลงต่ำกว่า 20% ก่อน แล้วค่อยเข้าโหมดเพิ่มกล้ามจะเห็นลายชัดกว่าครับ'; }
        }
        if (c.id === 'athletic_vo2_hybrid') {
            if (vo2max < 45 && avgPain < 3 && hrv >= 60) { score += 22; reason = `VO2Max ปัจจุบัน ${vo2max} — คอร์สนี้ช่วยดันความฟิตปอดและหัวใจควบคู่ความแข็งแรง`; }
        }
        if (c.id === 'busy_executive_20') {
            if (sessions14 <= 3 && avgPain < 3) { score += 26; reason = `ช่วง 14 วันล่าสุดฝึกได้ ${sessions14} วัน คอร์สสั้น 20 นาทีจะช่วยให้กลับมาติดลมบนได้ง่ายที่สุด`; }
        }

        // Slightly penalize repeating the exact same finished course if just completed
        if (justFinishedCut && c.id === curCourseId) score -= 12;

        const matchPct = Math.max(55, Math.min(98, Math.round(score)));
        return { ...c, matchPct, reason };
    }).sort((a, b) => b.matchPct - a.matchPct);

    return {
        snapshot: { latestW, bmi, bf, visceral, hrv, vo2max, avgPain, sessions14, weeklyAvgSessions, streak: wStreak.streak, completedCourses: hist.length },
        readinessScore,
        readinessLabel,
        signals,
        topRecommendations: scored.slice(0, 3),
        allScored: scored
    };
}

function getActiveMissionInfo() {
    const cfg = (typeof D !== 'undefined' && D.cfg) ? D.cfg : {};
    const courseId = cfg.activeCourseId || 'songkran_recomp';
    const course = getProCourseById(courseId);
    const weeks = totalWeeks();
    const elapsedW = rawWeekElapsed();
    const curW = wkNo();
    const todayIso = iso();
    const startIso = (typeof D !== 'undefined' && D.start) ? D.start : todayIso;

    let targetDateIso = cfg.missionTargetDate || course.fixedTargetDate;
    if (!targetDateIso) {
        const d = new Date(startIso + 'T00:00:00+07:00');
        d.setDate(d.getDate() + (weeks * 7));
        targetDateIso = iso(d);
    }

    const targetMs = new Date(targetDateIso + 'T00:00:00+07:00').getTime();
    const todayMs = new Date(todayIso + 'T00:00:00+07:00').getTime();
    const daysLeft = Math.max(0, Math.round((targetMs - todayMs) / 864e5));
    const isCompleted = elapsedW > weeks || daysLeft <= 0;
    const progressPct = Math.min(100, Math.round((curW / Math.max(1, weeks)) * 100));

    const evalRes = evaluateTrainerRecommendation();
    const recommendedNextIds = evalRes.topRecommendations.map(c => c.id);

    return {
        courseId,
        course,
        title: cfg.missionName || course.title,
        subtitle: course.subtitle,
        badge: course.badge,
        badgeColor: course.badgeColor,
        targetDateIso,
        daysLeft,
        weeks,
        curW,
        elapsedW,
        isCompleted,
        progressPct,
        recommendedNextIds,
        evaluation: evalRes,
        peakPhaseName: course.peakPhaseName,
        peakPhaseDesc: course.peakPhaseDesc
    };
}

function phIdx() {
    const w = wkNo();
    const phases = getPhases();
    for (let i = 0; i < phases.length; i++) {
        const endW = phases[i].endW || parseInt(String(phases[i].w).split('-').pop(), 10) || (i + 1) * 3;
        if (w <= endW) return i;
    }
    return phases.length - 1;
}

function getMorningCardioMinutesToday() {
    let mins = 0;
    (D.sessions || []).forEach(s => {
        if (s.date === iso() && (s.workout_key === 'M' || (s.workout_name && (s.workout_name.includes('เช้า') || s.workout_name.includes('Morning'))))) {
            mins += Math.round((s.duration_sec || 0) / 60);
        }
    });
    if (D.morningCardio && D.morningCardio.date === iso()) {
        mins = Math.max(mins, D.morningCardio.mins || 0);
    }
    return mins;
}

function hasDoneMorningCardioToday() {
    return getMorningCardioMinutesToday() > 0;
}

function toggleForceFullCardio(val) {
    D.forceFullCardio = !!val;
    save();
    render();
}

async function markCardioDayDone(k) {
    const ok = await fcConfirm('ทำเครื่องหมายว่าจบโปรแกรม Cardio Zone 2 วันนี้เรียบร้อยแล้วใช่หรือไม่?');
    if (!ok) return;
    const morningM = getMorningCardioMinutesToday() || 35;
    const kcal = Math.round(morningM * 7.5);
    D.sessions.push({
        id: 'done_' + Date.now(),
        code: D.cfg.code || 'local',
        date: iso(),
        workout_key: k,
        workout_name: `${W[k]?.n || 'Cardio Zone 2'} (สำเร็จจากการเดินเช้า ${morningM} นาที)`,
        duration_sec: morningM * 60,
        kcal: kcal,
        total_volume_kg: 0,
        total_reps: 0,
        rpe: 6,
        back_safe: !!D.bs,
        pain_after: 0
    });
    save();
    render();
    autoSync();
    await fcAlert(fcIcon('trophy') + ' ยอดเยี่ยมมาก! บันทึกจบโปรแกรมวันนี้เรียบร้อยแล้ว');
}

async function startMorningCardio() {
    const currentM = getMorningCardioMinutesToday();
    const defaultM = currentM > 0 ? String(currentM) : '35';
    const mins = await fcPrompt('เลือกระยะเวลาเดินลู่ตอนเช้า (นาที)', defaultM, fcIcon('sunrise') + ' เดินลู่ Zone 2 ตอนเช้า');
    if (!mins) return;
    const m = Math.max(5, Math.min(120, parseInt(mins) || 35));
    const kcal = Math.round(m * 7.5);

    const choice = await fcChoice(
        ' บันทึกการเดินลู่ตอนเช้า',
        `คุณระบุเดินลู่ <b>${m} นาที</b> (~${kcal} kcal)<br>ต้องการดำเนินการอย่างไร?`,
        [
            { id: 'log_now', label: fcIcon('footprints') + ' บันทึกว่าเดินเสร็จแล้วทันที', sub: 'สำหรับกรณีเดินเสร็จแล้วจากบนลู่วิ่ง บันทึกลงประวัติทันทีโดยไม่ต้องจับเวลา' },
            { id: 'timer', label: fcIcon('timer') + ' เปิดตัวจับเวลาเดินลู่ตอนนี้', sub: 'เปิดหน้าจอจับเวลานับถอยหลังพร้อมเสียงเตือน' }
        ]
    );
    if (!choice) return;

    D.morningCardio = { date: iso(), mins: m, kcal };

    if (choice === 'log_now') {
        const sid = 'mc_' + Date.now();
        const existingIdx = (D.sessions || []).findIndex(s => s.date === iso() && (s.workout_key === 'M' || (s.workout_name && s.workout_name.includes('เช้า'))));
        const sessionData = {
            id: existingIdx >= 0 ? D.sessions[existingIdx].id : sid,
            code: D.cfg.code || 'local',
            date: iso(),
            workout_key: 'M',
            workout_name: `Morning Cardio — เดินลู่ตอนเช้า (${m} นาที)`,
            duration_sec: m * 60,
            kcal: kcal,
            total_volume_kg: 0,
            total_reps: 0,
            rpe: 6,
            back_safe: !!D.bs,
            pain_after: 0
        };
        if (existingIdx >= 0) {
            D.sessions[existingIdx] = sessionData;
        } else {
            D.sessions = D.sessions || [];
            D.sessions.push(sessionData);
        }
        save();
        render();
        autoSync();
        await fcAlert(`${fcIcon('footprints')} บันทึกการเดินลู่ตอนเช้า ${m} นาที (~${kcal} kcal) เรียบร้อยแล้ว!\n\nระบบได้ปรับหักลบเวลาเดินลู่ และตัดเดินวอร์ม/คูลดาวน์ออกจากโปรแกรมวันนี้ให้อัตโนมัติ`);
    } else {
        W.M.items[0].t = m * 60;
        W.M.kcal = kcal;
        startW('M');
    }
}


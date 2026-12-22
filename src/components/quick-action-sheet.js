/* ============================================================================
   FitCoach v3.2 Helper: Shift-Day / Late-Duty Protection Mode
   ============================================================================ */

function isShiftDutyToday() {
    const tc = (typeof todayCheck === 'function') ? todayCheck() : null;
    return Boolean((D && D.shiftDutyDate === iso()) || (tc && (tc.suppMode === 'shift' || tc.suppShiftMode)));
}

function toggleShiftDutyMode() {
    const nextOn = !isShiftDutyToday();
    D.shiftDutyDate = nextOn ? iso() : null;
    let tc = (typeof todayCheck === 'function') ? todayCheck() : null;
    if (!tc && Array.isArray(D.checks)) {
        tc = { d: iso(), w: null, cal: 0, protein: 0, carbs: 0, fat: 0, sugar: 0, sodium: 0, water: 0, meals: [], supps: {} };
        D.checks.push(tc);
    }
    if (tc) {
        tc.suppShiftMode = nextOn;
        tc.suppMode = nextOn ? 'shift' : 'workout';
        tc.updatedAt = Date.now();
    }
    save();
    render();
    if (typeof renderSupplementsUI === 'function') renderSupplementsUI();
    if (typeof pushToCloud === 'function' && typeof currentUser !== 'undefined' && currentUser && fbDb) pushToCloud();
}

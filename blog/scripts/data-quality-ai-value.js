'use strict';

/* ==========================================================
   From Data Quality to AI Value: interactive components
   1. "Inspect, then decide" data exercise
   2. "Challenge the business case" ROI calculator
   ========================================================== */

/* ---------- 1. Data exercise ---------- */
const explanations = {
    duplicate: 'C101: review first. Confirm the business key and authoritative row before deduplicating. A repeated identifier alone is insufficient.',
    missing: 'C102: review. Retrieve the contract date from the authoritative source; do not guess it.',
    invalid: 'C103: review. February 30 is invalid; the correct date cannot be inferred. Approved plan normalisation is a separate action.',
    stale: 'C104: review freshness. An old verification timestamp is a reason to investigate, not proof that the contract is wrong.'
};

const choiceLabels = {
    accept: 'accept unchanged',
    normalise: 'automatically correct',
    review: 'flag for review'
};

document.getElementById('reveal').addEventListener('click', () => {
    const out = document.getElementById('data-result');
    out.replaceChildren();

    for (const [id, explanation] of Object.entries(explanations)) {
        const el = document.createElement('p');
        el.className = 'result-note';
        const choice = document.getElementById(id).value;
        el.textContent =
            (choice ? 'Your choice: ' + choiceLabels[choice] + '. ' : 'No choice selected. ') + explanation;
        out.append(el);
    }
});

document.getElementById('normalise').addEventListener('change', (e) => {
    document.getElementById('plan-value').textContent = e.target.checked ? 'Premium' : 'premium';
});

/* ---------- 2. ROI calculator ---------- */
const money = (n) =>
    new Intl.NumberFormat('en-GB', {
        style: 'currency',
        currency: 'GBP',
        maximumFractionDigits: 0
    }).format(n);

function compute(v) {
    const unit = (v.volume * v.wage) / 60;
    const gross = (unit * (v.before - v.after) / 100) * v.fix;
    const monthly = gross - v.maint;
    const cost = v.upfront + 12 * v.maint;

    return {
        before: unit * (v.base - v.review - (v.before / 100) * v.fix) - v.platform,
        after: unit * (v.base - v.review - (v.after / 100) * v.fix) - v.platform,
        monthly,
        roi: cost > 0 ? ((12 * gross - cost) / cost) * 100 : null,
        payback: monthly > 0 ? v.upfront / monthly : null,
        threshold: unit * v.fix > 0 ? ((v.upfront / 12 + v.maint) / (unit * v.fix)) * 100 : null
    };
}

function renderCalc() {
    const form = document.getElementById('calculator');
    const out = document.getElementById('calc-results');

    if (!form.checkValidity()) {
        out.textContent = 'Enter a valid number in every field, within the displayed field limits.';
        return;
    }

    const v = {};
    for (const el of form.querySelectorAll('input')) v[el.id] = Number(el.value);
    const r = compute(v);

    out.replaceChildren();
    const dl = document.createElement('dl');
    dl.className = 'result-list';

    const entries = [
        ['Operating benefit before data intervention', money(r.before) + '/month'],
        ['Operating benefit after, before intervention costs', money(r.after) + '/month'],
        ['Incremental benefit after maintenance', money(r.monthly) + '/month'],
        ['First-year incremental ROI',
            r.roi === null ? 'Undefined: intervention cost is zero' : r.roi.toFixed(1) + '%'],
        ['Simple payback',
            r.payback === null ? 'No positive recurring benefit' : r.payback.toFixed(1) + ' months'],
        ['First-year break-even failure reduction',
            r.threshold === null
                ? 'Not available: correction labour has zero value'
                : r.threshold.toFixed(1) + ' percentage points' +
                (r.threshold > v.before ? ' — not achievable from the starting failure rate' : '')]
    ];

    for (const [label, value] of entries) {
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = value;
        dl.append(dt, dd);
    }
    out.append(dl);
}

const calculator = document.getElementById('calculator');
calculator.addEventListener('input', renderCalc);
calculator.addEventListener('submit', (e) => e.preventDefault());
calculator.addEventListener('reset', () => setTimeout(renderCalc, 0));
renderCalc();
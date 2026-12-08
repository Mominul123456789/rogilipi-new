// @ts-nocheck
/* Rogilipi Rx Studio 2.4 — local-first prototype.
   This is an editing / documentation tool. It never selects a medicine or a dose on behalf of a clinician. */
(() => {
    'use strict';
    const K = { draft: 'rogilipi_rx_v3_draft', records: 'rogilipi_rx_v3_records', profile: 'rogilipi_rx_v2_profile', rules: 'rogilipi_rx_v2_rules', favorites: 'rogilipi_rx_v2_favorites', ruleDrafts: 'rogilipi_rx_v2_rule_drafts', cases: 'rogilipi_rx_v3_case_library', trash: 'rogilipi_rx_v3_deleted' };
    const TYPES = [{ id: 'pill', name: 'বড়ি', symbol: '◒' }, { id: 'liquid', name: 'তরল', symbol: '♢' }, { id: 'lm', name: 'LM', symbol: '◈' }];
    const COMMON_POWERS = ['3X', '6X', '12X', '6C', '30C', '200C', '1M', '10M', '50M', 'CM', 'Others'];
    const LM_POWERS = ['0/1', '0/2', '0/3', '0/4', '0/5', '0/6', '0/7', '0/8', '0/9', 'Others'];
    const LM_INTERVALS = ['১০ মিনিট পরপর', '৩০ মিনিট পরপর', '১ ঘণ্টা পরপর', '২ ঘণ্টা পরপর', '৪ ঘণ্টা পরপর', '৮ ঘণ্টা পরপর', '১২ ঘণ্টা পরপর', '২৪ ঘণ্টা পরপর'];
    const GENERAL_FREQUENCY = ['দিনে ১ বার', 'দিনে ২ বার', 'দিনে ৩ বার', 'দিনে ৪ বার', 'সকালে', 'দুপুরে', 'রাতে', 'সকাল ও রাতে', 'সকাল-দুপুর-রাতে', ...LM_INTERVALS];
    const MEALS = ['খাবারের আগে', 'খাবারের পরে', 'খালি পেটে', 'খাবারের সঙ্গে', 'নির্দিষ্ট নয়'];
    const PILLS = ['১টি বড়ি', '২টি বড়ি', '৩টি বড়ি', '৪টি বড়ি', '৫টি বড়ি', '৬টি বড়ি', 'Others'];
    const LIQUID = ['১ ফোঁটা', '২ ফোঁটা', '৩ ফোঁটা', '৪ ফোঁটা', '৫ ফোঁটা', '১০ ফোঁটা', 'Others'];
    const LM_AMOUNTS = ['১ চামচ', '২ চামচ', 'Others'];
    const DURATION_OPTIONS = ['১ দিন', '২ দিন', '৩ দিন', '৫ দিন', '৭ দিন', '১০ দিন', '১৪ দিন', '১৫ দিন', '২১ দিন', '৩০ দিন'];
    const FOLLOWUP_OPTIONS = ['৩ দিন পর', '৫ দিন পর', '৭ দিন পর', '১০ দিন পর', '১৪ দিন পর', '১৫ দিন পর', '২১ দিন পর', '৩০ দিন পর', '১ মাস পর', '২ মাস পর', '৩ মাস পর'];
    const REMEDIES = ['Aconitum napellus', 'Aesculus hippocastanum', 'Agaricus muscarius', 'Aloe socotrina', 'Alumina', 'Antimonium crudum', 'Antimonium tartaricum', 'Apis mellifica', 'Argentum nitricum', 'Arnica montana', 'Arsenicum album', 'Aurum metallicum', 'Baptisia tinctoria', 'Baryta carbonica', 'Belladonna', 'Berberis vulgaris', 'Bryonia alba', 'Calcarea carbonica', 'Calcarea phosphorica', 'Cantharis', 'Carbo vegetabilis', 'Causticum', 'Chamomilla', 'Chelidonium majus', 'China officinalis', 'Cina', 'Cocculus indicus', 'Colocynthis', 'Conium maculatum', 'Dulcamara', 'Ferrum phosphoricum', 'Gelsemium sempervirens', 'Graphites', 'Hepar sulphuris', 'Hyoscyamus niger', 'Ignatia amara', 'Ipecacuanha', 'Kali bichromicum', 'Kali carbonicum', 'Kali phosphoricum', 'Lachesis mutus', 'Ledum palustre', 'Lycopodium clavatum', 'Magnesia phosphorica', 'Mercurius solubilis', 'Natrum muriaticum', 'Nux vomica', 'Phosphoric acid', 'Phosphorus', 'Pulsatilla', 'Rhus toxicodendron', 'Ruta graveolens', 'Sepia', 'Silicea', 'Spongia tosta', 'Staphysagria', 'Sulphur', 'Thuja occidentalis', 'Veratrum album'];
    const ADDITIONAL_REMEDIES = ['Abies canadensis', 'Abies nigra', 'Aceticum acidum', 'Actaea racemosa', 'Adonis vernalis', 'Allium cepa', 'Ammonium carbonicum', 'Ammonium muriaticum', 'Anacardium orientale', 'Antimonium arsenicosum', 'Arsenicum iodatum', 'Baryta muriatica', 'Borax', 'Calendula officinalis', 'Calcarea fluorica', 'Calcarea sulphurica', 'Camphora', 'Capsicum annuum', 'Coffea cruda', 'Digitalis purpurea', 'Drosera rotundifolia', 'Eupatorium perfoliatum', 'Euphrasia officinalis', 'Ferrum metallicum', 'Gelsemium', 'Hamamelis virginiana', 'Hypericum perforatum', 'Kali muriaticum', 'Kali sulphuricum', 'Kreosotum', 'Lac caninum', 'Lilium tigrinum', 'Medorrhinum', 'Mezereum', 'Natrum carbonicum', 'Natrum phosphoricum', 'Natrum sulphuricum', 'Nitric acid', 'Petroleum', 'Phytolacca decandra', 'Plantago major', 'Podophyllum peltatum', 'Psorinum', 'Sabadilla', 'Sanguinaria canadensis', 'Sarsaparilla', 'Spigelia', 'Symphytum officinale', 'Tarentula hispanica', 'Tuberculinum', 'Urtica urens', 'Zincum metallicum'];
    // Searchable names are labels only; the app does not recommend medication.
    for (const name of ADDITIONAL_REMEDIES)
        if (!REMEDIES.includes(name))
            REMEDIES.push(name);
    REMEDIES.sort((a, b) => a.localeCompare(b));
    const CASE_FIELDS = [['patientName', 'রোগীর নাম'], ['age', 'বয়স'], ['gender', 'লিঙ্গ'], ['patientId', 'রোগী আইডি'], ['phone', 'মোবাইল'], ['address', 'ঠিকানা'], ['height', 'উচ্চতা'], ['weight', 'ওজন (কেজি)'], ['contact', 'যোগাযোগ'], ['complaints', 'প্রধান সমস্যা'], ['onset', 'শুরু ও স্থায়িত্ব'], ['location', 'সমস্যার স্থান ও ধরন'], ['modalities', 'Modalities — বাড়ে/কমে'], ['concomitants', 'Concomitants — সঙ্গে থাকা লক্ষণ'], ['generals', 'সাধারণ লক্ষণ'], ['history', 'পূর্বের রোগের ইতিহাস'], ['tests', 'পরীক্ষা ও রিপোর্ট'], ['doctorNote', 'চিকিৎসকের পর্যবেক্ষণ']];
    const CASE_PRINT = ['complaints', 'onset', 'location', 'modalities', 'concomitants', 'generals', 'history', 'tests', 'doctorNote'];
    const ADMIN_FIELDS = ['qty', 'qtyOther', 'interval', 'frequency', 'morning', 'noon', 'night', 'meal', 'method', 'duration', 'durationOther', 'other'];
    const $ = id => document.getElementById(id);
    function rxMarkup(host, html) { if (window.RogilipiRxView)
        window.RogilipiRxView.markup(host, html);
    else
        host.innerHTML = html; }
    const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bn = v => String(v).replace(/[0-9]/g, n => '০১২৩৪৫৬৭৮৯'[+n]);
    const clone = v => JSON.parse(JSON.stringify(v));
    const uid = () => globalThis.crypto?.randomUUID?.() || `rx-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const displayDate = iso => { if (!iso)
        return '—'; const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return y && m && d ? new Date(y, m - 1, d).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) : iso; };
    const read = (key, fallback) => { try {
        if (window.RogilipiRxView?.business)
            return window.RogilipiRxView.business.readJson(localStorage, key, fallback);
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    }
    catch {
        return fallback;
    } };
    const write = (key, value) => { try {
        if (window.RogilipiRxView?.business) {
            if (window.RogilipiRxView.business.writeJson(localStorage, key, value))
                return true;
            throw Error('storage write failed');
        }
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    }
    catch {
        toast('ব্রাউজারে সংরক্ষণ হচ্ছে না। ব্যাকআপ রাখুন।');
        return false;
    } };
    const blankCase = () => ({ ...Object.fromEntries(CASE_FIELDS.map(([key]) => [key, ''])), rawText: '' });
    const normCase = value => { const out = blankCase(); if (value && typeof value === 'object')
        for (const [key] of CASE_FIELDS)
            if (value[key] !== undefined)
                out[key] = String(value[key] ?? ''); out.rawText = String(value?.rawText || ''); return out; };
    const blankMed = type => ({ id: uid(), type, entrySaved: false, serial: null, addedAt: '', finalizedAt: null, treatmentEntryId: null, treatmentStatus: 'active', statusLog: [], deleted: false, changeLog: [], name: '', potency: '', potencyOther: '', qty: '', qtyOther: '', interval: '', frequency: '', morning: '', noon: '', night: '', meal: '', method: '', duration: '', durationOther: '', other: '', review: 'new' });
    const normMed = (incoming) => { const old = incoming || {}; const type = old.type === 'LM' ? 'lm' : String(old.type).includes('তরল') ? 'liquid' : String(old.type).includes('বড়ি') ? 'pill' : old.type; const med = { ...blankMed(TYPES.some(t => t.id === type) ? type : 'pill'), ...old, type: TYPES.some(t => t.id === type) ? type : 'pill', id: String(old.id || uid()) }; if (old.dose && !med.qty) {
        med.qty = 'Others';
        med.qtyOther = String(old.dose);
    } if (old.instruction && !med.other)
        med.other = String(old.instruction); med.entrySaved = Boolean(med.entrySaved); med.deleted = Boolean(med.deleted); med.changeLog = Array.isArray(med.changeLog) ? med.changeLog : []; if (med.duration && med.duration !== 'Others' && !DURATION_OPTIONS.includes(med.duration)) {
        med.durationOther = String(med.duration);
        med.duration = 'Others';
    } return med; };
    const blankRx = () => ({ id: uid(), status: 'draft', createdAt: new Date().toISOString(), date: today(), finalizedAt: null, approvalConfirmedAt: null, parentId: null, caseOriginal: null, caseWorking: null, caseEditedAt: null, doctorSnapshot: null, medicines: [], treatmentEntries: [], visitHistory: [], revisions: [], advice: '', followUp: '', followUpMode: '' });
    const normRx = raw => { const x = raw && typeof raw === 'object' ? raw : {}; const out = { ...blankRx(), ...x, id: String(x.id || uid()), status: x.status === 'final' ? 'final' : 'draft', caseOriginal: x.caseOriginal ? normCase(x.caseOriginal) : null, caseWorking: x.caseWorking ? normCase(x.caseWorking) : null, medicines: Array.isArray(x.medicines) ? x.medicines.slice(0, 2000).map(normMed) : [], treatmentEntries: Array.isArray(x.treatmentEntries) ? x.treatmentEntries : [], visitHistory: Array.isArray(x.visitHistory) ? x.visitHistory.slice(0, 1000) : [], revisions: Array.isArray(x.revisions) ? x.revisions.slice(-100) : [] }; out.treatmentEntries = window.RogilipiPrescriptionRecords.migrate(out); if (out.status === 'final' && out.medicines.some(m => m.entrySaved)) {
        out.status = 'draft';
        out.finalizedAt = null;
        out.approvalConfirmedAt = null;
    } return out; };
    const normProfile = x => ({ name: String(x?.name || ''), degree: String(x?.degree || ''), reg: String(x?.reg || ''), chamber: String(x?.chamber || ''), phone: String(x?.phone || ''), address: String(x?.address || ''), signature: String(x?.signature || '') });
    let profile = normProfile(read(K.profile, null));
    let savedRecords = read(K.records, []);
    if (!Array.isArray(savedRecords))
        savedRecords = [];
    savedRecords = savedRecords.map(normRx);
    let rules = read(K.rules, []);
    if (!Array.isArray(rules))
        rules = [];
    let ruleDrafts = read(K.ruleDrafts, {});
    if (!ruleDrafts || typeof ruleDrafts !== 'object' || Array.isArray(ruleDrafts))
        ruleDrafts = {};
    let favorites = read(K.favorites, []);
    if (!Array.isArray(favorites))
        favorites = [];
    let caseLibrary = read(K.cases, []);
    if (!Array.isArray(caseLibrary))
        caseLibrary = [];
    let state = normRx(read(K.draft, null));
    let rxAutoAnalysis = null;
    let rxAutoPatientId = '';
    let repertoryCandidateInbox = [];
    let repertoryCandidatePatientId = '';
    let repertoryCandidateMode = 'pill';
    let activeTab = 'rx';
    let editingCase = false;
    let recordFilter = '';
    let archiveFilter = '';
    let patientSearchOpen = false;
    let archiveSearchOpen = false;
    let patientPage = 0;
    let archivePage = 0;
    let patientStatusFilter = 'all';
    let patientSort = 'newest';
    let archiveSort = 'newest';
    let searchDebounceTimer = null;
    let toastTimeout = null;
    let editingFinalEntryId = null;
    const rxOpenSections = new Set(['medicine', 'pill', 'advice', 'history']);
    let rxMedicineMode = 'pill';
    let rxMedicineEditorId = null;
    let rxCasePanelOpen = false;
    let rxSharePanelOpen = false;
    const rxCaseExpanded = new Set();
    // V3 deliberately starts with an empty prescription list; old demo patient data is not imported.
    let deletedRecords = read(K.trash, []);
    if (!Array.isArray(deletedRecords))
        deletedRecords = [];
    deletedRecords = deletedRecords.map(normRx);
    let editingMedId = null;
    let editingMedBefore = null;
    function toast(message) { const el = $('toast'); if (!el)
        return; el.textContent = message; el.classList.add('show'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => el.classList.remove('show'), 2900); }
    function persist() { write(K.draft, state); if (Array.isArray(savedRecords) && state.caseWorking?.patientId) {
        const index = savedRecords.findIndex(r => r.id === state.id);
        if (index >= 0) {
            savedRecords[index] = clone(state);
            write(K.records, savedRecords);
        }
    } const el = $('saveStatus'); if (el)
        el.textContent = `● Auto Save · ${new Date().toLocaleTimeString('bn-BD', { hour: 'numeric', minute: '2-digit' })}`; }
    function clearRepertoryCandidateInbox() {
        repertoryCandidateInbox = [];
        repertoryCandidatePatientId = '';
        try {
            sessionStorage.removeItem('rogilipi_v10_7_active_repertory_candidates');
        }
        catch { }
    }
    function setRepertoryCandidateInbox(candidates, patientId) {
        const rows = Array.isArray(candidates) ? candidates.slice(0, 20).filter(row => row && typeof row.remedy === 'string' && row.remedy.trim()).map(row => ({
            remedy: String(row.remedy).slice(0, 180), sourceBookTitle: String(row.sourceBookTitle || '').slice(0, 180),
            sourceAuthor: String(row.sourceAuthor || '').slice(0, 160), sourceEdition: String(row.sourceEdition || '').slice(0, 120),
            matchedRubrics: Array.isArray(row.matchedRubrics) ? row.matchedRubrics.slice(0, 30).map(x => String(x).slice(0, 180)) : [],
            evidence: Array.isArray(row.evidence) ? row.evidence.slice(0, 8).map(x => ({ book: String(x.book || '').slice(0, 180), edition: String(x.edition || '').slice(0, 120), page: String(x.page || '').slice(0, 40), quote: String(x.quote || '').slice(0, 1200) })) : []
        })) : [];
        if (!rows.length || !patientId) {
            clearRepertoryCandidateInbox();
            return;
        }
        repertoryCandidateInbox = rows;
        repertoryCandidatePatientId = String(patientId);
        if (rows.length)
            rxCasePanelOpen = true;
        try {
            sessionStorage.setItem('rogilipi_v10_7_active_repertory_candidates', JSON.stringify({ format: 'rogilipi-v10.7-active-remedy-candidates', createdAt: Date.now(), patientId: repertoryCandidatePatientId, candidates: rows }));
        }
        catch { }
    }
    function restoreRepertoryCandidateInbox() {
        try {
            const payload = JSON.parse(sessionStorage.getItem('rogilipi_v10_7_active_repertory_candidates') || 'null');
            const patientId = String(state.caseWorking?.patientId || '');
            if (payload?.format === 'rogilipi-v10.7-active-remedy-candidates' && payload.patientId === patientId && Number(payload.createdAt) > 0 && Date.now() - Number(payload.createdAt) <= 24 * 60 * 60 * 1000 && Array.isArray(payload.candidates)) {
                repertoryCandidateInbox = payload.candidates.slice(0, 20);
                repertoryCandidatePatientId = patientId;
                return;
            }
        }
        catch { }
        clearRepertoryCandidateInbox();
    }
    function addRepertoryCandidateToDraft(index) {
        const candidate = repertoryCandidateInbox[Number(index)];
        if (!candidate || !candidate.remedy)
            return;
        const duplicate = draftMeds().find(m => String(m.name || '').trim().toLowerCase() === candidate.remedy.trim().toLowerCase());
        if (duplicate) {
            rxOpenSections.add('medicine');
            rxMedicineMode = duplicate.type;
            rxMedicineEditorId = duplicate.id;
            renderRx();
            toast('এই Remedy ইতিমধ্যে Draft-এ আছে।');
            return;
        }
        const type = TYPES.some(t => t.id === repertoryCandidateMode) ? repertoryCandidateMode : 'pill';
        if (draftMeds().filter(m => m.type === type).length >= 7) {
            toast('এই Mode-এ সর্বোচ্চ ৭টি Draft ওষুধ রাখা যাবে।');
            return;
        }
        const med = blankMed(type);
        med.name = candidate.remedy;
        med.serial = nextSerial();
        state.medicines.push(med);
        rxOpenSections.add('medicine');
        rxMedicineMode = type;
        rxMedicineEditorId = med.id;
        persist();
        renderRx();
        renderPreview();
        toast('Remedy নামটি Prescription Draft-এ যোগ হয়েছে। Potency ও Dose চিকিৎসক নির্ধারণ করবেন।');
    }
    function currentProfile() { const latest = (state.treatmentEntries || []).slice().sort((a, b) => String(b.finalizedAt || b.date).localeCompare(String(a.finalizedAt || a.date)))[0]; return profile?.name ? profile : (latest?.doctor || state.doctorSnapshot || profile); }
    function patientTitle(rx = state) { return rx.caseWorking?.patientName || rx.caseWorking?.patientId || 'রোগীর তথ্য যুক্ত হয়নি'; }
    const smartSearch = window.RogilipiPatientSearchV1024;
    const smartPatientKey = rx => String(rx?.caseWorking?.patientId || 'rx:' + rx?.id);
    const smartAlias = id => smartSearch?.alias(String(id || '')) || '';
    function primeSmartIds(masterRecords) {
        try {
            smartSearch?.ensure([...savedRecords.map(smartPatientKey), ...(masterRecords || []).map(r => r.id)]);
        }
        catch (err) {
            console.warn('Smart Patient ID generation deferred:', err);
        }
    }
    function searchPager(type, view) {
        if (!view.total)
            return '';
        const prev = type === 'patient' ? 'patientPrev' : 'archivePrev', next = type === 'patient' ? 'patientNext' : 'archiveNext';
        return `<div class="v1024-pager" aria-label="রোগীর তালিকার পৃষ্ঠা"><span>${bn(view.index * 10 + 1)}–${bn(Math.min(view.total, (view.index + 1) * 10))} / ${bn(view.total)} · পৃষ্ঠা ${bn(view.index + 1)}/${bn(view.pages)}</span><div><button type="button" class="button button-small button-line" data-action="${prev}" ${view.index === 0 ? 'disabled' : ''}>← আগের ১০ জন</button><button type="button" class="button button-small button-line" data-action="${next}" ${view.index + 1 >= view.pages ? 'disabled' : ''}>পরের ১০ জন →</button></div></div>`;
    }
    function activeMeds(rx = state) { const entries = (rx.treatmentEntries || []).filter(e => !e.deletedAt); const saved = entries.flatMap(entry => treatmentMeds(entry, rx)); const seen = new Set(saved.map(m => m.id)); const legacy = (rx.medicines || []).filter(m => m.entrySaved && !seen.has(m.id) && !m.deleted && !m.treatmentEntryId); const drafts = (rx.medicines || []).filter(m => !m.entrySaved && !m.deleted); return [...saved, ...legacy, ...drafts].filter(m => (m.treatmentStatus || 'active') === 'active' && (m.name || m.potency || m.qty || m.other)).sort((a, b) => (a.serial || 999999) - (b.serial || 999999)); }
    function pastMeds() { return state.medicines.filter(m => m.entrySaved).sort((a, b) => String(b.finalizedAt || b.addedAt).localeCompare(String(a.finalizedAt || a.addedAt)) || (a.serial || 999999) - (b.serial || 999999)); }
    function draftMeds() { return state.medicines.filter(m => !m.entrySaved && !m.deleted); }
    function nextSerial() { return Math.max(0, ...state.medicines.map(m => Number(m.serial) || 0)) + 1; }
    function treatmentMeds(entry, rx = state) { const ids = new Set(entry.medicineIds || []); const liveById = new Map((rx.medicines || []).map(m => [m.id, m])); const snapshots = Array.isArray(entry.medicineSnapshots) ? entry.medicineSnapshots : []; if (snapshots.length) {
        return snapshots.map(snapshot => { const live = liveById.get(snapshot.id); return { ...snapshot, treatmentStatus: live?.treatmentStatus || snapshot.treatmentStatus || 'active', statusLog: live?.statusLog || snapshot.statusLog || [] }; }).sort((a, b) => (a.serial || 999999) - (b.serial || 999999));
    } return (rx.medicines || []).filter(m => ids.has(m.id) || m.treatmentEntryId === entry.id).sort((a, b) => (a.serial || 999999) - (b.serial || 999999)); }
    function savePatientRecord(silent = false) { const id = state.caseWorking?.patientId?.trim().toLowerCase(); const already = window.RogilipiRxView?.business ? window.RogilipiRxView.business.duplicatePatient(savedRecords, state) : savedRecords.find(r => r.id !== state.id && id && r.caseWorking?.patientId?.trim().toLowerCase() === id); if (already) {
        toast('এই রোগী আইডির প্রেসক্রিপশন আগে আছে; রোগী খুঁজুন থেকে সেটি খুলুন।');
        return false;
    } state.date = today(); const row = clone(state); savedRecords = window.RogilipiRxView?.business ? window.RogilipiRxView.business.upsertRecord(savedRecords, row) : [row, ...savedRecords.filter(r => r.id !== row.id)]; write(K.records, savedRecords); persist(); if (!silent)
        toast('ড্রাফট ও রোগীর তথ্য সংরক্ষিত হয়েছে।'); return true; }
    function powerText(m) { return m.potency === 'Others' ? m.potencyOther : m.potency; }
    function doseText(m) {
        const parts = [];
        const qty = m.qty === 'Others' ? m.qtyOther : m.qty;
        if (qty)
            parts.push(`প্রতি মাত্রায় ${qty}`);
        if (m.type === 'lm') {
            if (m.interval)
                parts.push(m.interval);
            const periods = [['morning', 'সকালে'], ['noon', 'দুপুরে'], ['night', 'রাতে']].filter(([key]) => m[key]).map(([key, label]) => `${label} ${bn(m[key])} বার`);
            parts.push(...periods);
            parts.push('১০ ঝাঁকি দিয়ে সেবন');
        }
        else {
            if (m.frequency)
                parts.push(m.frequency);
            if (m.method)
                parts.push(m.method);
        }
        if (m.meal && m.meal !== 'নির্দিষ্ট নয়')
            parts.push(m.meal);
        const duration = m.duration === 'Others' ? m.durationOther : m.duration;
        if (duration)
            parts.push(`${duration} পর্যন্ত`);
        if (m.other)
            parts.push(m.other);
        return parts.join(' · ');
    }
    function selection(field, value, options, placeholder = 'নির্বাচন করুন', extra = '') {
        return `<select ${extra} data-med-field="${field}" aria-label="${safe(placeholder)}"><option value="">${safe(placeholder)}</option>${options.map(opt => `<option value="${safe(opt)}"${value === opt ? ' selected' : ''}>${['morning', 'noon', 'night'].includes(field) ? bn(opt) : safe(opt)}</option>`).join('')}</select>`;
    }
    const field = (name, label, value = '', placeholder = '', extra = '') => `<label class="field">${label}<input ${extra} data-profile-field="${name}" value="${safe(value)}" placeholder="${safe(placeholder)}"></label>`;
    function baseHtml() {
        return `<div id="react-nav"></div><div class="app">
  <header class="topbar"><div class="identity"><span class="emblem">✳</span><div><strong>রুগিলিপি <span class="english">Rx Studio</span></strong><small>এক রোগী · স্থায়ী Prescription Page · V10.8</small></div></div><div class="top-actions">
    <button class="button button-dark" data-action="profile">⚙ ডা. তথ্য</button><button class="button button-dark" data-action="new">＋ নতুন রোগী</button>
    <button class="button button-white" data-action="save">সংরক্ষণ</button><button class="button button-gold" data-action="finalize">✓ চূড়ান্ত</button>
  </div></header>
  <div class="statusbar"><div><h1>প্রেসক্রিপশন</h1></div><div class="action-row"><span class="status-chip" id="saveStatus">● ড্রাফট সংরক্ষিত</span><button class="button button-small button-line" data-action="manageRules">⚙ My Saved Rules</button></div></div>
  <div class="mobile-preview-toggle"><button class="active" data-action="mobileEditor">✎ লিখুন</button><button data-action="mobilePreview">▤ প্রিভিউ</button></div>
  <main class="main-layout" id="mainLayout"><section class="work-pane"><nav class="tabbar" aria-label="মূল অংশ">
    <button class="tab" data-tab="case"><span>▤</span> রোগিলিপি</button><button class="tab active" data-tab="rx"><span>✎</span> প্রেসক্রিপশন</button><button class="tab" data-tab="history"><span>⌕</span> রোগী খুঁজুন</button>
  </nav><section class="tab-content" id="caseTab" hidden></section><section class="tab-content" id="rxTab"></section><section class="tab-content" id="historyTab" hidden></section></section>
  <aside class="preview-pane"><div class="preview-top"><div><strong>প্রেসক্রিপশন প্রিভিউ</strong></div><details class="rx-preview-actions"><summary>Copy · PDF · Share</summary><div class="action-row"><button class="button button-small button-line" data-action="downloadPatientPdf">Patient PDF</button><button class="button button-small button-line" data-action="downloadPdf">Full PDF</button><button class="button button-small button-line" data-action="share">Share</button><button class="button button-small button-line" data-action="copyPatient">Prescription Copy</button><button class="button button-small button-line" data-action="copyText">Full Copy</button></div></details></div>
    <div class="preview-sheet-wrap"><article class="sheet" id="rxSheet"><header class="sheet-head"><div><h2 id="pvDoctor"></h2><small id="pvDegree"></small><small id="pvReg"></small></div><div class="sheet-clinic"><strong id="pvChamber"></strong><div id="pvAddress"></div><div id="pvPhone"></div></div></header>
      <div class="sheet-patient" id="pvPatientRow"></div><div class="sheet-content"><section class="sheet-section" id="pvCase"></section><div class="rx-symbol">R<small>x</small></div><div id="pvMedicine"></div><section class="sheet-section" id="pvAdvice"></section></div><footer class="sheet-foot"><span>চিকিৎসকের যাচাইকৃত নির্দেশনা অনুযায়ী চলুন।</span><div class="signature" id="pvSignature"></div></footer></article></div>
    <div class="preview-bottom"><span>প্রিন্ট ও শেয়ার</span><button class="button button-green" data-action="share">↗ প্রেসক্রিপশন WhatsApp-এ শেয়ার</button><button class="button button-line" data-action="shareText">↗ লেখা শেয়ার</button><button class="button button-line" data-action="print">প্রিন্ট</button></div>
  </aside></main><footer class="appfoot"><span>রুগিলিপি Rx Studio · পরীক্ষামূলক সংস্করণ</span><span>মূল রোগিলিপি অ্যাপ অপরিবর্তিত আছে</span></footer>
  <dialog class="dialog" id="profileDialog"><div class="dialog-head"><div><div class="kicker">একবার সংরক্ষণ · পরে পরিবর্তনযোগ্য</div><h2>চিকিৎসকের স্থায়ী তথ্য</h2></div><button class="close" data-action="closeProfile" aria-label="বন্ধ করুন">×</button></div><div id="profileContent"></div><div class="footer-editor"><span class="tiny muted">এই ব্রাউজারে প্রতিটি পরিবর্তন স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়।</span><button class="button button-green" data-action="closeProfile">সম্পন্ন</button></div></dialog>

  <dialog class="dialog" id="casePasteDialog"><div class="dialog-head"><div><div class="kicker">রোগীর জমা দেওয়া তথ্য</div><h2>WhatsApp/JSON থেকে রোগিলিপি আনুন</h2></div><button class="close" data-action="closePaste" aria-label="বন্ধ করুন">×</button></div><p class="tiny muted">JSON অথবা রোগীলিপির বাংলা সারাংশ কপি-পেস্ট করুন। রোগীর মূল তথ্য স্থানীয়ভাবে আলাদা সংরক্ষিত থাকবে।</p><textarea id="casePasteText" rows="10" style="width:100%;min-height:180px" placeholder="রোগীর নাম: ...&#10;বয়স: ...&#10;নির্বাচিত সমস্যা: ..."></textarea><div class="footer-editor"><button class="button button-line" data-action="closePaste">বাতিল</button><button class="button button-green" data-action="importCasePaste">✓ রোগিলিপি যুক্ত করুন</button></div></dialog>
  <dialog class="dialog" id="rulesDialog"><div class="dialog-head"><div><div class="kicker">নিজের নিয়ম</div><h2>My Saved Rules সম্পাদনা</h2></div><button class="close" data-action="closeRules" aria-label="বন্ধ করুন">×</button></div><div id="rulesManager"></div><div class="footer-editor"><button class="button button-green" data-action="closeRules">সম্পন্ন</button></div></dialog>
  <input id="rxReportUpload" type="file" accept="image/*,application/pdf,.pdf" multiple hidden><input id="caseImport" type="file" accept=".json,application/json" hidden><input id="backupImport" type="file" accept=".json,application/json" hidden><div class="toast" id="toast" role="status" aria-live="polite"></div>
</div>`;
    }
    function renderProfile() { if (window.RogilipiRxView?.profile) {
        window.RogilipiRxView.profile($('profileContent'), profile);
        return;
    } const items = [field('name', 'চিকিৎসকের নাম', profile.name, 'ডা. ...'), field('degree', 'ডিগ্রি ও যোগ্যতা', profile.degree, 'DHMS, ...'), field('reg', 'রেজিস্ট্রেশন নম্বর', profile.reg), field('chamber', 'চেম্বারের নাম', profile.chamber), field('phone', 'মোবাইল নম্বর', profile.phone), field('address', 'চেম্বারের ঠিকানা', profile.address), field('signature', 'স্বাক্ষরের নিচের নাম', profile.signature)]; rxMarkup($('profileContent'), `<div class="fields">${items.join('')}</div>`); }
    function caseLibraryHtml() { return `<div class="card" style="margin-top:14px"><div class="section-title">সংরক্ষিত রোগীলিপি · ${bn(caseLibrary.length)}টি</div><div class="action-row" style="margin-bottom:10px"><button class="button button-small button-line" data-action="pasteCase">⌗ WhatsApp সারাংশ পেস্ট</button><button class="button button-small button-line" data-action="importCase">↑ JSON ফাইল</button></div>${caseLibrary.length ? `<div class="history-list">${caseLibrary.slice().reverse().slice(0, 50).map(row => `<div class="history-item"><div><strong>${safe(row.data?.patientName || row.data?.patientId || 'রোগীর তথ্য')}</strong><small>${safe(row.data?.complaints || 'প্রধান সমস্যা লেখা নেই')} · ${safe(displayDate((row.at || '').slice(0, 10)))}</small></div><div class="history-actions"><button data-action="loadCase" data-id="${safe(row.id)}">প্রেসক্রিপশনে আনুন</button><button data-action="removeCase" data-id="${safe(row.id)}">মুছুন</button></div></div>`).join('')}</div>` : '<p class="tiny muted">এখানে রোগীর আমদানি করা তথ্য দেখা যাবে।</p>'}</div>`; }
    function loadSavedCase(id) { const row = caseLibrary.find(r => r.id === id); if (!row)
        return; state.caseOriginal = normCase(row.data); state.caseWorking = clone(state.caseOriginal); state.caseEditedAt = null; editingCase = false; persist(); renderAll(); activeTab = 'case'; renderTabs(); toast('সংরক্ষিত রোগীর রোগীলিপি প্রেসক্রিপশনে যুক্ত হয়েছে।'); }
    function removeSavedCase(id) { if (!confirm('শুধু সংরক্ষিত রোগীলিপি তালিকা থেকে এটি মুছবেন?'))
        return; caseLibrary = caseLibrary.filter(r => r.id !== id); write(K.cases, caseLibrary); renderCase(); toast('তালিকা থেকে রোগীলিপি মুছে ফেলা হয়েছে।'); }
    const CASE_ALIASES = { patientName: ['patientName', 'name', 'রোগীর নাম', 'নাম'], age: ['age', 'বয়স'], gender: ['gender', 'sex', 'লিঙ্গ', 'লিঙ্গ/পরিচয়'], patientId: ['patientId', 'patient_id', 'রোগী আইডি'], phone: ['phone', 'mobile', 'mobileNumber', 'মোবাইল', 'ফোন'], address: ['address', 'ঠিকানা'], height: ['height', 'উচ্চতা'], weight: ['weight', 'ওজন'], bmi: ['bmi', 'BMI'], contact: ['contact', 'যোগাযোগ'], complaints: ['complaints', 'chiefComplaint', 'chiefComplaints', 'selectedProblem', 'selectedComplaint', 'নির্বাচিত সমস্যা', 'প্রধান সমস্যা', 'অভিযোগ'], onset: ['onset', 'duration', 'শুরু', 'স্থায়িত্ব'], location: ['location', 'painLocation', 'সমস্যার স্থান', 'স্থান'], modalities: ['modalities', 'মডালিটিস', 'কীসে বাড়ে', 'কীসে কমে'], concomitants: ['concomitants', 'কনকমিটেন্স', 'সঙ্গে থাকা লক্ষণ'], generals: ['generals', 'sleep', 'appetite', 'thirst', 'সাধারণ লক্ষণ', 'ঘুম', 'ক্ষুধা', 'তৃষ্ণা'], history: ['history', 'pastHistory', 'পূর্বের ইতিহাস'], tests: ['tests', 'reports', 'পরীক্ষা', 'রিপোর্ট'], doctorNote: ['doctorNote', 'assessment', 'পর্যবেক্ষণ'] };
    function deepCaseValue(obj, keys, depth = 0) { if (!obj || typeof obj !== 'object' || depth > 6)
        return ''; for (const [k, v] of Object.entries(obj))
        if (keys.includes(k) && v !== null && v !== undefined && typeof v !== 'object' && String(v).trim())
            return String(v); for (const val of Object.values(obj)) {
        if (typeof val === 'object') {
            const found = deepCaseValue(val, keys, depth + 1);
            if (found)
                return found;
        }
    } return ''; }
    function fromImportedCase(data, rawText = '') { const out = blankCase(); for (const [key, aliases] of Object.entries(CASE_ALIASES))
        out[key] = deepCaseValue(data, aliases); out.rawText = rawText; return out; }
    function fromSummaryText(text) { const out = blankCase(); out.rawText = text; const lines = text.split(/\r?\n/); for (const line of lines) {
        const colon = line.indexOf(':') >= 0 ? line.indexOf(':') : line.indexOf('：');
        if (colon < 1)
            continue;
        const key = line.slice(0, colon).replace(/^[▸•\-\s]+/, '').trim(), v = line.slice(colon + 1).trim();
        if (!v)
            continue;
        for (const [target, aliases] of Object.entries(CASE_ALIASES))
            if (aliases.includes(key)) {
                out[target] = out[target] ? out[target] + ' · ' + v : v;
                break;
            }
    } return out; }
    function saveImportedCases(list) { let count = 0; for (const value of list) {
        if (!value)
            continue;
        const prepared = value.data ? normCase(value.data) : normCase(value);
        if (!Object.entries(prepared).some(([k, v]) => k !== 'rawText' && v))
            continue;
        caseLibrary.push({ id: uid(), at: new Date().toISOString(), data: clone(prepared) });
        state.caseOriginal = clone(prepared);
        state.caseWorking = clone(prepared);
        state.caseEditedAt = null;
        count++;
    } if (!count) {
        toast('রোগীর নাম, সমস্যা বা অন্য তথ্য পাওয়া যায়নি।');
        return;
    } write(K.cases, caseLibrary); editingCase = false; persist(); renderAll(); activeTab = 'case'; renderTabs(); toast(bn(count) + 'টি রোগীলিপি যুক্ত হয়েছে।'); }
    function importPastedCase() { const value = $('casePasteText')?.value.trim(); if (!value) {
        toast('রোগীলিপির তথ্য পেস্ট করুন।');
        return;
    } let list = []; try {
        const json = JSON.parse(value);
        list = (Array.isArray(json) ? json : [json]).map(v => fromImportedCase(v, JSON.stringify(v, null, 2)));
    }
    catch {
        list = [fromSummaryText(value)];
    } saveImportedCases(list); $('casePasteDialog').close(); $('casePasteText').value = ''; }
    function renderRuleManager() { const root = $('rulesManager'); if (window.RogilipiRxView?.rules) {
        window.RogilipiRxView.rules(root, rules.map(r => ({ id: String(r.id), typeName: String(TYPES.find(t => t.id === r.type)?.name || r.type), label: String(r.label ?? ''), other: String(r.values?.other || '') })));
        return;
    } rxMarkup(root, rules.length ? rules.map(r => `<div class="card" style="margin:10px 0"><div class="action-row" style="justify-content:space-between"><strong>${safe(TYPES.find(t => t.id === r.type)?.name || r.type)}</strong><button class="button button-small button-line" data-action="removeRule" data-id="${safe(r.id)}">মুছুন</button></div><label class="field">নিয়মের নাম<input data-manage-rule-field="label" data-rule-id="${safe(r.id)}" value="${safe(r.label)}"></label><label class="field">সেবনবিধি<textarea data-manage-rule-field="other" data-rule-id="${safe(r.id)}" rows="3">${safe(r.values?.other || '')}</textarea></label></div>`).join('') : '<p class="tiny muted">এখনো কোনো নিয়ম সেভ করা হয়নি। ওষুধের ঘরে My Saved Rules থেকে প্রথম নিয়ম তৈরি করুন।</p>'); }
    function renderCase() {
        const root = $('caseTab');
        const readonly = false;
        const item = state.caseWorking;
        if (!item) {
            rxMarkup(root, `<div class="pane-head"><div><h2>জমা দেওয়া রোগিলিপি</h2><p>এখানে নতুন রোগিলিপি তৈরির ব্যবস্থা নেই।</p></div></div>
    <div class="empty"><span class="empty-icon">▤</span><strong>এখনো কোনো রোগিলিপি যুক্ত হয়নি</strong><small>নতুন রোগীর তথ্য নিজে লিখুন অথবা ফাইল/WhatsApp থেকে আনুন।</small><div class="action-row"><button class="button button-green" data-action="makePatient">＋ নতুন রোগীর তথ্য লিখুন</button><button class="button button-line" data-action="importCase">JSON আনুন</button><button class="button button-line" data-action="pasteCase">⌗ পেস্ট করুন</button></div></div>${caseLibraryHtml()}`);
            return;
        }
        const amended = JSON.stringify(state.caseOriginal) !== JSON.stringify(state.caseWorking);
        rxMarkup(root, `<div class="pane-head"><div><h2>রোগীর জমা দেওয়া রোগিলিপি</h2><p>নতুন রোগিলিপি নয়—শুধু জমা দেওয়া তথ্য দেখা ও ঐচ্ছিক এডিট।</p></div><span class="pill ${amended ? 'gold' : ''}">${amended ? 'সংশোধিত সংস্করণ' : 'মূল তথ্য অক্ষত'}</span></div>
    <div class="card green"><div class="action-row" style="justify-content:space-between"><strong>${safe(item.patientName || 'নাম নেই')} · ${safe(item.patientId || 'আইডি নেই')}</strong><span class="pill">${readonly ? 'চূড়ান্ত রেকর্ড' : editingCase ? 'এডিট চলছে' : 'শুধু দেখা'}</span></div><p class="tiny muted" style="margin:5px 0 0">চিকিৎসক এডিট না করলে রোগীর জমা দেওয়া তথ্য হুবহু থাকবে।</p></div>
    ${editingCase && !readonly ? `<div class="card"><div class="section-title">রোগিলিপির তথ্য সংশোধন</div><div class="fields">${CASE_FIELDS.map(([key, label]) => `<label class="field ${['complaints', 'onset', 'location', 'modalities', 'concomitants', 'generals', 'history', 'tests', 'doctorNote'].includes(key) ? 'span2' : ''}">${safe(label)}${['complaints', 'onset', 'location', 'modalities', 'concomitants', 'generals', 'history', 'tests', 'doctorNote'].includes(key) ? `<textarea data-case-field="${key}" rows="2">${safe(item[key])}</textarea>` : `<input data-case-field="${key}" value="${safe(item[key])}" ${key === 'patientId' ? 'readonly' : ''}>`}</label>`).join('')}</div></div><div class="action-row"><button class="button button-green" data-action="caseDone">সংশোধন শেষ</button><button class="button button-line" data-action="caseRevert">রোগীর মূল তথ্য ফিরিয়ে আনুন</button></div>` :
            `<div class="card"><div class="case-grid">${CASE_FIELDS.filter(([key]) => item[key]).map(([key, label]) => `<div class="case-item ${['complaints', 'onset', 'location', 'modalities', 'concomitants', 'generals', 'history', 'tests', 'doctorNote'].includes(key) ? 'full' : ''}"><label>${safe(label)}</label><strong>${safe(item[key])}</strong></div>`).join('')}</div></div><div class="action-row">${readonly ? '' : `<button class="button button-green" data-action="caseEdit">✎ রোগিলিপি এডিট করুন</button>`}<button class="button button-line" data-action="showOriginal">মূল জমা দেওয়া তথ্য</button><button class="button button-light" data-tab="rx">প্রেসক্রিপশন লিখুন →</button></div>`}
    <div class="notice-line" style="margin-top:13px">ডাক্তার সংশোধিত উত্তর Save করলে সেটিই বর্তমান রোগীলিপিতে দেখাবে। পরিবর্তনের সীমিত Audit Log এই ব্রাউজারে থাকবে।</div>${caseLibraryHtml()}`);
    }
    function medSelect(id, key, value, opts, label) { return `<label class="field">${label}${selection(key, value, opts, 'নির্বাচন করুন', `data-med-id="${safe(id)}"`)}</label>`; }
    function medInput(id, key, value, label, placeholder = '', tag = 'input') { return `<label class="field">${label}${tag === 'textarea' ? `<textarea rows="2" data-med-id="${safe(id)}" data-med-field="${key}" placeholder="${safe(placeholder)}">${safe(value)}</textarea>` : `<input data-med-id="${safe(id)}" data-med-field="${key}" value="${safe(value)}" placeholder="${safe(placeholder)}">`}</label>`; }
    function renderMedCard(m, index) {
        const readonly = Boolean(m.entrySaved);
        const typeName = TYPES.find(t => t.id === m.type)?.name || 'বড়ি';
        const qtyOptions = m.type === 'lm' ? LM_AMOUNTS : m.type === 'liquid' ? LIQUID : PILLS;
        const pows = m.type === 'lm' ? LM_POWERS : COMMON_POWERS;
        const rulesForType = rules.filter(rule => rule.type === m.type);
        const fav = favorites.includes(m.name);
        const reviewBlock = false ? `<div class="card soft" style="margin:0"><div class="section-title">আগের ওষুধের পর্যালোচনা</div><div class="med-status">${[['continue', 'চলবে'], ['change', 'পরিবর্তন'], ['stop', 'বন্ধ']].map(([value, label]) => `<button type="button" data-action="reviewMed" data-id="${safe(m.id)}" data-value="${value}" class="${m.review === value ? 'selected' : ''}" ${readonly ? 'disabled' : ''}>${label}</button>`).join('')}</div>${m.review === 'pending' ? '<small class="muted">একটি অপশন নির্বাচন না করলে নতুন প্রেসক্রিপশনে আসবে না।</small>' : ''}</div>` : '';
        return `<article class="med-card"><div class="med-header"><span class="pill">${bn(index + 1)} · ${safe(typeName)}</span><div class="med-header-actions"><button type="button" class="icon-button" data-action="moveUp" data-id="${safe(m.id)}" aria-label="উপরে নিন" ${readonly ? 'disabled' : ''}>↑</button><button type="button" class="icon-button" data-action="moveDown" data-id="${safe(m.id)}" aria-label="নিচে নিন" ${readonly ? 'disabled' : ''}>↓</button><button type="button" class="icon-button" data-action="removeMed" data-id="${safe(m.id)}" aria-label="বাদ দিন" ${readonly ? 'disabled' : ''}>×</button></div></div>
    <div class="med-body">${reviewBlock}<div class="med-grid"><label class="field span2">ওষুধের নাম<div class="medicine-search"><input autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="remedy-results-${safe(m.id)}" data-med-id="${safe(m.id)}" data-med-field="name" value="${safe(m.name)}" placeholder="ওষুধের নাম লিখুন বা সার্চ করুন" ${readonly ? 'disabled' : ''}><button class="button button-light" type="button" data-action="toggleMedicineSearch" data-id="${safe(m.id)}" ${readonly ? 'disabled' : ''} aria-label="ওষুধের তালিকা খুলুন">⌕</button><button class="button button-light" type="button" data-action="favorite" data-id="${safe(m.id)}" ${readonly ? 'disabled' : ''} title="Favorite">${fav ? '★' : '☆'}</button><div class="remedy-results" id="remedy-results-${safe(m.id)}" role="listbox" hidden></div></div><small class="search-hint">সার্চ তালিকায় ${bn(REMEDIES.length)}টি ওষুধ · নিজের নামও লিখতে পারবেন</small></label>
      ${medSelect(m.id, 'potency', m.potency, pows, 'পাওয়ার / পটেন্সি')}
      ${medSelect(m.id, 'qty', m.qty, qtyOptions, m.type === 'lm' ? 'প্রতি মাত্রার পরিমাণ' : m.type === 'liquid' ? 'ফোঁটার পরিমাণ' : 'বড়ির পরিমাণ')}
      ${m.potency === 'Others' ? medInput(m.id, 'potencyOther', m.potencyOther, 'অন্য পাওয়ার লিখুন', 'নিজে লিখুন') : ''}
      ${m.qty === 'Others' ? medInput(m.id, 'qtyOther', m.qtyOther, 'অন্য পরিমাণ লিখুন', 'নিজে লিখুন') : ''}
    </div>
    ${m.type === 'lm' ? `<div class="card soft" style="margin:0"><div class="section-title">LM — সময় ও সেবনবিধি</div><div class="med-grid">${medSelect(m.id, 'interval', m.interval, LM_INTERVALS, 'কতক্ষণ পরপর')}
      <label class="field">সকালে${selection('morning', m.morning, ['1', '2', '3'], 'বার', `data-med-id="${safe(m.id)}"`)}</label>
      <label class="field">দুপুরে${selection('noon', m.noon, ['1', '2', '3'], 'বার', `data-med-id="${safe(m.id)}"`)}</label>
      <label class="field">রাতে${selection('night', m.night, ['1', '2', '3'], 'বার', `data-med-id="${safe(m.id)}"`)}</label></div>
      <div class="fixed-rule" style="margin-top:11px">✓ ১০ ঝাঁকি দিয়ে সেবন <small style="display:block;font-weight:400">LM-এর জন্য ফিক্সড নির্দেশনা — চিকিৎসক চূড়ান্ত করার আগে যাচাই করবেন।</small></div>
      <small class="tiny muted">ঘণ্টার বিরতি এবং সকাল–দুপুর–রাতের সময়সূচি প্রয়োজনমতো একসঙ্গে লিখতে পারবেন। রোগীর জন্য নির্দিষ্ট সময় চিকিৎসক যাচাই করবেন।</small></div>` :
            `<div class="med-grid">${medSelect(m.id, 'frequency', m.frequency, GENERAL_FREQUENCY, 'কখন / কতবার')}${medSelect(m.id, 'method', m.method, m.type === 'liquid' ? ['সরাসরি সেবন', 'পানিতে মিশিয়ে সেবন'] : ['মুখে রেখে সেবন', 'পানিতে গুলিয়ে সেবন'], 'সেবনের পদ্ধতি')}</div>`}
    <div class="med-grid">${medSelect(m.id, 'meal', m.meal, MEALS, 'খাবারের সঙ্গে সম্পর্ক')}${medSelect(m.id, 'duration', m.duration, [...DURATION_OPTIONS, 'Others'], 'কত দিন খাবে')}${m.duration === 'Others' ? medInput(m.id, 'durationOther', m.durationOther, 'অন্য মেয়াদ লিখুন', 'যেমন: ৪৫ দিন') : ''}</div>
    ${medInput(m.id, 'other', m.other, 'Others — বিশেষ নির্দেশনা', 'চিকিৎসকের নিজের লেখা নিয়ম', 'textarea')}
    <div class="rule-bar"><span class="section-title" style="margin:0">My Saved Rules — নিজের নিয়ম লিখে রাখুন</span>
      <label class="field">আগে সেভ করা নিয়ম<select data-apply-rule="${safe(m.id)}" aria-label="সংরক্ষিত নিয়ম" ${readonly ? 'disabled' : ''}><option value="">সংরক্ষিত নিয়ম বেছে নিন</option>${rulesForType.map(rule => `<option value="${safe(rule.id)}">${safe(rule.label)}</option>`).join('')}</select></label>
      <label class="field">নতুন নিয়মের নাম<input data-rule-input="name" data-med-id="${safe(m.id)}" value="${safe(ruleDrafts[m.id]?.name || '')}" placeholder="যেমন: আমার LM নিয়ম" ${readonly ? 'disabled' : ''}></label>
      <label class="field">নতুন নিয়মটি লিখুন<textarea data-rule-input="text" data-med-id="${safe(m.id)}" rows="3" placeholder="যেভাবে সেবন করতে হবে লিখুন..." ${readonly ? 'disabled' : ''}>${safe(ruleDrafts[m.id]?.text || '')}</textarea></label>
      <div class="rule-save"><span class="tiny muted">সেভ করলে এই নিয়ম বর্তমান ওষুধে যুক্ত হবে এবং পরেও ব্যবহার করা যাবে।</span><button class="button button-small button-line" type="button" data-action="manageRules">⚙ পুরোনো নিয়ম এডিট</button><button class="button button-small button-green" type="button" data-action="saveRule" data-id="${safe(m.id)}" ${readonly ? 'disabled' : ''}>＋ লিখে সেভ করুন</button></div></div>
    </div></article>`;
    }
    function prescriptionPatientRows(p, copyable = false) {
        return `<div class="rx-two-line-identity" aria-label="রোগীর পরিচয়"><div class="rx-two-line-row"><span><b>নাম:</b> ${safe(p.patientName || '—')}</span><span title="পুরোনো ID: ${safe(p.patientId || '')}"><b>Smart ID:</b> ${safe(smartAlias(p.patientId) || p.patientId || '—')} ${copyable && smartAlias(p.patientId) ? `<button type="button" class="v1024-id-copy" data-action="copySmartId" data-id="${safe(smartAlias(p.patientId))}" aria-label="Smart ID কপি করুন">⧉ Copy</button>` : ''}</span><span><b>বয়স:</b> ${safe(p.age || '—')}</span><span><b>মোবাইল:</b> ${safe(p.phone || p.contact?.split(' · ')[0] || '—')}</span></div><div class="rx-two-line-row"><span><b>উচ্চতা:</b> ${safe(p.height || '—')}</span><span><b>ওজন:</b> ${safe(p.weight ? `${p.weight} কেজি` : '—')}</span><span><b>ঠিকানা:</b> ${safe(p.address || '—')}</span></div></div>`;
    }
    function patientIdentityHtml() {
        const p = state.caseWorking || blankCase();
        if (p.patientId)
            try {
                smartSearch?.ensure([p.patientId]);
            }
            catch (err) {
                console.warn('Short ID unavailable', err);
            }
        return `<section class="rx-patient-sticky card green"><div class="rx-patient-head"><div><small>বর্তমান রোগী</small><strong>রোগীর পরিচয়</strong></div><button class="button button-small button-line" data-action="editCompleteCase">✎ সম্পূর্ণ রোগীলিপি Edit</button></div>${prescriptionPatientRows(p, true)}</section>`;
    }
    function currentMaster() { return state.caseWorking?.patientId ? window.RogilipiMaster?.get(state.caseWorking.patientId) : null; }
    function completeCaseHtml(record, fallback) { return window.RogilipiClinicalDisplay?.htmlSections(record, fallback) || ''; }
    function completeCaseSections() { return window.RogilipiClinicalDisplay?.sections(currentMaster(), state.caseWorking || blankCase()) || []; }
    function compactCaseSectionsHtml() {
        const sections = completeCaseSections();
        if (!sections.length) {
            const master = currentMaster(), p = state.caseWorking || blankCase();
            return completeCaseHtml(master, p) || `<p class="tiny muted">এখনো পূর্ণাঙ্গ রোগীলিপি জমা হয়নি।</p>`;
        }
        return sections.map((section, i) => `<details class="rx-compact-section" data-case-summary="${i}" ${rxCaseExpanded.has(i) ? 'open' : ''}><summary><span>${safe(section.title)}</span><small>${bn(section.rows.length)}টি উত্তর</small><span class="rx-caret" aria-hidden="true">⌄</span></summary><div class="rx-compact-rows">${section.rows.map(row => `<div class="rx-compact-row"><b>${safe(row.label || 'বিবরণ')}</b><span>${safe(row.value)}</span></div>`).join('')}<button type="button" class="rx-compact-copy" data-action="copyCaseSection" data-index="${i}">▣ এই বিভাগ কপি</button></div></details>`).join('');
    }
    function repertoryCandidateInboxHtml() {
        if (!repertoryCandidateInbox.length || repertoryCandidatePatientId !== String(state.caseWorking?.patientId || ''))
            return '';
        return `<section class="rx-repertory-candidate-inbox" style="border:1px solid #cfe3d3;border-radius:12px;background:#f5faf5;padding:12px;margin:10px 0"><div class="section-title">📚 Repertory থেকে আসা Remedy Candidates</div><small class="muted">শুধু ঐতিহাসিক বইয়ের নাম; চিকিৎসক যাচাই করবেন।</small><label class="field">Draft Medicine Mode<select data-repertory-candidate-mode><option value="pill" ${repertoryCandidateMode === 'pill' ? 'selected' : ''}>Bori</option><option value="liquid" ${repertoryCandidateMode === 'liquid' ? 'selected' : ''}>Liquid</option><option value="lm" ${repertoryCandidateMode === 'lm' ? 'selected' : ''}>LM</option></select></label>${repertoryCandidateInbox.map((row, index) => { const added = draftMeds().some(m => String(m.name || '').trim().toLowerCase() === row.remedy.trim().toLowerCase()); return `<article class="rx-repertory-candidate" style="border:1px solid #dce9de;border-radius:9px;background:#fff;padding:10px;margin:8px 0"><strong>${safe(row.remedy)}</strong><small>${safe(row.sourceBookTitle)} · ${safe(row.sourceAuthor)} · ${safe(row.sourceEdition)}</small>${row.matchedRubrics.length ? `<small>Rubric: ${row.matchedRubrics.map(safe).join(' · ')}</small>` : ''}${row.evidence.slice(0, 3).map(e => `<small>${safe(e.book)} · ${safe(e.edition)} · p.${safe(e.page)}: ${safe(e.quote)}</small>`).join('')}<button type="button" class="button button-small ${added ? 'button-line' : 'button-green'}" data-action="addRepertoryCandidate" data-index="${index}" ${added ? 'disabled' : ''}>${added ? '✓ Draft-এ যোগ হয়েছে' : '＋ Remedy নাম Draft-এ যোগ করুন'}</button></article>`; }).join('')}</section>`;
    }
    function prescriptionCasePanelHtml() {
        const master = currentMaster(), p = state.caseWorking || blankCase();
        const visits = master?.visits || [];
        const past = visits.map((v, i) => `<details class="rx-case-visit"><summary>ভিজিট ${bn(i + 1)} · ${safe(v.date || 'তারিখ নেই')} · ${safe(v.complaints || '')}</summary><div class="rx-clinical-complete">${completeCaseHtml({ ...master, labels: v.labels || master.labels, current: v.snapshot }, p)}</div></details>`).join('');
        return `<details class="card rx-complete-case rx-smart-case-panel" ${rxCasePanelOpen ? 'open' : ''}><summary><strong>সম্পূর্ণ কেস টেকিং</strong></summary><div class="rx-complete-case-body">
 
 <div class="action-row rx-compact-case-tools"><button type="button" class="button button-small button-green" data-action="editCompleteCase">✎ সম্পূর্ণ রোগীলিপি Edit</button><button type="button" class="button button-small button-line" data-action="openAllCase">সব খুলুন</button><button type="button" class="button button-small button-line" data-action="closeAllCase">সব বন্ধ করুন</button></div>
 <div class="rx-compact-clinical">${compactCaseSectionsHtml()}</div>
 ${master ? `<details class="rx-case-prior"><summary>পূর্বের ভিজিটসমূহ (${bn(visits.length)})</summary>${past || '<p>পুরোনো ভিজিট নেই।</p>'}</details>` : ''}
 <details class="v10-report-panel"><summary>📎 রোগীর রিপোর্ট ও সংযুক্তি — Upload, Preview, Delete ও Restore</summary>
 <div class="rx-report-actions"><button type="button" class="button button-small button-green" data-action="uploadRxReport" ${!master ? 'disabled' : ''}>＋ রিপোর্ট / ছবি / PDF আপলোড</button><small>ছবি অথবা PDF · আগের আপলোড নিয়ম অক্ষত</small></div>
 <div id="v10ReportAttachmentsRx">${master ? 'রিপোর্ট দেখা হচ্ছে…' : 'রিপোর্ট আপলোডের আগে রোগীলিপি Submit করুন।'}</div>
 </details></div></details>`;
    }
    function treatmentStatusSelect(m) { const current = m.treatmentStatus || 'active'; return `<label class="field rx-status-field">ওষুধের বর্তমান অবস্থা<select data-treatment-status="${safe(m.id)}">${Object.entries(window.RogilipiPrescriptionRecords.STATUSES).map(([key, label]) => `<option value="${key}" ${current === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label>`; }
    function treatmentHistoryHtml() {
        const entries = (state.treatmentEntries || []).slice().sort((a, b) => String(b.finalizedAt || b.date).localeCompare(String(a.finalizedAt || a.date)));
        if (!entries.length)
            return `<section class="card soft rx-treatment-history"><div class="section-title">তারিখ অনুযায়ী চিকিৎসার রেকর্ড</div><p class="tiny muted">প্রথম চিকিৎসা Finalize হলে এই একই রোগীর Prescription Page-এ যুক্ত হবে।</p></section>`;
        const live = entries.filter(e => !e.deletedAt), trash = entries.filter(e => e.deletedAt);
        const rows = live.map((entry, index) => {
            const meds = treatmentMeds(entry);
            const editing = editingFinalEntryId === entry.id;
            const medRows = meds.map(m => `<div class="rx-immutable-med"><div class="rx-immutable-med-main"><strong>${safe(m.name || 'ওষুধের নাম নেই')} ${safe(powerText(m) || '')}</strong><small>${safe(TYPES.find(t => t.id === m.type)?.name || '')} · ${safe(doseText(m))}</small><small>চিকিৎসার তারিখ: ${safe(displayDate(m.addedAt || entry.date))} · <b>${safe(window.RogilipiPrescriptionRecords.STATUSES[m.treatmentStatus || 'active'] || 'চলমান')}</b></small></div>${treatmentStatusSelect(m)}</div>`).join('');
            return `<details class="rx-treatment-entry" data-treatment-entry="${safe(entry.id)}" ${index === 0 || editing ? 'open' : ''}><summary><span><strong>${safe(displayDate(entry.date || entry.finalizedAt))}</strong><small>${bn(meds.length)}টি ওষুধ · ${safe(entry.doctor?.name || 'চিকিৎসক')}</small></span><span class="pill">Finalized</span></summary><div class="rx-treatment-body">${editing ? finalizedEditorHtml(entry, meds) : `${medRows || '<p class="tiny muted">এই চিকিৎসায় শুধু পরামর্শ/Follow-up আছে।</p>'}${entry.advice ? `<p class="rx-entry-note"><b>পরামর্শ:</b> ${safe(entry.advice)}</p>` : ''}${entry.followUp ? `<p class="rx-entry-note"><b>Follow-up:</b> ${safe(entry.followUp)}</p>` : ''}<div class="rx-entry-actions"><button class="button button-small button-line" data-action="editFinalCorrection" data-id="${safe(entry.id)}">✎ Edit / সংশোধন</button><button class="button button-small button-danger" data-action="deleteTreatmentEntry" data-id="${safe(entry.id)}">Delete → Trash</button></div>`}</div></details>`;
        }).join('');
        const trashHtml = trash.length ? `<details class="card soft"><summary>Prescription Trash · ${bn(trash.length)}টি</summary>${trash.map(e => `<div class="history-item"><div><strong>${safe(displayDate(e.date || e.finalizedAt))}</strong><small>${bn(treatmentMeds(e).length)}টি ওষুধ · Trash-এ: ${safe(displayDate(e.deletedAt))}</small></div><button class="button button-small button-line" data-action="restoreTreatmentEntry" data-id="${safe(e.id)}">Restore</button></div>`).join('')}</details>` : '';
        return `<section class="card soft rx-treatment-history"><div class="section-title">চিকিৎসার রেকর্ড · ${bn(live.length)}টি</div>${rows}${trashHtml}</section>`;
    }
    function rxAutoMedicineFacts() {
        const output = [];
        const record = state.caseWorking || {};
        const sections = completeCaseSections();
        const skipSection = /AI Follow-up|Follow-up কথোপকথন|Repertorization|সংযুক্ত রিপোর্ট/;
        const skipLabel = /(?:রোগীর নাম|রোগী আইডি|মোবাইল|ঠিকানা|বয়স|বয়স|Patient ID|ফোন|ইমেইল|ওজন|উচ্চতা|লিঙ্গ|ভিজিটের তারিখ|BMI)/i;
        for (const section of sections) {
            if (skipSection.test(section.title || ''))
                continue;
            for (const row of section.rows || []) {
                const label = String(row.label || ''), value = String(row.value || '');
                if (!value || skipLabel.test(label))
                    continue;
                output.push({ field: row.field || 'full-case-answer', sectionKey: row.sectionKey || '', contextId: row.contextId || '', label, value, context: section.title?.includes(' · ') ? section.title.split(' · ')[0] : '' });
            }
        }
        if (!output.length)
            for (const [field, label] of [['complaints', 'প্রধান অভিযোগ'], ['onset', 'শুরু'], ['location', 'স্থান'], ['modalities', 'বাড়ে/কমে'], ['concomitants', 'সহযোগী লক্ষণ'], ['generals', 'সাধারণ লক্ষণ'], ['history', 'পূর্ব ইতিহাস']])
                if (record[field])
                    output.push({ field, label, value: String(record[field]) });
        if (record.doctorNote)
            output.push({ field: 'doctorNote', label: 'চিকিৎসকের পর্যবেক্ষণ', value: String(record.doctorNote) });
        return output;
    }
    let rxMasterCaseSignature = '', rxMasterOpen = false, rxMasterBusy = false, rxMasterRequest = 0, rxMasterError = '';
    function masterCaseSignature() { return JSON.stringify([state.caseWorking, completeCaseSections()]); }
    function rxAnalysisCurrent() { return rxAutoPatientId === String(state.caseWorking?.patientId || '') && rxMasterCaseSignature === masterCaseSignature(); }
    function clearRxAnalysis() { rxMasterRequest++; rxAutoAnalysis = null; rxAutoPatientId = ''; rxMasterCaseSignature = ''; rxMasterBusy = false; rxMasterOpen = false; rxMasterError = ''; }
    function rxAnalysisModel() {
        if (rxAutoPatientId && !rxAnalysisCurrent())
            clearRxAnalysis();
        const ready = Boolean(state.caseWorking?.patientId && currentMaster());
        const hasResult = Boolean(rxAutoAnalysis);
        const content = rxMasterBusy ? 'বিশ্লেষণ চলছে…' : rxMasterError ? safe(rxMasterError) : hasResult ? window.RogiMasterEngine.render(rxAutoAnalysis) : '';
        return { ready, open: rxMasterOpen, content, actions: Boolean(hasResult || rxMasterBusy || rxMasterError) };
    }
    function rxAutoAnalysisPanel() {
        const { ready, content, actions } = rxAnalysisModel();
        return `<section class="card soft master-analysis-panel"><button type="button" class="button button-green master-analyze" data-action="runRxAutoMedicine" aria-expanded="${rxMasterOpen}" aria-controls="rxAutoMedicineResults" ${ready ? '' : 'disabled'}>ANALYZE <span aria-hidden="true">${rxMasterOpen ? '⌃' : '⌄'}</span></button><div id="rxAutoMedicineResults" aria-live="polite" ${rxMasterOpen ? '' : 'hidden'}>${rxMasterOpen ? content : ''}${rxMasterOpen && actions ? `<div class="master-actions"><button type="button" class="button button-line" data-action="closeRxAnalysis">বন্ধ করুন</button><button type="button" class="button button-line" data-action="deleteRxAnalysis">ডিলিট</button></div>` : ''}</div></section>`;
    }
    function refreshRxAnalysis() { const slot = $('rlRxAnalysisSlot'); if (slot && window.RogilipiRxView) {
        window.RogilipiRxView.analysis(slot, rxAnalysisModel());
        return;
    } const panel = document.querySelector('.master-analysis-panel'); if (panel)
        panel.outerHTML = rxAutoAnalysisPanel(); }
    async function runRxAutoMedicine() {
        const patientId = String(state.caseWorking?.patientId || ''), signature = masterCaseSignature();
        if (!patientId || !currentMaster())
            return;
        if (rxAnalysisCurrent() && (rxAutoAnalysis || rxMasterBusy)) {
            rxMasterOpen = !rxMasterOpen;
            refreshRxAnalysis();
            return;
        }
        clearRxAnalysis();
        const request = rxMasterRequest;
        rxAutoPatientId = patientId;
        rxMasterCaseSignature = signature;
        rxMasterOpen = true;
        rxMasterBusy = true;
        refreshRxAnalysis();
        try {
            const report = await window.RogiMasterEngine.analyze(rxAutoMedicineFacts());
            if (request !== rxMasterRequest || !rxAnalysisCurrent())
                return;
            rxAutoAnalysis = report;
        }
        catch (err) {
            if (request !== rxMasterRequest || !rxAnalysisCurrent())
                return;
            rxMasterError = String(err.message || err);
        }
        finally {
            if (request === rxMasterRequest && rxAnalysisCurrent()) {
                rxMasterBusy = false;
                refreshRxAnalysis();
            }
        }
    }
    function renderRx() {
        const root = $('rxTab');
        const fresh = draftMeds();
        window.RogilipiRxView?.dispose($('rlRxAnalysisSlot'));
        const open = key => rxOpenSections.has(key) ? 'open' : '';
        rxMarkup(root, `${patientIdentityHtml()}
   <div class="rx-quick-actions"><button type="button" class="button button-line" data-action="uploadRxReport" ${!currentMaster() ? 'disabled' : ''}>＋ রিপোর্ট আপলোড</button><button type="button" class="button button-line" data-action="copyPatient">▣ প্রেসক্রিপশন কপি</button></div>
   ${prescriptionCasePanelHtml()}
   ${window.RogilipiRxView ? '<div id="rlRxAnalysisSlot" style="display:contents"></div>' : rxAutoAnalysisPanel()}

   <div class="pane-head"><div><h2>নতুন প্রেসক্রিপশন</h2></div><span class="pill">নতুন খসড়া ${bn(fresh.length)}টি</span></div>
   <details class="rx-main-accordion" data-rx-section="medicine" ${open('medicine')}><summary><strong>ওষুধ</strong><small>বড়ি · তরল · LM</small></summary><div class="rx-main-body">
             <div class="rx-smart-tabs" role="group" aria-label="ওষুধের ধরন">${TYPES.map(t => `<button type="button" data-action="switchMedicineMode" data-type="${t.id}" class="rx-smart-tab ${rxMedicineMode === t.id ? 'active' : ''}" aria-pressed="${rxMedicineMode === t.id}">${safe(t.symbol)} ${safe(t.name)} <small>${bn(fresh.filter(m => m.type === t.id).length)}/৭</small></button>`).join('')}</div>
       ${TYPES.filter(t => t.id === rxMedicineMode).map(t => {
            const meds = fresh.filter(m => m.type === t.id);
            return `<div class="rx-smart-mode"><div class="rx-smart-mode-head"><strong>${safe(t.name)} · ${bn(meds.length)} / ৭</strong></div>
       <div class="rx-smart-med-list">${meds.length ? meds.map((m, i) => rxMedicineEditorId === m.id ? `<div class="rx-medicine-editor" data-editor="${safe(m.id)}">${renderMedCard(m, i)}<div class="rx-medicine-editor-actions"><button class="button button-line" data-action="finishQuickMed">✓ সম্পন্ন</button><button class="button button-green" data-action="addAnotherMed" data-type="${t.id}">＋ সেভ ও পরের ওষুধ</button></div></div>` : `<div class="rx-smart-med-row"><span class="rx-smart-med-num">${bn(i + 1)}</span><div><strong>${safe(m.name || 'নতুন ওষুধের নাম লিখুন')} ${safe(powerText(m) || '')}</strong><small>${safe(doseText(m) || 'সেবনবিধি যোগ করতে Edit করুন')}</small></div><button type="button" class="rx-small-icon" data-action="editQuickMed" data-id="${safe(m.id)}" aria-label="ওষুধ Edit">✎</button><button type="button" class="rx-small-icon rx-small-delete" data-action="removeMed" data-id="${safe(m.id)}" aria-label="ওষুধ বাদ দিন">×</button></div>`).join('') : '<p class="tiny muted">এখনো কোনো ওষুধ যোগ হয়নি।</p>'}</div>
       <button type="button" class="rx-smart-add button button-line" data-action="addMed" data-type="${t.id}" ${meds.length >= 7 ? 'disabled' : ''}>＋ নতুন ${safe(t.name)} যোগ করুন</button></div>`;
        }).join('')}
   </div></details>
   <details class="rx-main-accordion" data-rx-section="advice" ${open('advice')}><summary><strong>পরামর্শ ও ফলোআপ</strong></summary><div class="rx-main-body">${window.RogilipiRxView?.advice ? '<div id="rlRxAdviceSlot" style="display:contents"></div>' : `<div class="fields"><label class="field span2">নতুন পরামর্শ<textarea data-rx-field="advice" rows="3" placeholder="চিকিৎসকের পরামর্শ লিখুন">${safe(state.advice)}</textarea></label><label class="field span2">কত দিন পর আসবে<select data-rx-field="followUpChoice"><option value="">নির্বাচন করুন</option>${FOLLOWUP_OPTIONS.map(value => `<option value="${safe(value)}" ${state.followUp === value ? 'selected' : ''}>${safe(value)}</option>`).join('')}<option value="Others" ${state.followUpMode === 'custom' || (state.followUp && !FOLLOWUP_OPTIONS.includes(state.followUp)) ? 'selected' : ''}>Others — নিজে লিখুন</option></select></label>${state.followUpMode === 'custom' || (state.followUp && !FOLLOWUP_OPTIONS.includes(state.followUp)) ? `<label class="field span2">অন্য ফলোআপ সময়<input data-rx-field="followUp" value="${safe(state.followUp)}" placeholder="যেমন: ৪৫ দিন পর"></label>` : ''}</div>`}</div></details>
       <details class="rx-main-accordion rx-share-panel" ${rxSharePanelOpen ? 'open' : ''}><summary><strong>Copy · PDF · Share</strong></summary><div class="rx-main-body">
      <div class="rx-share-title">✦ এক চাপেই Copy</div><div class="rx-share-grid"><button class="button button-line" data-action="copyPatient">▣ শুধু Prescription</button><button class="button button-line" data-action="copyCase">▣ সম্পূর্ণ রোগীলিপি</button><button class="button button-line" data-action="copyCombined">▣ Case + Prescription</button><button class="button button-line" data-action="copyMedicines">▣ শুধু ওষুধ ও নিয়ম</button></div>
      <div class="rx-share-title">↓ PDF Download</div><div class="rx-share-grid"><button class="button button-green" data-action="downloadPatientPdf">Patient Prescription PDF</button><button class="button button-green" data-action="downloadFullPdf">সম্পূর্ণ Case + Prescription PDF</button><button class="button button-line" data-action="downloadBothPdf">দুটি PDF-ই ডাউনলোড</button></div>
      <div class="rx-share-title">↗ Share / Print</div><div class="rx-share-grid"><button class="button button-line" data-action="sharePatientPdf">শুধু Prescription শেয়ার</button><button class="button button-line" data-action="shareFullPdf">সম্পূর্ণ কেস শেয়ার</button><button class="button button-line" data-action="shareBothPdf">দুটোই শেয়ার</button><button class="button button-line" data-action="print">প্রিন্ট</button></div>
    </div></details>
<div class="footer-editor rx-smart-sticky-actions"><span class="tiny muted" id="rxDraftStatus">● Draft Auto Save চালু</span><div class="action-row"><button class="button button-line" data-action="discardDraft">Draft বাতিল</button><button class="button button-green" data-action="save">✓ Draft সংরক্ষণ</button><button class="button button-gold" data-action="finalize">চূড়ান্ত করুন</button></div></div>
   <details class="rx-main-accordion" data-rx-section="history" ${open('history')}><summary><strong>চিকিৎসার ইতিহাস</strong></summary><div class="rx-main-body">${treatmentHistoryHtml()}</div></details>`);
        if (window.RogilipiRxView) {
            refreshRxAnalysis();
            const slot = $('rlRxAdviceSlot');
            if (slot)
                window.RogilipiRxView.advice(slot, { advice: state.advice, followUp: state.followUp, mode: state.followUpMode, options: FOLLOWUP_OPTIONS });
        }
        const patientId = state.caseWorking?.patientId;
        if (patientId && window.RogilipiV10Reports)
            void window.RogilipiV10Reports.render(patientId, 'v10ReportAttachmentsRx');
    }
    function renderHistory() {
        const masters = window.RogilipiMaster?.list() || [];
        primeSmartIds(masters);
        // Merge case-master and prescription records by stable original Patient ID, not name.
        // A case with no prescription is still discoverable in global search.
        const merged = new Map();
        for (const master of masters)
            merged.set(master.id, { key: master.id, master, rx: null });
        for (const rx of savedRecords) {
            const key = smartPatientKey(rx), item = merged.get(key) || { key, master: null, rx: null };
            item.rx = rx;
            merged.set(key, item);
        }
        const records = Array.from(merged.values()).map(item => {
            const p = item.master?.patient || item.rx?.caseWorking || {};
            const name = p.name || p.patientName || patientTitle(item.rx || {});
            const latest = item.master?.updatedAt || item.rx?.date || item.rx?.createdAt || '';
            const completed = item.master ? item.master.inbox === 'completed' : item.rx?.status === 'final';
            return { ...item, patient: p, name, latest, completed };
        });
        const filtered = records.filter(r => {
            if (patientStatusFilter === 'completed' && !r.completed)
                return false;
            if (patientStatusFilter === 'active' && r.completed)
                return false;
            return (smartSearch?.matchPatient(recordFilter, { ...r.patient, name: r.name }, r.key) ?? true) ||
                (r.rx?.id && smartSearch?.searchMatch(recordFilter, [r.rx.id]));
        }).sort((a, b) => patientSort === 'oldest' ? String(a.latest).localeCompare(String(b.latest)) : String(b.latest).localeCompare(String(a.latest)));
        const view = smartSearch.page(filtered, patientPage);
        patientPage = view.index;
        if (window.RogilipiRxView?.history) {
            window.RogilipiRxView.history($('historyTab'), { totalPatients: bn(merged.size), inboxHtml: v9InboxHtml(masters), open: patientSearchOpen, filter: recordFilter, status: patientStatusFilter, sort: patientSort, total: bn(view.total), rows: view.items.map(r => ({ key: r.key, name: String(r.name || r.key), short: smartAlias(r.key), age: String(r.patient?.age || 'বয়স নেই'), phone: String(r.patient?.phone || 'মোবাইল নেই'), address: String(r.patient?.address || 'ঠিকানা নেই'), completed: r.completed, date: displayDate(r.latest), medicineCount: r.rx ? bn(activeMeds(r.rx).length) : null, action: r.rx ? 'loadRecord' : 'v9OpenInbox', id: String(r.rx?.id || r.key) })), pagerHtml: searchPager('patient', view), deleted: deletedRecords.map(r => ({ id: String(r.id), title: patientTitle(r) })) });
            return;
        }
        rxMarkup($('historyTab'), `<div class="pane-head"><div><h2>রোগী খুঁজুন</h2><p>একজন রোগীর একটি স্থায়ী Prescription Page; সব তারিখের চিকিৎসা একই রেকর্ডে থাকবে।</p></div><span class="pill">${bn(merged.size)} জন রোগী</span></div>
 ${v9InboxHtml(masters)}
 <details class="card soft v10-search-accordion" id="patientSearchAccordion" ${patientSearchOpen ? 'open' : ''}><summary>⌕ রোগী খুঁজুন — নাম / Smart ID / পুরোনো ID / মোবাইল</summary><div class="v10-search-body"><label class="field">সব রোগীর রেকর্ডে খুঁজুন<input id="historySearch" type="search" value="${safe(recordFilter)}" placeholder="নাম / ID / মোবাইল / ঠিকানা" autocomplete="off"></label><div class="v1024-filters"><label class="field">অবস্থা<select id="patientStatusFilter"><option value="all" ${patientStatusFilter === 'all' ? 'selected' : ''}>সব রোগী</option><option value="active" ${patientStatusFilter === 'active' ? 'selected' : ''}>চলমান</option><option value="completed" ${patientStatusFilter === 'completed' ? 'selected' : ''}>সম্পন্ন</option></select></label><label class="field">সাজান<select id="patientSort"><option value="newest" ${patientSort === 'newest' ? 'selected' : ''}>সর্বশেষ আগে</option><option value="oldest" ${patientSort === 'oldest' ? 'selected' : ''}>পুরোনো আগে</option></select></label></div><div class="action-row" style="margin-top:11px"><button class="button button-small button-line" data-action="exportBackup">↓ ব্যাকআপ</button><button class="button button-small button-line" data-action="importBackup">↑ ব্যাকআপ আনুন</button></div><small class="v1024-result-summary">মোট ${bn(view.total)} জন মিলেছে · প্রতি পৃষ্ঠায় সর্বোচ্চ ১০ জন</small><div class="history-list">${view.items.length ? view.items.map(r => { const short = smartAlias(r.key); return `<div class="history-item"><div><strong>${safe(r.name || r.key)}</strong><small>${short ? `<b class="v1024-short-id">${safe(short)}</b> · ` : ''}${safe(r.patient?.age || 'বয়স নেই')} · ${safe(r.patient?.phone || 'মোবাইল নেই')} · ${safe(r.patient?.address || 'ঠিকানা নেই')}</small><small>${r.completed ? '✓ Completed' : '● চলমান'} · সর্বশেষ ${safe(displayDate(r.latest))}${r.rx ? ` · ${bn(activeMeds(r.rx).length)}টি ওষুধ` : ''}</small></div><div class="history-actions">${short ? `<button data-action="copySmartId" data-id="${safe(short)}" aria-label="Smart ID কপি">⧉ ID কপি</button>` : ''}<button data-action="${r.rx ? 'loadRecord' : 'v9OpenInbox'}" data-id="${safe(r.rx?.id || r.key)}">খুলুন</button></div></div>`; }).join('') : '<div class="empty"><strong>কোনো রোগী পাওয়া যায়নি</strong><small>নাম, ID বা মোবাইল দিয়ে আবার খুঁজুন।</small></div>'}</div>${searchPager('patient', view)}</div></details>
 ${deletedRecords.length ? `<details class="card soft" style="margin-top:14px"><summary>Recycle Bin — ${bn(deletedRecords.length)}টি</summary><div class="history-list">${deletedRecords.map(r => `<div class="history-item"><strong>${safe(patientTitle(r))}</strong><button data-action="restoreRx" data-id="${safe(r.id)}">↶ ফিরিয়ে আনুন</button></div>`).join('')}</div></details>` : ''}`);
    }
    function renderPreview() {
        const pr = currentProfile();
        const p = state.caseWorking || blankCase();
        $('pvDoctor').textContent = pr.name || 'চিকিৎসকের নাম';
        $('pvDegree').textContent = pr.degree || '';
        $('pvReg').textContent = pr.reg ? `রেজিঃ ${pr.reg}` : '';
        $('pvChamber').textContent = pr.chamber || 'হোমিওপ্যাথিক চেম্বার';
        $('pvAddress').textContent = pr.address || '';
        $('pvPhone').textContent = pr.phone || '';
        rxMarkup($('pvPatientRow'), prescriptionPatientRows(p));
        const complete = completeCaseHtml(currentMaster(), p);
        rxMarkup($('pvCase'), complete ? `<h3>সম্পূর্ণ রোগীলিপি — প্রশ্ন ও উত্তর</h3><div class="rx-clinical-complete">${complete}</div>` : '');
        const meds = activeMeds();
        if (window.RogilipiRxView)
            window.RogilipiRxView.medicines($('pvMedicine'), meds.map((m, i) => ({ serial: bn(m.serial || i + 1), name: [m.name, powerText(m)].filter(Boolean).join(' — ') || 'ওষুধের নাম লেখা হয়নি', type: TYPES.find(t => t.id === m.type)?.name || '', dose: doseText(m), date: m.addedAt ? displayDate(m.addedAt) : '', draft: !m.entrySaved })));
        else
            $('pvMedicine').innerHTML = meds.length ? meds.map((m, i) => `<div class="rx-med"><span class="rx-med-num">${bn(m.serial || i + 1)}</span><div><div class="rx-med-name">${safe([m.name, powerText(m)].filter(Boolean).join(' — ') || 'ওষুধের নাম লেখা হয়নি')} <small style="font-weight:400;color:#748678">(${safe(TYPES.find(t => t.id === m.type)?.name || '')})</small></div><div class="rx-med-instruction">${safe(doseText(m))}${m.addedAt ? ' · তারিখ: ' + safe(displayDate(m.addedAt)) : ''}${!m.entrySaved ? ' · [নতুন খসড়া]' : ''}</div></div></div>`).join('') : '<div class="empty" style="padding:18px;font-size:11px">নতুন ওষুধ যুক্ত করলে এখানে দেখা যাবে।</div>';
        const notes = [...(state.visitHistory || []), ...(state.treatmentEntries || []).filter(e => !e.deletedAt && (e.advice || e.followUp)).map(e => ({ at: e.date || e.finalizedAt, advice: e.advice, followUp: e.followUp }))];
        if (state.advice || state.followUp)
            notes.push({ at: today(), advice: state.advice, followUp: state.followUp, draft: true });
        if (window.RogilipiRxView)
            window.RogilipiRxView.notes($('pvAdvice'), notes.map((v, i) => ({ serial: bn(i + 1), date: displayDate(v.at), draft: Boolean(v.draft), advice: v.advice || '', followUp: v.followUp || '' })));
        else
            $('pvAdvice').innerHTML = notes.length ? `<h3>পরামর্শ ও ফলোআপ — ধারাবাহিক রেকর্ড</h3>${notes.map((v, i) => `<div class="sheet-case-row"><b>${bn(i + 1)}. ${safe(displayDate(v.at))}${v.draft ? ' (খসড়া)' : ''}</b><span>${v.advice ? 'পরামর্শ: ' + safe(v.advice) : ''}${v.advice && v.followUp ? ' · ' : ''}${v.followUp ? 'পরবর্তী সাক্ষাৎ: ' + safe(v.followUp) : ''}</span></div>`).join('')}` : '';
        $('pvSignature').textContent = pr.signature || pr.name || 'চিকিৎসকের স্বাক্ষর';
    }
    function renderTabs() { if (window.RogilipiRxView)
        window.RogilipiRxView.tabs(document.querySelector('.tabbar'), activeTab); for (const tab of ['case', 'rx', 'history']) {
        $(`${tab}Tab`).hidden = activeTab !== tab;
        document.querySelector(`[data-tab="${tab}"]`)?.classList.toggle('active', activeTab === tab);
    } }
    function v9InboxHtml(existing) {
        const all = existing || window.RogilipiMaster?.list() || [], trash = window.RogilipiMaster?.trashList() || [];
        const pending = all.filter(r => r.inbox !== 'completed'), completed = all.filter(r => r.inbox === 'completed');
        const newCount = pending.filter(r => r.inbox === 'new').length;
        const followCount = pending.filter(r => (r.visits || []).length > 1).length;
        const matching = completed.filter(r => smartSearch?.matchPatient(archiveFilter, r.patient, r.id) ?? true).sort((a, b) => archiveSort === 'oldest' ? String(a.updatedAt || '').localeCompare(String(b.updatedAt || '')) : String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
        const view = smartSearch.page(matching, archivePage);
        archivePage = view.index;
        const item = (r, done = false) => { const short = smartAlias(r.id); return `<div class="v9-inbox-item"><div><strong>${safe(r.patient?.name || r.id)}</strong><small>${short ? `<b class="v1024-short-id">${safe(short)}</b> · ` : ''}${safe(r.patient?.age || 'বয়স নেই')} · ${safe(r.patient?.phone || 'মোবাইল নেই')} · ${safe(r.patient?.address || 'ঠিকানা নেই')}</small><small>${safe(r.labels?.selected?.join(', ') || '')} · ${(r.visits || []).length}টি ভিজিট</small><span class="pill">${done ? 'Completed' : (r.visits || []).length > 1 ? 'Follow-up' : r.inbox === 'new' ? 'New Case' : 'Review / Draft'}</span></div><div class="v1024-inline-actions">${short ? `<button type="button" class="button button-small button-line" data-action="copySmartId" data-id="${safe(short)}" aria-label="Smart ID কপি">⧉ Copy</button>` : ''}<button type="button" class="button button-small ${!done && r.inbox === 'new' ? 'button-green' : 'button-line'}" data-action="v9OpenInbox" data-id="${safe(r.id)}">${done ? 'রোগীর রেকর্ড খুলুন' : 'কেস খুলুন'}</button></div></div>`; };
        return `<section class="card v9-inbox"><div class="section-title">📥 Doctor Case Inbox · ${bn(pending.length)}টি সক্রিয়</div><p class="tiny muted">নতুন ${bn(newCount)} · Follow-up ${bn(followCount)} · Draft/Review ${bn(pending.length - newCount)}। এটি এই ব্রাউজারের Inbox; Cloud Sync নয়।</p>${pending.length ? pending.slice(0, 60).map(r => item(r)).join('') : '<p class="tiny muted">সক্রিয় কেস নেই। নতুন Case বা Follow-up Submit হলে এখানে আসবে।</p>'}
 <details class="v10-completed-archive v10-search-accordion" id="completedSearchAccordion" ${archiveSearchOpen ? 'open' : ''}><summary>✓ Completed Archive · ${bn(completed.length)}টি <span aria-hidden="true">⌕</span></summary><div class="v10-search-body"><label class="field">শুধু Completed Case খুঁজুন<input id="archiveSearch" type="search" value="${safe(archiveFilter)}" placeholder="নাম / Smart ID / পুরোনো ID / মোবাইল / ঠিকানা" autocomplete="off"></label><label class="field">সাজান<select id="archiveSort"><option value="newest" ${archiveSort === 'newest' ? 'selected' : ''}>সর্বশেষ আগে</option><option value="oldest" ${archiveSort === 'oldest' ? 'selected' : ''}>পুরোনো আগে</option></select></label><small class="v1024-result-summary">মোট ${bn(view.total)} জন মিলেছে · প্রতি পৃষ্ঠায় সর্বোচ্চ ১০ জন</small><div id="archiveResults">${view.items.map(r => item(r, true)).join('') || '<p class="tiny muted">কোনো সম্পন্ন Case পাওয়া যায়নি।</p>'}</div>${searchPager('archive', view)}</div></details>
 ${trash.length ? `<details><summary>🗑 রোগীলিপি Recycle Bin (${trash.length})</summary>${trash.map(r => `<div class="v9-inbox-item"><span>${safe(r.patient?.name || r.id)} · ${safe(r.id)}</span><button class="button button-small button-line" type="button" data-action="v9RestoreMaster" data-id="${safe(r.id)}">Restore</button></div>`).join('')}</details>` : ''}</section>`;
    }
    function openV9Inbox(id) {
        const r = window.RogilipiMaster?.get(id);
        if (!r)
            return;
        const saved = savedRecords.find(x => x.caseWorking?.patientId === id);
        if (saved)
            state = normRx(saved);
        else if (state.caseWorking?.patientId !== id) {
            if (state.status === 'draft' && (state.caseWorking?.patientId || state.medicines.some(m => m.name)) && !confirm('আগের ড্রাফট সেভ করে এই রোগী খুলবেন?'))
                return;
            if (state.caseWorking?.patientId || state.medicines.some(m => m.name)) {
                if (!upsertRecord(true))
                    return;
            }
            state = blankRx();
        }
        state.status = 'draft';
        const doc = state.caseWorking?.doctorNote || '';
        state.caseWorking = normCase({ ...window.RogilipiMaster.caseForRx(r), doctorNote: doc });
        state.caseOriginal = clone(state.caseWorking);
        editingCase = false;
        activeTab = 'case';
        persist();
        renderAll();
        window.RogilipiMaster.markReviewed(id);
        toast('একই রোগীর চলমান রোগীলিপি খোলা হয়েছে।');
    }
    function v9QARows(r, viewSnapshot = null, visitId = '') {
        const c = viewSnapshot || r.current || {}, rows = [];
        const labels = r.labels?.questions || {};
        const show = (section, group, key, value) => {
            if (typeof value === 'object' && value !== null && !Array.isArray(value))
                return;
            const text = Array.isArray(value) ? value.join(', ') : String(value ?? '');
            const lookup = section === 'complaints' ? group + ':' + key : section + ':' + key;
            rows.push(`<div class="v9-qa-row" data-v9-qa-row data-visit-id="${safe(visitId)}" data-section="${safe(section)}" data-group="${safe(group)}" data-key="${safe(key)}"><label class="field"><strong>${safe(window.RogilipiClinicalDisplay?.cleanKey(labels[lookup] || key, rows.length + 1) || 'প্রশ্ন')}</strong><textarea rows="2" ${section === 'patient' && key === 'patientId' ? 'readonly aria-label="Patient ID পরিবর্তন করা যাবে না"' : ''}>${safe(text)}</textarea></label>${section === 'patient' && key === 'patientId' ? '<small>পরিচয় মেলানোর নিরাপত্তার জন্য Patient ID পরিবর্তন করা যায় না।</small>' : '<button type="button" class="button button-small button-line" data-action="v9SaveQA">✓ সংশোধন সেভ</button>'}</div>`);
        };
        for (const sec of ['patient', 'physical', 'menstrual', 'mental'])
            for (const [key, v] of Object.entries(c[sec] || {}))
                show(sec, '', key, v);
        for (const [group, answers] of Object.entries(c.complaints || {}))
            for (const [key, v] of Object.entries(answers || {}))
                show('complaints', group, key, v);
        for (const [key, v] of Object.entries(c.hybrid?.answers || {}))
            show('hybrid', '', key, v);
        return rows.join('') || '<p class="tiny muted">কোনো প্রশ্ন-উত্তর পাওয়া যায়নি।</p>';
    }
    function renderV9CaseReview() {
        const host = $('caseTab');
        const id = state.caseWorking?.patientId;
        if (!host || !id)
            return;
        const r = window.RogilipiMaster?.get(id);
        if (!r)
            return;
        const visitHtml = r.visits.map((v, i) => `<details class="v9-visit-entry"><summary>ভিজিট ${bn(i + 1)} · ${safe(v.date)} · ${safe(v.complaints || '')}</summary><button type="button" class="button button-danger button-small" data-action="v9DeleteVisit" data-id="${safe(v.id)}">এই ভিজিট মুছুন</button><p class="tiny muted">পুরোনো ভিজিটের মূল প্রশ্ন-উত্তর সংশোধন করুন:</p><div class="v9-qa-list">${v9QARows({ ...r, labels: v.labels || r.labels }, v.snapshot, v.id)}</div></details>`).join('');
        const trashHtml = r.removedVisits?.length ? `<details><summary>🗑 মুছে ফেলা ভিজিট (${r.removedVisits.length})</summary>${r.removedVisits.map(v => `<div class="v9-visit"><span>${safe(v.date)}</span><button type="button" data-action="v9RestoreVisit" data-id="${safe(v.id)}" class="button button-small button-line">Restore</button></div>`).join('')}</details>` : '';
        host.insertAdjacentHTML('afterbegin', `<section class="card v9-case-review"><div class="section-title">✦ চলমান রোগীলিপি — Original Q&A Edit</div><p class="tiny muted">এখানে সংশোধিত উত্তরই বর্তমান মূল উত্তর হবে। নিচের প্রতিটি প্রশ্ন ও উত্তর একসঙ্গে সম্পাদনা করুন। পুরোনো সংশোধনের Audit Log পেছনে থাকবে।</p><details><summary><strong>সব প্রশ্ন ও বর্তমান উত্তর দেখুন / Edit</strong></summary><div class="v9-qa-list">${v9QARows(r)}</div></details><details><summary><strong>একই রোগীলিপির সব ভিজিট (${r.visits.length})</strong></summary>${visitHtml}${trashHtml}</details><details open class="v10-report-panel"><summary>📎 সংযুক্ত রিপোর্ট — PDF/ছবি, Delete ও Restore</summary><div id="v10ReportAttachments">রিপোর্ট দেখা হচ্ছে…</div></details></section>`);
        if (window.RogilipiV10Reports)
            void window.RogilipiV10Reports.render(id);
    }
    function renderAll() { renderProfile(); renderCase(); renderV9CaseReview(); renderRx(); renderHistory(); renderTabs(); renderPreview(); }
    function newPrescription() { rxMedicineEditorId = null; rxMedicineMode = 'pill'; if (state.caseWorking?.patientName || state.caseWorking?.patientId || state.medicines.some(m => m.name)) {
        if (!savePatientRecord(true))
            return;
    } clearRepertoryCandidateInbox(); state = blankRx(); editingCase = false; editingMedId = null; activeTab = 'case'; persist(); renderAll(); toast('নতুন রোগীর ফাঁকা ফর্ম প্রস্তুত।'); }
    function makePatient() { if (!state.caseWorking) {
        state.caseWorking = blankCase();
        state.caseOriginal = blankCase();
    } editingCase = true; activeTab = 'case'; persist(); renderAll(); toast('নতুন রোগীর তথ্য লিখুন।'); }
    function upsertRecord(silent = false) { return savePatientRecord(silent); }
    function save() { if (upsertRecord()) {
        editingMedId = null;
        editingMedBefore = null;
        renderAll();
    } }
    function unlockForNewEntry() { state.status = 'draft'; }
    function setMedicineTreatmentStatus(id, status) { const med = state.medicines.find(m => m.id === id && m.entrySaved); if (!med)
        return; const changed = window.RogilipiPrescriptionRecords.setStatus(med, status, profile.name || 'চিকিৎসক'); if (!changed)
        return; upsertRecord(true); renderAll(); toast('ওষুধের বর্তমান অবস্থা আপডেট হয়েছে; মূল প্রেসক্রিপশন অপরিবর্তিত আছে।'); }
    function finalizedEditorHtml(entry, meds) {
        const fields = [['type', 'ওষুধের ধরন'], ['name', 'ওষুধের নাম'], ['potency', 'Potency'], ['potencyOther', 'অন্য Potency'], ['qty', 'পরিমাণ'], ['qtyOther', 'অন্য পরিমাণ'], ['interval', 'LM Interval'], ['frequency', 'কতবার'], ['morning', 'সকাল'], ['noon', 'দুপুর'], ['night', 'রাত'], ['meal', 'খাবারের সঙ্গে'], ['method', 'সেবনের পদ্ধতি'], ['duration', 'Duration'], ['durationOther', 'অন্য Duration'], ['other', 'বিশেষ নির্দেশনা']];
        return `<div class="rx-final-correction"><p class="tiny muted">এখানে শুধু ভুল তথ্য সংশোধন করুন; নতুন চিকিৎসা হলে নতুন তারিখের এন্ট্রি তৈরি করুন।</p>${meds.map((m, i) => `<section class="rx-final-med-edit"><h4>${bn(i + 1)}. ${safe(m.name || 'ওষুধ')}</h4><div class="fields">${fields.map(([key, label]) => `<label class="field ${key === 'other' ? 'span2' : ''}">${label}${key === 'type' ? `<select data-final-med-id="${safe(m.id)}" data-final-med-field="type">${TYPES.map(t => `<option value="${t.id}" ${t.id === m.type ? 'selected' : ''}>${safe(t.name)}</option>`).join('')}</select>` : key === 'other' ? `<textarea data-final-med-id="${safe(m.id)}" data-final-med-field="${key}" rows="2">${safe(m[key] || '')}</textarea>` : `<input data-final-med-id="${safe(m.id)}" data-final-med-field="${key}" value="${safe(m[key] || '')}">`}</label>`).join('')}</div></section>`).join('')}<div class="fields"><label class="field span2">এই চিকিৎসার পরামর্শ<textarea rows="2" data-final-entry-field="advice">${safe(entry.advice || '')}</textarea></label><label class="field span2">Follow-up<input data-final-entry-field="followUp" value="${safe(entry.followUp || '')}"></label></div><div class="action-row"><button type="button" class="button button-small button-green" data-action="saveFinalCorrection" data-id="${safe(entry.id)}">✓ সংশোধন সংরক্ষণ</button><button type="button" class="button button-small button-line" data-action="cancelFinalCorrection" data-id="${safe(entry.id)}">বাতিল</button></div></div>`;
    }
    function saveFinalizedCorrection(id) {
        const entry = (state.treatmentEntries || []).find(e => e.id === id && !e.deletedAt);
        if (!entry)
            return;
        const form = Array.from(document.querySelectorAll('.rx-treatment-entry')).find(el => el.dataset.treatmentEntry === id);
        if (!form)
            return;
        const before = clone(state);
        const snapshots = entry.medicineSnapshots || [];
        for (const field of form.querySelectorAll('[data-final-med-field]')) {
            const med = snapshots.find(m => m.id === field.dataset.finalMedId);
            if (!med)
                continue;
            const key = field.dataset.finalMedField;
            if (!['type', 'name', 'potency', 'potencyOther', 'qty', 'qtyOther', 'interval', 'frequency', 'morning', 'noon', 'night', 'meal', 'method', 'duration', 'durationOther', 'other'].includes(key))
                continue;
            med[key] = String(field.value || '').slice(0, key === 'other' ? 2000 : 300);
            if (key === 'type' && !['pill', 'liquid', 'lm'].includes(med[key])) {
                state = before;
                toast('ওষুধের ধরন সঠিক নয়।');
                return;
            }
            const main = state.medicines.find(m => m.id === med.id && m.treatmentEntryId === id);
            if (main)
                main[key] = med[key];
        }
        for (const field of form.querySelectorAll('[data-final-entry-field]')) {
            if (['advice', 'followUp'].includes(field.dataset.finalEntryField))
                entry[field.dataset.finalEntryField] = String(field.value || '').slice(0, 4000);
        }
        if (!entry.medicineSnapshots.every(m => String(m.name || '').trim())) {
            state = before;
            toast('ওষুধের নাম ফাঁকা রাখা যাবে না।');
            return;
        }
        if (!upsertRecord(true)) {
            state = before;
            persist();
            return;
        }
        editingFinalEntryId = null;
        renderAll();
        toast('Finalized Prescription-এর ভুল সংশোধন সংরক্ষিত হয়েছে।');
    }
    function deleteTreatmentEntry(id) { const entry = (state.treatmentEntries || []).find(e => e.id === id); if (!entry || entry.deletedAt)
        return; const moved = window.RogilipiPrescriptionRecords?.moveToTrash(entry, profile.name || 'Doctor'); if (!moved)
        return; if (!upsertRecord(true))
        return; editingFinalEntryId = null; renderAll(); toast('প্রেসক্রিপশন Trash-এ পাঠানো হয়েছে। চাইলে Restore করতে পারবেন।'); }
    function restoreTreatmentEntry(id) { const entry = (state.treatmentEntries || []).find(e => e.id === id && e.deletedAt); if (!entry)
        return; const restored = window.RogilipiPrescriptionRecords?.restoreFromTrash(entry); if (!restored)
        return; upsertRecord(true); renderAll(); toast('প্রেসক্রিপশন ফিরিয়ে আনা হয়েছে।'); }
    function removeRx(id) { toast('পুরো রোগীর রেকর্ড এক ক্লিকে মুছে ফেলা যাবে না। নির্দিষ্ট তারিখের চিকিৎসা এন্ট্রি চাইলে এখনই Trash-এ পাঠাতে পারবেন।'); }
    function restoreRx(id) { const rx = deletedRecords.find(r => r.id === id); if (!rx)
        return; savedRecords = [normRx(rx), ...savedRecords.filter(r => r.id !== id)]; deletedRecords = deletedRecords.filter(r => r.id !== id); write(K.records, savedRecords); write(K.trash, deletedRecords); renderHistory(); toast('প্রেসক্রিপশন ফিরিয়ে আনা হয়েছে।'); }
    function finalize() {
        // Intentionally no required-field or approval checklist. The prescriber can
        // correct a finalized entry afterwards; normal storage errors are still handled.
        approveFinalize();
    }
    function approveFinalize() {
        const before = clone(state);
        const entry = window.RogilipiPrescriptionRecords.createEntry(state, clone(profile));
        if (!entry) {
            toast('প্রেসক্রিপশন সংরক্ষণ করা যায়নি।');
            return;
        }
        state.status = 'draft';
        state.finalizedAt = null;
        state.approvalConfirmedAt = null;
        state.doctorSnapshot = null;
        if (!upsertRecord(true)) {
            state = before;
            persist();
            renderAll();
            return;
        }
        if (state.caseWorking?.patientId)
            try {
                window.RogilipiMaster?.markCompleted(state.caseWorking.patientId);
            }
            catch (err) {
                console.warn('Case inbox status update failed', err);
            }
        editingFinalEntryId = null;
        renderAll();
        toast('প্রেসক্রিপশন সংরক্ষিত হয়েছে · কেস Completed Archive-এ।');
    }
    function copyNew(id) { if (id && state.id !== id)
        loadRecord(id); editingMedId = null; activeTab = 'rx'; persist(); renderAll(); toast('একই রোগীর জন্য নতুন তারিখের চিকিৎসা এন্ট্রি প্রস্তুত। পুরোনো ওষুধ অপরিবর্তিত।'); }
    function loadRecord(id) { rxMedicineEditorId = null; rxMedicineMode = 'pill'; const found = savedRecords.find(r => r.id === id); if (!found)
        return; state = normRx(found); restoreRepertoryCandidateInbox(); editingCase = false; activeTab = 'rx'; persist(); renderAll(); editingMedId = null; toast('একই প্রেসক্রিপশন খোলা হয়েছে। নতুন ওষুধের ঘর খালি থাকবে।'); }
    function demoCase() { const caseData = normCase({ patientName: 'নমুনা রোগী', age: '৩৫ বছর', gender: 'মহিলা', patientId: 'DEMO-001', complaints: 'রোগীর প্রধান সমস্যার নমুনা বিবরণ', onset: 'সমস্যা শুরু ও স্থায়িত্বের নমুনা', location: 'সমস্যার স্থান ও ধরন', modalities: 'যে অবস্থায় সমস্যা বাড়ে বা কমে', concomitants: 'প্রধান সমস্যার সঙ্গে অন্য লক্ষণ', generals: 'ঘুম, ক্ষুধা ও তৃষ্ণার প্রাসঙ্গিক তথ্য', history: 'পূর্বের রোগের প্রয়োজনীয় ইতিহাস', tests: 'প্রযোজ্য পরীক্ষার সংক্ষিপ্ত তথ্য' }); state.caseOriginal = clone(caseData); state.caseWorking = clone(caseData); state.caseEditedAt = null; editingCase = false; persist(); renderCase(); renderPreview(); toast('পরীক্ষার জন্য নমুনা রোগিলিপি যুক্ত হয়েছে।'); }
    function importCase(data) { const items = Array.isArray(data) ? data : [data]; saveImportedCases(items.map(item => fromImportedCase(item, JSON.stringify(item, null, 2)))); }
    function modifyMed(id, action) { const pos = state.medicines.findIndex(m => m.id === id); if (pos < 0 || state.medicines[pos].entrySaved)
        return; if (action === 'removeMed')
        state.medicines.splice(pos, 1);
    else {
        const other = action === 'moveUp' ? pos - 1 : pos + 1;
        if (other < 0 || other >= state.medicines.length || state.medicines[other].entrySaved)
            return;
        [state.medicines[pos], state.medicines[other]] = [state.medicines[other], state.medicines[pos]];
    } persist(); renderRx(); renderPreview(); }
    function closeMedicineMenus(except = null) { document.querySelectorAll('.medicine-search').forEach(box => { if (box === except)
        return; const menu = box.querySelector('.remedy-results'); if (menu)
        menu.hidden = true; box.querySelector('input[data-med-field="name"]')?.setAttribute('aria-expanded', 'false'); }); }
    function showMedicineMenu(input) {
        const box = input?.closest('.medicine-search');
        if (!box || input.disabled)
            return;
        closeMedicineMenus(box);
        const menu = box.querySelector('.remedy-results');
        if (!menu)
            return;
        const query = input.value.trim().toLocaleLowerCase();
        const matched = REMEDIES.filter(name => name.toLocaleLowerCase().includes(query)).sort((a, b) => Number(favorites.includes(b)) - Number(favorites.includes(a)));
        const medId = input.dataset.medId;
        if (window.RogilipiRxView)
            window.RogilipiRxView.menu(menu, matched, favorites, medId, bn(matched.length), bn(REMEDIES.length));
        else
            menu.innerHTML = `<div class="remedy-count">${bn(matched.length)}টি মিলেছে · মোট ${bn(REMEDIES.length)}টি ওষুধ</div>${matched.length ? matched.map(name => `<button type="button" role="option" data-action="chooseMedicine" data-id="${safe(medId)}" data-name="${safe(name)}">${favorites.includes(name) ? '★ ' : ''}${safe(name)}</button>`).join('') : '<div class="remedy-empty">তালিকায় নেই—ওষুধের নাম নিজে লিখতে পারবেন।</div>'}`;
        menu.hidden = false;
        input.setAttribute('aria-expanded', 'true');
    }
    function validateInputChange(target) {
        if (target.dataset.manageRuleField) {
            const rule = rules.find(r => r.id === target.dataset.ruleId);
            if (rule) {
                if (target.dataset.manageRuleField === 'label')
                    rule.label = target.value;
                else {
                    rule.values = rule.values || {};
                    rule.values.other = target.value;
                }
                write(K.rules, rules);
            }
            return;
        }
        if (target.dataset.profileField) {
            profile[target.dataset.profileField] = target.value;
            write(K.profile, profile);
            renderPreview();
            return;
        }
        if (target.dataset.ruleInput) {
            const id = target.dataset.medId;
            if (!state.medicines.some(m => m.id === id && !m.entrySaved))
                return;
            ruleDrafts[id] = { ...(ruleDrafts[id] || {}), [target.dataset.ruleInput]: target.value };
            write(K.ruleDrafts, ruleDrafts);
            return;
        }
        if (target.dataset.caseField && editingCase) {
            state.caseWorking[target.dataset.caseField] = target.value;
            state.caseEditedAt = new Date().toISOString();
            persist();
            renderPreview();
            return;
        }
        if (target.dataset.rxField) {
            if (window.RogilipiRxView?.business)
                Object.assign(state, window.RogilipiRxView.business.followUpPatch(target.dataset.rxField, target.value));
            else if (target.dataset.rxField === 'followUpChoice') {
                state.followUpMode = target.value === 'Others' ? 'custom' : 'preset';
                state.followUp = target.value === 'Others' ? '' : target.value;
            }
            else {
                state[target.dataset.rxField] = target.value;
                if (target.dataset.rxField === 'followUp')
                    state.followUpMode = 'custom';
            }
            persist();
            renderPreview();
            return;
        }
        if (target.dataset.medField) {
            const med = state.medicines.find(m => m.id === target.dataset.medId);
            if (!med || med.entrySaved)
                return;
            let value = target.value;
            if (window.RogilipiRxView?.business)
                value = window.RogilipiRxView.business.normalizeMedicineField(target.dataset.medField, value);
            else if (['morning', 'noon', 'night'].includes(target.dataset.medField))
                value = value.replace(/[১২৩]/g, c => ({ '১': '1', '২': '2', '৩': '3' }[c]));
            med[target.dataset.medField] = value;
            if (med.review === 'continue')
                med.review = 'change';
            persist();
            renderPreview();
            return;
        }
        if (target.id === 'archiveSearch' || target.id === 'historySearch') {
            const field = target.id, caret = target.selectionStart;
            if (field === 'archiveSearch') {
                archiveFilter = target.value;
                archivePage = 0;
                archiveSearchOpen = true;
            }
            else {
                recordFilter = target.value;
                patientPage = 0;
                patientSearchOpen = true;
            }
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => { renderHistory(); const input = $(field); if (input) {
                input.focus();
                try {
                    input.setSelectionRange(caret, caret);
                }
                catch { }
            } }, 160);
            return;
        }
    }
    function inputChange(target) { validateInputChange(target); if (target.dataset.medField && target.tagName === 'SELECT')
        renderRx(); }
    function handleClick(btn) {
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        if (btn.dataset.tab) {
            activeTab = btn.dataset.tab;
            renderTabs();
            return;
        }
        if (!action)
            return;
        if (action === 'smartAI' || action === 'geminiHandoff') {
            const record = currentMaster(), legacy = state.caseWorking || {};
            const provider = action === 'geminiHandoff' ? 'gemini' : btn.dataset.provider;
            window.RogilipiRxView?.launchAI(provider, record, legacy, window.RogilipiClinicalDisplay?.sections(record, legacy) || []);
            return;
        }
        if (action === 'runRxAutoMedicine') {
            void runRxAutoMedicine();
            return;
        }
        if (action === 'closeRxAnalysis') {
            rxMasterOpen = false;
            refreshRxAnalysis();
            return;
        }
        if (action === 'deleteRxAnalysis') {
            if (window.confirm('এই বিশ্লেষণের ফলাফল মুছে ফেলবেন? রোগীর তথ্য ও প্রেসক্রিপশন থাকবে।')) {
                clearRxAnalysis();
                refreshRxAnalysis();
            }
            return;
        }
        if (action === 'profile') {
            $('profileDialog').showModal();
            return;
        }
        if (action === 'pasteCase') {
            $('casePasteDialog').showModal();
            return;
        }
        if (action === 'closePaste') {
            $('casePasteDialog').close();
            return;
        }
        if (action === 'importCasePaste') {
            importPastedCase();
            return;
        }
        if (action === 'loadCase') {
            loadSavedCase(id);
            return;
        }
        if (action === 'removeCase') {
            removeSavedCase(id);
            return;
        }
        if (action === 'manageRules') {
            renderRuleManager();
            $('rulesDialog').showModal();
            return;
        }
        if (action === 'closeRules') {
            $('rulesDialog').close();
            renderRx();
            return;
        }
        if (action === 'removeRule') {
            if (!confirm('নিয়মটি মুছে ফেলবেন? আগের প্রেসক্রিপশন বদলাবে না।'))
                return;
            rules = rules.filter(r => r.id !== id);
            write(K.rules, rules);
            renderRuleManager();
            renderRx();
            return;
        }
        if (action === 'copyText') {
            copyPrescriptionText();
            return;
        }
        if (action === 'copyPatient') {
            copyPlainText(plainPatientText(), 'রোগীর Prescription কপি হয়েছে।');
            return;
        }
        if (action === 'copyCase') {
            copyPlainText(plainCaseText(), 'সম্পূর্ণ রোগীলিপি কপি হয়েছে।');
            return;
        }
        if (action === 'copyCombined') {
            copyPlainText(plainPrescriptionText(), 'কেস ও Prescription কপি হয়েছে।');
            return;
        }
        if (action === 'copyMedicines') {
            copyPlainText(plainMedicineText(), 'ওষুধ ও সেবনবিধি কপি হয়েছে।');
            return;
        }
        if (action === 'copyCaseSection') {
            const section = completeCaseSections()[Number(btn.dataset.index)];
            if (section)
                copyPlainText([section.title, ...section.rows.map(row => `${row.label}: ${row.value}`)].join('\n'), 'নির্বাচিত বিভাগ কপি হয়েছে।');
            return;
        }
        if (action === 'openAllCase' || action === 'closeAllCase') {
            document.querySelectorAll('.rx-compact-clinical details').forEach(item => item.open = action === 'openAllCase');
            return;
        }
        if (action === 'switchMedicineMode') {
            rxMedicineMode = btn.dataset.type;
            rxMedicineEditorId = null;
            rxOpenSections.add('medicine');
            renderRx();
            return;
        }
        if (action === 'editQuickMed') {
            const med = state.medicines.find(m => m.id === id && !m.entrySaved);
            if (med) {
                rxMedicineMode = med.type;
                rxMedicineEditorId = id;
                renderRx();
            }
            return;
        }
        if (action === 'finishQuickMed') {
            rxMedicineEditorId = null;
            renderRx();
            renderPreview();
            return;
        }
        if (action === 'addAnotherMed') {
            const type = btn.dataset.type;
            const current = draftMeds().filter(m => m.type === type);
            if (current.length >= 7) {
                toast('এই Mode-এ সর্বোচ্চ ৭টি ওষুধ যোগ করা যাবে।');
                return;
            }
            const med = blankMed(type);
            state.medicines.push(med);
            rxMedicineMode = type;
            rxMedicineEditorId = med.id;
            persist();
            renderRx();
            renderPreview();
            return;
        }
        if (action === 'downloadPatientPdf') {
            downloadPdf('patient');
            return;
        }
        if (action === 'downloadFullPdf') {
            downloadPdf('full');
            return;
        }
        if (action === 'downloadBothPdf') {
            downloadBothPdf();
            return;
        }
        if (action === 'sharePatientPdf') {
            sharePdf('patient');
            return;
        }
        if (action === 'shareFullPdf') {
            sharePdf('full');
            return;
        }
        if (action === 'shareBothPdf') {
            shareBothPdf();
            return;
        }
        if (action === 'shareText') {
            sharePrescriptionText();
            return;
        }
        if (action === 'closeProfile') {
            $('profileDialog').close();
            return;
        }
        if (action === 'mobileEditor' || action === 'mobilePreview') {
            const preview = action === 'mobilePreview';
            $('mainLayout').classList.toggle('show-preview', preview);
            document.querySelectorAll('.mobile-preview-toggle button').forEach(b => b.classList.toggle('active', b === btn));
            return;
        }
        if (action === 'new') {
            newPrescription();
            return;
        }
        if (action === 'makePatient') {
            makePatient();
            return;
        }
        if (action === 'editCompleteCase') {
            const id = state.caseWorking?.patientId;
            if (!id || !window.RogilipiMaster?.get(id)) {
                activeTab = 'case';
                editingCase = true;
                renderAll();
                toast('জমা দেওয়া পূর্ণাঙ্গ Case Taking থাকলে এখানে সম্পাদনা করা যাবে।');
                return;
            }
            window.location.assign('../case/?editPatient=' + encodeURIComponent(id));
            return;
        }
        if (action === 'uploadRxReport') {
            $('rxReportUpload')?.click();
            return;
        }
        if (action === 'editFinalCorrection') {
            editingFinalEntryId = id;
            rxOpenSections.add('history');
            renderRx();
            return;
        }
        if (action === 'cancelFinalCorrection') {
            editingFinalEntryId = null;
            renderRx();
            return;
        }
        if (action === 'saveFinalCorrection') {
            saveFinalizedCorrection(id);
            return;
        }
        if (action === 'deleteTreatmentEntry') {
            deleteTreatmentEntry(id);
            return;
        }
        if (action === 'restoreTreatmentEntry') {
            restoreTreatmentEntry(id);
            return;
        }
        if (action === 'discardDraft') {
            if (!draftMeds().length && !state.advice && !state.followUp) {
                toast('বাতিল করার কোনো Draft নেই।');
                return;
            }
            if (!confirm('এই নতুন Draft ও তার অসমাপ্ত ওষুধের ঘর বাতিল করবেন? পুরোনো Finalized রেকর্ড অক্ষত থাকবে।'))
                return;
            state.medicines = state.medicines.filter(m => m.entrySaved);
            state.advice = '';
            state.followUp = '';
            state.followUpMode = '';
            persist();
            renderAll();
            toast('শুধু নতুন Draft বাতিল হয়েছে; পুরোনো রেকর্ড অক্ষত।');
            return;
        }
        if (action === 'removeRx') {
            removeRx(id);
            return;
        }
        if (action === 'restoreRx') {
            restoreRx(id);
            return;
        }
        if (action === 'save') {
            save();
            return;
        }
        if (action === 'finalize') {
            finalize();
            return;
        }
        if (action === 'approveFinalize') {
            approveFinalize();
            return;
        }
        if (action === 'demoCase') {
            demoCase();
            return;
        }
        if (action === 'importCase') {
            $('caseImport').click();
            return;
        }
        if (action === 'caseEdit') {
            editingCase = true;
            renderCase();
            renderRx();
            return;
        }
        if (action === 'v9OpenInbox') {
            openV9Inbox(id);
            return;
        }
        if (action === 'v9DeleteMaster') {
            const patient = window.RogilipiMaster?.get(id);
            if (!patient || !confirm((patient.patient?.name || id) + '-এর চলমান রোগীলিপি Recycle Bin-এ পাঠাবেন? প্রেসক্রিপশন আলাদাভাবে সংরক্ষিত থাকবে।'))
                return;
            try {
                window.RogilipiMaster.deletePatient(id);
                renderAll();
                toast('রোগীলিপি Recycle Bin-এ গেছে।');
            }
            catch (err) {
                toast(err.message);
            }
            return;
        }
        if (action === 'v9RestoreMaster') {
            try {
                window.RogilipiMaster.restorePatient(id);
                renderAll();
                toast('রোগীলিপি ফিরিয়ে আনা হয়েছে।');
            }
            catch (err) {
                toast(err.message);
            }
            return;
        }
        if (action === 'v9SaveQA') {
            const editor = btn.closest('[data-v9-qa-row]');
            const section = editor?.dataset.section, group = editor?.dataset.group || '', key = editor?.dataset.key, value = editor?.querySelector('textarea')?.value;
            const patientId = state.caseWorking?.patientId, visitId = editor?.dataset.visitId || '';
            if (!editor || !patientId || value === undefined)
                return;
            try {
                const r = visitId ? window.RogilipiMaster.editVisitAnswer(patientId, visitId, section, group, key, value) : window.RogilipiMaster.editAnswer(patientId, section, group, key, value);
                if (!r)
                    return;
                const existingNote = state.caseWorking?.doctorNote || '';
                state.caseWorking = normCase({ ...window.RogilipiMaster.caseForRx(r), doctorNote: existingNote });
                state.caseOriginal = clone(state.caseWorking);
                upsertRecord(true);
                renderAll();
                toast('সংশোধিত উত্তরই বর্তমান মূল উত্তর হয়েছে।');
            }
            catch (err) {
                toast('সংশোধন সেভ হয়নি: ' + err.message);
            }
            return;
        }
        if (action === 'v9DeleteVisit' || action === 'v9RestoreVisit') {
            const patientId = state.caseWorking?.patientId;
            if (!patientId || !confirm(action === 'v9DeleteVisit' ? 'এই পুরোনো ভিজিটটি Recycle Bin-এ রাখবেন? বর্তমান রোগীলিপি অক্ষত থাকবে।' : 'এই ভিজিট ফিরিয়ে আনবেন?'))
                return;
            try {
                if (action === 'v9DeleteVisit')
                    window.RogilipiMaster.deleteVisit(patientId, id);
                else
                    window.RogilipiMaster.restoreVisit(patientId, id);
                renderAll();
                toast('ভিজিট তালিকা আপডেট হয়েছে।');
            }
            catch (err) {
                toast(err.message);
            }
            return;
        }
        if (action === 'caseDone') {
            if (!state.caseOriginal)
                state.caseOriginal = clone(state.caseWorking);
            if (state.caseWorking?.patientId && window.RogilipiMaster?.get(state.caseWorking.patientId)) {
                window.RogilipiMaster.updateRxCase(state.caseWorking.patientId, state.caseWorking);
            }
            editingCase = false;
            state.caseOriginal = clone(state.caseWorking);
            persist();
            upsertRecord(true);
            renderAll();
            toast('সংশোধিত তথ্য বর্তমান রোগীলিপি ও Prescription Page-এ সংরক্ষিত হয়েছে।');
            return;
        }
        if (action === 'caseRevert') {
            if (!confirm('রোগীর মূল জমা দেওয়া তথ্য ফিরিয়ে আনবেন? বর্তমান ড্রাফটের সংশোধনগুলো হারাবে।'))
                return;
            state.caseWorking = clone(state.caseOriginal);
            state.caseEditedAt = null;
            editingCase = false;
            persist();
            renderCase();
            renderRx();
            renderPreview();
            return;
        }
        if (action === 'showOriginal') {
            const original = state.caseOriginal || {};
            const rows = CASE_FIELDS.filter(([key]) => original[key]).map(([key, label]) => `${label}: ${original[key]}`);
            alert('রোগীর মূল জমা দেওয়া তথ্য\n\n' + (original.rawText || rows.join('\n\n')));
            return;
        }
        if (action === 'addRepertoryCandidate') {
            addRepertoryCandidateToDraft(btn.dataset.index);
            return;
        }
        if (action === 'addMed') {
            const type = btn.dataset.type;
            if (!TYPES.some(t => t.id === type))
                return;
            rxOpenSections.add('medicine');
            rxMedicineMode = type;
            const count = draftMeds().filter(m => m.type === type).length;
            if (count >= 7) {
                toast('একটি নতুন চিকিৎসা এন্ট্রিতে এই Mode-এ সর্বোচ্চ ৭টি ওষুধ যোগ করা যাবে।');
                return;
            }
            const med = blankMed(type);
            state.medicines.push(med);
            rxMedicineEditorId = med.id;
            persist();
            renderRx();
            renderPreview();
            return;
        }
        if (action === 'toggleMedicineSearch') {
            const input = Array.from(document.querySelectorAll('input[data-med-field="name"]')).find(el => el.dataset.medId === id);
            const menu = input?.closest('.medicine-search')?.querySelector('.remedy-results');
            if (!input || !menu)
                return;
            if (menu.hidden)
                showMedicineMenu(input);
            else
                closeMedicineMenus();
            return;
        }
        if (action === 'chooseMedicine') {
            const med = state.medicines.find(m => m.id === id);
            if (!med || med.entrySaved)
                return;
            med.name = btn.dataset.name || '';
            if (med.review === 'continue')
                med.review = 'change';
            persist();
            renderRx();
            renderPreview();
            return;
        }
        if (['removeMed', 'moveUp', 'moveDown'].includes(action)) {
            if (action === 'removeMed' && rxMedicineEditorId === id)
                rxMedicineEditorId = null;
            modifyMed(id, action);
            return;
        }
        if (action === 'reviewMed') {
            const med = state.medicines.find(m => m.id === id);
            if (med && !med.entrySaved) {
                med.review = btn.dataset.value;
                persist();
                renderRx();
                renderPreview();
            }
            return;
        }
        if (action === 'favorite') {
            const med = state.medicines.find(m => m.id === id);
            if (!med?.name) {
                toast('আগে ওষুধের নাম লিখুন।');
                return;
            }
            favorites = favorites.includes(med.name) ? favorites.filter(n => n !== med.name) : [med.name, ...favorites];
            write(K.favorites, favorites);
            renderRx();
            toast('Favorite তালিকা আপডেট হয়েছে।');
            return;
        }
        if (action === 'saveRule') {
            const med = state.medicines.find(m => m.id === id);
            if (!med || med.entrySaved)
                return;
            const draft = ruleDrafts[id] || {};
            const text = String(draft.text || '').trim();
            const label = String(draft.name || '').trim() || text.slice(0, 40);
            if (!label) {
                toast('নিয়মের নাম বা নিয়মটি লিখে তারপর সেভ করুন।');
                return;
            }
            if (text)
                med.other = text;
            const values = Object.fromEntries(ADMIN_FIELDS.map(f => [f, med[f] || '']));
            rules.unshift({ id: uid(), type: med.type, label, values });
            write(K.rules, rules);
            delete ruleDrafts[id];
            write(K.ruleDrafts, ruleDrafts);
            persist();
            renderRx();
            renderPreview();
            toast('আপনার লেখা নিয়ম সেভ হয়েছে এবং বর্তমান ওষুধে যুক্ত হয়েছে।');
            return;
        }
        if (action === 'copyNew') {
            copyNew(id);
            return;
        }
        if (action === 'loadRecord') {
            loadRecord(id);
            return;
        }
        if (action === 'exportBackup') {
            exportBackup();
            return;
        }
        if (action === 'copySmartId') {
            if (/^RL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{7}$/.test(id || ''))
                void copyPlainText(id, 'Smart Patient ID কপি হয়েছে।');
            return;
        }
        if (['patientPrev', 'patientNext', 'archivePrev', 'archiveNext'].includes(action)) {
            if (action === 'patientPrev')
                patientPage = Math.max(0, patientPage - 1);
            if (action === 'patientNext')
                patientPage++;
            if (action === 'archivePrev')
                archivePage = Math.max(0, archivePage - 1);
            if (action === 'archiveNext')
                archivePage++;
            renderHistory();
            return;
        }
        if (action === 'importBackup') {
            $('backupImport').click();
            return;
        }
        if (action === 'print') {
            window.print();
            return;
        }
        if (action === 'downloadPdf') {
            downloadPdf();
            return;
        }
        if (action === 'share') {
            sharePdf();
            return;
        }
        if (action === 'shareApp') {
            shareAppLink();
            return;
        }
    }
    function exportBackup() { const bundle = { format: 'rogilipi-rx-v3', version: 4, exportedAt: new Date().toISOString(), profile, rules, favorites, cases: caseLibrary, records: savedRecords, draft: state, smartIds: smartSearch?.exportAliases() || {} }; const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `Rogilipi-Rx-Backup-${today()}.json`; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 2500); toast('ব্যাকআপ ডাউনলোড হচ্ছে। ফাইলটি ব্যক্তিগতভাবে নিরাপদে রাখুন।'); }
    function downloadName(kind = 'full') {
        const name = (state.caseWorking?.patientId || state.caseWorking?.patientName || 'Prescription').replace(/[^\p{L}\p{N}-]/gu, '-').slice(0, 50);
        return `Rogilipi-${kind === 'patient' ? 'Patient-Prescription' : 'Complete-Case-Prescription'}-${name}-${state.date || today()}.pdf`;
    }
    function latestPatientMeds() {
        const drafts = draftMeds().filter(m => m.name || m.potency || m.qty || m.other);
        if (drafts.length)
            return drafts;
        const latest = (state.treatmentEntries || []).filter(e => !e.deletedAt).slice().sort((a, b) => String(b.finalizedAt || b.date).localeCompare(String(a.finalizedAt || a.date)))[0];
        return latest ? treatmentMeds(latest).filter(m => m.name || m.potency || m.qty || m.other) : activeMeds();
    }
    function latestAdvice() {
        if (state.advice || state.followUp)
            return { advice: state.advice, followUp: state.followUp };
        const latest = (state.treatmentEntries || []).filter(e => !e.deletedAt).slice().sort((a, b) => String(b.finalizedAt || b.date).localeCompare(String(a.finalizedAt || a.date)))[0];
        return { advice: latest?.advice || '', followUp: latest?.followUp || '' };
    }
    function pdfModel(kind = 'full') {
        const pr = currentProfile(), p = state.caseWorking || blankCase(), patient = kind === 'patient';
        const meds = patient ? latestPatientMeds() : activeMeds();
        const notes = patient ? latestAdvice() : { advice: [...(state.visitHistory || []), ...(state.treatmentEntries || []).filter(e => !e.deletedAt && (e.advice || e.followUp)).map(e => ({ at: e.date || e.finalizedAt, advice: e.advice }))].map(v => `${displayDate(v.at)} — ${v.advice || ''}`).filter(Boolean).join(' | ') + (state.advice ? ' | ' + state.advice : ''), followUp: [...(state.treatmentEntries || []).filter(e => !e.deletedAt && e.followUp).map(e => `${displayDate(e.date || e.finalizedAt)} — ${e.followUp}`), state.followUp].filter(Boolean).join(' | ') };
        const model = { doctor: pr, patient: p, date: state.date, caseLines: [], caseSections: completeCaseSections(), medicines: [{ type: patient ? 'এই চিকিৎসার ওষুধ' : 'ওষুধের ধারাবাহিক তালিকা', items: meds.map((m, i) => ({ name: `${[m.name, powerText(m)].filter(Boolean).join(' — ')} [${TYPES.find(t => t.id === m.type)?.name || ''}]`, serial: patient ? i + 1 : m.serial || i + 1, directions: [doseText(m), !patient && m.addedAt ? 'তারিখ: ' + displayDate(m.addedAt) : ''].filter(Boolean).join(' · ') })) }], advice: notes.advice || '', followUp: notes.followUp || '' };
        return patient ? { ...model, caseSections: [] } : model;
    }
    async function getPdfBlob(kind = 'full') { if (!window.RxPdf)
        throw new Error('PDF তৈরির মডিউল প্রস্তুত নয়'); return await window.RxPdf.create(pdfModel(kind)); }
    function savePdfBlob(blob, kind) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = downloadName(kind); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 8000); }
    async function downloadPdf(kind = 'full') { try {
        toast('PDF তৈরি হচ্ছে…');
        const blob = await getPdfBlob(kind);
        savePdfBlob(blob, kind);
        toast('প্রেসক্রিপশন PDF ডাউনলোড হচ্ছে।');
    }
    catch (err) {
        toast('PDF তৈরি করা যায়নি: ' + err.message);
    } }
    async function downloadBothPdf() { try {
        const patient = await getPdfBlob('patient');
        const full = await getPdfBlob('full');
        savePdfBlob(patient, 'patient');
        savePdfBlob(full, 'full');
        toast('দুটি PDF প্রস্তুত। ব্রাউজার অনুমতি চাইলে Multiple Downloads Allow করুন।');
    }
    catch (err) {
        toast('PDF তৈরি করা যায়নি: ' + err.message);
    } }
    async function sharePdf(kind = 'full') { try {
        const blob = await getPdfBlob(kind);
        const file = new File([blob], downloadName(kind), { type: 'application/pdf' });
        if (navigator.canShare?.({ files: [file] }) && navigator.share) {
            await navigator.share({ files: [file], title: 'রোগীলিপি Prescription' });
            return;
        }
        savePdfBlob(blob, kind);
        toast('PDF ডাউনলোড হয়েছে; ফোনের Share ব্যবহার করুন।');
    }
    catch (err) {
        if (err.name !== 'AbortError')
            toast('শেয়ার করা যায়নি: ' + err.message);
    } }
    async function shareBothPdf() { try {
        const [p, f] = await Promise.all([getPdfBlob('patient'), getPdfBlob('full')]);
        const files = [new File([p], downloadName('patient'), { type: 'application/pdf' }), new File([f], downloadName('full'), { type: 'application/pdf' })];
        if (navigator.canShare?.({ files }) && navigator.share) {
            await navigator.share({ files, title: 'রোগীলিপি — দুটি প্রেসক্রিপশন PDF' });
            return;
        }
        savePdfBlob(p, 'patient');
        savePdfBlob(f, 'full');
        toast('দুটি PDF ডাউনলোড হয়েছে; সেগুলো একসঙ্গে শেয়ার করতে পারবেন।');
    }
    catch (err) {
        if (err.name !== 'AbortError')
            toast('দুটি PDF শেয়ার করা যায়নি: ' + err.message);
    } }
    function plainMedicineText() { return latestPatientMeds().map((med, i) => `${bn(i + 1)}. ${med.name || 'ওষুধের নাম নেই'} ${powerText(med) || ''} [${TYPES.find(t => t.id === med.type)?.name || ''}]\n${doseText(med)}`).join('\n\n'); }
    function plainPatientText() { const p = state.caseWorking || {}, dr = currentProfile(), last = latestAdvice(); return [`${dr.name || 'চিকিৎসক'} — ${dr.chamber || 'প্রেসক্রিপশন'}`, `নাম: ${p.patientName || '—'} · বয়স: ${p.age || '—'} · মোবাইল: ${p.phone || '—'}`, `উচ্চতা: ${p.height || '—'} · ওজন: ${p.weight || '—'} · ঠিকানা: ${p.address || '—'}`, `তারিখ: ${displayDate(state.date || today())}`, 'Rx', plainMedicineText(), last.advice ? `পরামর্শ: ${last.advice}` : '', last.followUp ? `Follow-up: ${last.followUp}` : ''].filter(Boolean).join('\n'); }
    function plainCaseText() { return window.RogilipiClinicalDisplay?.textSections(currentMaster(), state.caseWorking || blankCase()) || ''; }
    function plainPrescriptionText() { return [plainPatientText(), 'সম্পূর্ণ রোগীলিপি — প্রশ্ন ও উত্তর', plainCaseText()].filter(Boolean).join('\n\n'); }
    async function copyPlainText(text, msg = 'কপি হয়েছে।') { try {
        await navigator.clipboard.writeText(text);
        toast(msg);
    }
    catch {
        const el = document.createElement('textarea');
        el.value = text;
        el.style.cssText = 'position:fixed;opacity:.05;top:0;left:0';
        document.body.append(el);
        el.select();
        const worked = document.execCommand('copy');
        el.remove();
        toast(worked ? msg : 'কপি করা যায়নি।');
    } }
    async function copyPrescriptionText() { return copyPlainText(plainPrescriptionText(), 'সম্পূর্ণ Case ও Prescription কপি হয়েছে।'); }
    async function sharePrescriptionText() { const value = plainPrescriptionText(); if (navigator.share) {
        try {
            await navigator.share({ title: 'রোগীলিপি প্রেসক্রিপশন', text: value });
            return;
        }
        catch (err) {
            if (err.name === 'AbortError')
                return;
        }
    } await copyPlainText(value, 'লেখা কপি হয়েছে; WhatsApp-এ পেস্ট করতে পারবেন।'); }
    function shareAppLink() { const url = 'https://rogilipi-prescription-studio-2026.fariyaakter406t.chatgpt.site'; const msg = `রুগিলিপি Rx Studio অ্যাপ দেখতে এই লিংক খুলুন:\n${url}\n(এটি অ্যাপের লিংক, কোনো নির্দিষ্ট রোগীর প্রেসক্রিপশন নয়।)`; const link = `https://wa.me/?text=${encodeURIComponent(msg)}`; window.open(link, '_blank', 'noopener,noreferrer'); }
    async function handleFile(input) { const file = input.files?.[0]; if (!file)
        return; try {
        if (file.size > 6_000_000)
            throw new Error('ফাইল অত্যন্ত বড়');
        const data = JSON.parse(await file.text());
        if (input.id === 'caseImport')
            importCase(data);
        else {
            if (!['rogilipi-rx-v2', 'rogilipi-rx-v3'].includes(data.format) || !Array.isArray(data.records))
                throw new Error('সঠিক ব্যাকআপ নয়');
            if (!confirm('ব্যাকআপ আনলে বর্তমান ড্রাফট ও তালিকা বদলে যাবে। চালিয়ে যাবেন?'))
                return;
            if (data.smartIds)
                smartSearch?.importAliases(data.smartIds);
            profile = normProfile(data.profile);
            rules = Array.isArray(data.rules) ? data.rules : [];
            favorites = Array.isArray(data.favorites) ? data.favorites : [];
            caseLibrary = Array.isArray(data.cases) ? data.cases : [];
            write(K.cases, caseLibrary);
            savedRecords = data.records.slice(0, 1000).map(r => { const x = normRx(r); if (data.format === 'rogilipi-rx-v2') {
                x.medicines.forEach((m, i) => { m.entrySaved = true; m.serial = i + 1; m.addedAt = x.date; });
                if (x.advice || x.followUp) {
                    x.visitHistory = [{ id: uid(), at: x.date, advice: x.advice, followUp: x.followUp }];
                    x.advice = '';
                    x.followUp = '';
                }
            } return x; });
            state = normRx(data.draft);
            if (data.format === 'rogilipi-rx-v2') {
                state.medicines.forEach((m, i) => { m.entrySaved = true; m.serial = i + 1; m.addedAt = state.date; });
            }
            write(K.profile, profile);
            write(K.rules, rules);
            write(K.favorites, favorites);
            write(K.records, savedRecords);
            persist();
            editingCase = false;
            renderAll();
            toast('ব্যাকআপ থেকে সব তথ্য আনা হয়েছে।');
        }
    }
    catch (err) {
        toast('ফাইল খোলা যায়নি: ' + err.message);
    }
    finally {
        input.value = '';
    } }
    function receiveCaseTransfer() {
        let incoming;
        try {
            incoming = JSON.parse(sessionStorage.getItem('rogilipi_v4_pending_case') || 'null');
        }
        catch {
            return;
        }
        if (!incoming || incoming.format !== 'rogilipi-v4-handoff' || !incoming.caseData)
            return;
        const at = Number(incoming.createdAt);
        if (!at || Date.now() - at > 86400000 || Date.now() < at) {
            sessionStorage.removeItem('rogilipi_v4_pending_case');
            return;
        }
        const latest = window.RogilipiMaster?.get(incoming.caseData.patientId);
        const fresh = normCase(latest ? window.RogilipiMaster.caseForRx(latest) : incoming.caseData);
        const saved = savedRecords.find(r => r.caseWorking?.patientId && r.caseWorking.patientId === fresh.patientId);
        const sameCurrent = state.caseWorking?.patientId === fresh.patientId;
        const filled = Boolean((state.caseWorking?.patientName || state.caseWorking?.patientId) || state.medicines.some(m => m.name));
        if (filled && !sameCurrent && !saved) {
            if (!confirm('বর্তমান অন্য রোগীর ড্রাফট আছে। আগে সংরক্ষণ করে নতুন রোগীর কেস খুলবেন?'))
                return;
            if (!upsertRecord(true))
                return;
        }
        if (saved) {
            state = normRx(saved);
        }
        else if (!sameCurrent) {
            state = blankRx();
        }
        state.status = 'draft';
        state.caseWorking = clone(fresh);
        state.caseOriginal = clone(fresh);
        state.caseEditedAt = null;
        setRepertoryCandidateInbox([], fresh.patientId);
        const oldIndex = caseLibrary.findIndex(r => r.data?.patientId && r.data.patientId === fresh.patientId);
        const row = { id: oldIndex >= 0 ? caseLibrary[oldIndex].id : uid(), at: new Date().toISOString(), data: clone(fresh) };
        if (oldIndex >= 0)
            caseLibrary.splice(oldIndex, 1, row);
        else
            caseLibrary.unshift(row);
        write(K.cases, caseLibrary);
        editingCase = false;
        editingMedId = null;
        activeTab = incoming.mode === 'case-edit' ? 'rx' : 'history';
        persist();
        renderAll();
        sessionStorage.removeItem('rogilipi_v4_pending_case');
        if (location.hash === '#import-case')
            history.replaceState(null, '', location.pathname);
        toast(saved || sameCurrent ? 'আগের একই প্রেসক্রিপশনে নতুন রোগীলিপি যুক্ত হয়েছে।' : 'Doctor Inbox-এ নতুন রোগীলিপি এসেছে।');
    }
    function init() {
        if (window.RogilipiRxView)
            window.RogilipiRxView.shell();
        else
            document.body.innerHTML = baseHtml();
        restoreRepertoryCandidateInbox();
        renderAll();
        persist();
        document.addEventListener('toggle', e => {
            const part = e.target;
            if (part.id === 'patientSearchAccordion')
                patientSearchOpen = part.open;
            if (part.id === 'completedSearchAccordion')
                archiveSearchOpen = part.open;
            if (part.matches?.('.rx-smart-case-panel'))
                rxCasePanelOpen = part.open;
            if (part.matches?.('.rx-share-panel'))
                rxSharePanelOpen = part.open;
            if (part.matches?.('details[data-case-summary]')) {
                const n = Number(part.dataset.caseSummary);
                if (part.open)
                    rxCaseExpanded.add(n);
                else
                    rxCaseExpanded.delete(n);
            }
            if (part.matches?.('details[data-rx-section]')) {
                if (part.open)
                    rxOpenSections.add(part.dataset.rxSection);
                else
                    rxOpenSections.delete(part.dataset.rxSection);
            }
        }, true);
        document.addEventListener('click', e => { const btn = e.target.closest('button[data-action],button[data-tab]'); if (btn)
            handleClick(btn); if (!e.target.closest('.medicine-search'))
            closeMedicineMenus(); });
        document.addEventListener('focusin', e => { if (e.target.matches('input[data-med-field="name"]'))
            showMedicineMenu(e.target); });
        document.addEventListener('input', e => { validateInputChange(e.target); if (e.target.matches('input[data-med-field="name"]'))
            showMedicineMenu(e.target); });
        document.addEventListener('change', e => { const el = e.target; if (el.id === 'patientStatusFilter') {
            patientStatusFilter = el.value;
            patientPage = 0;
            renderHistory();
            return;
        } if (el.id === 'patientSort') {
            patientSort = el.value;
            patientPage = 0;
            renderHistory();
            return;
        } if (el.id === 'archiveSort') {
            archiveSort = el.value;
            archivePage = 0;
            renderHistory();
            return;
        } if (el.dataset.treatmentStatus) {
            setMedicineTreatmentStatus(el.dataset.treatmentStatus, el.value);
            return;
        } if (el.dataset.applyRule) {
            const rule = rules.find(r => r.id === el.value);
            const med = state.medicines.find(m => m.id === el.dataset.applyRule);
            if (rule && med && !med.entrySaved) {
                Object.assign(med, clone(rule.values));
                if (med.review === 'continue')
                    med.review = 'change';
                persist();
                renderRx();
                renderPreview();
                toast('সংরক্ষিত সেবনবিধি যুক্ত হয়েছে।');
            }
            return;
        } if (el.dataset.medField && el.tagName === 'SELECT') {
            validateInputChange(el);
            renderRx();
        } if (el.dataset.rxField === 'followUpChoice')
            renderRx(); if (el.dataset.repertoryCandidateMode) {
            repertoryCandidateMode = el.value;
        } if (el.type === 'file' && el.id !== 'rxReportUpload')
            handleFile(el); });
        $('rxReportUpload').addEventListener('change', async (e) => {
            const id = state.caseWorking?.patientId;
            if (!id || !window.RogilipiV10Reports?.upload) {
                toast('প্রথমে জমা দেওয়া রোগীলিপি খুলুন।');
                return;
            }
            try {
                const count = await window.RogilipiV10Reports.upload(id, e.target.files, 'v10ReportAttachmentsRx');
                if (count) {
                    renderRx();
                    renderPreview();
                    toast(`${bn(count)}টি রিপোর্ট রোগীর রেকর্ডে যুক্ত হয়েছে।`);
                }
                else
                    toast('নতুন কোনো রিপোর্ট যুক্ত হয়নি।');
            }
            catch (err) {
                toast('রিপোর্ট যোগ করা যায়নি: ' + String(err.message || err));
            }
            finally {
                e.target.value = '';
            }
        });
        $('profileDialog').addEventListener('click', e => { if (e.target === $('profileDialog'))
            $('profileDialog').close(); });
        receiveCaseTransfer();
    }
    init();
})();

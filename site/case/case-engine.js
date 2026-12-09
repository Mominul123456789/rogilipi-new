// @ts-nocheck
/* Standalone 190-complaint intake. Original 107-complaint option banks are loaded separately.
 * Patient drafts stay on this device; required consent and privacy processes are managed outside the Case Taking UI.
 */
(() => {
    'use strict';
    const publicCase = document.querySelector('meta[name="rl-case-mode"]')?.content !== 'admin';
    const old = window.rogilipiOriginalData;
    if (!old || !Array.isArray(old.originalModalityGroups) || old.originalModalityGroups.length !== 10) {
        console.error('Original modality banks were not loaded.');
        return;
    }
    const root = document.querySelector('.modal');
    const emptyHybrid = () => ({ questions: [], answers: {}, kind: 'offline', error: '', loading: false, remoteConsent: false, selectedRubrics: [], manualRubrics: [], notes: '', reviewed: false, conversation: null });
    const state = { patient: {}, selected: [], complaints: {}, physical: {}, menstrual: {}, mental: {}, hybrid: emptyHybrid(), files: [], fileTrash: [], fileConsent: false, mode: 'ai', saveOnDevice: true, draftId: null, step: 0, generalModules: [], generalPage: 0, reportView: 'smart' };
    const standardSteps = ['রোগীর পরিচয়', 'বিশেষ লক্ষণ', 'Extended Generals', 'মানসিক ও পূর্বের ইতিহাস', 'Reports & Documents', 'যাচাই ও সারাংশ'];
    const hybridSteps = ['রোগীর পরিচয়', 'Particular Symptoms', 'Extended Generalities', 'Mental & History', 'Reports & Documents'];
    const activeOpen = new Set(['part:loc', 'part:time']);
    const openSteps = new Set([0]); // Independent top-level sections stay open until the user closes them.
    let remoteAttemptedFor = null;
    let caseEditContext = null; // Prescription -> full Case Taking -> same saved patient record.
    let focusedBeforeOpen = null;
    let selectedCategory = 'সব';
    const expandedCategories = new Set();
    const collapsedSearchCategories = new Set();
    let requestedMode = 'ai';
    let doctorAuthenticated = false;
    let doctorAuthVersion = 0;
    let saveTimer = null;
    let wizardHistoryToken = null;
    let transferBusy = false;
    let submittedDraftId = null;
    const fileUrls = new Map();
    const $id = id => document.getElementById(id);
    const html = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const uniq = items => [...new Set(items.filter(Boolean))];
    const today = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; };
    const newId = () => typeof window.crypto?.randomUUID === 'function' ? window.crypto.randomUUID() : `case-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    // Publish clinical answers to the local Knowledge Bridge only. Patient identity
    // fields are never emitted, and no network request is made by this event.
    function publishCaseKnowledgeFacts(replace = false) {
        if (publicCase)
            return;
        const facts = [];
        const add = (field, label, value, evidence = '') => {
            if (!field || field === 'safety' || /^(name|age|gender|phone|patientId|address|email|contact|heightFeet|heightInches|weight)$/i.test(field))
                return;
            const text = Array.isArray(value) ? value.join(' · ') : String(value ?? '');
            if (!text.trim())
                return;
            facts.push({ field: String(field).slice(0, 120), label: String(label || field).slice(0, 180),
                value: text.slice(0, 500), evidence: String(evidence || '').slice(0, 220) });
        };
        const conversation = state.hybrid?.conversation;
        if (state.patient?.opening)
            add('chief', 'প্রধান অভিযোগ', state.patient.opening);
        if (conversation?.chief)
            add('chief', 'প্রধান অভিযোগ', conversation.chief);
        for (const [field, value] of Object.entries(conversation?.facts || {}))
            add(field, describe(field), value);
        for (const id of state.selected || []) {
            const item = byId.get(id);
            for (const [field, value] of Object.entries(state.complaints[id] || {})) {
                add(`${id}:${field}`, `${item?.name || 'নির্বাচিত সমস্যা'} — ${describe(field)}`, value);
            }
        }
        for (const [field, value] of Object.entries(state.physical || {}))
            add(`physical:${field}`, `শারীরিক সাধারণ — ${describe(field)}`, value);
        for (const [field, value] of Object.entries(state.menstrual || {}))
            add(`menstrual:${field}`, `মাসিক-সংক্রান্ত — ${describe(field)}`, value);
        for (const [field, value] of Object.entries(state.mental || {}))
            add(`mental:${field}`, `মানসিক ও ইতিহাস — ${describe(field)}`, value);
        if (typeof window.dispatchEvent === 'function' && typeof window.CustomEvent === 'function') {
            window.dispatchEvent(new CustomEvent('rogilipi:case-facts', { detail: { replace, facts } }));
        }
    }
    function publishOneCaseKnowledgeFact(field, label, value, evidence = '') {
        if (publicCase)
            return;
        if (!field || field === 'safety' || /^(name|age|gender|phone|patientId|address|email|contact|heightFeet|heightInches|weight)$/i.test(field))
            return;
        const text = Array.isArray(value) ? value.join(' · ') : String(value ?? '');
        if (!text.trim() || typeof window.dispatchEvent !== 'function' || typeof window.CustomEvent !== 'function')
            return;
        window.dispatchEvent(new CustomEvent('rogilipi:case-clinical-fact', {
            detail: { fact: { field: String(field).slice(0, 120), label: String(label || field).slice(0, 180),
                    value: text.slice(0, 500), evidence: String(evidence || '').slice(0, 220) } }
        }));
    }
    function snapshot() {
        return { id: state.draftId || (state.draftId = newId()), updatedAt: new Date().toISOString(), mode: state.mode, fileConsent: state.fileConsent,
            patient: { ...state.patient }, selected: [...state.selected], customConditions: Object.fromEntries(state.selected.filter(id => byId.get(id)?.custom).map(id => [id, byId.get(id).name])), complaints: structuredClone(state.complaints),
            physical: structuredClone(state.physical), menstrual: structuredClone(state.menstrual), mental: structuredClone(state.mental),
            hybrid: { ...structuredClone(state.hybrid), remoteConsent: false, loading: false },
            files: state.files.map(({ id, name, type, size, blob, reportType, reportDate, note }) => ({ id, name, type, size, blob, reportType, reportDate, note })), fileTrash: state.fileTrash.map(({ id, name, type, size, blob, reportType, reportDate, note, deletedAt }) => ({ id, name, type, size, blob, reportType, reportDate, note, deletedAt })), step: state.step, generalModules: [...state.generalModules], generalPage: state.generalPage, reportView: state.reportView };
    }
    async function saveDraft(silent = false) {
        if (publicCase || !window.RogilipiDrafts)
            return;
        try {
            await window.RogilipiDrafts.save(snapshot());
            const note = $id('saveStatus');
            if (note)
                note.textContent = '';
            await showSavedDrafts();
            if (!silent)
                window.alert('এই ডিভাইসে কেস Draft সেভ হয়েছে। এটি অন্য ডিভাইসে স্বয়ংক্রিয়ভাবে যাবে না।');
        }
        catch (error) {
            const note = $id('saveStatus');
            if (note)
                note.textContent = 'সেভ হয়নি — জায়গা বা অনুমতি পরীক্ষা করুন';
            if (!silent)
                window.alert('Draft সেভ করা যায়নি। এই ব্রাউজারের স্টোরেজ পরীক্ষা করুন।');
            console.warn('Device draft write failed', error?.name);
        }
    }
    function queueDraftSave() {
        if (publicCase)
            return;
        if (saveTimer)
            clearTimeout(saveTimer);
        const note = $id('saveStatus');
        if (note)
            note.textContent = '';
        saveTimer = setTimeout(() => { saveTimer = null; void saveDraft(true); }, 650);
    }
    function fileUrl(file) {
        if (!fileUrls.has(file.id))
            fileUrls.set(file.id, URL.createObjectURL(file.blob));
        return fileUrls.get(file.id);
    }
    function clearFileUrls() { for (const url of fileUrls.values())
        URL.revokeObjectURL(url); fileUrls.clear(); }
    async function compressImage(file) {
        if (!file.type.startsWith('image/'))
            return file;
        try {
            const bitmap = await createImageBitmap(file);
            const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(bitmap.width * scale));
            canvas.height = Math.max(1, Math.round(bitmap.height * scale));
            canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            bitmap.close?.();
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.75));
            return blob && blob.size < file.size ? blob : file;
        }
        catch {
            return file;
        }
    }
    async function addFiles(input) {
        if (publicCase)
            return;
        const files = Array.from(input.files || []);
        for (const file of files) {
            if (state.files.length >= 8) {
                window.alert('একটি কেসে সর্বোচ্চ ৮টি ছবি/রিপোর্ট রাখা যাবে।');
                break;
            }
            if (!(file.type.startsWith('image/') || file.type === 'application/pdf'))
                continue;
            if (file.size > 12 * 1024 * 1024) {
                window.alert(`${file.name}: ফাইলটি ১২ MB-এর বেশি। ছোট ফাইল দিন।`);
                continue;
            }
            const blob = await compressImage(file);
            if (blob.size > 10 * 1024 * 1024) {
                window.alert(`${file.name}: ফাইলের আকার এখনও বেশি।`);
                continue;
            }
            state.files.push({ id: newId(), name: file.name, type: blob.type || file.type, size: blob.size, blob, reportType: file.type === 'application/pdf' ? 'Lab Report' : 'Clinical Photo', reportDate: today(), note: '' });
        }
        input.value = '';
        drawWizard();
        queueDraftSave();
    }
    // Preserve exactly 190 distinct labels while retaining all existing clinical groupings.
    const correctedLabels = new Map([
        ['9:0', 'মাথার পেছনে ব্যথা'], ['9:3', 'কাঁধ থেকে হাতে ছড়ানো ব্যথা'],
        ['9:13', 'পাঁজরের ব্যথা'], ['9:14', 'নাভির চারপাশে ব্যথা'],
        ['9:15', 'শ্রোণী অঞ্চলে ব্যথা'], ['9:16', 'চোয়ালে ব্যথা'], ['15:1', 'জ্বরের সঙ্গে কাঁপুনি']
    ]);
    for (const [key, replacement] of correctedLabels) {
        const [section, index] = key.split(':').map(Number);
        sections[section].list[index] = replacement;
    }
    const all = sections.flatMap((section, ci) => section.list.map((name, ii) => ({ id: `${ci}:${ii}`, ci, ii, name, category: section.name })));
    if (all.length !== 190 || new Set(all.map(item => item.name)).size !== 190)
        console.warn('Complaint count/uniqueness differs from 190.');
    const byId = new Map(all.map(item => [item.id, item]));
    function registerCustom(name, id) {
        name = String(name || '').trim().slice(0, 160);
        if (!name)
            return null;
        const known = all.find(x => x.name.normalize('NFC').toLowerCase() === name.normalize('NFC').toLowerCase());
        if (known)
            return known;
        const existing = [...byId.values()].find(x => x.custom && x.name === name && state.selected.includes(x.id));
        if (existing && !id)
            return existing;
        id = typeof id === 'string' && /^custom-[a-z0-9-]+$/i.test(id) ? id : 'custom-' + newId();
        const item = { id, name, custom: true, ci: -1, ii: -1, category: 'নিজের লেখা রোগ' };
        byId.set(id, item);
        return item;
    }
    function renderCustomComplaint(item) {
        const id = item.id;
        return `<article class="complaint-panel"><header><h3>${html(item.name)}</h3><button type="button" class="remove-choice" data-remove="${html(id)}" aria-label="বাদ দিন">×</button></header>${[
            ['place', 'অবস্থান / Location'], ['feeling', 'অনুভূতি / Sensation'], ['duration', 'শুরু ও স্থায়িত্ব'], ['worsePopular', 'কীসে বাড়ে'], ['betterPopular', 'কীসে কমে'], ['associated', 'সহযোগী লক্ষণ'], ['causeExplanation', 'সম্ভাব্য কারণ'], ['ownWords', 'নিজের ভাষায় বিস্তারিত']
        ].map(([key, label]) => field(label, 'complaint', id, key, { rows: 2 })).join('')}</article>`;
    }
    const complaintFacets = window.rogilipiComplaintFacets;
    if (!Array.isArray(complaintFacets) || complaintFacets.length !== sections.length ||
        complaintFacets.some((group, ci) => group.length !== sections[ci].list.length)) {
        console.error('190 রোগের বিশেষ ধরন ও বৈশিষ্ট্যের তালিকা অসম্পূর্ণ।');
        return;
    }
    const common = ['মাথাব্যথা', 'মাইগ্রেন', 'কাশি', 'শ্বাসকষ্ট', 'পেটব্যথা', 'অম্বল', 'কোষ্ঠকাঠিন্য', 'চুলকানি', 'হাঁটুব্যথা', 'কোমরব্যথা', 'দীর্ঘমেয়াদি কিডনি রোগ (CKD)', 'ক্রিয়েটিনিন বেড়ে যাওয়া', 'ফ্যাটি লিভার', 'অটিজম স্পেকট্রাম (ASD)', 'মনোযোগ ও অতিচঞ্চলতা (ADHD)', 'প্যানিক অ্যাটাক', 'ডায়াবেটিস', 'জ্বর'];
    const groupProfiles = ['head', 'eye', 'ent', 'resp', 'abdomen', 'general', 'general', 'skin', 'joint', 'muscle', 'general', 'general', 'general', 'general', 'mental', 'general', 'general', 'general', 'general', 'skin', 'muscle', 'general'];
    const targetedIds = [
        [/মাথাব্যথা|মাইগ্রেন/, 'headache'], [/মাথা ঘোরা/, 'dizziness'], [/চোখ লাল/, 'redEye'], [/ঝাপসা দেখা/, 'blurredVision'],
        [/কানব্যথা/, 'earPain'], [/বুকব্যথা/, 'chestPain'], [/বুক ধড়ফড়/, 'palpitation'], [/শ্বাসকষ্ট/, 'breathlessness'],
        [/কাশি/, 'cough'], [/পেটব্যথা/, 'abdominalPain'], [/অম্বল/, 'acidity'], [/বমি/, 'vomiting'], [/কোষ্ঠকাঠিন্য/, 'constipation'],
        [/পাতলা পায়খানা/, 'diarrhoea'], [/হাঁটুব্যথা/, 'kneePain'], [/কোমরব্যথা/, 'lowBackPain'], [/জয়েন্টে ব্যথা/, 'jointPain'],
        [/পায়ে পানি জমা/, 'legSwelling'], [/ত্বকে র‍্যাশ/, 'rash'], [/চুলকানি/, 'itching'], [/প্রস্রাবে জ্বালা/, 'urinaryBurning'],
        [/ঘনঘন প্রস্রাব/, 'urinaryFrequency'], [/প্রস্রাবে রক্ত/, 'urinaryBlood'], [/মাসিকের ব্যথা/, 'periodPain'],
        [/অনিয়মিত মাসিক/, 'irregularPeriod'], [/প্যানিক অ্যাটাক/, 'panic'], [/অনিদ্রা/, 'sleepDifficulty'], [/জ্বর/, 'fever']
    ];
    const developmental = /অটিজম|ADHD|বিকাশ|কথা বলতে দেরি|ভাষা|হাঁটা শিখতে দেরি|শেখার অসুবিধা|সামাজিক যোগাযোগ|আচরণগত|অতিসংবেদনশীলতা/;
    const kidney = /কিডনি ফেইলিউর|কিডনি রোগ \(CKD\)|ক্রিয়েটিনিন বেড়ে যাওয়া/;
    const liver = /লিভার|হেপাটাইটিস|জন্ডিস|বিলিরুবিন|ALT|AST|ফ্যাটি লিভার|পেটে পানি জমা/;
    const abnormalLab = /ক্রিয়েটিনিন|ALT|AST|বিলিরুবিন|LFT|রক্তে শর্করা|হরমোনজনিত|ভিটামিনের ঘাটতি/;
    function aliases(item) {
        if (/অটিজম|ASD/.test(item.name))
            return ' autism asd autism spectrum';
        if (/ADHD/.test(item.name))
            return ' adhd attention hyperactivity';
        if (developmental.test(item.name))
            return ' child development';
        if (kidney.test(item.name))
            return ' ckd creatinine kidney renal egfr';
        if (liver.test(item.name))
            return ' liver lft hepatitis';
        return '';
    }
    function relevance(item, term) {
        if (!term)
            return 0;
        if (item.name.toLocaleLowerCase('bn').startsWith(term))
            return 0;
        if (item.name.toLocaleLowerCase('bn').includes(term))
            return 1;
        if (aliases(item).includes(term))
            return 2;
        if (item.category.toLocaleLowerCase('bn').includes(term))
            return 3;
        return 4;
    }
    function getTemplate(item) {
        const group = groupProfiles[item.ci];
        const target = targetedIds.find(([rx]) => rx.test(item.name))?.[1];
        const template = { ...old.originalBase, ...old.originalTemplates[group], ...(target ? old.originalTargeted[target] : {}) };
        if (developmental.test(item.name)) {
            template.worse = ['উচ্চ শব্দে', 'ভিড়ে', 'রুটিন বদলালে', 'অপরিচিত পরিবেশে', 'ঘুম কম হলে', 'অনেক নির্দেশ একসঙ্গে দিলে', 'জানি না'];
            template.better = ['শান্ত পরিবেশে', 'পরিচিত রুটিনে', 'ধাপে ধাপে নির্দেশ দিলে', 'বিরতি দিলে', 'পছন্দের কাজে', 'পরিবারের সহায়তায়', 'জানি না'];
            template.associated = ['ঘুমের সমস্যা', 'খাবার বেছে খাওয়া', 'ভাষার অসুবিধা', 'মনোযোগের অসুবিধা', 'উদ্বেগ', 'অতিরিক্ত অস্থিরতা', 'অন্যান্য'];
        }
        return template;
    }
    function obj(collection, id) {
        if (collection === 'complaint')
            return state.complaints[id] ||= {};
        return state[collection];
    }
    function selected(collection, id, key) {
        const value = obj(collection, id)[key];
        return Array.isArray(value) ? value : value ? [value] : [];
    }
    function choice(title, collection, id, key, items, many = true, hint = '', otherHandled = false) {
        // V6: add Other only to clinical descriptive choices, never fixed binary/identity fields.
        const extensible = collection === 'complaint' && /^(?:place|feeling|onset|frequency|timeOfDay|worsePopular|betterPopular|worse:.*|better:.*|causeCategories|associatedTiming:.*|specificPattern|skinAppearance|skinDischargeColor|skinDischarge|skinTexture|skinBleeding|skinItch|patternCough|patternEye|patternCardiac|patternNeurological|patternSwelling)$/.test(key)
            || collection === 'mental' && /^(?:detail:.*|mental|personality|mentalTiming|mentalFrequency|pastConditions|familyConditions|mentalImpact|mentalTrigger|mentalRelief)$/.test(key)
            || collection === 'menstrual' && /^(?:painTiming|color|clots|regularity|flow)$/.test(key);
        if (extensible && !otherHandled && Array.isArray(items) && !items.some(v => /^(?:অন্যান্য|অন্য|Other)(?:$|[\s/—:(])/i.test(v)))
            items = [...items, 'অন্যান্য'];
        const current = selected(collection, id, key);
        const options = uniq(items);
        if (window.RogilipiCaseView?.business?.choiceQuestion) {
            const model = window.RogilipiCaseView.business.choiceQuestion(title, collection, id, key, options, current, many, hint, obj(collection, id)[key + ':other'], otherHandled);
            return `<template data-rl-question="${html(JSON.stringify(model))}"></template>`;
        }
        return `<div class="qgroup"><div class="qtitle">${html(title)}</div>${hint ? `<div class="qhint">${html(hint)}</div>` : ''}<div class="chips">${options.map(v => `<button type="button" class="chip${current.includes(v) ? ' picked' : ''}" aria-pressed="${current.includes(v)}" data-choice="1" data-collection="${collection}" data-id="${html(id)}" data-key="${html(key)}" data-many="${many ? '1' : '0'}" data-option="${html(v)}">${current.includes(v) ? '✓ ' : ''}${html(v)}</button>`).join('')}</div>${!otherHandled && current.some(v => /^(?:অন্যান্য|অন্য|Other)(?:$|[\s/—:(])/i.test(v)) ? field('নিজের ভাষায় অন্য উত্তর', collection, id, `${key}:other`, { rows: 3, placeholder: 'রোগীর নিজের ভাষায় বিস্তারিত লিখুন' }) : ''}</div>`;
    }
    function field(label, collection, id, key, options = {}) {
        const value = obj(collection, id)[key] ?? '';
        const { placeholder = '', type = 'text', rows = 0, hint = '' } = options;
        if (window.RogilipiCaseView?.business?.textQuestion) {
            const model = window.RogilipiCaseView.business.textQuestion(label, collection, id, key, value, options);
            return `<template data-rl-question="${html(JSON.stringify(model))}"></template>`;
        }
        return `<label class="input-field"><span>${html(label)}</span>${hint ? `<small>${html(hint)}</small>` : ''}${rows ? `<textarea rows="${rows}" data-entry="1" data-collection="${collection}" data-id="${html(id)}" data-key="${html(key)}" placeholder="${html(placeholder)}">${html(value)}</textarea>` : `<input type="${type}" data-entry="1" data-collection="${collection}" data-id="${html(id)}" data-key="${html(key)}" value="${html(value)}" placeholder="${html(placeholder)}">`}</label>`;
    }
    function part(key, title, body, initiallyOpen = false) {
        return `<details class="part" data-part="${html(key)}" ${activeOpen.has(key) || initiallyOpen && !activeOpen.size ? 'open' : ''}><summary>${html(title.replace(/^[০-৯0-9]+[.।]\s*/, ''))} <span class="part-arrow">⌄</span></summary><div class="part-content">${body}</div></details>`;
    }
    function refreshOpen() {
        activeOpen.clear();
        root.querySelectorAll('details.part[open],details.submodal[open],details.v8-general-module[open]').forEach(e => activeOpen.add(e.dataset.part));
    }
    function subpart(key, title, body) {
        return `<details class="submodal" data-part="${html(key)}" ${activeOpen.has(key) ? 'open' : ''}><summary>${html(title)} <span>⌄</span></summary><div class="submodal-body">${body}</div></details>`;
    }
    function conditionExtra(item) {
        if (developmental.test(item.name))
            return `<div class="smart-block"><h4>শিশুর বিকাশ ও আচরণ — আগে থেকেই সাজানো সাধারণ উত্তর</h4>
      ${choice('সামাজিক যোগাযোগ', 'complaint', item.id, 'childSocial', ['চোখে চোখ রাখা কম', 'নাম ধরে ডাকলে সাড়া কম', 'সমবয়সীদের সঙ্গে খেলতে অসুবিধা', 'একসঙ্গে মনোযোগ ভাগ করা কঠিন', 'স্বাভাবিক', 'জানি না'])}
      ${choice('ভাষা ও যোগাযোগ', 'complaint', item.id, 'childLanguage', ['কথা শুরু হতে দেরি', 'শব্দ বা বাক্য কম', 'একই শব্দ বারবার বলে', 'ইশারায় বোঝায়', 'কথা বুঝতে অসুবিধা', 'স্বাভাবিক', 'জানি না'])}
      ${choice('মনোযোগ, সক্রিয়তা ও আচরণ', 'complaint', item.id, 'childFocus', ['মনোযোগ ধরে রাখতে অসুবিধা', 'সহজে মনোযোগ সরে যায়', 'অতিরিক্ত নড়াচড়া', 'অপেক্ষা করতে কষ্ট', 'পুনরাবৃত্তিমূলক আচরণ', 'রুটিন বদলালে অস্বস্তি', 'জানি না'])}
      ${choice('ইন্দ্রিয় ও খাওয়ার আচরণ', 'complaint', item.id, 'childSensory', ['শব্দে অস্বস্তি', 'আলোতে অস্বস্তি', 'স্পর্শে অস্বস্তি', 'খাবার বেছে খায়', 'ঘুমের অসুবিধা', 'বিশেষ কিছু নেই', 'জানি না'])}
      ${choice('বিকাশের পর্যায়', 'complaint', item.id, 'childMilestone', ['বসা শিখতে দেরি', 'হাঁটতে দেরি', 'কথা বলতে দেরি', 'পূর্বে শেখা দক্ষতা হারিয়েছে', 'সমবয়সী অনুযায়ী বিকাশ', 'জানি না'])}
      ${field('শিশুর বর্তমান বয়স / কত বয়সে প্রথম লক্ষ্য করেছেন', 'complaint', item.id, 'childOnset', { placeholder: 'যেমন: ৪ বছর; ২ বছর বয়সে' })}
      ${field('স্কুল/পরিবারে দৈনন্দিন প্রভাব', 'complaint', item.id, 'childImpact', { rows: 2, placeholder: 'ঐচ্ছিক' })}</div>`;
        if (kidney.test(item.name))
            return `<div class="smart-block"><h4>কিডনি ও CKD — প্রাসঙ্গিক উত্তর</h4>
      ${choice('রোগের অবস্থা (রিপোর্টে লেখা থাকলে)', 'complaint', item.id, 'ckdStage', ['G1', 'G2', 'G3a', 'G3b', 'G4', 'G5', 'ডায়ালাইসিস চলছে', 'জানা নেই'], false, 'চিকিৎসকের দেওয়া স্টেজ বা রিপোর্ট অনুযায়ী নির্বাচন করুন; অ্যাপ নিজে স্টেজ নির্ধারণ করে না।')}
      ${choice('প্রস্রাব ও ফোলার উপসর্গ', 'complaint', item.id, 'ckdSymptoms', ['প্রস্রাব কমে যাওয়া', 'প্রস্রাব ফেনাযুক্ত', 'প্রস্রাবে রক্ত', 'পা বা মুখ ফোলা', 'বমি বমি ভাব', 'ক্ষুধা কম', 'দুর্বলতা', 'শ্বাসকষ্ট', 'কোনো লক্ষণ নেই', 'জানা নেই'])}
      <div class="inline-fields">${field('সর্বশেষ ক্রিয়েটিনিন (মান ও একক)', 'complaint', item.id, 'creatinine', { placeholder: 'যেমন ২.১ mg/dL' })}${field('eGFR (যদি রিপোর্টে থাকে)', 'complaint', item.id, 'egfr', { placeholder: 'যেমন ৪২ mL/min/1.73m²' })}${field('Urine ACR / প্রোটিন (থাকলে)', 'complaint', item.id, 'uacr', { placeholder: 'রিপোর্টের মান ও একক' })}</div>
      ${choice('জানা পূর্বের সমস্যা', 'complaint', item.id, 'kidneyHistory', ['ডায়াবেটিস', 'উচ্চ রক্তচাপ', 'কিডনিতে পাথর', 'কিডনির সংক্রমণ', 'নিয়মিত ব্যথার ওষুধ', 'পরিবারে কিডনি রোগ', 'জানা নেই'])}
      ${field('রিপোর্টের তারিখ / আগে কী মান ছিল', 'complaint', item.id, 'kidneyReportDate', { placeholder: 'ঐচ্ছিক' })}</div>`;
        if (liver.test(item.name))
            return `<div class="smart-block"><h4>লিভারের রোগ ও পরীক্ষার বিশেষ প্রশ্ন</h4>
      ${choice('বর্তমান উপসর্গ', 'complaint', item.id, 'liverSymptoms', ['চোখ হলুদ', 'ত্বক হলুদ', 'গা চুলকায়', 'প্রস্রাব গাঢ়', 'মল ফ্যাকাশে', 'পেট ফুলে', 'পায়ে ফোলা', 'ডান ওপরের পেটে ব্যথা', 'দুর্বলতা', 'কোনো উপসর্গ নেই', 'জানি না'])}
      ${choice('প্রাসঙ্গিক ইতিহাস', 'complaint', item.id, 'liverHistory', ['হেপাটাইটিস বি', 'হেপাটাইটিস সি', 'ফ্যাটি লিভার', 'নিয়মিত ওষুধ', 'মদ্যপানের ইতিহাস', 'পুরোনো জন্ডিস', 'জানি না'])}
      <div class="inline-fields">${field('ALT/SGPT (মান ও একক)', 'complaint', item.id, 'alt', { placeholder: 'রিপোর্টে থাকলে' })}${field('AST/SGOT (মান ও একক)', 'complaint', item.id, 'ast', { placeholder: 'রিপোর্টে থাকলে' })}${field('বিলিরুবিন (মান ও একক)', 'complaint', item.id, 'bilirubin', { placeholder: 'রিপোর্টে থাকলে' })}${field('অন্যান্য LFT/আল্ট্রাসনোগ্রাফি', 'complaint', item.id, 'lft', { placeholder: 'ঐচ্ছিক' })}</div></div>`;
        if (abnormalLab.test(item.name))
            return `<div class="smart-block">${field('পরীক্ষার নাম, ফলাফল ও একক', 'complaint', item.id, 'labResults', { placeholder: 'সর্বশেষ রিপোর্ট অনুযায়ী' })}${field('রিপোর্টের তারিখ এবং আগের মান', 'complaint', item.id, 'labDate', { placeholder: 'ঐচ্ছিক' })}</div>`;
        if (item.name === 'একজিমা') {
            const look = selected('complaint', item.id, 'skinAppearance');
            const has = (...terms) => terms.some(term => look.includes(term));
            return `<div class="smart-block skin-detail"><h4>ত্বকের সমস্যার ধরন — নির্বাচনের পর প্রাসঙ্গিক প্রশ্ন আসবে</h4>
        ${choice('চামড়ার অবস্থা (একাধিক নির্বাচন করা যাবে)', 'complaint', item.id, 'skinAppearance', ['শুষ্ক', 'ভেজা', 'ফাটা', 'রক্তযুক্ত', 'রসযুক্ত', 'খোসাযুক্ত', 'ফোসকাযুক্ত', 'পুঁজযুক্ত', 'লাল', 'ফোলা', 'চুলকানিযুক্ত', 'জ্বালাযুক্ত', 'জানি না', 'অন্যান্য'])}
        ${has('ভেজা', 'রসযুক্ত', 'পুঁজযুক্ত') ? `
          ${choice('স্রাব বা রসের রং', 'complaint', item.id, 'skinDischargeColor', ['স্বচ্ছ', 'সাদা', 'হলুদ', 'সবুজ', 'বাদামি', 'রক্তমিশ্রিত', 'জানি না', 'অন্যান্য'])}
          ${choice('স্রাবের ঘনত্ব ও পরিমাণ', 'complaint', item.id, 'skinDischarge', ['পানির মতো পাতলা', 'ঘন', 'আঠালো', 'অল্প', 'মাঝারি', 'বেশি', 'দুর্গন্ধযুক্ত', 'গন্ধ নেই', 'জানি না', 'অন্যান্য'])}
        ` : ''}
        ${has('শুষ্ক', 'ফাটা', 'খোসাযুক্ত') ? `${choice('শুষ্ক বা ফাটা ত্বকের প্রকৃতি', 'complaint', item.id, 'skinTexture', ['সূক্ষ্ম ফাটল', 'গভীর ফাটল', 'ব্যথাযুক্ত ফাটল', 'খোসা ওঠে', 'ত্বক মোটা হয়', 'শীতে বাড়ে', 'গোসলের পরে বাড়ে', 'জানি না', 'অন্যান্য'])}` : ''}
        ${has('রক্তযুক্ত') ? `${choice('কীভাবে রক্তপাত হয়?', 'complaint', item.id, 'skinBleeding', ['আঁচড়ালে', 'ফেটে গেলে', 'নিজে নিজে', 'অল্প', 'বেশি', 'বারবার', 'জানি না', 'অন্যান্য'])}` : ''}
        ${has('চুলকানিযুক্ত') ? `${choice('চুলকানি কখন বেশি?', 'complaint', item.id, 'skinItch', ['রাতে', 'ঘামলে', 'গরমে', 'ঠান্ডায়', 'গোসলের পরে', 'শুয়ে থাকলে', 'জানি না', 'অন্যান্য'])}` : ''}
        ${field('ত্বকের সমস্যার অতিরিক্ত বর্ণনা', 'complaint', item.id, 'skinOwnWords', { rows: 2, placeholder: 'নিজের ভাষায় লিখুন (ঐচ্ছিক)' })}
      </div>`;
        }
        return '';
    }
    const patternCategoryDetails = [
        ['স্নায়ুর লক্ষণে অন্য কী পরিবর্তন দেখা যায়?', ['মাথায় ঝাপসা অনুভূতি', 'দৃষ্টি বদলায়', 'ভারসাম্য নষ্ট', 'কথা জড়ায়', 'অজ্ঞান লাগে', 'কোনোটিই নয়', 'জানি না']],
        ['চোখে প্রভাবের ধরন', ['দৃষ্টি ঝাপসা', 'আলোতে কষ্ট', 'চোখ ফুলে', 'চোখের পাতা আটকে যায়', 'দুই চোখের পার্থক্য', 'জানি না']],
        ['কান, নাক বা গলার নির্দিষ্ট সমস্যা', ['শোনায় পরিবর্তন', 'গন্ধ কম পাওয়া', 'গিলতে অসুবিধা', 'স্বর বদলে যাওয়া', 'নিঃশ্বাসে বাধা', 'জানি না']],
        ['শ্বাস বা কাশিতে কার্যকলাপের প্রভাব', ['হাঁটতে অসুবিধা', 'কথা বলতে কষ্ট', 'শুয়ে থাকতে কষ্ট', 'খাবার খেতে কষ্ট', 'ঘুম ভেঙে যায়', 'জানি না']],
        ['হজমের সঙ্গে কী পরিবর্তন হয়?', ['খেতে ইচ্ছা কমে', 'অল্পতেই পেট ভরে', 'খাবার উঠে আসে', 'মলত্যাগে পরিবর্তন', 'খাওয়ার পরে ভারী লাগে', 'জানি না']],
        ['লিভার সমস্যার প্রাসঙ্গিক লক্ষণ', ['চোখের রং বদলায়', 'প্রস্রাব গাঢ়', 'মল ফ্যাকাশে', 'পেটের আকার বাড়ে', 'সহজে রক্তপাত', 'উপসর্গ নেই', 'জানি না']],
        ['মলত্যাগ বা মলদ্বারের পরিবর্তন', ['মলত্যাগে অতিরিক্ত চাপ', 'মলত্যাগে ব্যথা', 'মলের গঠনে পরিবর্তন', 'মলত্যাগের পরে অস্বস্তি', 'মলদ্বারে গাঁট', 'জানি না']],
        ['ত্বক বা চুলের চেহারায় পরিবর্তন', ['লাল বা ফোলা', 'চামড়া খসে', 'রস বের হয়', 'কালচে দাগ', 'চুলকালে ক্ষত', 'ছড়িয়ে পড়ছে', 'জানি না']],
        ['নড়াচড়ায় কোন কাজটি ব্যাহত?', ['হাঁটা', 'সিঁড়ি ওঠা', 'বসা থেকে ওঠা', 'হাত তোলা', 'জিনিস ধরা', 'বিশেষ অসুবিধা নেই', 'জানি না']],
        ['ব্যথায় দৈনন্দিন কোন কাজটি কঠিন?', ['হাঁটা', 'বসা', 'শোয়া', 'চিবানো বা খাওয়া', 'ভার তোলা', 'বিশেষ অসুবিধা নেই', 'জানি না']],
        ['প্রস্রাব বা কিডনি সমস্যার বিশেষ পরিবর্তন', ['প্রস্রাব কমে গেছে', 'প্রস্রাব বেশি হচ্ছে', 'রং বদলেছে', 'ধারায় সমস্যা', 'মুখ বা পা ফুলছে', 'বিশেষ পরিবর্তন নেই', 'জানি না']],
        ['নারীস্বাস্থ্যের সমস্যায় কোন পরিবর্তন?', ['চক্র বদলায়', 'স্রাব বদলায়', 'ব্যথা বাড়ে', 'গন্ধ বদলায়', 'অস্বাভাবিক রক্তপাত', 'জানি না']],
        ['পুরুষস্বাস্থ্যের সমস্যায় কোন পরিবর্তন?', ['প্রস্রাবের ধারা বদলেছে', 'ফোলা বা গাঁট', 'অস্বাভাবিক স্রাব', 'ব্যথা ছড়ায়', 'দৈনন্দিন অস্বস্তি', 'জানি না']],
        ['শিশুর সমস্যা কোথায় বেশি বোঝা যায়?', ['বাড়িতে', 'স্কুলে', 'খেলার সময়', 'খাওয়ার সময়', 'ঘুমের সময়', 'সব পরিবেশে', 'জানি না']],
        ['মানসিক বা ঘুমের সমস্যায় কী প্রভাব পড়ে?', ['সামাজিক যোগাযোগে', 'কাজ বা পড়াশোনায়', 'ঘুমে', 'খাওয়ায়', 'পরিবার বা সম্পর্কে', 'বিশেষ প্রভাব নেই', 'জানি না']],
        ['জ্বর বা দুর্বলতায় কী শারীরিক পরিবর্তন?', ['কাঁপুনি', 'ঘাম', 'খিদে কম', 'মাথা হালকা লাগে', 'নড়াচড়ায় দুর্বল', 'জানি না']],
        ['মুখ বা দাঁতের সমস্যায় কোন কাজটি কঠিন?', ['চিবানো', 'ঠান্ডা-গরম খাওয়া', 'মুখ খোলা', 'গিলতে পারা', 'কথা বলা', 'বিশেষ অসুবিধা নেই', 'জানি না']],
        ['হৃদ্‌যন্ত্র বা রক্তচাপের সঙ্গে কী পরিবর্তন?', ['পরিশ্রমে বুক চাপ', 'শুয়ে শ্বাসকষ্ট', 'স্পন্দন অনিয়মিত', 'পা ফুলে', 'মাথা ঘোরে', 'উপসর্গ নেই', 'জানি না']],
        ['হরমোন বা শর্করার সমস্যায় পরিবর্তন', ['তৃষ্ণা', 'প্রস্রাবের পরিমাণ', 'ওজন', 'তাপমাত্রা সহ্য', 'ঘুম', 'মন-মেজাজ', 'উপসর্গ নেই', 'জানি না']],
        ['অ্যালার্জির সন্দেহ হলে কোন সংস্পর্শে?', ['খাবার', 'ধুলো', 'পোষা প্রাণী', 'ওষুধ', 'প্রসাধনী', 'আবহাওয়া', 'কারণ জানা নেই']],
        ['আঘাত বা ক্ষতের বর্তমান চেহারা', ['লাল', 'ফোলা', 'পুঁজ', 'গরম লাগে', 'রক্তপাত', 'আকার বাড়ছে', 'জানি না']],
        ['ওজন বা পুষ্টির সমস্যায় কী প্রভাব?', ['ক্ষুধা', 'খাওয়ার পরিমাণ', 'হজম', 'শক্তি', 'দৈনন্দিন কাজ', 'শরীরের মাপ', 'জানি না']]
    ];
    // Each of the 190 problems has a hand-curated, distinct set of observable patterns.
    // Selecting patterns reveals only relevant follow-ups; the common history is not re-asked.
    function patternExtra(item) {
        if (window.RogilipiV10?.profiles?.[item.id]?.questionEngineVersion === '10.1')
            return '';
        if (item.name === 'একজিমা')
            return ''; // Eczema already has its richer dry/wet/cracked/bloody branch above.
        const options = complaintFacets[item.ci][item.ii];
        const chosen = selected('complaint', item.id, 'specificPattern').filter(v => !['জানি না', 'অন্যান্য', 'উপসর্গ নেই', 'বিশেষ পরিবর্তন নেই', 'বিশেষ অসুবিধা নেই'].includes(v));
        const any = rx => chosen.some(x => rx.test(x));
        const [categoryQuestion, categoryOptions] = patternCategoryDetails[item.ci];
        return `<div class="smart-block condition-patterns">
      <h4>✦ ${html(item.name)} — রোগভিত্তিক ধরন ও বৈশিষ্ট্য</h4>
      <p class="qhint">রোগের নাম নয়, রোগীর বাস্তবে দেখা লক্ষণ নির্বাচন করুন। একাধিক উত্তর দেওয়া যায়। উত্তর অনুযায়ী নিচে নতুন প্রশ্ন খুলবে।</p>
      ${choice('এই সমস্যাটি কীভাবে দেখা দেয়?', 'complaint', item.id, 'specificPattern', [...options, 'জানি না', 'অন্যান্য'])}
      ${chosen.length ? `<div class="facet-followups"><h5>নির্বাচিত বৈশিষ্ট্য অনুযায়ী অতিরিক্ত প্রশ্ন</h5>
        ${window.RogilipiV10?.profiles?.[item.id]?.type === 'cognition' ? '' : choice(categoryQuestion, 'complaint', item.id, 'patternCategory', categoryOptions)}
        ${any(/রক্তপাত|রক্তযুক্ত|রক্তমিশ্রিত|রক্তের জমাট|উজ্জ্বল লাল রক্ত|গাঢ় লাল রক্ত|চুলকিয়ে রক্ত|মলে রক্ত|প্রস্রাবে রক্ত|মাড়ি থেকে রক্ত|রক্তবমি|কালো মল/) ? choice('রক্তপাতের আরও বৈশিষ্ট্য (আগের উত্তর পুনরায় নয়)', 'complaint', item.id, 'patternBlood', ['অল্প বা দাগের মতো', 'ফোঁটা ফোঁটা', 'ধারাবাহিক', 'জমাট রক্ত', 'উজ্জ্বল লাল', 'গাঢ় লাল', 'কালো', 'জানি না', 'অন্যান্য'].filter(x => !chosen.some(v => v.includes(x)))) : ''}
        ${any(/স্রাব|রস|কফ|পুঁজ|বমি(?!ভাব)|ভেজা|পানিভর্তি|কান দিয়ে|হলুদ রস|সবুজ/) ? choice('স্রাব / কফ / রসের আরও বৈশিষ্ট্য (আগের উত্তর পুনরায় নয়)', 'complaint', item.id, 'patternFluid', ['স্বচ্ছ', 'সাদা', 'হলুদ', 'সবুজ', 'আঠালো', 'পানির মতো', 'ঘন', 'দুর্গন্ধ', 'অল্প', 'বেশি', 'জানি না', 'অন্যান্য'].filter(x => !chosen.some(v => v.includes(x)))) : ''}
        ${any(/ব্যথা|চাপধরা|ধুকপুক|মোচড়ানো|জ্বালা|টানটান|খচখচ|বিদ্যুৎ/) ? choice('ব্যথা বা অস্বস্তির বিশেষ ধরন', 'complaint', item.id, 'patternPain', ['পর্যায়ক্রমে আসে', 'একটানা থাকে', 'স্পন্দনের মতো', 'ছড়িয়ে যায়', 'স্পর্শে সংবেদনশীল', 'গভীর থেকে অনুভূত হয়', 'উপরিভাগে অনুভূত হয়', 'জানি না', 'অন্যান্য']) : ''}
        ${any(/কাশি|কফ/) ? choice('কাশি হলে তার বিশেষ প্রকৃতি', 'complaint', item.id, 'patternCough', ['একবারে কয়েকবার কাশে', 'দমক শুরু হলে থামতে চায় না', 'ঘুম ভাঙে', 'কাশির পরে বমি', 'গলা খুসখুস', 'শ্বাস নিতে কষ্ট', 'জানি না', 'অন্যান্য']) : ''}
        ${item.ci === 0 && !['cognition', 'developmental'].includes(window.RogilipiV10?.profiles?.[item.id]?.type) ? choice('মাথা বা স্নায়ুর সমস্যার বিশেষ পূর্বলক্ষণ (থাকলে)', 'complaint', item.id, 'patternHead', ['চোখে ঝলকানি', 'দৃষ্টি ঝাপসা', 'কান ভোঁভোঁ', 'বমিভাব', 'দুর্বল হয়ে যায়', 'কথা জড়িয়ে যায়', 'পূর্বলক্ষণ নেই', 'জানি না', 'অন্যান্য']) : ''}
        ${item.ci === 1 ? choice('চোখের সমস্যার নির্দিষ্ট পরিবর্তন', 'complaint', item.id, 'patternEye', ['দৃষ্টি কমে', 'আলো সহ্য হয় না', 'চোখের পাতা আটকে যায়', 'চোখের কোণে ফোলা', 'আলোয় রঙিন বলয়', 'নতুন কালো দাগ', 'বিশেষ কিছু নেই', 'জানি না', 'অন্যান্য']) : ''}
        ${item.ci === 17 ? choice('হৃদ্‌যন্ত্রের সমস্যার সময় গুরুত্বপূর্ণ পরিবর্তন', 'complaint', item.id, 'patternCardiac', ['পরিশ্রমে শুরু', 'বিশ্রামেও হয়', 'হাত বা চোয়ালে অস্বস্তি', 'অজ্ঞান লাগা', 'ঠান্ডা ঘাম', 'হঠাৎ বেড়ে গেছে', 'জানি না', 'অন্যান্য']) : ''}
        ${any(/ফোলা|গাঁট|দানা|ফোসকা|চাকা|খোসা|ক্ষত/) ? choice('ফোলা, গাঁট বা ক্ষতের বৈশিষ্ট্য', 'complaint', item.id, 'patternLesion', ['ছোট', 'বড়', 'একাধিক', 'শক্ত', 'নরম', 'লাল', 'গরম', 'ব্যথাযুক্ত', 'ছড়িয়ে পড়ছে', 'জানি না', 'অন্যান্য']) : ''}
        ${any(/ঝিনঝিন|অবশ|সুঁই|শিরশির|দুর্বল|শক্তি কম|কাঁপ|খিঁচুনি/) ? choice('স্নায়ু বা পেশির লক্ষণ কেমন হয়?', 'complaint', item.id, 'patternNerve', ['একটানা', 'আক্রমণ আকারে', 'একপাশে', 'দুই পাশে', 'হঠাৎ শুরু', 'ধীরে বাড়ছে', 'নড়াচড়ায় অসুবিধা', 'জানি না', 'অন্যান্য']) : ''}
        ${any(/শ্বাস|হাঁপ|শোঁশোঁ|কথা বলতে কষ্ট/) ? choice('শ্বাসের সমস্যায় কার্যক্ষমতা', 'complaint', item.id, 'patternBreath', ['শুধু পরিশ্রমে', 'অল্প হাঁটলেই', 'বিশ্রামেও', 'শুয়ে থাকলে', 'রাতে ঘুম ভাঙে', 'কথা বলতে কষ্ট', 'জানি না', 'অন্যান্য']) : ''}
        ${any(/মাসিক|চক্র|প্যাড|রজঃ|মেনোপজ/) ? choice('মাসিকের চক্রের সঙ্গে এ বৈশিষ্ট্যের সম্পর্ক', 'complaint', item.id, 'patternCycle', ['মাসিকের আগে', 'প্রথম দিন', 'চলাকালে', 'শেষে', 'মাঝে অনিয়মিত', 'মাসিক বন্ধের পর', 'জানি না', 'অন্যান্য']) : ''}
        ${any(/ঘুম|স্বপ্ন|আতঙ্ক|ভয়|উদ্বেগ|মেজাজ|মনোযোগ|আচরণ|অবাধ্য|শান্ত/) ? choice('এই আচরণ বা অনুভূতির সময় পরিস্থিতি', 'complaint', item.id, 'patternBehavior', ['একা থাকলে', 'মানুষের সঙ্গে', 'ঘুমের আগে', 'ঘুম থেকে উঠে', 'চাপের সময়ে', 'অপ্রত্যাশিতভাবে', 'জানি না', 'অন্যান্য']) : ''}
        ${any(/রিপোর্ট|স্ক্যান|গ্রেড|HbA1c|ALT|AST|বিলিরুবিন|শর্করা|ইসিজি|ডায়ালাইসিস|এনজিওগ্রাম|ইকো/) ? field('সংশ্লিষ্ট রিপোর্টের নাম, তারিখ, ফল এবং একক (থাকলে)', 'complaint', item.id, 'patternReport', { placeholder: 'যেমন: ১২/১০/২০২৬; পরীক্ষার নাম ও মান' }) : ''}
        ${choice('নির্বাচিত বৈশিষ্ট্যগুলো কতটা সমস্যার সৃষ্টি করে?', 'complaint', item.id, 'patternImpact', ['সামান্য', 'মাঝারি', 'গুরুতর', 'স্বাভাবিক কাজ ব্যাহত', 'ঘুমে প্রভাব', 'চলাফেরায় প্রভাব', 'জানি না', 'অন্যান্য'], false)}
        ${field('নির্বাচিত লক্ষণগুলোর অতিরিক্ত পর্যবেক্ষণ', 'complaint', item.id, 'patternNotes', { rows: 2, placeholder: 'বিশেষ কোনো পরিবর্তন থাকলে লিখুন (ঐচ্ছিক)' })}
      </div>` : ''}
    </div>`;
    }
    // Show the focused V8 questions inside the appropriate complaint accordion.
    // The 190-item facet selection is already rendered in patternExtra, so do not duplicate it.
    function v8ConditionFocus(item) {
        const facts = obj('complaint', item.id);
        const questions = window.RogilipiV8?.questionBank(item.name, { conditionId: item.id, facts })?.filter(q => q.source === 'v10-specific') || [];
        if (!questions.length)
            return '';
        return `<details class="v8-focus-questions" data-part="focus:${html(item.id)}" ${activeOpen.has('focus:' + item.id) ? 'open' : ''}>
      <summary>✦ ${html(item.name)} — রোগভিত্তিক প্রশ্ন ও উত্তর (${questions.length}) <span>⌄</span></summary>
      <div class="v8-focus-body"><p class="qhint">প্রশ্নের সঙ্গে সম্ভাব্য উত্তর রয়েছে। প্রতিটি প্রশ্নের পাশে/নিচে নিজের ভাষায় অতিরিক্ত তথ্য লিখতে পারবেন। প্রয়োজনীয় উত্তর না জানলে “নিশ্চিত নই” নির্বাচন করুন।</p>
      ${questions.map(q => `<div class="v8-question-block">${q.answerType === 'text' ? field(q.text, 'complaint', item.id, q.field, { rows: q.rows || 2, placeholder: q.placeholder || 'রোগীর নিজের ভাষায় লিখুন' }) : `${choice(q.text, 'complaint', item.id, q.field, q.options, !!q.multiple, '', true)}${(selected('complaint', item.id, q.field).some(v => /^(?:অন্যান্য|Other|নিজের ভাষায় লিখব)/.test(v)) || facts[q.field + ':other']) ? field('অন্যান্য / নিজের ভাষায় বিস্তারিত', 'complaint', item.id, q.field + ':other', { rows: 2, placeholder: 'অতিরিক্ত তথ্য, মান, একক বা তারিখ' }) : ''}`}</div>`).join('')}
      </div></details>`;
    }
    function renderComplaint(item) {
        if (item.custom)
            return renderCustomComplaint(item);
        const t = getTemplate(item), id = item.id, d = obj('complaint', id);
        const policy = window.RogilipiV10?.profiles?.[id] || {};
        const skipPhysical = policy.canPhysical === false || developmental.test(item.name) || kidney.test(item.name) || liver.test(item.name) || /ডায়াবেটিস|থাইরয়েড|হরমোন|রক্তচাপ|রক্তে শর্করা|অপুষ্টি|ভিটামিনের ঘাটতি/.test(item.name);
        const words = window.conditionQuestionSets?.[item.ci]?.[item.ii] || [];
        const skinSpecific = item.name === 'একজিমা';
        const specificQuestions = uniq([...(t.extra || []).filter(q => !/^কখন প্রথম হয়েছিল|^আগে এমন হয়েছিল/.test(q)), ...words]).filter(q => !skinSpecific || !/ত্বক শুষ্ক ও ফাটা|শুষ্ক, ভেজা নাকি রস|চামড়ায় ফুসকুড়ি|স্রাবের রং, গন্ধ/.test(q));
        const location = skipPhysical ? '<p class="qhint">এই সমস্যার জন্য বিশেষ প্রশ্ন নিচে আছে।</p>' :
            `${choice(t.locationPrompt || 'ঠিক কোথায় সমস্যা হয়? (Location)', 'complaint', id, 'place', t.place)}
       ${choice('ডান, বাম বা উভয় পাশ', 'complaint', id, 'side', ['ডান', 'বাম', 'উভয়', 'মাঝখানে', 'প্রযোজ্য নয়'], false)}
       ${choice('কেমন অনুভূতি হয়? (Sensation)', 'complaint', id, 'feeling', t.feeling)}
       ${choice('অন্য জায়গায় ছড়ায়?', 'complaint', id, 'radiates', ['হ্যাঁ', 'না', 'জানি না'], false)}
       ${d.radiates === 'হ্যাঁ' ? `${field('কোথা থেকে শুরু?', 'complaint', id, 'spreadFrom', { placeholder: 'ঐচ্ছিক' })}${field('কোথায় ছড়ায়?', 'complaint', id, 'spreadTo', { placeholder: 'ঐচ্ছিক' })}` : ''}`;
        const modalityParts = old.originalModalityGroups.filter(m => (policy.modalityGroups || []).includes(m.key)).map(m => subpart(`mod:${id}:${m.key}`, m.title, `${choice('Aggravation — কীসে বাড়ে?', 'complaint', id, `worse:${m.key}`, m.aggravation)}
       ${choice('Amelioration — কীসে কমে?', 'complaint', id, `better:${m.key}`, m.amelioration)}
       ${(selected('complaint', id, `worse:${m.key}`).length || selected('complaint', id, `better:${m.key}`).length) ? `<div class="inline-fields">${field('নির্দিষ্ট সময়', 'complaint', id, `modTime:${m.key}`, { type: 'time' })}${field('কতক্ষণ বা কতবার?', 'complaint', id, `modDuration:${m.key}`, { placeholder: 'ঐচ্ছিক' })}</div>` : ''}`)).join('');
        const associatedOptions = policy.concomitantOptions || t.associated;
        const concomitants = selected('complaint', id, 'associated');
        const causes = selected('complaint', id, 'causeCategories');
        const profile = window.RogilipiV8?.v8Profiles?.[id];
        const showPopular = policy.canModalities === true;
        const allowFrequency = policy.canFrequency === true;
        const allowTimed = policy.canTimed === true;
        const allowPain = policy.canPain === true;
        return `<article class="complaint-panel" data-complaint="${id}"><header><div><small>${html(item.category)}</small><h3>${html(item.name)}</h3></div><button type="button" class="remove-choice" data-remove="${id}" aria-label="${html(item.name)} বাদ দিন">✕</button></header>
      ${part(`part:loc:${id}`, skipPhysical ? '১. রোগের অবস্থা ও বিশেষ লক্ষণ' : '১. Location ও Sensation', location, true)}
      ${part(`part:time:${id}`, '২. শুরু, সময়, স্থায়িত্ব ও পুনরাবৃত্তি', `${choice('কীভাবে শুরু হয়েছে?', 'complaint', id, 'onset', ['হঠাৎ', 'ধীরে ধীরে', 'জন্ম থেকে', 'অনেকদিনের', 'জানি না'], false)}
         <div class="inline-fields">${field('কতদিন ধরে?', 'complaint', id, 'duration', { placeholder: 'যেমন ২ মাস' })}${field('শুরুর তারিখ (জানা থাকলে)', 'complaint', id, 'startDate', { type: 'date' })}</div>
         ${allowFrequency ? choice('কত ঘনঘন হয়?', 'complaint', id, 'frequency', ['প্রতিদিন', 'দিনে একাধিকবার', 'সপ্তাহে কয়েকবার', 'মাসে কয়েকবার', 'মাঝে মাঝে', 'একটানা', 'একবার হয়েছে', 'নিশ্চিত নই'], false) : '<p class="qhint">এই সমস্যায় অপ্রাসঙ্গিক Frequency প্রশ্ন বাদ দেওয়া হয়েছে।</p>'}
         ${allowTimed ? choice('কোন সময় বেশি হয়?', 'complaint', id, 'timeOfDay', ['ভোর', 'সকাল', 'দুপুর', 'বিকেল', 'সন্ধ্যা', 'রাত', 'নির্দিষ্ট সময় নেই'], false) : ''}
         ${field('প্রতিবার লক্ষণ কতক্ষণ থাকে?', 'complaint', id, 'episodeDuration', { placeholder: 'ঐচ্ছিক — যেমন ১০ মিনিট' })}`)}
      ${part(`part:mod:${id}`, '৩. Modalities — কীসে বাড়ে ও কমে', `
         ${showPopular ? choice('এই সমস্যায় সাধারণত কীসে বাড়ে?', 'complaint', id, 'worsePopular', policy.modalityAggravation || t.worse) : ''}
         ${showPopular ? choice('এই সমস্যায় সাধারণত কীসে কমে?', 'complaint', id, 'betterPopular', policy.modalityAmelioration || t.better) : ''}
         ${showPopular ? modalityParts : ''}
         <div class="inline-fields">${field('Modalities নিয়ে অন্য বিস্তারিত', 'complaint', id, 'modNote', { rows: 2, placeholder: 'ঐচ্ছিক' })}</div>`)}
      ${part(`part:con:${id}`, '৪. Concomitants — সঙ্গে থাকা লক্ষণ', `${choice('একই সময়ে আর কী কী লক্ষণ হয়?', 'complaint', id, 'associated', uniq([...(associatedOptions || []), 'অন্যান্য']), true, 'নির্বাচিত উপসর্গের সময় ও বিস্তারিত নিচে দিতে পারবেন।', true)}
         ${concomitants.includes('অন্যান্য') || d.associatedOther ? field('অন্যান্য সঙ্গে থাকা লক্ষণ লিখুন', 'complaint', id, 'associatedOther', { rows: 2, placeholder: 'রোগীর নিজের ভাষায় অন্যান্য উপসর্গ লিখুন' }) : ''}
         ${d['associated:other'] ? field('আগের সংরক্ষিত অন্যান্য লক্ষণ', 'complaint', id, 'associated:other', { rows: 2 }) : ''}
         ${concomitants.map(v => `<div class="linked"><b>${html(v)}</b>${choice('মূল সমস্যার তুলনায় কখন?', 'complaint', id, `associatedTiming:${v}`, ['আগে', 'একই সময়ে', 'পরে', 'অনিয়মিত', 'জানি না'], false)}${field('কতক্ষণ থাকে / কতবার হয়?', 'complaint', id, `associatedNote:${v}`, { placeholder: 'ঐচ্ছিক' })}</div>`).join('')}`)}
      ${part(`part:cause:${id}`, '৫. Causation — শুরুর সম্ভাব্য কারণ', `${(policy.causationOptions || []).length ? choice('কোন ঘটনা/পরিবর্তনের সঙ্গে সমস্যার শুরু বা বাড়ার সম্পর্ক লক্ষ্য করেছেন?', 'complaint', id, 'causeCategories', policy.causationOptions, true, 'এটি রোগীর নিজস্ব পর্যবেক্ষণ; কারণ নিশ্চিত করে না।') : ''}
         ${causes.map(v => `<div class="linked"><b>${html(v)}</b>${field('ঘটনা/পরিস্থিতির বিস্তারিত', 'complaint', id, `cause:${v}`, { rows: 1, placeholder: 'রোগীর নিজের ভাষায় লিখুন' })}</div>`).join('')}
         <div class="inline-fields">${field('ঘটনার তারিখ', 'complaint', id, 'causeDate', { type: 'date' })}${field('কতক্ষণ পরে সমস্যা শুরু?', 'complaint', id, 'causeInterval', { placeholder: 'ঐচ্ছিক' })}</div>
         ${field('রোগীর নিজের ব্যাখ্যা', 'complaint', id, 'causeExplanation', { rows: 2 })}`)}
      ${part(`part:extra:${id}`, '৬. সমস্যা বিশেষ প্রশ্ন ও নিজের বক্তব্য', `${patternExtra(item)}
         ${v8ConditionFocus(item)}
         ${policy.questionEngineVersion === '10.1' ? '' : conditionExtra(item)}
         ${policy.questionEngineVersion === '10.1' ? '' : (!['cognition', 'sleep', 'measurement', 'growth', 'developmental', 'seizure', 'hair', 'structural'].includes(policy.type) ? part(`part:original:${id}`, 'অতিরিক্ত রোগভিত্তিক লিখিত প্রশ্ন (ঐচ্ছিক)', specificQuestions.map((q, i) => field(q, 'complaint', id, `question:${i}`, { rows: 2, placeholder: 'ঐচ্ছিক' })).join('')) : '')}
         ${field('বিশেষ বা অস্বাভাবিক লক্ষণ (থাকলে)', 'complaint', id, 'peculiarNote', { rows: 2, placeholder: 'যেমন একটি লক্ষণ কমলে অন্যটি হয়; নিজের ভাষায় লিখুন' })}
         ${field('রোগীর অতিরিক্ত বক্তব্য', 'complaint', id, 'ownWords', { rows: 3, placeholder: 'নিজের ভাষায় লিখুন' })}`)}
    </article>`;
    }
    function duplicatePatientHint() {
        if (publicCase)
            return '';
        const phone = window.RogilipiPatientSearchV1024?.normalize(state.patient?.phone || '').replace(/\D/g, '') || '';
        if (phone.length < 10)
            return '';
        const matched = (window.RogilipiMaster?.list() || []).filter(r => r.id !== state.patient?.patientId && window.RogilipiPatientSearchV1024?.normalize(r.patient?.phone || '').replace(/\D/g, '') === phone).slice(0, 3);
        return matched.length ? `<aside class="privacy-msg" style="background:#fff7e3;border:1px solid #dfc77b;color:#795b26" role="status"><strong>⚠ সম্ভাব্য একই মোবাইল নম্বর:</strong> ${matched.map(r => html(r.patient?.name || 'নাম নেই') + ' (' + html(window.RogilipiPatientSearchV1024?.alias(r.id) || r.id) + ')').join(', ')}। একই নম্বর পরিবারের একাধিক রোগীরও হতে পারে—নতুন রেকর্ডের আগে পরিচয় মিলিয়ে দেখুন। স্বয়ংক্রিয়ভাবে কোনো রেকর্ড এক করা হবে না।</aside>` : '';
    }
    function patientStep() {
        const names = state.selected.map(id => byId.get(id)?.name).filter(Boolean);
        return `<div class="step-intro"><h3>রোগীর পরিচয়</h3></div>
      <div class="v65-selected-chief"><strong>নির্বাচিত সমস্যা:</strong> ${names.map(html).join(' · ') || 'এখনো নির্বাচন করা হয়নি — পরের ধাপে যোগ করতে পারবেন'}</div>
      <div class="inline-fields">${field('রোগীর নাম', 'patient', '', 'name', { placeholder: 'রোগীর নাম লিখুন' })}${field('বয়স (জন্মতারিখ লাগবে না)', 'patient', '', 'age', { placeholder: 'যেমন: ৩৫ বছর' })}${field('মোবাইল', 'patient', '', 'phone', { type: 'tel', placeholder: 'ঐচ্ছিক' })}${field('ঠিকানা', 'patient', '', 'address', { placeholder: 'ঐচ্ছিক' })}${field('কেস নেওয়ার তারিখ', 'patient', '', 'visitDate', { type: 'date' })}</div>
      <div id="v1024DuplicateHint" aria-live="polite">${duplicatePatientHint()}</div>
      ${choice('লিঙ্গ / পরিচয়', 'patient', '', 'gender', ['নারী', 'পুরুষ', 'অন্যান্য', 'উল্লেখ করতে চাই না'], false)}
      <div class="inline-fields">${field('উচ্চতা — ফুট', 'patient', '', 'heightFeet', { type: 'number', placeholder: 'যেমন ৫' })}${field('উচ্চতা — ইঞ্চি (০–১১)', 'patient', '', 'heightInches', { type: 'number', placeholder: 'যেমন ৬' })}${field('ওজন — কেজি', 'patient', '', 'weight', { type: 'number', placeholder: 'যেমন ৬৫' })}</div>
      ${field('রোগী বা অভিভাবকের নিজের ভাষায় প্রধান অভিযোগ', 'patient', '', 'opening', { rows: 3, placeholder: 'যেমন: পায়খানার সময় রক্ত যায়, গুটি বের হয়…' })}`;
    }
    function stepComplaints() {
        const current = state.selected.map(id => byId.get(id)).filter(Boolean);
        return `<label class="input-field"><span>প্রধান রোগ বা অভিযোগ</span><input type="search" id="caseSearch" placeholder="রোগ নির্বাচন করুন অথবা নিজের রোগের নাম লিখুন" autocomplete="off" maxlength="160"></label><div class="add-list" id="caseSearchItems"></div>
      ${current.map(renderComplaint).join('')}`;
    }
    // V6.5: show 3 complete question/answer cards per page rather than all Generals at once.
    // Each card has its own independent free-text Other field, stored next to the answer.
    function generalCard(card) {
        // Reuse an existing Other option or add exactly one; preserve legacy written answers.
        const renderGeneral = (q, main) => {
            const items = uniq([...q.options, ...(main ? ['জানি না', 'প্রযোজ্য নয়', 'উত্তর দিতে চাই না'] : ['জানি না', 'প্রযোজ্য নয়'])]);
            if (!items.some(v => /^(?:অন্যান্য|অন্য|Other)(?:$|[\s/—:(])/i.test(v)))
                items.push('অন্যান্য');
            const answered = selected('physical', '', q.field);
            const custom = String(state.physical[q.field + ':other'] ?? '').trim();
            return choice(q.text, 'physical', '', q.field, items, q.multiple !== false, '', true) +
                ((custom || answered.some(v => /^(?:অন্যান্য|অন্য|Other)(?:$|[\s/—:(])/i.test(v))) ? field('অন্যান্য / নিজের ভাষায় লিখুন', 'physical', '', q.field + ':other', { rows: 2, placeholder: 'বাড়তি বিবরণ…' }) : '');
        };
        const main = renderGeneral(card, true), other = '';
        const followups = (card.details || []).map(f => `<div class="v65-followup">${renderGeneral(f, false)}</div>`).join('');
        return `<section class="v65-question-card"><div class="v65-question-title">${html(card.title)}</div>${main}${other}${followups}</section>`;
    }
    // Historical V6.3 fields remain editable in this optional panel for restored drafts.
    function legacyPhysicalQuestions() {
        const p = old.originalPhysicalOptions;
        const fields = [
            ['তৃষ্ণা (পুরোনো উত্তর)', 'thirst', ['বেশি — Increased', 'কম — Decreased', 'স্বাভাবিক — Normal', 'পিপাসা নেই — Thirstless'], false],
            ['ক্ষুধা (পুরোনো উত্তর)', 'appetite', ['বেশি — Increased', 'কম — Decreased', 'স্বাভাবিক — Normal', 'ক্ষুধা নেই — Loss'], false],
            ['খাবারের পছন্দ (পুরোনো উত্তর)', 'foodDesire', p.food, true],
            ['খাবারের অপছন্দ (পুরোনো উত্তর)', 'foodAversion', p.food, true],
            ['মলত্যাগের অভ্যাস', 'stoolHabit', ['প্রতিদিন', 'একদিন পরপর', '২–৩ দিন পর', 'অনিয়মিত', 'জানি না'], false],
            ['মলের প্রকৃতি', 'stoolNature', ['শক্ত — Hard', 'দলাযুক্ত — Lumpy', 'স্বাভাবিক — Formed', 'নরম — Soft', 'থকথকে — Mushy', 'পানির মতো — Watery'], false],
            ['মলের রং', 'stoolColor', p.stoolColor, true],
            ['মলত্যাগের চাপ', 'stoolUrge', p.stoolUrge, true],
            ['মলের সহযোগী লক্ষণ', 'stoolSymptoms', p.stoolSymptoms, true],
            ['ঘুম (পুরোনো উত্তর)', 'sleep', p.sleep, true],
            ['ঘাম (পুরোনো উত্তর)', 'sweat', p.sweat, true],
            ['গরম-ঠান্ডা (পুরোনো উত্তর)', 'thermal', p.thermal, true],
            ['প্রস্রাব (পুরোনো উত্তর)', 'urine', p.urine, true],
            ['হজম (পুরোনো উত্তর)', 'digestive', p.digestive, true],
            ['শ্বাসতন্ত্র (পুরোনো উত্তর)', 'respiratory', p.respiratory, true],
            ['ত্বক (পুরোনো উত্তর)', 'skin', p.skin, true]
        ];
        return `<p class="qhint">পুরোনো V6.3 Draft-এর উত্তর সংশোধনের জন্য রাখা হয়েছে। নতুন Generals Card-এ একই তথ্য দেওয়া থাকলে আবার পূরণ করার প্রয়োজন নেই।</p><div class="physical-list">${fields.map(([title, key, options, multiple]) => choice(title, 'physical', '', key, [...options, 'অন্যান্য', 'জানি না', 'প্রযোজ্য নয়'], multiple)).join('')}</div>`;
    }
    function physicalStep() {
        const gen = window.RogilipiExpandedGenerals;
        const names = state.selected.map(id => byId.get(id)?.name || '').filter(Boolean);
        const mods = state.generalModules;
        const cards = gen.cards(mods, state.physical, window.RogilipiV6.modules);
        const answered = cards.filter(c => { const v = state.physical[c.field]; return Array.isArray(v) ? v.length : !!String(v ?? '').trim() || !!String(state.physical[c.field + ':other'] ?? '').trim(); }).length;
        const groupLabel = { core: '১. Physical Generals — তৃষ্ণা, ক্ষুধা, খাদ্য, ঘুম, ঘাম, Thermal', stool: '২. Stool & Rectum — মল ও পায়ুপথ', urine: '৩. Urine — প্রস্রাব', extremities: '৪. Extremities — হাত-পা', skin: '৫. Skin — ত্বক', dreams: '৬. Dreams — স্বপ্ন', energy: '৭. Energy — শক্তি', abdomen: '৮. Digestive — পেট ও হজম', respiratory: '৯. Respiratory — শ্বাসপ্রশ্বাস', mouth: '১০. Mouth — মুখ', senses: '১১. Senses — ইন্দ্রিয়', weather: '১২. Weather — আবহাওয়া', movement: '১৩. Movement — নড়াচড়া', mental: '১৪. Mental Generals — মানসিক লক্ষণ', menstrual: '১৫. Reproductive — মাসিক ও প্রজনন', fever: '১৬. Fever — জ্বর' };
        // Core and every additional module appear at the same accordion level. An unopened
        // optional module is loaded only when selected: avoids rendering all questions at once.
        const groups = [['core', cards.filter(c => c.source === 'core')], ...gen.allModules.map(key => [key, cards.filter(c => c.source === key)])];
        const panels = groups.map(([key, rows]) => {
            const count = rows.filter(c => { const v = state.physical[c.field]; return Array.isArray(v) ? v.length : !!String(v ?? '').trim() || !!String(state.physical[c.field + ':other'] ?? '').trim(); }).length;
            const title = groupLabel[key] || window.RogilipiV6.modules[key]?.label || key;
            const optional = !mods.includes(key) && key !== 'core';
            const inner = optional ? '' : `${rows.map(generalCard).join('')}`;
            return `<details class="v8-general-module" data-part="gen:${key}" data-general-key="${key}" ${activeOpen.has('gen:' + key) ? 'open' : ''}><summary><span>${html(title.replace(/^[০-৯0-9]+[.।]\s*/, ''))}</span><small>${optional ? '' : count + '/' + rows.length}</small><b aria-hidden="true">⌄</b></summary><div class="v8-general-content" ${optional ? `data-lazy-general="${key}"` : ''}>${inner}</div></details>`;
        }).join('');
        return `<div class="v10-direct-generals">${panels}</div>${menstrualPart()}${field('অন্যান্য শারীরিক লক্ষণ ও মন্তব্য', 'physical', '', 'generalNote', { rows: 3 })}`;
    }
    function menstrualPart() {
        const status = selected('menstrual', '', 'status')[0];
        const active = status === 'হ্যাঁ — বর্তমানে মাসিক হয়';
        const notCurrent = status === 'বর্তমানে মাসিক হচ্ছে না' || status === 'মেনোপজ হয়েছে';
        return part('part:menstrual', 'মাসিক-সংক্রান্ত Physical Generals (ঐচ্ছিক)', `<p class="qhint">যাঁদের জন্য প্রযোজ্য কেবল তাঁরাই উত্তর দেবেন। লিঙ্গ বা পরিচয়ের ওপর ভিত্তি করে এই অংশ বাধ্যতামূলক নয়।</p>
      ${choice('মাসিকের ইতিহাস প্রযোজ্য কি?', 'menstrual', '', 'status', ['হ্যাঁ — বর্তমানে মাসিক হয়', 'বর্তমানে মাসিক হচ্ছে না', 'মেনোপজ হয়েছে', 'প্রযোজ্য নয়', 'উল্লেখ করতে চাই না'], false)}
      ${active ? `
        ${choice('মাসিকের নিয়মিততা', 'menstrual', '', 'regularity', ['নিয়মিত', 'অনিয়মিত', 'মাঝে মাঝে বন্ধ', 'জানি না'], false)}
        <div class="inline-fields">${field('কত দিন পরপর মাসিক হয়?', 'menstrual', '', 'interval', { placeholder: 'যেমন ২৮ দিন' })}${field('কত দিন রক্তপাত থাকে?', 'menstrual', '', 'duration', { placeholder: 'যেমন ৫ দিন' })}${field('শেষ মাসিকের শুরুর তারিখ (জানা থাকলে)', 'menstrual', '', 'lastStart', { type: 'date' })}</div>
        ${choice('রক্তপাতের পরিমাণ', 'menstrual', '', 'flow', ['খুব কম', 'কম', 'মধ্যম', 'বেশি', 'অত্যধিক', 'জানি না'], false)}
        ${choice('রক্তের রং', 'menstrual', '', 'color', ['উজ্জ্বল লাল', 'গাঢ় লাল', 'বাদামি', 'কালচে', 'পরিবর্তিত হয়', 'জানি না'], true)}
        ${choice('জমাট রক্ত (Clots)', 'menstrual', '', 'clots', ['থাকে', 'থাকে না', 'বেশি', 'অল্প', 'জানি না'], false)}
        ${choice('মাসিকের ব্যথা', 'menstrual', '', 'pain', ['ব্যথা নেই', 'তলপেটে', 'কোমরে', 'পায়ে ছড়ায়', 'অন্যান্য'], true)}
        ${choice('ব্যথা কখন হয়?', 'menstrual', '', 'painTiming', ['মাসিকের আগে', 'প্রথম দিন', 'মাসিক চলাকালে', 'মাসিকের পরে', 'সবসময়'], true)}
        ${choice('কীসে বাড়ে?', 'menstrual', '', 'worse', ['ঠান্ডায়', 'গরমে', 'নড়াচড়ায়', 'বিশ্রামে', 'চাপে', 'জানি না', 'অন্যান্য'], true)}
        ${choice('কীসে কমে?', 'menstrual', '', 'better', ['গরম সেঁকে', 'বিশ্রামে', 'হাঁটলে', 'শুয়ে', 'চাপে', 'জানি না', 'অন্যান্য'], true)}
        ${choice('মাসিকের সঙ্গে অন্য লক্ষণ', 'menstrual', '', 'concomitants', ['মাথাব্যথা', 'বমিভাব', 'দুর্বলতা', 'মাথা ঘোরা', 'পাতলা পায়খানা', 'ঘাম', 'স্তনে ব্যথা', 'অন্যান্য'], true)}
        ${choice('মাসিকের সময়ে মানসিক পরিবর্তন', 'menstrual', '', 'mentalChanges', ['অস্থিরতা', 'রাগ', 'কান্না', 'উদ্বেগ', 'মন খারাপ', 'পরিবর্তন নেই', 'অন্যান্য'], true)}
        ${field('অন্য কোনো মাসিক-সংক্রান্ত লক্ষণ', 'menstrual', '', 'notes', { rows: 3 })}
      ` : ''}
      ${notCurrent ? `${choice('মাসিক না হওয়ার প্রাসঙ্গিক ইতিহাস', 'menstrual', '', 'absence', ['গর্ভাবস্থার সম্ভাবনা', 'স্তন্যদান', 'মেনোপজ', 'ওষুধ বা চিকিৎসা', 'অনিয়মিত চক্র', 'জানি না', 'অন্যান্য'], true)}${field('কতদিন ধরে মাসিক হচ্ছে না?', 'menstrual', '', 'absenceDuration', { placeholder: 'ঐচ্ছিক' })}${choice('মাসিক বন্ধ হওয়ার পর রক্তপাত হয়েছে?', 'menstrual', '', 'postMenopauseBleeding', ['হ্যাঁ', 'না', 'জানি না'], false)}` : ''}
      `);
    }
    const mentalTopics = [
        { id: 'mood', match: /কোনো কারণ ছাড়াই মেজাজ খারাপ|কারণ ছাড়াই মেজাজ খারাপ|মেজাজ খারাপ|ঘন ঘন মেজাজ বদল|Mood change/i, questions: [
                { key: 'pattern', title: 'মেজাজ খারাপ হওয়ার ধরন কী?', answers: ['হঠাৎ হয়', 'ধীরে ধীরে হয়', 'দিনের বেশিরভাগ সময় থাকে', 'কিছু সময়ের জন্য হয়', 'ওঠানামা করে', 'অন্যান্য', 'নিশ্চিত নই'] },
                { key: 'emotion', title: 'মেজাজ খারাপ হলে কোন অনুভূতি বেশি হয়?', answers: ['রাগ/বিরক্তি', 'মন খারাপ/দুঃখ', 'উদ্বেগ/অস্থিরতা', 'কান্না পায়', 'সবগুলো মিশ্রভাবে', 'অন্যান্য'] },
                { key: 'reason', title: 'কোনো কারণ বা পরিস্থিতি বুঝতে পারেন?', answers: ['কোনো স্পষ্ট কারণ বুঝি না', 'নির্দিষ্ট কথা/ঘটনার পরে', 'পরিবার/কাজ/পড়াশোনার চাপ', 'ঘুম কম হলে/ক্লান্তিতে', 'শারীরিক অসুস্থতা/ওষুধের সঙ্গে', 'নিশ্চিত নই'] },
                { key: 'duration', title: 'একবার মেজাজ খারাপ হলে কতক্ষণ থাকে?', answers: ['কয়েক মিনিট', 'কয়েক ঘণ্টা', 'সারাদিন', 'একাধিক দিন', 'সময় ভেদে বদলায়', 'নিশ্চিত নই'] },
                { key: 'impact', title: 'এতে দৈনন্দিন জীবনে কী প্রভাব পড়ে?', answers: ['কোনো উল্লেখযোগ্য প্রভাব নেই', 'কাজ/পড়াশোনায় মন বসে না', 'পরিবার/সম্পর্কে প্রভাব', 'ঘুম/ক্ষুধায় পরিবর্তন', 'দৈনন্দিন কাজ কঠিন হয়', 'অন্যান্য'] }
            ] },
        { id: 'fear', match: /ভয়|ভয়|আতঙ্ক|Fear/i, questions: [
                { key: 'kind', title: 'কীসে ভয় হয়?', answers: ['অন্ধকারে', 'একা থাকলে', 'মৃত্যুর চিন্তায়', 'রোগের ভয়', 'ভিড়ে', 'উচ্চতায়', 'অপরিচিত মানুষের সামনে', 'ভবিষ্যৎ নিয়ে', 'অন্যান্য', 'জানি না'] },
                { key: 'response', title: 'ভয় পেলে কী হয়?', answers: ['বুক ধড়ফড়', 'কাঁপুনি', 'ঘাম', 'কান্না', 'চুপ হয়ে যাওয়া', 'দ্রুত সরে যেতে ইচ্ছা', 'অন্যান্য', 'জানি না'] }
            ] },
        { id: 'anxiety', match: /উদ্বেগ|চিন্তা|মানসিক চাপ|Anxiety|Stress|Rumination/i, questions: [
                { key: 'cause', title: 'কী নিয়ে উদ্বেগ বা চিন্তা হয়?', answers: ['ভবিষ্যৎ', 'স্বাস্থ্য', 'পরিবার', 'অর্থনৈতিক সমস্যা', 'কাজ বা পড়াশোনা', 'অকারণে', 'বারবার একই চিন্তা', 'অন্যান্য', 'জানি না'] },
                { key: 'body', title: 'উদ্বেগের সঙ্গে শারীরিক প্রতিক্রিয়া', answers: ['বুক ধড়ফড়', 'শ্বাস নিতে অস্বস্তি', 'ঘাম', 'হাত-পা কাঁপা', 'পেটে অস্বস্তি', 'ঘুমে অসুবিধা', 'প্রতিক্রিয়া নেই', 'অন্যান্য'] }
            ] },
        { id: 'anger', match: /রাগ|বিরক্তি|অধৈর্য|Anger|Irritability/i, questions: [
                { key: 'cause', title: 'কোন পরিস্থিতিতে রাগ হয়?', answers: ['অপমান', 'সমালোচনা', 'বাধা দিলে', 'অন্যায় দেখলে', 'সামান্য কথায়', 'অপেক্ষা করতে হলে', 'কারণ ছাড়াই', 'অন্যান্য'] },
                { key: 'expression', title: 'রাগ কীভাবে প্রকাশ পায়?', answers: ['চিৎকার', 'চুপ হয়ে যাওয়া', 'কান্না', 'রাগ চেপে রাখা', 'জিনিস ছুঁড়ে ফেলা', 'কাঁপুনি', 'পরে অনুশোচনা', 'অন্যান্য'] }
            ] },
        { id: 'sadness', match: /দুঃখ|কান্না|একাকিত্ব|অভিমান|আবেগ|Sadness|Weeping|Loneliness/i, questions: [
                { key: 'cause', title: 'কখন মন খারাপ বা কান্না আসে?', answers: ['শোকের পরে', 'অপমান বা কষ্টে', 'একাকিত্বে', 'স্মৃতিচারণে', 'পারিবারিক সমস্যায়', 'অকারণে', 'অন্যান্য'] },
                { key: 'comfort', title: 'কীভাবে সান্ত্বনায় প্রতিক্রিয়া হয়?', answers: ['সান্ত্বনা পছন্দ', 'সান্ত্বনা অপছন্দ', 'একা থাকতে চাই', 'কারও সঙ্গে কথা বলতে চাই', 'কান্নার পরে স্বস্তি', 'অন্যান্য'] }
            ] },
        { id: 'restless', match: /অস্থির|মনোযোগ|ভুলে যাওয়া|সিদ্ধান্তহীন|Restlessness|Concentration|Forgetfulness|Indecisiveness/i, questions: [
                { key: 'nature', title: 'অস্থিরতা বা মনোযোগের অসুবিধা কী রকম?', answers: ['বসে থাকতে পারি না', 'হাঁটাহাঁটি করি', 'কাজে মন বসে না', 'ভুলে যাই', 'সিদ্ধান্ত নিতে পারি না', 'কথা শুনে মন অন্যদিকে যায়', 'অন্যান্য'] }
            ] },
        { id: 'social', match: /লাজুক|সন্দেহ|ঈর্ষা|আত্মবিশ্বাস|সামাজিক|Shyness|Suspiciousness|Low confidence/i, questions: [
                { key: 'situation', title: 'কোন সামাজিক পরিস্থিতিতে বেশি হয়?', answers: ['অপরিচিত মানুষের সামনে', 'জনসমক্ষে কথা বললে', 'সমালোচনায়', 'সম্পর্কের বিষয়ে', 'পরিবারে', 'কর্মক্ষেত্রে', 'একাকী হলে', 'অন্যান্য'] }
            ] },
    ];
    const personalityOptions = ['লাজুক', 'সন্দেহপ্রবণ', 'ঈর্ষাপরায়ণ', 'অভিমানী', 'অতিরিক্ত আবেগপ্রবণ', 'অধৈর্য', 'অন্তর্মুখী', 'মানুষের সঙ্গ পছন্দ', 'একা থাকতে পছন্দ', 'সমালোচনায় কষ্ট', 'সিদ্ধান্তহীন', 'আত্মবিশ্বাস কম', 'সাহসী', 'অতিরিক্ত দায়িত্ববোধ', 'পরিবর্তন পছন্দ করে না', 'অন্যান্য', 'উত্তর দিতে চাই না'];
    const mentalLabels = Object.fromEntries(mentalTopics.flatMap(topic => topic.questions.map(q => [`detail:${topic.id}:${q.key}`, q.title])));
    function mentalStep() {
        const p = old.originalPhysicalOptions;
        const mentalOptions = uniq([...p.mental, 'লজ্জা — Shyness', 'ঈর্ষা — Jealousy', 'অভিমান — Resentment', 'অধৈর্যতা — Impatience', 'ঘন ঘন মেজাজ বদল', 'কোনো কারণ ছাড়াই মেজাজ খারাপ হয়', 'মানুষকে এড়িয়ে চলা', 'ব্যর্থতার ভয়', 'বারবার একই চিন্তা', 'অন্যান্য', 'উত্তর দিতে চাই না']);
        const symptoms = uniq([...selected('mental', '', 'mental'), ...selected('mental', '', 'personality')]);
        const relatedMentalChief = state.selected.some(id => /প্যানিক অ্যাটাক|উদ্বেগ|ভয় ও আতঙ্ক|ভয় ও আতঙ্ক/.test(byId.get(id)?.name || ''));
        const activeTopics = mentalTopics.filter(topic => symptoms.some(value => topic.match.test(value)) && !(relatedMentalChief && ['fear', 'anxiety'].includes(topic.id)));
        return `<div class="step-intro"><h3>মানসিক অবস্থা ও পূর্বের ইতিহাস</h3><p>সব প্রশ্ন ঐচ্ছিক। মানসিক উপসর্গ, পূর্বের অসুখ এবং পারিবারিক ইতিহাস আলাদাভাবে লিখতে পারবেন।</p></div>
      ${choice('মানসিক লক্ষণ — Mental Generals', 'mental', '', 'mental', mentalOptions)}
      ${choice('স্বভাব ও ব্যক্তিত্ব — Nature & Personality', 'mental', '', 'personality', personalityOptions)}
      ${relatedMentalChief ? '<div class="qhint">প্যানিক/উদ্বেগ/আতঙ্ক প্রধান সমস্যা হিসেবে নির্বাচন করা থাকায় একই ধরনের Mental follow-up আবার দেখানো হচ্ছে না। বিশেষ লক্ষণ বিভাগের তথ্য সারাংশে থাকবে।</div>' : ''}
      ${activeTopics.map(topic => `<section class="mental-followup"><h4>নির্বাচিত লক্ষণের বিশেষ প্রশ্ন — ${topic.id === 'mood' ? 'মেজাজের পরিবর্তন' : topic.id === 'fear' ? 'ভয়' : topic.id === 'anxiety' ? 'উদ্বেগ' : topic.id === 'anger' ? 'রাগ' : topic.id === 'sadness' ? 'দুঃখ' : topic.id === 'restless' ? 'অস্থিরতা ও মনোযোগ' : 'সামাজিক আচরণ'}</h4>${topic.questions.map(q => choice(q.title, 'mental', '', `detail:${topic.id}:${q.key}`, q.answers)).join('')}</section>`).join('')}
      ${symptoms.length ? `
        ${choice('মানসিক লক্ষণ কখন বেশি হয়?', 'mental', '', 'mentalTiming', ['সকালে', 'দুপুরে', 'সন্ধ্যায়', 'রাতে', 'একা থাকলে', 'মানুষের মধ্যে', 'ঘুমানোর আগে', 'নির্দিষ্ট সময় নেই', 'অন্যান্য', 'জানি না'])}
        ${choice('কত ঘন ঘন হয়?', 'mental', '', 'mentalFrequency', ['প্রতিদিন', 'সপ্তাহে কয়েকবার', 'মাঝে মাঝে', 'নির্দিষ্ট ঘটনার পরে', 'একটানা', 'অন্যান্য', 'জানি না'], false)}
        
        ${choice('দৈনন্দিন জীবনে কী প্রভাব পড়ে?', 'mental', '', 'mentalImpact', ['কাজ বা পড়াশোনায় সমস্যা', 'পরিবারে প্রভাব', 'সম্পর্কে প্রভাব', 'ঘুমে প্রভাব', 'কাজ করতে পারি না', 'বিশেষ প্রভাব নেই', 'অন্যান্য'], true)}
        <div class="inline-fields">${field('কতদিন ধরে চলছে?', 'mental', '', 'mentalDuration', { placeholder: 'যেমন: ২ মাস' })}${field('প্রথম কোন ঘটনার পরে শুরু?', 'mental', '', 'mentalOnset', { placeholder: 'ঐচ্ছিক' })}</div>
      ` : ''}
      ${choice('Mental Triggers — কীসে মানসিক সমস্যা বাড়ে?', 'mental', '', 'mentalTrigger', p.mentalTrigger)}
      ${choice('Mental Relief — কীসে স্বস্তি লাগে?', 'mental', '', 'mentalRelief', p.mentalRelief)}
      ${field('মানসিক লক্ষণের অতিরিক্ত বিবরণ', 'mental', '', 'mentalDetails', { rows: 3 })}
      <p class="qhint">গুরুতর মানসিক কষ্ট বা নিজের ক্ষতি করার ঝুঁকি থাকলে অ্যাপের স্বয়ংক্রিয় সিদ্ধান্তের ওপর নির্ভর না করে দ্রুত উপযুক্ত চিকিৎসা সহায়তা নিন।</p>
      ${choice('আগের উল্লেখযোগ্য অসুখ', 'mental', '', 'pastConditions', ['ডায়াবেটিস', 'উচ্চ রক্তচাপ', 'হাঁপানি', 'হৃদরোগ', 'থাইরয়েডের সমস্যা', 'কিডনি রোগ', 'সংক্রমণ', 'অপারেশন', 'দুর্ঘটনা', 'অন্যান্য', 'জানা নেই'])}
      ${choice('পরিবারে পরিচিত রোগ', 'mental', '', 'familyConditions', ['ডায়াবেটিস', 'উচ্চ রক্তচাপ', 'হৃদরোগ', 'স্ট্রোক', 'ক্যানসার', 'হাঁপানি', 'কিডনি রোগ', 'বংশগত সমস্যা', 'অন্যান্য', 'জানা নেই'])}
      ${field('আগের রোগ, অপারেশন বা চিকিৎসার বিস্তারিত', 'mental', '', 'medicalHistory', { rows: 3 })}
      ${field('এখন কোন ওষুধ/চিকিৎসা চলছে?', 'mental', '', 'currentMedicines', { rows: 2 })}
      ${field('অ্যালার্জি, গর্ভাবস্থা বা অন্যান্য প্রাসঙ্গিক ইতিহাস', 'mental', '', 'otherHistory', { rows: 2 })}
      <p class="qhint">📎 রিপোর্ট বা ছবির জন্য পরবর্তী Reports & Documents ধাপ ব্যবহার করুন। আগের Draft-এর সংযুক্তিগুলো অক্ষত থাকবে।</p>
      `;
    }
    const reportKinds = ['Lab Report', 'Prescription', 'X-ray / Imaging', 'Ultrasound', 'ECG / Echo', 'Clinical Photo', 'Other'];
    function reportStep() {
        if (publicCase)
            return `<div class="step-intro"><h3>Reports & Documents</h3><p>পরীক্ষার ফলাফল ও পুরোনো রিপোর্টের তথ্য লিখুন। ছবি/PDF চিকিৎসকের কাছে আলাদাভাবে দিন; এই অনলাইন ফর্মে ফাইল পাঠানো যায় না।</p></div>${field('রিপোর্টের নাম, তারিখ ও ফলাফল', 'mental', '', 'reportNotes', { rows: 5 })}`;
        const rows = state.files.map(f => `<section class="v8-report-row" data-report="${html(f.id)}">
      <div class="v8-report-head">${f.type.startsWith('image/') ? `<img src="${fileUrl(f)}" alt="সংযুক্ত ছবির প্রিভিউ">` : '<span class="pdf-tag">PDF</span>'}<div><strong>${html(f.name)}</strong><small>${(f.size / 1024).toFixed(0)} KB · শুধু এই ডিভাইসে</small></div></div>
      <div class="v8-report-meta"><label>রিপোর্টের ধরন<select data-file-meta="type" data-file-id="${html(f.id)}">${reportKinds.map(k => `<option value="${html(k)}" ${f.reportType === k ? 'selected' : ''}>${html(k)}</option>`).join('')}</select></label><label>রিপোর্টের তারিখ<input type="date" data-file-meta="date" data-file-id="${html(f.id)}" value="${html(f.reportDate || '')}"></label></div>
      <label class="v8-report-note">রিপোর্ট সম্পর্কে চিকিৎসকের নোট<textarea rows="2" data-file-meta="note" data-file-id="${html(f.id)}" placeholder="মূল রিপোর্ট না দেখে ফল অনুমান করবেন না">${html(f.note || '')}</textarea></label>
      <div class="v8-report-actions"><a href="${fileUrl(f)}" target="_blank" rel="noopener noreferrer">👁 Preview / Open</a><button type="button" data-remove-file="${html(f.id)}">🗑️ Delete → Bin</button></div>
    </section>`).join('');
        const trashed = state.fileTrash.map(f => `<div class="v8-bin-item"><span>${html(f.name)} <small>ফাইল সরানো হয়েছে</small></span><button type="button" data-file-restore="${html(f.id)}">↩ Restore</button><button type="button" data-file-purge="${html(f.id)}">স্থায়ী Delete</button></div>`).join('');
        return `<div class="step-intro"><h3>Reports & Documents</h3><p>রোগীর সম্মতি নিয়ে ছবি, PDF, পুরোনো প্রেসক্রিপশন বা পরীক্ষার কাগজ রাখুন। এগুলো নিজে থেকে Online AI-তে পাঠানো হয় না।</p></div>
      <label class="file-pick">📎 এক বা একাধিক ছবি / PDF যোগ করুন<input id="evidenceInput" type="file" accept="image/*,application/pdf" multiple></label>
      <p class="qhint">সর্বোচ্চ ৮টি সক্রিয় ফাইল। ছবি সংকুচিত হতে পারে। ব্রাউজারের Draft storage পরিষ্কার করলে ফাইলও হারাতে পারে। ক্লাউডে সেভ হবে না।</p>
      <div class="v8-report-list">${rows || '<p class="qhint">এই ভিজিটে কোনো রিপোর্ট যোগ করা হয়নি।</p>'}</div>
      ${state.fileTrash.length ? `<details class="v8-report-bin"><summary>🗑️ রিপোর্ট Recycle Bin (${state.fileTrash.length})</summary>${trashed}</details>` : ''}
      <p class="qhint">রোগীর রিপোর্টের সংখ্যাগুলো AI দিয়ে পড়ানো বা চিকিৎসাগতভাবে যাচাই করার স্বয়ংক্রিয় ব্যবস্থা এখনো চালু নয়।</p>`;
    }
    const describe = key => {
        if (key.endsWith(':other'))
            return describe(key.slice(0, -6)) + ' — নিজের ভাষায়';
        const map = {
            episodeDuration: 'প্রতিবার লক্ষণের স্থায়িত্ব', peculiarNote: 'বিশেষ বা অস্বাভাবিক লক্ষণ', place: 'স্থান', side: 'পাশ', feeling: 'অনুভূতি', radiates: 'ছড়ায়', spreadFrom: 'যেখান থেকে শুরু', spreadTo: 'যেখানে ছড়ায়',
            onset: 'শুরু', duration: 'স্থায়িত্ব', startDate: 'শুরুর তারিখ', frequency: 'পুনরাবৃত্তি', timeOfDay: 'কোন সময় বেশি হয়', timeWindow: 'সময়ের ভাগ', exactTime: 'নির্দিষ্ট সময়', intensity: 'তীব্রতা', priority: 'গুরুত্ব',
            worsePopular: 'সাধারণ Aggravation', betterPopular: 'সাধারণ Amelioration', modNote: 'Modalities বিস্তারিত', associated: 'Concomitants', associatedOther: 'অন্যান্য সঙ্গে থাকা লক্ষণ',
            causeCategories: 'সম্ভাব্য কারণ', causeDate: 'ঘটনার তারিখ', causeInterval: 'শুরুর ব্যবধান', causeExplanation: 'কারণ নিয়ে মন্তব্য',
            ownWords: 'রোগীর নিজস্ব বর্ণনা', ckdStage: 'CKD স্টেজ', ckdSymptoms: 'কিডনির উপসর্গ', creatinine: 'Creatinine', egfr: 'eGFR', uacr: 'Urine ACR',
            kidneyHistory: 'কিডনির ইতিহাস', kidneyReportDate: 'কিডনি রিপোর্টের তারিখ', liverSymptoms: 'লিভারের উপসর্গ', liverHistory: 'লিভারের ইতিহাস',
            alt: 'ALT/SGPT', ast: 'AST/SGOT', bilirubin: 'Bilirubin', lft: 'অন্যান্য LFT', childSocial: 'সামাজিক যোগাযোগ', childLanguage: 'ভাষা',
            childFocus: 'মনোযোগ/আচরণ', childSensory: 'ইন্দ্রিয়ের প্রতিক্রিয়া', childMilestone: 'বিকাশ', childOnset: 'শিশুর বয়স/প্রথম পর্যবেক্ষণ', childImpact: 'স্কুল/পরিবারে প্রভাব',
            labResults: 'পরীক্ষার ফল', labDate: 'রিপোর্টের সময়', skinAppearance: 'চামড়ার অবস্থা', skinDischarge: 'স্রাবের ধরন',
            thirst: 'তৃষ্ণা', appetite: 'ক্ষুধা', foodDesire: 'পছন্দের খাবার', foodAversion: 'অপছন্দের খাবার', stoolHabit: 'মলত্যাগের অভ্যাস', stoolNature: 'মলের প্রকৃতি', stoolColor: 'মলের রং', stoolUrge: 'মলত্যাগের চাপ', stoolSymptoms: 'মলের সহযোগী লক্ষণ', sleep: 'ঘুম', sweat: 'ঘাম', thermal: 'গরম-ঠান্ডার প্রতিক্রিয়া', urine: 'প্রস্রাব', digestive: 'হজম', respiratory: 'শ্বাসতন্ত্র', skin: 'ত্বক', stoolFrequency: 'মলত্যাগের সংখ্যা', waterPreference: 'পানি পানের ধরন', generalNote: 'অন্যান্য শারীরিক লক্ষণ',
            skinAppearance: 'ত্বকের ধরন', skinDischargeColor: 'স্রাবের রং', skinDischarge: 'স্রাবের প্রকৃতি', skinTexture: 'শুষ্ক/ফাটা ত্বক', skinBleeding: 'ত্বকের রক্তপাত', skinItch: 'চুলকানির সময়', skinOwnWords: 'ত্বকের বর্ণনা',
            specificPattern: 'রোগভিত্তিক নির্বাচিত ধরন', patternCategory: 'বিভাগীয় নির্দিষ্ট লক্ষণ', patternBlood: 'রক্তপাতের প্রকৃতি', patternFluid: 'স্রাব বা কফের প্রকৃতি', patternPain: 'ব্যথার বিশেষ ধরন', patternCough: 'কাশির বিশেষ ধরন', patternHead: 'মাথা ও স্নায়ুর পূর্বলক্ষণ', patternEye: 'চোখের বিশেষ পরিবর্তন', patternCardiac: 'হৃদ্‌যন্ত্রের বিশেষ পরিবর্তন', patternLesion: 'ফোলা বা ক্ষতের বৈশিষ্ট্য', patternNerve: 'স্নায়ু বা পেশির পরিবর্তন', patternBreath: 'শ্বাসের সমস্যা', patternCycle: 'মাসিকের সঙ্গে সম্পর্ক', patternBehavior: 'আচরণ বা অনুভূতির পরিস্থিতি', patternReport: 'সংশ্লিষ্ট রিপোর্ট', patternImpact: 'নির্বাচিত লক্ষণের প্রভাব', patternNotes: 'বিশেষ পর্যবেক্ষণ',
            ...mentalLabels, personality: 'স্বভাব ও ব্যক্তিত্ব', mentalTiming: 'মানসিক লক্ষণের সময়', mentalFrequency: 'মানসিক লক্ষণের পুনরাবৃত্তি', mentalIntensity: 'মানসিক লক্ষণের তীব্রতা', mentalImpact: 'দৈনন্দিন প্রভাব', mentalDuration: 'মানসিক লক্ষণের স্থায়িত্ব', mentalOnset: 'মানসিক লক্ষণের শুরু'
        };
        if (key.endsWith(':other'))
            return describe(key.slice(0, -6)) + ' — নিজের ভাষায়';
        if (key.startsWith('worse:'))
            return 'Aggravation (' + (old.originalModalityGroups.find(g => g.key === key.slice(6))?.title || key) + ')';
        if (key.startsWith('better:'))
            return 'Amelioration (' + (old.originalModalityGroups.find(g => g.key === key.slice(7))?.title || key) + ')';
        if (key.startsWith('cause:'))
            return 'কারণ: ' + key.slice(6);
        if (key.startsWith('associatedTiming:'))
            return 'Concomitant সময়: ' + key.slice(17);
        if (key.startsWith('associatedNote:'))
            return 'Concomitant বিস্তারিত: ' + key.slice(15);
        if (key.startsWith('modTime:'))
            return 'Modality নির্দিষ্ট সময়';
        if (key.startsWith('modDuration:'))
            return 'Modality স্থায়িত্ব';
        if (key.startsWith('modDegree:'))
            return 'Modality মাত্রা';
        if (key.startsWith('question:'))
            return 'বিশেষ প্রশ্ন ' + (Number(key.slice(9)) + 1);
        return map[key] || key;
    };
    // V6 adaptive conversational intake: begin from a patient's own chief complaint, not a pre-filled multi-page form.
    function matchChief(complaint) {
        const exact = window.RogilipiV6?.matchCondition?.(complaint);
        if (exact)
            return byId.get(exact.id) || all.find(v => v.id === exact.id) || null;
        const raw = String(complaint || '').toLocaleLowerCase('bn').replace(/\s+/g, '');
        if (/মাথা.*(ব্যথা|বেথা)|মাইগ্রেন|headache|migraine/.test(raw))
            return all.find(v => v.name === 'মাথাব্যথা') || null;
        if (window.RogilipiV6.isPiles(raw))
            return all.find(v => /পাইলস|অর্শ/.test(v.name)) || null;
        if (/শ্বাসকষ্ট|হাঁপানি|breathless/.test(raw))
            return all.find(v => v.name === 'শ্বাসকষ্ট') || null;
        if (/বুক.*(ব্যথা|বেথা)|chestpain/.test(raw))
            return all.find(v => v.name === 'বুকব্যথা') || null;
        return all.find(v => raw.includes(v.name.toLocaleLowerCase('bn').replace(/\s+/g, ''))) || null;
    }
    function beginConversation(complaint) {
        const chief = String(complaint || '').trim().slice(0, 300);
        if (!chief) {
            window.alert('প্রধান অভিযোগ লিখুন—যেমন: আমার মাথাব্যথা।');
            return;
        }
        // Starting inside the wizard must preserve previously entered patient identifiers.
        if (!$id('overlay')?.classList.contains('open')) {
            requestedMode = 'ai';
            renderMode();
            showWizard(matchChief(chief)?.id || null);
        }
        state.mode = 'ai';
        state.patient.opening = chief;
        const item = (state.selected.length ? byId.get(state.selected[0]) : null) || matchChief(chief);
        if (item && !state.selected.includes(item.id)) {
            state.selected.push(item.id);
            state.complaints[item.id] ??= {};
        }
        // Extracted suggestions are NOT considered answers. A patient must explicitly
        // confirm each before its field can suppress a later question.
        const suggestions = window.RogilipiSmartCapture.extract(chief, chief, {});
        // Seed only facts the patient has actually answered, so follow-up does not repeat them.
        const facts = {};
        for (const id of state.selected)
            for (const [key, value] of Object.entries(state.complaints[id] || {})) {
                if (key.startsWith('v10_') || key.startsWith('v8_') || key.startsWith('v66_') || key.startsWith('v62_')) {
                    const text = Array.isArray(value) ? value.join(' • ') : String(value ?? '');
                    if (text.trim())
                        facts[key] = text.slice(0, 500);
                }
            }
        for (const [key, value] of Object.entries(state.physical || {})) {
            const text = Array.isArray(value) ? value.join(' • ') : String(value ?? '');
            if (text.trim() && window.RogilipiV6.questionBank(chief, { conditionId: item?.id || '' }).some(q => q.field === key))
                facts[key] = text.slice(0, 500);
        }
        state.hybrid.conversation = { chief, messages: [{ role: 'user', text: chief }], asked: [], facts, answerLog: [], modules: [], alerts: [], suggestions, confirmedFacts: [], reportView: 'smart', current: window.RogilipiV6.nextOffline(chief, [], facts, { conditionId: item?.id || '' }), selectedChoices: [], complete: false, emergency: false, loading: false, error: '', mode: 'offline' };
        const c = state.hybrid.conversation;
        c.conditionId = item?.id || '';
        c.doctorReview = {};
        publishCaseKnowledgeFacts(true);
        state.step = 4;
        openSteps.add(4);
        drawWizard();
    }
    function storeConversationFact(current, answer) {
        const field = current.field;
        if (!field || field === 'safety')
            return;
        const c = state.hybrid.conversation;
        state.hybrid.reviewed = false;
        c.facts[field] = answer.slice(0, 500);
        publishOneCaseKnowledgeFact(field, current.text || describe(field), answer, current.source || 'case-taking answer');
        if (['sleep', 'thirst', 'thermal', 'sweat', 'foodDesire'].includes(field) || current.stage === 'physical')
            state.physical[field] = answer;
        else if (current.stage === 'mental')
            state.mental[field] = answer;
        else if (['currentMedicines', 'otherHistory', 'bloodThinners', 'pastPilesCare', 'bowelChanges'].includes(field))
            state.mental[field] = answer;
        else if (state.selected.length && field !== 'additional')
            state.complaints[state.selected[0]][field] = answer;
    }
    function nextLocalQuestion(reason = '') {
        const c = state.hybrid.conversation;
        c.loading = false;
        c.mode = 'offline';
        c.selectedChoices = [];
        c.current = window.RogilipiV6.nextOffline(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules || [], conditionId: c.conditionId || '' });
        c.complete = !c.current;
        if (reason)
            c.error = reason;
        drawWizard();
        queueDraftSave();
    }
    async function nextOnlineQuestion() {
        if (publicCase) {
            nextLocalQuestion();
            return;
        }
        const c = state.hybrid.conversation;
        const caseId = state.draftId;
        c.selectedChoices = [];
        c.loading = true;
        c.error = '';
        drawWizard();
        const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 22000);
        try {
            const clinical = { conditionId: c.conditionId || '', chief: c.chief, age: String(state.patient.age || ''), gender: String(state.patient.gender || ''), facts: c.facts };
            const resp = await fetch('/.netlify/functions/conversation-turn', { method: 'POST', credentials: 'same-origin',
                headers: { 'content-type': 'application/json' }, body: JSON.stringify({ clinical, messages: window.RogilipiV6.safeTranscript(c.messages), asked: c.asked }), signal: controller.signal });
            const payload = await resp.json().catch(() => ({}));
            if (!resp.ok)
                throw new Error(payload.error || 'অনলাইন AI সাড়া দেয়নি।');
            if (caseId !== state.draftId || state.hybrid.conversation !== c)
                return;
            c.mode = 'online';
            c.loading = false;
            // The physician is present. An AI triage flag must not interrupt the intake UI.
            // Preserve any server note in the clinician-only data (never as a patient alert).
            if (payload.emergency && payload.urgentMessage) {
                c.clinicianNotes ??= [];
                c.clinicianNotes.push({ source: 'online-ai', text: String(payload.urgentMessage).slice(0, 260), at: new Date().toISOString() });
            }
            if (payload.complete) {
                const required = window.RogilipiV6.nextOffline(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules || [], conditionId: c.conditionId || '' });
                if (required) {
                    c.current = required;
                    c.mode = 'offline';
                    c.error = 'রোগভিত্তিক কিছু তথ্য এখনো বাকি আছে। পরবর্তী প্রশ্ন দেখানো হচ্ছে।';
                }
                else {
                    c.complete = true;
                    c.current = null;
                }
            }
            else if (typeof payload.question === 'string' && payload.question.trim()) {
                if (c.facts[payload.field] && !/জানি না|নিশ্চিত নই/.test(c.facts[payload.field]))
                    throw new Error('একই তথ্য দ্বিতীয়বার চাওয়া হয়েছে।');
                c.current = { key: `ai-${c.asked.length + 1}-${String(payload.field || 'additional')}`, text: payload.question.slice(0, 280),
                    stage: payload.stage, field: payload.field, options: Array.isArray(payload.options) ? payload.options.slice(0, 8) : [], multiple: !!payload.multiple, source: 'online' };
            }
            else {
                // Model may report a severe concern without returning a question.
                // In this clinician-supervised UI, continue with the next ordinary question.
                c.current = window.RogilipiV6.nextOffline(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules || [], conditionId: c.conditionId || '' });
                c.mode = 'offline';
                c.complete = !c.current;
            }
            drawWizard();
            queueDraftSave();
        }
        catch (error) {
            if (caseId === state.draftId && state.hybrid.conversation === c)
                nextLocalQuestion(String(error?.message || 'অনলাইন AI কাজ করছে না।') + ' অফলাইন প্রশ্ন চালু আছে। ইতোমধ্যে পাঠানো ক্লিনিক্যাল তথ্য সার্ভারে পৌঁছাতে পারে।');
        }
        finally {
            clearTimeout(timer);
        }
    }
    function selectedConversationAnswer(extra = '') {
        const c = state.hybrid.conversation;
        const values = Array.isArray(c?.selectedChoices) ? c.selectedChoices : [];
        const custom = String(extra || '').trim();
        return [values.join(', '), custom ? 'অন্যান্য: ' + custom : ''].filter(Boolean).join(' | ');
    }
    function addConversationAlert(c, level, message, trigger = '') {
        if (!Array.isArray(c.alerts))
            c.alerts = [];
        const value = String(message || '').slice(0, 350);
        if (!c.alerts.some(v => v.message === value))
            c.alerts.push({ level, message: value, trigger, at: new Date().toISOString() });
        if (level === 'emergency')
            c.emergency = true;
    }
    function sendConversationAnswer(raw) {
        const c = state.hybrid.conversation;
        if (!c || !c.current || c.loading || c.complete)
            return;
        const current = c.current;
        const choices = Array.isArray(c.selectedChoices) ? [...c.selectedChoices] : [];
        const answer = String(raw || '').trim().slice(0, 600);
        if (!answer) {
            window.alert('একটি উত্তর বেছে নিন অথবা “অন্যান্য” ঘরে লিখুন।');
            return;
        }
        const other = String($id('chatReply')?.value || '').trim().slice(0, 500);
        c.messages.push({ role: 'assistant', text: current.text }, { role: 'user', text: answer });
        c.asked.push(current.key);
        c.answerLog ??= [];
        c.answerLog.push({ key: current.key, stage: current.stage, question: current.text,
            selected: choices, other, answer, source: current.source || 'offline', time: new Date().toISOString() });
        c.selectedChoices = [];
        storeConversationFact(current, answer);
        c.suggestions = (c.suggestions || []).filter(x => x.field !== current.field);
        // A single free-text answer can contain several previously unasked symptoms.
        // Suggestions remain visible but cannot skip a question without confirmation.
        if (current.stage !== 'safety') {
            const extracted = window.RogilipiSmartCapture.extract(c.chief, answer, c.facts);
            c.suggestions = window.RogilipiSmartCapture.merge(c.suggestions, extracted, c.facts);
        }
        // Doctor-supervised intake: retain all answers verbatim for clinical review.
        // Do not auto-display emergency banners or interrupt regular questions.
        if (c.asked.length >= 55) {
            c.complete = true;
            c.current = null;
            c.error = 'প্রশ্নসীমা পূর্ণ; আরও প্রাসঙ্গিক প্রশ্ন ও প্রয়োজনীয় চিকিৎসাগত মূল্যায়ন চিকিৎসক করবেন।';
            drawWizard();
            queueDraftSave();
            return;
        }
        // Clinician-reviewed mandatory condition and general questions take precedence over
        // free-form online AI. AI is an enhancement; it may not suppress required intake.
        const mandatory = window.RogilipiV6.pendingRequired(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules || [], conditionId: c.conditionId || '' })
            .find(q => !(c.asked || []).includes(q.key));
        if (!doctorAuthenticated) {
            nextLocalQuestion();
        }
        else {
            void nextOnlineQuestion();
        }
    }
    function reviewSuggestedFacts(mode, field = '') {
        const c = state.hybrid.conversation;
        if (!c || c.loading || !Array.isArray(c.suggestions))
            return;
        const accepted = mode === 'all' ? c.suggestions : c.suggestions.filter(x => x.field === field);
        if (mode === 'reject')
            c.suggestions = c.suggestions.filter(x => x.field !== field);
        else {
            const result = window.RogilipiSmartCapture.confirm(accepted, c.facts);
            c.facts = result.facts;
            c.confirmedFacts ??= [];
            c.confirmedFacts.push(...result.accepted);
            if (result.accepted.length && typeof window.dispatchEvent === 'function' && typeof window.CustomEvent === 'function') {
                window.dispatchEvent(new CustomEvent('rogilipi:confirmed-symptom-facts', { detail: { facts: result.accepted.map(row => ({ field: row.field, label: row.label, value: row.value, evidence: row.evidence })) } }));
            }
            for (const row of result.accepted) {
                const canonical = window.RogilipiSymptomIntelligence?.canonicalField?.(row.field) || row.field;
                if (canonical !== row.field && !c.facts[canonical])
                    c.facts[canonical] = row.value;
                const question = window.RogilipiV6.questionBank(c.chief, { facts: c.facts, modules: c.modules || [], conditionId: c.conditionId || '' }).find(q => q.field === row.field || q.field === canonical);
                if (question) {
                    if (question.stage === 'physical')
                        state.physical[canonical] = row.value;
                    else if (question.stage === 'mental')
                        state.mental[canonical] = row.value;
                    else if (state.selected[0] && question.stage === 'particular')
                        state.complaints[state.selected[0]][canonical] = row.value;
                }
                else if (['thermal', 'sweat', 'appetite', 'thirst', 'sleep'].includes(canonical))
                    state.physical[canonical] = row.value;
                else if (state.selected[0])
                    state.complaints[state.selected[0]][canonical] = row.value;
            }
            const done = new Set(accepted.map(x => x.field));
            c.suggestions = c.suggestions.filter(x => !done.has(x.field));
            // This is an offline, confirmed, auditable question skip; never skip safety.
            c.current = window.RogilipiV6.nextOffline(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules || [], conditionId: c.conditionId || '' });
            c.complete = !c.current;
            c.mode = 'offline';
        }
        state.hybrid.reviewed = false;
        drawWizard();
        queueDraftSave();
    }
    async function doctorSession(action = 'status') {
        if (publicCase)
            return;
        const authVersion = ++doctorAuthVersion;
        const input = $id('doctorPassword');
        const pwd = action === 'login' ? String(input?.value || '') : '';
        if (action === 'login' && !pwd) {
            window.alert('চিকিৎসক পাসওয়ার্ড লিখুন।');
            return;
        }
        try {
            const resp = await fetch('/.netlify/functions/doctor-session', {
                method: action === 'status' ? 'GET' : 'POST', credentials: 'same-origin',
                headers: action === 'status' ? {} : { 'content-type': 'application/json' },
                ...(action === 'status' ? {} : { body: JSON.stringify({ action, password: pwd }) })
            });
            const data = await resp.json();
            if (!resp.ok)
                throw new Error(data.error || 'লগইন হয়নি');
            if (authVersion !== doctorAuthVersion)
                return;
            doctorAuthenticated = !!data.authenticated;
            if (state.mode === 'ai' && $id('wizardBody'))
                drawWizard();
        }
        catch (err) {
            if (authVersion !== doctorAuthVersion)
                return;
            doctorAuthenticated = false;
            if (state.hybrid.conversation)
                state.hybrid.conversation.error = String(err.message || 'চিকিৎসক লগইন হয়নি।');
            drawWizard();
        }
    }
    function conversationDoctorReview(c) {
        const data = window.RogilipiV6.summary(c);
        const audit = window.RogilipiV6.reviewSnapshot(c);
        const selected = c.reportView || 'smart';
        const buttons = [['smart', 'এক নজরে'], ['details', 'বিভাগভিত্তিক'], ['all', 'সব প্রশ্ন-উত্তর'], ['missing', 'বাকি/অনিশ্চিত'], ['review', 'ডাক্তার যাচাই']].map(([key, label]) => `<button type="button" class="secondary v6-tab ${key === selected ? 'v6-tab-selected' : ''}" data-chat-report="${key}">${label}</button>`).join('');
        const confirmed = (c.confirmedFacts || []);
        const factRows = confirmed.map(x => `<div class="v61-confirmed-row"><b>${html(x.label)}</b>: ${html(x.value)} <small>রোগী নিশ্চিত করেছেন · ${html(x.evidence)}</small></div>`).join('');
        const groupRows = (group, rows, limit = Infinity) => `<section>${group ? `<b>${html(group)} (${rows.length})</b>` : ``}<div>${rows.slice(0, limit).map(r => {
            const index = Number.isInteger(r._answerIndex) ? r._answerIndex : -1;
            return `<div class="v6-row"><span>${html(r.question)}</span><strong>${html(c.doctorReview?.[index]?.correction || r.answer)}${c.doctorReview?.[index]?.correction ? '<small> (চিকিৎসকের ব্যাখ্যা — রোগীর মূল উত্তর অক্ষত)</small>' : ''}</strong>${index >= 0 ? `<button type="button" class="v61-source-link" data-chat-show-qa="${index}">মূল প্রশ্ন ${index + 1} দেখুন</button>` : ''}</div>`;
        }).join('')}${rows.length > limit ? `<small>আরও ${rows.length - limit}টি উত্তর ‘বিভাগভিত্তিক’ ট্যাবে আছে।</small>` : ''}</div></section>`;
        let body = '';
        if (selected === 'smart') {
            const highlights = Object.entries(data.groups).map(([group, rows]) => groupRows(group, rows, 4)).join('');
            body = `<p><b>প্রধান অভিযোগ:</b> ${html(data.chief)}</p><p><b>প্রশ্নের উত্তর:</b> ${data.count}টি · <b>রোগীর নিশ্চিত করা অতিরিক্ত তথ্য:</b> ${confirmed.length}টি · <b>উত্তর যাচাইয়ের খসড়া:</b> ${audit.checked}/${audit.total} · <b>গুরুত্বপূর্ণ তথ্য যাচাই বাকি:</b> ${data.pending.length}টি</p>${confirmed.length ? `<section><b>রোগীর বক্তব্য থেকে নিশ্চিত তথ্য</b>${factRows}</section>` : ''}${highlights || '<p>এখনো বিস্তারিত উত্তর নেওয়া হয়নি।</p>'}`;
        }
        else if (selected === 'details') {
            body = (confirmed.length ? `<details class="v6-group" open><summary>রোগী-নিশ্চিত অতিরিক্ত তথ্য (${confirmed.length})</summary>${factRows}</details>` : '') +
                Object.entries(data.groups).map(([group, rows]) => `<details class="v6-group" open><summary>${html(group)} (${rows.length})</summary>${groupRows('', rows)}</details>`).join('');
        }
        else if (selected === 'all') {
            body = `<p class="qhint"><b>রোগীর প্রথম কথা:</b> ${html(c.chief)}</p>` +
                (c.answerLog || []).map((r, i) => `<div class="v6-qa" id="v61-qa-${i}"><small>${i + 1} · ${html(window.RogilipiV6.groupFor(r.stage))} · ${html(r.source)} · ${html(r.time || '')}</small><div><b>প্রশ্ন:</b> ${html(r.question)}</div><div><b>নির্বাচিত:</b> ${html((r.selected || []).join(' • ') || 'নেই')}</div>${r.other ? `<div><b>অন্যান্য:</b> ${html(r.other)}</div>` : ''}<div><b>মূল উত্তর:</b> ${html(r.answer)}</div>${c.doctorReview?.[i]?.correction ? `<div><b>ডাক্তারের ব্যাখ্যা:</b> ${html(c.doctorReview[i].correction)}</div>` : ''}<div><b>রিভিউ:</b> ${html(c.doctorReview?.[i]?.status || 'দেখা হয়নি')}</div></div>`).join('') +
                (confirmed.length ? `<section><b>রোগীর নিশ্চিত করা, মূল বক্তব্য থেকে নেওয়া তথ্য</b>${factRows}</section>` : '');
        }
        else if (selected === 'review') {
            body = `<p class="qhint"><b>${audit.total}টি উত্তর</b> · যাচাইয়ের খসড়া ${audit.checked} · আরও প্রশ্ন প্রয়োজন ${audit.clarify} · এখনো দেখা হয়নি ${audit.pendingCount}। এই রিভিউ নিরাপদ ডিজিটাল স্বাক্ষর বা চিকিৎসক পরিচয় যাচাইয়ের বিকল্প নয়।</p>` +
                (data.pending.length ? `<details class="v6-group" open><summary>অসম্পূর্ণ গুরুত্বপূর্ণ তথ্য (${data.pending.length})</summary>${data.pending.map(q => `<p class="v61-pending">${html(q.text)}</p>`).join('')}</details>` : '') +
                (c.answerLog || []).map((r, i) => { const d = c.doctorReview?.[i] || {}; return `<div class="v62-review-row"><div><small>#${i + 1} · ${html(window.RogilipiV6.groupFor(r.stage))}</small><p><b>${html(r.question)}</b></p><p>রোগীর মূল উত্তর: ${html(r.answer)}</p></div><div class="v62-review-actions"><button type="button" class="secondary ${d.status === 'checked' ? 'v6-tab-selected' : ''}" data-v62-review="checked" data-v62-index="${i}">✓ দেখেছি</button><button type="button" class="secondary ${d.status === 'clarify' ? 'v6-tab-selected' : ''}" data-v62-review="clarify" data-v62-index="${i}">? আরও জানতে হবে</button><button type="button" class="secondary" data-v62-review="pending" data-v62-index="${i}">রিসেট</button></div><label>ডাক্তারের সংশোধিত ব্যাখ্যা (মূল উত্তর বদলাবে না)<textarea rows="2" maxlength="500" data-v62-correction="${i}" placeholder="ব্যাখ্যা বা সংশোধন লিখুন (ঐচ্ছিক)">${html(d.correction || '')}</textarea></label><label>যাচাইয়ের নোট<textarea rows="2" maxlength="500" data-v62-note="${i}" placeholder="কী যাচাই করা দরকার?">${html(d.note || '')}</textarea></label>${d.updatedAt ? `<small>পরিবর্তিত: ${html(d.updatedAt)}</small>` : ''}</div>`; }).join('') +
                `<p class="qhint">প্রতিটি মূল উত্তর অপরিবর্তিত থাকবে। সংশোধন ও পর্যালোচনার নোট আলাদা তথ্য হিসেবে লোকাল Draft-এ সেভ হবে।</p>`;
        }
        else {
            body = `<p>গুরুত্বপূর্ণ প্রশ্নগুলোর অবস্থা—প্রশ্ন হয়নি, উত্তর অজানা, বা উত্তর পাওয়া গেছে—আলাদা করে দেখানো হচ্ছে।</p>` +
                (data.pending.length ? data.pending.map(q => {
                    const wasAsked = (c.asked || []).includes(q.key);
                    return `<div class="v61-pending"><b>${wasAsked ? 'উত্তর অনিশ্চিত' : 'এখনো যাচাই হয়নি'}</b> · ${html(q.text)}</div>`;
                }).join('') : '<p>চিহ্নিত বাধ্যতামূলক প্রশ্নের তথ্য পাওয়া গেছে। এটি চিকিৎসাগতভাবে সম্পূর্ণ বা নিরাপদ হওয়ার সনদ নয়।</p>') +
                `<p><b>চিকিৎসকের পর্যালোচনা:</b> রোগীর বর্ণনা, ঝুঁকি ও প্রয়োজনীয় পরীক্ষা যাচাই করুন।</p>`;
        }
        const clinicianNotes = (c.clinicianNotes || []).length ? `<details class="v6-group"><summary>AI-এর অতিরিক্ত নোট (চিকিৎসকের বিবেচনার জন্য)</summary>${c.clinicianNotes.map(n => `<p>${html(n.text)}</p>`).join('')}</details>` : '';
        return `<details class="v6-doctor-panel" ${c.reportOpen || state.step === 6 ? 'open' : ''}><summary>🩺 ডাক্তারের রিপোর্ট — Summary + সব প্রশ্ন-উত্তর</summary>${clinicianNotes}<div class="v6-report-tabs">${buttons}</div><div class="v6-report-body">${body}</div><p class="qhint">চিকিৎসকের যাচাই অপরিহার্য। রোগীর মূল উত্তর অপরিবর্তিত থাকে; পাঠ্য থেকে পাওয়া অতিরিক্ত তথ্য কেবল রোগী নিশ্চিত করলে ব্যবহার হয়।</p></details>`;
    }
    function conversationModuleChooser(c) {
        const items = Object.entries(window.RogilipiV6.modules).map(([key, module]) => `<label class="v6-module"><input type="checkbox" data-v6-module="${html(key)}" ${c.modules?.includes(key) ? 'checked' : ''}> ${html(module.label)}</label>`).join('');
        return `<details class="v6-modules" ${c.modulesExpanded ? 'open' : ''}><summary>＋ অতিরিক্ত Generals / System Review (প্রয়োজন অনুযায়ী)</summary><p class="qhint">অকারণে সব প্রশ্ন করবেন না। চিকিৎসক বা রোগী প্রয়োজন অনুযায়ী বিভাগ বাছাই করতে পারবেন।</p><div class="v6-module-grid">${items}</div></details>`;
    }
    function conversationPanel() {
        const c = state.hybrid.conversation;
        if (!c)
            return `<div class="hybrid-panel"><h3>💬 Smart Follow-up</h3><p>আগের রোগভিত্তিক উত্তরগুলো অক্ষত থাকবে; প্রশ্নব্যাংক ও প্রাসঙ্গিক AI Follow-up একই কেসে কাজ করবে।</p>
      <textarea id="chatChiefInWizard" rows="2" maxlength="300" placeholder="যেমন: আমার মাথাব্যথা">${html(state.patient.opening || state.selected.map(id => byId.get(id)?.name).filter(Boolean).join(", "))}</textarea>
      <div class="hybrid-btn-row"><button type="button" data-chat-begin="1">✦ কথোপকথন শুরু করুন</button></div></div>`;
        if (c.current?.safety || c.current?.risk || c.current?.stage === 'safety') {
            c.current = window.RogilipiV6.nextOffline(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules || [], conditionId: c.conditionId || '' });
            c.complete = !c.current;
        }
        const missing = window.RogilipiV6.pendingRequired(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules || [], conditionId: c.conditionId || '' });
        const current = c.current;
        return `<section class="conversation-card" aria-label="AI কেস টেকিং কথোপকথন">
      <div class="conversation-heading"><div><h3>💬 স্মার্ট ডায়নামিক কেস টেকিং</h3><small>${c.mode === 'online' ? 'অনলাইন AI' : 'অফলাইন স্মার্ট প্রশ্ন'} · ${c.asked.length}টি উত্তর · ${missing.length}টি গুরুত্বপূর্ণ তথ্য যাচাই বাকি</small></div><span class="hybrid-pill">Doctor Review</span></div>
      <div class="conversation-thread" role="log" aria-live="polite">${c.messages.map(m => `<div class="chat-bubble ${m.role === 'user' ? 'chat-user' : 'chat-ai'}"><small>${m.role === 'user' ? 'রোগী' : 'AI প্রশ্ন'}</small><div>${html(m.text)}</div></div>`).join('')}
        ${current ? `<div class="chat-bubble chat-ai"><small>${current.source === 'online' ? 'অনলাইন AI' : 'Offline'} • ${html(current.stage)}</small><div>${html(current.text)}</div></div>` : ''}
      </div>
      ${(c.suggestions || []).length && current?.stage !== 'safety' ? `<section class="v61-confirm" aria-label="রোগীর বর্ণনা যাচাই"><strong>✓ আপনার কথায় আরও ${(c.suggestions || []).length}টি তথ্য পাওয়া গেছে — সঠিক কি না মিলিয়ে নিন</strong><p>সঠিক হলে নিশ্চিত করুন; ভুল হলে বাদ দিন। আপনার অনুমতি ছাড়া এগুলো প্রশ্নের উত্তর ধরা হবে না।</p><div class="v61-suggest-list">${c.suggestions.map(x => `<div class="v61-suggest"><div><b>${html(x.label)}:</b> ${html(x.value)}<small>আপনার কথা: “${html(x.evidence)}”</small></div><div><button type="button" class="secondary" data-chat-confirm="${html(x.field)}">সঠিক ✓</button><button type="button" class="secondary" data-chat-reject="${html(x.field)}">বাদ দিন</button></div></div>`).join('')}</div><button type="button" data-chat-confirm-all="1">সব তথ্য সঠিক — নিশ্চিত করুন</button></section>` : ''}
      ${c.complete ? `<div class="hybrid-note">প্রাথমিক প্রশ্ন শেষ। ${missing.length ? missing.length + 'টি প্রয়োজনীয় তথ্য এখনো অনিশ্চিত বা অসম্পূর্ণ—চিকিৎসককে অবশ্যই যাচাই করতে হবে।' : 'সব চিহ্নিত আবশ্যিক প্রশ্নের উত্তর পাওয়া গেছে; চিকিৎসকের যাচাই এখনো প্রয়োজন।'} এখন ফর্ম/Worksheet ও সারাংশ পর্যালোচনা করুন।</div>` : ''}
      ${current && !c.complete ? `<div class="chat-compose">
        <p class="chat-answer-help">${current.multiple ? 'একাধিক প্রযোজ্য উত্তর বাছাই করুন।' : 'একটি উপযুক্ত উত্তর বাছাই করুন।'} কোনো উত্তর না মিললে নিচের “অন্যান্য” ঘরে লিখুন।</p>
        <div class="chat-quick" role="group" aria-label="সম্ভাব্য উত্তর">${(current.options || []).map((v, i) => `<button type="button" class="chat-quick-btn ${(c.selectedChoices || []).includes(v) ? 'is-selected' : ''}" data-chat-choice="${i}" aria-pressed="${(c.selectedChoices || []).includes(v) ? 'true' : 'false'}" ${c.loading ? 'disabled' : ''}>${(c.selectedChoices || []).includes(v) ? '✓ ' : ''}${html(v)}</button>`).join('')}</div>
        <label for="chatReply">✍ অন্যান্য — রোগীর নিজের ভাষায় লিখুন (ঐচ্ছিক)</label><textarea id="chatReply" maxlength="500" rows="2" placeholder="উপরের কোনো উত্তর সঠিক না হলে, বা বাড়তি গুরুত্বপূর্ণ তথ্য থাকলে এখানে লিখুন…" ${c.loading ? 'disabled' : ''}></textarea>
        <p class="chat-answer-help">নির্বাচিত উত্তর ও “অন্যান্য” — দুটোই একসঙ্গে রিপোর্টে যাবে।</p>
        <div class="hybrid-btn-row"><button type="button" data-chat-send="1" ${c.loading ? 'disabled' : ''}>${c.loading ? 'AI প্রশ্ন তৈরি হচ্ছে…' : 'উত্তর সংরক্ষণ ও পরবর্তী প্রশ্ন →'}</button>${current.stage !== 'safety' ? `<button type="button" data-chat-skip="1" class="secondary" ${c.loading ? 'disabled' : ''}>জানি না</button>` : ''}</div>
      </div>` : ''}
      ${c.loading ? `<p class="chat-loading" role="status">পরবর্তী প্রশ্ন তৈরি হচ্ছে…</p>` : ''}
      ${c.error ? `<div class="hybrid-error" role="status">${html(c.error)}</div>` : ''}
      ${missing.length ? `<details class="chat-missing"><summary>গুরুত্বপূর্ণ প্রশ্নের যাচাই বাকি (${missing.length})</summary><ul>${missing.map(x => `<li>${html(x.text)}</li>`).join('')}</ul></details>` : ''}
      ${conversationDoctorReview(c)}
      ${conversationModuleChooser(c)}
      <div class="conversation-settings"><h4>অনলাইন AI সংযোগ (ঐচ্ছিক)</h4>
        <p>চিকিৎসক-অনুমোদিত সার্ভার সেশন থাকলে প্রয়োজনীয় ক্লিনিক্যাল তথ্য OpenAI-তে পাঠানো যাবে। নাম/ফোন/আইডি লিখবেন না; ব্যক্তিগত তথ্য স্বয়ংক্রিয়ভাবে পুরো সরবে এমন নিশ্চয়তা নেই।</p>
        <p class="qhint">এই Case Taking-এ সম্মতির টিকবক্স নেই। অনলাইন AI কেবল আলাদা অনুমোদিত ব্যবস্থায় সক্রিয় হলে ব্যবহারযোগ্য; অফলাইন প্রশ্ন সবসময় চালু থাকবে।</p>
        <p class="qhint">${doctorAuthenticated ? '✓ অনলাইন AI-এর সার্ভার সেশন চালু।' : 'অনলাইন AI চালাতে আগে Case Taking-এর বাইরে <a href="./ai-settings.html" target="_blank" rel="noopener noreferrer">AI Settings</a>-এ সংযোগ করুন।'} অফলাইনে সব প্রশ্ন চালু থাকবে।</p>
        <p class="qhint">API key কখনো ওয়েবপেজে দেওয়া হয় না। অনলাইন AI বন্ধ হলে Offline প্রশ্ন চালু থাকবে। চিকিৎসক সব মূল উত্তর দেখতে ও যাচাই করতে পারবেন।</p>
      </div>
      <div class="hybrid-btn-row"><button type="button" class="secondary" data-chat-review="1">আগের ফর্মে তথ্য যাচাই করুন</button></div>
    </section>`;
    }
    function clinicalContext() {
        return { ...state, problemNames: Object.fromEntries(state.selected.map(id => [id, byId.get(id)?.name || ''])) };
    }
    function generateOfflineFollowups() {
        state.hybrid.questions = window.RogilipiHybrid.buildOffline(clinicalContext());
        state.hybrid.kind = 'offline';
        state.hybrid.error = '';
        state.hybrid.loading = false;
        queueDraftSave();
    }
    async function generateOnlineFollowups() {
        if (publicCase) {
            generateOfflineFollowups();
            drawWizard();
            return;
        }
        if (state.hybrid.loading)
            return;
        const currentId = state.draftId;
        state.hybrid.loading = true;
        state.hybrid.error = '';
        drawWizard();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 18000);
        try {
            const response = await fetch('/.netlify/functions/hybrid-followup', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
                body: JSON.stringify({ clinical: window.RogilipiHybrid.clinicalSnapshot(clinicalContext()) }), signal: controller.signal
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok)
                throw new Error(payload.error || 'AI সার্ভিস এখন পাওয়া যাচ্ছে না।');
            if (!Array.isArray(payload.questions) || !payload.questions.length)
                throw new Error('AI প্রশ্ন পাওয়া যায়নি।');
            if (currentId !== state.draftId || state.mode !== 'ai')
                return;
            state.hybrid.questions = payload.questions.slice(0, 7).map((v, i) => ({
                id: `remote-${i + 1}`, title: String(v.title || '').slice(0, 320),
                reason: String(v.reason || '').slice(0, 150), priority: 'normal', source: 'online'
            })).filter(v => v.title);
            state.hybrid.kind = 'online';
            state.hybrid.error = '';
        }
        catch (error) {
            if (currentId !== state.draftId || state.mode !== 'ai')
                return;
            const hint = error.name === 'AbortError' ? 'অনলাইন AI-এর সময় শেষ হয়েছে।' : String(error.message || 'অনলাইন AI সংযোগ পাওয়া যায়নি।');
            state.hybrid.error = hint + ' অফলাইন প্রশ্ন চালু আছে; রোগীর তথ্য অন্য কোনো স্থানে পাঠানো হয়নি—এটি নিশ্চিত বলা যাচ্ছে না যদি অনুরোধ ইতোমধ্যে সার্ভারে পৌঁছায়।';
            if (!state.hybrid.questions.length)
                generateOfflineFollowups();
        }
        finally {
            clearTimeout(timer);
            if (currentId === state.draftId && state.mode === 'ai') {
                state.hybrid.loading = false;
                drawWizard();
                queueDraftSave();
            }
        }
    }
    function hybridStep() {
        const h = state.hybrid;
        return `<div class="step-intro"><h3>✦ Hybrid AI Follow-up</h3><p>আগের তিন ধাপের উত্তর দেখে প্রয়োজনীয় অনুপস্থিত তথ্যের জন্য প্রশ্ন সাজায়। সব উত্তর চিকিৎসক যাচাই করবেন।</p></div>
      ${conversationPanel()}
      ${h.conversation ? '<details class="conversation-old"><summary>পুরোনো Offline Follow-up প্রশ্ন ও Worksheet সহায়তা</summary>' : ''}
      <div class="hybrid-panel">
        <span class="hybrid-pill">${h.kind === 'online' ? 'অনলাইন AI প্রশ্ন' : 'অফলাইন নিয়মভিত্তিক প্রশ্ন'}</span><span class="hybrid-pill">বর্তমান প্রশ্ন: ${h.questions.length}টি</span>
        <p>এই পর্যায়ে কোনো রোগনির্ণয়, ওষুধ বা potency নির্বাচন করা হয় না। প্রশ্নের উত্তরে "জানি না" লিখতে পারবেন।</p>
        <div class="hybrid-btn-row"><button type="button" data-ai-offline="1" class="secondary">↻ অফলাইন প্রশ্ন আপডেট করুন</button></div>
        ${h.questions.length ? h.questions.map((item, i) => `<div class="hybrid-q"><strong>${i + 1}. ${html(item.title)}</strong><small>${html(item.reason || 'লক্ষণ সম্পর্কে আরও তথ্য সংগ্রহ')}</small><textarea data-ai-answer="${html(item.id)}" rows="2" placeholder="রোগীর উত্তর লিখুন (ঐচ্ছিক)">${html(h.answers[item.id] || '')}</textarea></div>`).join('') : '<p>কোনো প্রশ্ন নেই। অফলাইন প্রশ্ন আপডেট করুন।</p>'}
      </div>
      <details class="hybrid-panel"><summary>🌐 অনলাইন AI · API Connected থাকলে</summary><h3>অনলাইন AI-এর অতিরিক্ত প্রশ্ন</h3>
        <p>নিরাপদ Netlify Function ও OpenAI API কনফিগার করা থাকলে প্রশ্ন তৈরি করা যায়। <strong>রোগীর নাম, ফোন, ঠিকানা, আইডির আলাদা ফিল্ড ও ছবি/PDF পাঠানো হয় না</strong>; তবে অন্য ফ্রি-টেক্সট ফিল্ডে ব্যক্তিগত তথ্য লিখলে তা চলে যেতে পারে—পাঠানোর আগে পরীক্ষা করুন। নির্বাচিত লক্ষণ, বয়স, লিঙ্গ, Physical/Mental Generals ও প্রাসঙ্গিক ইতিহাস সার্ভারের মাধ্যমে AI পরিষেবায় যাবে।</p>
        <p class="qhint">অনলাইন AI-এর জন্য আলাদা অনুমোদিত গোপনীয়তা ব্যবস্থা প্রয়োজন। Case Taking-এ কোনো সম্মতি টিকবক্স দেখানো হচ্ছে না।</p>
        <div class="hybrid-btn-row"><button type="button" data-ai-online="1" ${!h.loading ? '' : 'disabled'}>${h.loading ? 'প্রশ্ন তৈরি হচ্ছে…' : '✦ অনলাইন AI প্রশ্ন তৈরি করুন'}</button></div>
        ${h.error ? `<div class="hybrid-error" role="status">${html(h.error)}</div>` : ''}
        <p class="qhint">ইন্টারনেট বা Netlify Function না থাকলেও অফলাইন প্রশ্ন কাজ করবে। AI-এর উত্তর অসম্পূর্ণ/ভুল হতে পারে।</p>
      </details>
      ${h.conversation ? '</details>' : ''}`;
    }
    function repertoryStep() {
        const h = state.hybrid;
        const candidates = window.RogilipiHybrid.repertoryCandidates(clinicalContext());
        const selectedCount = h.selectedRubrics.filter(v => candidates.some(x => x.key === v)).length + h.manualRubrics.length;
        return `<div class="step-intro"><h3>Repertorization — Rubric Worksheet</h3><p>কেসের লক্ষণ থেকে সম্ভাব্য অনুসন্ধান-শব্দ তৈরি করে চিকিৎসকের জন্য নির্বাচনযোগ্য তালিকা।</p></div>
      <div class="hybrid-urgent">এগুলো কোনো স্বীকৃত Repertory বই থেকে যাচাইকৃত Rubric নয়; চিকিৎসককে বই, সংস্করণ, পৃষ্ঠা এবং সঠিক Rubric মিলিয়ে নিতে হবে। ওষুধের ranking বা prescription এই ধাপে স্বয়ংক্রিয়ভাবে তৈরি হয় না।</div>
      <div class="hybrid-panel"><h3>লক্ষণভিত্তিক খোঁজার শব্দ</h3><p>${candidates.length}টি সম্ভাব্য শব্দ পাওয়া গেছে। প্রাসঙ্গিকগুলো নির্বাচন করুন। নির্বাচিত ${selectedCount}টি।</p>
        ${candidates.length ? candidates.map(item => `<div class="hybrid-rubric"><label><input type="checkbox" data-ai-rubric="${html(item.key)}" ${h.selectedRubrics.includes(item.key) ? 'checked' : ''}><span>${html(item.label)}</span></label><small>রোগীর তথ্য: ${html(item.evidence)} · <strong>বইয়ে যাচাই বাকি</strong></small></div>`).join('') : '<p>আগের ধাপে লক্ষণ পূরণ করলে এখানে Search Term দেখা যাবে।</p>'}
      </div>
      <div class="hybrid-panel"><h3>চিকিৎসকের যাচাইকৃত Rubric যুক্ত করুন</h3>
        <p>বই থেকে যাচাই করা সঠিক Rubric ও সূত্র লিখুন। বই/পৃষ্ঠা ছাড়া পূর্ণ repertorization বা remedy score দাবি করা যাবে না।</p>
        <div class="hybrid-add"><input id="manualRubricText" type="text" maxlength="200" placeholder="যেমন: বইয়ে পাওয়া Rubric — সম্পূর্ণ শব্দ"><input id="manualRubricReference" type="text" maxlength="200" placeholder="বই, লেখক/সংস্করণ, পৃষ্ঠা বা Rubric reference"><button type="button" data-ai-add-rubric="1">+ Rubric যোগ করুন</button></div>
        ${h.manualRubrics.map((r, i) => `<div class="hybrid-rubric"><strong>${html(r.text)}</strong><small>${html(r.reference)}</small><button type="button" class="remove-choice" data-ai-remove-rubric="${i}">মুছুন</button></div>`).join('')}
        <label class="input-field"><span>চিকিৎসকের পর্যবেক্ষণ ও যাচাই নোট</span><textarea rows="3" data-ai-note="1" placeholder="যাচাই করা rubric, অগ্রাধিকার, সন্দেহ এবং বইয়ের সূত্র লিখুন">${html(h.notes)}</textarea></label>

      </div>
      <div class="hybrid-note">সম্পূর্ণ গ্রেডভিত্তিক Repertorization ও Remedy Comparison করতে একটি নির্ভরযোগ্য Rubric-to-Remedy ডেটাবেস, বইয়ের সূত্র, গ্রেড এবং চিকিৎসকের যাচাই লাগবে। এই সংস্করণে সেই বই-ডেটাবেস নেই।</div>`;
    }
    function serialize() {
        const lines = ['রোগীলিপি — স্বতন্ত্র কেস টেকিং সারাংশ', 'প্রস্তুতির তারিখ: ' + new Date().toLocaleDateString('bn-BD'), ''];
        function add(title, data, labels = {}) {
            const pairs = Object.entries(data).filter(([, v]) => Array.isArray(v) ? v.length : String(v ?? '').trim());
            if (!pairs.length)
                return;
            lines.push('▸ ' + title);
            for (const [k, v] of pairs)
                lines.push('  ' + (labels[k] || describe(k)) + ': ' + (Array.isArray(v) ? v.join(', ') : v));
            lines.push('');
        }
        add('রোগীর পরিচয়', state.patient, { name: 'রোগীর নাম', age: 'বয়স', gender: 'লিঙ্গ/পরিচয়', phone: 'মোবাইল', patientId: 'রোগী আইডি', address: 'ঠিকানা', weight: 'ওজন (কেজি)', heightFeet: 'উচ্চতা (ফুট)', heightInches: 'উচ্চতা (ইঞ্চি)', visitDate: 'ভিজিটের তারিখ', opening: 'প্রধান অভিযোগ' });
        lines.push('নির্বাচিত সমস্যা: ' + (state.selected.map(id => byId.get(id)?.name).filter(Boolean).join(', ') || 'নির্বাচিত নয়'), '');
        for (const id of state.selected) {
            const item = byId.get(id);
            if (!item)
                continue;
            const bank = window.RogilipiV10?.allQuestions?.(id) || [];
            const labels = Object.fromEntries(bank.flatMap(q => [[q.field, q.text], [q.field + ':other', q.text + ' — অন্যান্য / নিজের ভাষা']]));
            const legacyQuestions = uniq([...(getTemplate(item).extra || []).filter(q => !/^কখন প্রথম হয়েছিল|^আগে এমন হয়েছিল/.test(q)), ...(window.conditionQuestionSets?.[item.ci]?.[item.ii] || [])]);
            legacyQuestions.forEach((text, index) => { labels[`question:${index}`] = text; });
            add(item.name, state.complaints[id] || {}, labels);
        }
        add('শারীরিক সাধারণ লক্ষণ', state.physical);
        add('শারীরিক সাধারণ লক্ষণ — মাসিক (প্রযোজ্য হলে)', state.menstrual, { status: 'মাসিকের অবস্থা', regularity: 'নিয়মিততা', interval: 'মাসিকের ব্যবধান', duration: 'রক্তপাতের স্থায়িত্ব', lastStart: 'শেষ মাসিকের শুরুর তারিখ', flow: 'রক্তপাতের পরিমাণ', color: 'রক্তের রং', clots: 'জমাট রক্ত', pain: 'ব্যথা', painTiming: 'ব্যথার সময়', worse: 'কীসে বাড়ে', better: 'কীসে কমে', concomitants: 'সহযোগী লক্ষণ', mentalChanges: 'মানসিক পরিবর্তন', absence: 'মাসিক না হওয়ার ইতিহাস', absenceDuration: 'কতদিন ধরে নেই', postMenopauseBleeding: 'মেনোপজের পর রক্তপাত', notes: 'অতিরিক্ত তথ্য' });
        add('মানসিক অবস্থা ও ইতিহাস', state.mental);
        if (state.mode === 'ai') {
            const h = state.hybrid;
            if (h.conversation?.messages?.length) {
                lines.push('▸ AI কথোপকথন (' + (h.conversation.mode === 'online' ? 'Online AI + Offline Safety' : 'Offline Fallback') + ')');
                for (const m of h.conversation.messages)
                    lines.push('  ' + (m.role === 'assistant' ? 'প্রশ্ন: ' : 'উত্তর: ') + m.text);
                if (h.conversation.confirmedFacts?.length) {
                    lines.push('  ▸ রোগী নিশ্চিত করা অতিরিক্ত তথ্য (মূল বক্তব্য থেকে; Safety প্রশ্নের বিকল্প নয়):');
                    for (const row of h.conversation.confirmedFacts)
                        lines.push('    • ' + row.label + ': ' + row.value + ' | মূল বক্তব্য: ' + row.evidence);
                }
                if (h.conversation.suggestions?.length)
                    lines.push('  ⚠ রোগীর নিশ্চিতকরণ বাকি: ' + h.conversation.suggestions.map(x => x.label).join(', '));
                if (h.conversation.answerLog?.length) {
                    lines.push('  ▸ সকল প্রশ্ন, নির্বাচিত উত্তর ও অন্যান্য বিবরণ:');
                    for (const [i, r] of h.conversation.answerLog.entries()) {
                        const d = h.conversation.doctorReview?.[i] || {};
                        lines.push('    ' + (i + 1) + '. [' + window.RogilipiV6.groupFor(r.stage) + '] ' + r.question, '       নির্বাচিত: ' + (r.selected?.join(' • ') || 'নেই'), '       অন্যান্য: ' + (r.other || 'নেই'), '       মূল উত্তর: ' + r.answer, '       রিভিউ: ' + (d.status || 'দেখা হয়নি'));
                        if (d.correction)
                            lines.push('       ডাক্তারের সংশোধিত ব্যাখ্যা: ' + d.correction);
                        if (d.note)
                            lines.push('       ডাক্তারের নোট: ' + d.note);
                    }
                }
                const pending = window.RogilipiV6.pendingRequired(h.conversation.chief, h.conversation.asked, h.conversation.facts, { gender: state.patient.gender, modules: h.conversation.modules || [] });
                if (pending.length)
                    lines.push('  ⚠ গুরুত্বপূর্ণ তথ্য অসম্পূর্ণ/অনিশ্চিত — চিকিৎসকের যাচাই আবশ্যক:', ...pending.map(q => '    □ ' + q.text));
                lines.push('');
            }
            if (h.questions.length) {
                lines.push('▸ AI Follow-up (' + (h.kind === 'online' ? 'অনলাইন প্রশ্ন' : 'অফলাইন নিয়মভিত্তিক প্রশ্ন') + ')');
                for (const item of h.questions)
                    lines.push('  প্রশ্ন: ' + item.title, '  উত্তর: ' + (h.answers[item.id] || 'উত্তর দেওয়া হয়নি'));
                lines.push('');
            }
            const suggestions = window.RogilipiHybrid.repertoryCandidates(clinicalContext());
            const chosen = suggestions.filter(x => h.selectedRubrics.includes(x.key));
            if (chosen.length || h.manualRubrics.length || h.notes) {
                lines.push('▸ Repertorization Worksheet — চিকিৎসকের যাচাইয়ের জন্য');
                for (const v of chosen)
                    lines.push('  ◻ বইয়ে যাচাই বাকি: ' + v.label);
                for (const v of h.manualRubrics)
                    lines.push('  • চিকিৎসকের সংযোজন: ' + v.text + ' | সূত্র: ' + v.reference);
                if (h.notes)
                    lines.push('  যাচাই নোট: ' + h.notes);
                lines.push('  সতর্কতা: এই worksheet remedy ranking নয়; স্বীকৃত বইয়ের সাথে যাচাই ছাড়া সিদ্ধান্ত নয়.', '');
            }
        }
        if (state.files.length)
            lines.push('▸ সংযুক্ত ছবি ও রিপোর্ট', ...state.files.map(f => '  • ' + f.name + ' — ' + (f.reportType || 'Report') + ' — ' + (f.reportDate || 'তারিখ দেওয়া হয়নি') + ' (' + (f.size / 1024).toFixed(0) + ' KB)' + (f.note ? ' | নোট: ' + f.note : '')), '');
        lines.push('নোট: রোগ নির্ণয় বা চিকিৎসার নির্দেশনা নয়; চিকিৎসকের যাচাই প্রয়োজন।');
        return lines.join('\n');
    }
    function standardDoctorReview() {
        const stages = [['রোগীর পরিচিতি', state.patient], ...state.selected.map(id => [byId.get(id)?.name || 'নির্বাচিত সমস্যা', state.complaints[id] || {}]), ['Physical Generals ও Systems', state.physical], ['মাসিক/প্রজনন ইতিহাস', state.menstrual], ['Mental ও Medical History', state.mental]];
        const questionLabels = new Map();
        for (const id of state.selected) {
            const item = byId.get(id);
            if (!item)
                continue;
            for (const q of window.RogilipiV10?.allQuestions?.(id) || window.RogilipiV8?.questionBank(item.name, { conditionId: id }) || []) {
                questionLabels.set(id + ':' + q.field, q.text);
                questionLabels.set(id + ':' + q.field + ':other', q.text + ' — নিজের ভাষায়');
            }
        }
        const rows = stages.flatMap(([group, data]) => Object.entries(data).filter(([, value]) => Array.isArray(value) ? value.length : String(value ?? '').trim()).map(([key, value]) => {
            const item = state.selected.find(id => (byId.get(id)?.name || '') === group);
            return { group, key, label: (item && questionLabels.get(item + ':' + key)) || describe(key), answer: Array.isArray(value) ? value.join(' • ') : String(value) };
        }));
        const buttons = [['smart', 'এক নজরে'], ['full', 'বিভাগভিত্তিক'], ['all', 'সব প্রশ্ন-উত্তর']].map(([key, label]) => `<button type="button" class="v65-review-tab ${state.reportView === key ? 'active' : ''}" data-standard-review="${key}">${label}</button>`).join('');
        let content = '';
        if (state.reportView === 'smart') {
            const sample = rows.filter(r => r.group !== 'রোগীর পরিচিতি');
            content = `<p><b>নির্বাচিত সমস্যা:</b> ${html(state.selected.map(id => byId.get(id)?.name).filter(Boolean).join(' · '))}</p><p><b>রোগী:</b> ${html(state.patient.name || 'নাম দেওয়া হয়নি')} · ${html(state.patient.age || 'বয়স অজানা')} · ${html(state.patient.opening || 'প্রধান অভিযোগ লেখা হয়নি')}</p>${sample.map(r => `<div class="v65-review-row"><small>${html(r.group)}</small><b>${html(r.label)}</b><span>${html(r.answer)}</span></div>`).join('')}`;
        }
        else if (state.reportView === 'full') {
            content = stages.map(([group]) => { const filtered = rows.filter(r => r.group === group); return filtered.length ? `<details open class="v6-group"><summary>${html(group)} (${filtered.length})</summary>${filtered.map(r => `<div class="v65-review-row"><b>${html(r.label)}</b><span>${html(r.answer)}</span></div>`).join('')}</details>` : ''; }).join('');
        }
        else {
            content = rows.map((r, i) => `<div class="v6-qa"><small>${i + 1}. ${html(r.group)}</small><div><b>প্রশ্ন / তথ্য:</b> ${html(r.label)}</div><div><b>মূল উত্তর:</b> ${html(r.answer)}</div></div>`).join('');
        }
        return `<section class="v65-review"><div class="v65-review-tabs">${buttons}</div>${content || '<p>এখনো প্রশ্নের উত্তর দেওয়া হয়নি।</p>'}<p class="qhint">ভুল উত্তর সংশোধন করতে আগের সংশ্লিষ্ট ধাপে ফিরে যান। মূল রোগীর লেখা ও নির্বাচিত উত্তর এই রিপোর্টে থাকবে।</p></section>`;
    }
    function geminiDraftPrompt() {
        const labels = {};
        for (const id of state.selected) {
            for (const q of window.RogilipiV10?.allQuestions?.(id) || []) {
                labels[id + ':' + q.field] = q.text;
                labels[id + ':' + q.field + ':other'] = q.text + ' — অন্যান্য';
            }
            for (const key of Object.keys(state.complaints[id] || {}))
                if (!labels[id + ':' + key])
                    labels[id + ':' + key] = describe(key);
        }
        for (const section of ['physical', 'mental', 'menstrual'])
            for (const key of Object.keys(state[section] || {}))
                labels[section + ':' + key] = describe(key);
        for (const q of state.hybrid.questions || [])
            labels['hybrid:' + q.id] = q.title;
        return window.RogilipiGemini.fromRecord({ current: snapshot(), labels: { selected: state.selected.map(id => byId.get(id)?.name || ''), questions: labels } });
    }
    function summaryStep() {
        return `<div class="step-intro"><h3>কেসের সারাংশ</h3></div>
      <button type="button" class="primary" style="margin:8px 0;width:100%" data-action="gemini">✦ Gemini দিয়ে বিশ্লেষণ করুন</button>
      ${standardDoctorReview()}${state.mode === 'ai' && state.hybrid.conversation ? conversationDoctorReview(state.hybrid.conversation) : ''}
      <details class="case-more-actions"><summary>আরও অপশন · রিপোর্ট ${state.files.length}টি</summary><div class="summary-actions"><button type="button" data-action="save-draft">💾 Draft সেভ</button><button type="button" data-action="copy">📋 কপি করুন</button><button type="button" data-action="download">⬇ TXT ডাউনলোড</button><button type="button" data-action="print">🖨 PDF/প্রিন্ট</button><button type="button" data-action="share-link">🟢 WhatsApp-এ ফর্ম লিংক</button><button type="button" data-action="share-case">✉ WhatsApp-এ কেস সারাংশ</button></div></details>
      <div class="summary-notice">কেস সারাংশ অন্যকে পাঠালে রোগীর ব্যক্তিগত তথ্য প্রকাশিত হতে পারে। অনুমতি নিয়ে শেয়ার করুন।</div>
      <pre class="case-summary" id="summaryOutput">${html(serialize())}</pre>
      ${state.files.length ? `<div class="attachment-list print-attachments"><h4>সংযুক্ত ছবি ও রিপোর্ট</h4>${state.files.map(f => `<div class="attachment-item">${f.type.startsWith('image/') ? `<img src="${fileUrl(f)}" alt="সংযুক্ত ছবি">` : '<span class="pdf-tag">PDF</span>'}<span>${html(f.name)} · ${html(f.reportType || 'Report')} · ${html(f.reportDate || 'তারিখ নেই')}</span><a href="${fileUrl(f)}" target="_blank" rel="noopener noreferrer">Preview</a></div>`).join('')}</div>` : ''}`;
    }
    function drawWizard() {
        const host = $id('wizardSteps');
        // Keep the user's place while option chips rerender; do not scroll to page top.
        const scroller = ($id('wizardSteps')?.closest('.wizard-body')?.scrollHeight > ($id('wizardSteps')?.closest('.wizard-body')?.clientHeight || 0) + 5)
            ? $id('wizardSteps').closest('.wizard-body') : root;
        const oldScroll = scroller?.scrollTop || 0;
        const focus = document.activeElement;
        const anchor = focus?.closest?.('[data-part]') || focus?.closest?.('[data-step]');
        const anchorKey = anchor?.dataset.part;
        const anchorStep = anchor?.dataset.step;
        const anchorTop = anchor?.getBoundingClientRect().top;
        refreshOpen();
        const steps = hybridSteps;
        const pages = [patientStep, stepComplaints, physicalStep, mentalStep, reportStep];
        state.step = Math.max(0, Math.min(state.step, steps.length - 1));
        const icons = ['♙', '✚', '◇', '♡', '▤'];
        if (window.RogilipiCaseView)
            window.RogilipiCaseView.wizard(host, steps.map((title, i) => ({ title, icon: icons[i], opened: openSteps.has(i), html: openSteps.has(i) ? pages[i]() : '' })));
        else
            host.innerHTML = steps.map((title, i) => {
                const opened = openSteps.has(i);
                return `<section class="case-accordion ${opened ? 'active' : ''}" data-step="${i}"><button type="button" data-jump="${i}" class="case-accordion-toggle" aria-controls="case-section-${i}" aria-expanded="${opened}"><span class="case-section-number" aria-hidden="true">${icons[i]}</span><span class="case-section-title">${html(title)}</span><span class="case-section-caret" aria-hidden="true">${opened ? '⌃' : '⌄'}</span></button>${opened ? `<div id="case-section-${i}" class="wizard-body case-accordion-content">${pages[i]()}</div>` : ''}</section>`;
            }).join('');
        $id('wizardHeading').textContent = 'সম্পূর্ণ কেস টেকিং';
        const note = $id('caseCurrentSection');
        if (note)
            note.textContent = '';
        if (scroller) {
            const replacement = anchorKey ? [...root.querySelectorAll('[data-part]')].find(x => x.dataset.part === anchorKey) :
                anchorStep !== undefined ? host.querySelector('[data-step="' + anchorStep + '"]') : null;
            if (replacement && Number.isFinite(anchorTop))
                scroller.scrollTop += replacement.getBoundingClientRect().top - anchorTop;
            else
                scroller.scrollTop = oldScroll;
        }
    }
    // Android hardware Back and browser Back close the case only after a single confirmation.
    // A temporary same-page history entry avoids navigating away from unsent answers.
    function armWizardHistory() {
        wizardHistoryToken = newId();
        try {
            window.history.pushState({ ...window.history.state, rogilipiCaseWizard: wizardHistoryToken }, '');
        }
        catch {
            wizardHistoryToken = null;
        }
    }
    function isWizardOpen() { return !!$id('overlay')?.classList.contains('open'); }
    function confirmWizardExit(fromBrowser = false) {
        if (!isWizardOpen())
            return true;
        if (transferBusy)
            return false;
        if (submittedDraftId === state.draftId) {
            closeWizard(fromBrowser);
            return true;
        }
        if (!window.confirm('কেস টেকিং থেকে বের হতে চান? অসম্পূর্ণ তথ্য হারাতে পারে।')) {
            if (fromBrowser)
                armWizardHistory();
            return false;
        }
        closeWizard(fromBrowser);
        return true;
    }
    function meaningfulCaseAnswerCount() {
        if (window.RogilipiCaseView?.business)
            return window.RogilipiCaseView.business.countMeaningfulAnswers(state.patient?.opening, [...Object.values(state.complaints || {}), state.physical, state.menstrual, state.mental, state.hybrid?.answers, state.hybrid?.conversation?.facts]);
        const hasValue = value => Array.isArray(value) ? value.some(hasValue) : value && typeof value === 'object' ? Object.values(value).some(hasValue) : String(value ?? '').trim().length > 0;
        let count = String(state.patient?.opening || '').trim() ? 1 : 0;
        for (const group of [...Object.values(state.complaints || {}), state.physical, state.menstrual, state.mental, state.hybrid?.answers, state.hybrid?.conversation?.facts]) {
            if (group && typeof group === 'object')
                count += Object.values(group).filter(hasValue).length;
        }
        return count;
    }
    function showWizard(preselected, restored = null) {
        if (publicCase)
            restored = null;
        const wasOpen = isWizardOpen();
        focusedBeforeOpen = document.activeElement;
        if (saveTimer) {
            clearTimeout(saveTimer);
            saveTimer = null;
        }
        clearFileUrls();
        state.patient = restored?.patient || { visitDate: today() };
        state.selected = Array.isArray(restored?.selected) ? [...restored.selected] : [];
        for (const [id, name] of Object.entries(restored?.customConditions || {})) {
            if (state.selected.includes(id))
                registerCustom(name, id);
        }
        state.complaints = restored?.complaints || {};
        state.physical = restored?.physical || {};
        state.menstrual = restored?.menstrual || {};
        state.mental = restored?.mental || {};
        state.hybrid = { ...emptyHybrid(), ...(restored?.hybrid || {}), remoteConsent: false, loading: false };
        state.hybrid.questions = Array.isArray(state.hybrid.questions) ? state.hybrid.questions : [];
        state.hybrid.answers = state.hybrid.answers && typeof state.hybrid.answers === 'object' ? state.hybrid.answers : {};
        state.hybrid.selectedRubrics = Array.isArray(state.hybrid.selectedRubrics) ? state.hybrid.selectedRubrics : [];
        state.hybrid.manualRubrics = Array.isArray(state.hybrid.manualRubrics) ? state.hybrid.manualRubrics : [];
        if (state.hybrid.conversation) {
            const c = state.hybrid.conversation;
            c.loading = false;
            c.selectedChoices = [];
            c.messages = Array.isArray(c.messages) ? c.messages : [];
            c.asked = Array.isArray(c.asked) ? c.asked : [];
            c.facts = c.facts && typeof c.facts === 'object' ? c.facts : {};
            c.suggestions = Array.isArray(c.suggestions) ? c.suggestions : [];
            c.confirmedFacts = Array.isArray(c.confirmedFacts) ? c.confirmedFacts : [];
        }
        publishCaseKnowledgeFacts(true);
        state.files = restored?.files || [];
        state.fileTrash = restored?.fileTrash || [];
        state.fileConsent = !!restored?.fileConsent;
        state.mode = 'ai';
        state.saveOnDevice = true;
        state.draftId = restored?.id || newId();
        state.step = restored?.step || 0;
        state.generalModules = Array.isArray(restored?.generalModules) ? restored.generalModules : window.RogilipiExpandedGenerals.suggest(state.selected.map(id => byId.get(id)?.name || ''));
        state.generalPage = Number.isInteger(restored?.generalPage) ? restored.generalPage : 0;
        state.reportView = restored?.reportView || 'smart';
        activeOpen.clear();
        openSteps.clear();
        openSteps.add(0);
        openSteps.add(1);
        remoteAttemptedFor = null;
        if (!restored && preselected && byId.has(preselected)) {
            state.selected.push(preselected);
            state.complaints[preselected] = {};
        }
        if (!restored && state.selected.length)
            state.generalModules = [...new Set([...state.generalModules, ...window.RogilipiExpandedGenerals.suggest(state.selected.map(id => byId.get(id)?.name || ''))])];
        window.RogilipiCaseView?.dispose($id('wizardSteps'));
        if (window.RogilipiCaseView)
            window.RogilipiCaseView.shell(root, publicCase);
        else
            root.innerHTML = `<header class="wizard-head"><div><small>CASE TAKING</small><h2 id="wizardHeading">রোগীর পরিচয়</h2></div><button type="button" class="wizard-close" id="wizardClose" aria-label="ফর্ম বন্ধ করুন">×</button></header>
      
      <p class="case-one-page-help" id="caseCurrentSection" hidden></p>
      <nav class="case-one-page-sections" id="wizardSteps" aria-label="এক পেজে সম্পূর্ণ কেস টেকিং"></nav>
      <div class="draft-toolbar"><small id="saveStatus" role="status"></small></div>
      <footer class="wizard-foot case-one-page-foot${publicCase ? ' rl-public-submit' : ''}">${publicCase ? '<label class="rl-submit-consent"><input type="checkbox" id="rlOnlineConsent"> আমার দেওয়া স্বাস্থ্যতথ্য চিকিৎসকের Online Inbox-এ সংরক্ষণের সম্মতি দিচ্ছি।</label>' : ''}<button type="button" data-action="send-to-rx" class="primary case-inbox-sticky" aria-label="কেস ডক্টর ইনবক্সে পাঠান">${caseEditContext ? 'Update & Save' : 'Submit Case'}</button></footer>`;
        drawWizard();
        $id('overlay').classList.add('open');
        document.body.style.overflow = 'hidden';
        if (!wasOpen)
            armWizardHistory();
        root.scrollTop = 0;
        queueDraftSave();
        $id('wizardClose').focus();
    }
    function closeWizard(fromBrowser = false) {
        const token = wizardHistoryToken;
        const shouldPop = !fromBrowser && token && window.history.state?.rogilipiCaseWizard === token;
        wizardHistoryToken = null;
        if (saveTimer) {
            clearTimeout(saveTimer);
            saveTimer = null;
        }
        if (state.saveOnDevice && submittedDraftId !== state.draftId)
            void saveDraft(true);
        $id('overlay').classList.remove('open');
        document.body.style.overflow = '';
        clearFileUrls();
        state.patient = {};
        state.selected = [];
        state.complaints = {};
        state.physical = {};
        state.menstrual = {};
        state.mental = {};
        state.hybrid = emptyHybrid();
        state.files = [];
        state.fileTrash = [];
        state.fileConsent = false;
        state.saveOnDevice = true;
        state.draftId = null;
        state.generalModules = [];
        state.generalPage = 0;
        state.reportView = 'smart';
        publishCaseKnowledgeFacts(true);
        if (focusedBeforeOpen?.isConnected)
            focusedBeforeOpen.focus();
        if (shouldPop)
            window.history.back(); // remove the modal-only history entry
    }
    // One distinctive 3D image per category; reveal its complete disease list on demand.
    function renderCatalog() {
        const term = $id('search').value.trim().toLocaleLowerCase('bn');
        const matches = all.filter(item => {
            const matchesCategory = selectedCategory === 'সব' || item.category === selectedCategory;
            return matchesCategory && (!term || (item.name + ' ' + item.category + aliases(item)).toLocaleLowerCase('bn').includes(term));
        });
        const popular = new Set(common);
        matches.sort((a, b) => a.ci - b.ci || (relevance(a, term) - relevance(b, term)) || (Number(popular.has(b.name)) - Number(popular.has(a.name))) || a.ii - b.ii);
        if (window.RogilipiCaseView) {
            const customName = $id('search').value.trim().slice(0, 160);
            const groups = sections.map((section, ci) => ({ name: section.name, ci, image: categoryImages[ci], expanded: expandedCategories.has(ci) || (!!term && !collapsedSearchCategories.has(ci)), items: matches.filter(item => item.ci === ci) })).filter(g => g.items.length);
            window.RogilipiCaseView.catalog($id('jump'), $id('catalog'), sections.map(s => s.name), selectedCategory, groups, customName && !all.some(x => x.name.toLocaleLowerCase('bn') === term) ? customName : '');
        }
        else {
            $id('jump').innerHTML = `<button type="button" data-filter="সব" class="${selectedCategory === 'সব' ? 'selected' : ''}">সব সমস্যা</button>${sections.map(s => `<button type="button" data-filter="${html(s.name)}" class="${selectedCategory === s.name ? 'selected' : ''}">${html(s.name)}</button>`).join('')}`;
            const groups = sections.map((section, ci) => ({ section, ci, items: matches.filter(item => item.ci === ci) })).filter(group => group.items.length);
            $id('catalog').innerHTML = groups.map(({ section, ci, items }) => {
                const expanded = expandedCategories.has(ci) || (!!term && !collapsedSearchCategories.has(ci));
                return `<article class="dept-card${expanded ? ' dept-open' : ''}" id="category-${ci}">
        <button type="button" class="dept-art-button" data-expand="${ci}" aria-controls="dept-diseases-${ci}" aria-label="${html(section.name)} — ${expanded ? 'তালিকা বন্ধ করুন' : 'সংশ্লিষ্ট রোগের তালিকা দেখুন'}" aria-expanded="${expanded}">
          <img class="dept-art" src="./category-pro/${categoryImages[ci]}.webp" width="256" height="256" loading="${ci < 6 ? 'eager' : 'lazy'}" decoding="async" alt="">
          <span class="dept-title">${html(section.name)}</span><span class="dept-count">${items.length.toLocaleString('bn-BD')}টি রোগ/সমস্যা</span><span class="dept-caret" aria-hidden="true">${expanded ? '⌃' : '⌄'}</span>
        </button>
        <div class="dept-diseases" id="dept-diseases-${ci}" ${expanded ? '' : 'hidden'}>${items.map(item => `<button type="button" class="dept-disease" data-open="${item.id}" aria-label="${html(item.name)} — কেস টেকিং শুরু করুন"><span aria-hidden="true">›</span>${html(item.name)}</button>`).join('')}</div>
      </article>`;
            }).join('');
            const customName = $id('search').value.trim().slice(0, 160);
            if (customName && !all.some(x => x.name.toLocaleLowerCase('bn') === term))
                $id('catalog').insertAdjacentHTML('afterbegin', `<button type="button" class="primary custom-catalog" data-custom-open="${html(customName)}">＋ ${html(customName)} — Case Taking</button>`);
        }
        $id('resultCount').textContent = `${matches.length} / ${all.length}টি রোগ ও উপসর্গ`;
        $id('empty').style.display = matches.length ? 'none' : 'block';
        $id('totalCount').textContent = String(all.length);
    }
    function renderMode() {
        const host = $id('caseModePicker');
        if (!host)
            return;
        if (window.RogilipiCaseView) {
            window.RogilipiCaseView.mode(host, requestedMode);
            return;
        }
        host.innerHTML = `<div class="mode-title"><h2>কেস টেকিং পদ্ধতি বেছে নিন</h2><p>Standard এবং Hybrid AI — উভয়েই কাজ করবে। অনলাইন AI সক্রিয় করতে নিরাপদ সার্ভার সংযোগ লাগবে।</p></div>
      <div class="mode-options"><button type="button" class="mode-option ${requestedMode === 'standard' ? 'active' : ''}" data-mode="standard" aria-pressed="${requestedMode === 'standard'}"><span>📋 Standard Dynamic</span><small>AI ছাড়া • প্রস্তুত রোগভিত্তিক প্রশ্ন</small></button>
      <button type="button" class="mode-option ${requestedMode === 'ai' ? 'active' : ''}" data-mode="ai" aria-pressed="${requestedMode === 'ai'}"><span>✦ Hybrid AI</span><small>Follow-up + Repertory Worksheet • Offline Ready</small></button></div>
      <div class="conversation-launch"><label for="conversationChief">💬 সরাসরি AI কথোপকথনে শুরু করুন</label><div><input type="text" id="conversationChief" maxlength="300" placeholder="রোগী বললেন: আমার মাথাব্যথা…"><button type="button" data-launch-chat="1">✦ প্রশ্ন শুরু করুন</button></div><small>প্রধান অভিযোগ থেকে রোগভিত্তিক প্রশ্ন শুরু হবে। অনলাইন AI চালাতে আলাদা AI Settings-এ সার্ভার সেশন এবং ক্লিনিকের বাহ্যিক সম্মতি/গোপনীয়তা ব্যবস্থা লাগবে।</small></div>
      <p class="mode-status">${requestedMode === 'ai' ? 'Hybrid AI সক্রিয়। স্থানীয় নিয়মভিত্তিক প্রশ্ন এখনই ব্যবহারযোগ্য। অনলাইন AI সার্ভার সেটআপ থাকলে স্বয়ংক্রিয়ভাবে কাজ করবে; না থাকলে Offline থাকবে।' : 'Standard Dynamic চালু রয়েছে। ইন্টারনেট ছাড়া প্রশ্ন পূরণ করা যাবে; Draft এই ডিভাইসে সেভ করতে পারবেন।'}</p>`;
    }
    async function showSavedDrafts() {
        const host = $id('savedDraftList');
        if (!host || !window.RogilipiDrafts)
            return;
        try {
            const drafts = await window.RogilipiDrafts.list();
            $id('savedDraftCount').textContent = String(drafts.length);
            if (window.RogilipiCaseView) {
                const bin = await window.RogilipiDrafts.trashList();
                window.RogilipiCaseView.drafts(host, drafts, bin);
                return;
            }
            host.innerHTML = drafts.length ? drafts.map(d => `<div class="saved-case"><div><strong>${html(d.patientName)}</strong><small>${new Date(d.updatedAt).toLocaleString('bn-BD')} · ${d.selectedCount}টি প্রধান সমস্যা</small></div><button type="button" data-resume="${html(d.id)}">খুলুন / Edit</button><button type="button" class="delete-draft" data-delete="${html(d.id)}" aria-label="${html(d.patientName)}-এর Draft মুছুন">মুছুন</button></div>`).join('') : '<p class="muted">এই ডিভাইসে কোনো Draft নেই।</p>';
            const bin = await window.RogilipiDrafts.trashList();
            if (bin.length)
                host.innerHTML += `<details class="v8-draft-bin"><summary>🗑️ Recycle Bin (${bin.length})</summary>${bin.map(d => `<div class="saved-case"><div><strong>${html(d.patientName)}</strong><small>ডিলিটের তারিখ: ${new Date(d.deletedAt).toLocaleDateString('bn-BD')}</small></div><button type="button" data-restore-draft="${html(d.id)}">Restore</button><button type="button" data-purge-draft="${html(d.id)}">Permanent Delete</button></div>`).join('')}</details>`;
        }
        catch {
            if (window.RogilipiCaseView)
                window.RogilipiCaseView.drafts(host, [], [], true);
            else
                host.innerHTML = '<p class="muted">এই ব্রাউজারে Draft স্টোরেজ পাওয়া যাচ্ছে না।</p>';
        }
    }
    const modeHost = document.createElement('section');
    modeHost.id = 'caseModePicker';
    modeHost.className = 'case-mode-picker';
    modeHost.setAttribute('aria-label', 'স্মার্ট কেস টেকিং');
    document.querySelector('.section-title')?.before(modeHost);
    modeHost.hidden = true;
    function openChatPatientIntake(chief) {
        const text = String(chief || '').trim().slice(0, 300);
        if (!text) {
            window.alert('প্রধান অভিযোগ লিখুন—যেমন: আমার মাথাব্যথা।');
            return;
        }
        requestedMode = 'ai';
        renderMode();
        showWizard(matchChief(text)?.id || null);
        state.patient.opening = text;
        state.step = 0;
        drawWizard();
    }
    modeHost.addEventListener('click', event => { if (event.target.closest('[data-launch-chat]')) {
        openChatPatientIntake($id('conversationChief')?.value);
        return;
    } const b = event.target.closest('[data-mode]'); if (!b)
        return; requestedMode = b.dataset.mode; renderMode(); });
    modeHost.addEventListener('keydown', event => { if (event.key === 'Enter' && event.target.id === 'conversationChief') {
        event.preventDefault();
        openChatPatientIntake(event.target.value);
    } });
    const draftHost = document.createElement('details');
    draftHost.id = 'caseDrafts';
    draftHost.className = 'device-drafts';
    if (window.RogilipiCaseView)
        window.RogilipiCaseView.draftShell(draftHost);
    else
        draftHost.innerHTML = '<summary>💾 সংরক্ষিত Draft (<span id="savedDraftCount">0</span>)</summary><p class="muted">Draft এই ব্রাউজারে থাকে; ব্যক্তিগত ডিভাইস ব্যবহার করুন।</p><div id="savedDraftList"></div>';
    if (!publicCase)
        modeHost.after(draftHost);
    draftHost.addEventListener('click', async (event) => {
        const resumed = event.target.closest('[data-resume]');
        if (resumed) {
            const record = await window.RogilipiDrafts.get(resumed.dataset.resume);
            if (record)
                showWizard(null, record);
            return;
        }
        const restore = event.target.closest('[data-restore-draft]');
        if (restore) {
            await window.RogilipiDrafts.restore(restore.dataset.restoreDraft);
            await showSavedDrafts();
            return;
        }
        const purge = event.target.closest('[data-purge-draft]');
        if (purge) {
            if (window.confirm('রোগীলিপি Draft ও এর সংযুক্ত ফাইল এই ডিভাইস থেকে স্থায়ীভাবে মুছে যাবে। নিশ্চিত?')) {
                await window.RogilipiDrafts.permanentlyDelete(purge.dataset.purgeDraft);
                await showSavedDrafts();
            }
            return;
        }
        const removed = event.target.closest('[data-delete]');
        if (removed && window.confirm('এই ডিভাইসের Draft Recycle Bin-এ পাঠাবেন? পরে Restore করতে পারবেন।')) {
            await window.RogilipiDrafts.trash(removed.dataset.delete);
            await showSavedDrafts();
        }
    });
    if (!publicCase)
        void showSavedDrafts();
    function saveAnswer(el) {
        const container = obj(el.dataset.collection, el.dataset.id);
        if (window.RogilipiCaseView?.business)
            window.RogilipiCaseView.business.assignAnswer(container, el.dataset.key, el.value);
        else
            container[el.dataset.key] = el.value;
        if (el.dataset.collection !== 'patient' || el.dataset.key === 'opening')
            publishOneCaseKnowledgeFact(`${el.dataset.collection}:${el.dataset.key}`, el.dataset.key === 'opening' ? 'প্রধান অভিযোগ' : describe(el.dataset.key), el.value, 'case form answer');
        if (el.dataset.collection === 'patient' && ['phone', 'patientId'].includes(el.dataset.key)) {
            const host = $id('v1024DuplicateHint');
            if (host) {
                const content = duplicatePatientHint();
                if (window.RogilipiCaseView)
                    window.RogilipiCaseView.markup(host, content);
                else
                    host.innerHTML = content;
            }
        }
        queueDraftSave();
    }
    function renderSearchResults(value) {
        const raw = value.trim().slice(0, 160), q = raw.toLocaleLowerCase('bn');
        const list = $id('caseSearchItems');
        if (!list)
            return;
        if (!q) {
            if (window.RogilipiCaseView)
                window.RogilipiCaseView.search(list, [], '');
            else
                list.innerHTML = '';
            return;
        }
        const choices = all.filter(item => !state.selected.includes(item.id) && (item.name + ' ' + item.category + aliases(item)).toLocaleLowerCase('bn').includes(q)).sort((a, b) => relevance(a, q) - relevance(b, q)).slice(0, 20);
        const exact = all.some(x => x.name.toLocaleLowerCase('bn') === q) || state.selected.some(id => byId.get(id)?.name.toLocaleLowerCase('bn') === q);
        if (window.RogilipiCaseView) {
            window.RogilipiCaseView.search(list, choices, exact ? '' : raw);
            return;
        }
        list.innerHTML = choices.map(item => `<button type="button" data-add="${item.id}" class="add-item">${html(item.name)}</button>`).join('') + (!exact ? `<button type="button" class="add-item" data-custom="${html(raw)}">＋ ${html(raw)} যুক্ত করুন</button>` : '');
    }
    function showSubmittedCase() {
        const resultHost = $id('wizardSteps');
        const completedId = state.draftId;
        const goNext = () => {
            if (!isWizardOpen() || state.draftId !== completedId)
                return;
            if (publicCase) {
                caseEditContext = null;
                showWizard(null);
            }
            else
                window.location.assign('/prescription/#import-case');
        };
        if (resultHost && window.RogilipiCaseView) {
            window.RogilipiCaseView.success(resultHost, publicCase);
        }
        else if (resultHost) {
            resultHost.innerHTML = `<div class="rl-submit-success" role="status"><h2 tabindex="-1" id="rlSuccessHeading">কেস সফলভাবে জমা হয়েছে।</h2><p>${publicCase ? 'আপনার কেস চিকিৎসকের Online Inbox-এ জমা হয়েছে।' : 'কেস Doctor Inbox-এ সংরক্ষিত হয়েছে। প্রয়োজনে নিচের বাটন দিয়ে প্রেসক্রিপশন খুলুন।'}</p><button type="button" id="rlNewCase" class="primary">${publicCase ? 'আবার কেস টেকিং করুন' : 'প্রেসক্রিপশন খুলুন'}</button></div>`;
        }
        const footer = root.querySelector('.wizard-foot');
        if (footer)
            footer.hidden = true;
        if (publicCase) {
            state.patient = {};
            state.selected = [];
            state.complaints = {};
            state.physical = {};
            state.mental = {};
            state.menstrual = {};
            state.hybrid = emptyHybrid();
            state.generalModules = [];
        }
        root.scrollTop = 0;
        $id('rlSuccessHeading')?.focus();
        $id('rlNewCase')?.addEventListener('click', goNext);
        // Remain on the submitted case page until the doctor explicitly opens Rx.
    }
    async function transferToPrescription() {
        if (transferBusy || submittedDraftId === state.draftId)
            return;
        transferBusy = true;
        const submitButton = root.querySelector('[data-action="send-to-rx"]');
        if (submitButton)
            submitButton.disabled = true;
        try {
            const summary = serialize();
            const patient = state.patient || {};
            if (window.RogilipiCaseView?.business ? window.RogilipiCaseView.business.validateIdentity(patient, publicCase) : !patient.name?.trim() && (publicCase || !patient.patientId?.trim())) {
                window.alert('কেস জমার আগে রোগীর নাম লিখুন।');
                return;
            }
            if (!publicCase && !patient.patientId?.trim()) {
                patient.patientId = 'RL-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
                // Patient ID is assigned without an extra modal; it is stored with the case.
            }
            if (window.RogilipiCaseView?.business ? window.RogilipiCaseView.business.validateComplaint(patient, state.selected) : !state.selected.length && !String(patient.opening || '').trim()) {
                window.alert('প্রধান অভিযোগ বা সমস্যা নির্বাচন করুন।');
                return;
            }
            if (window.RogilipiCaseView?.business ? window.RogilipiCaseView.business.validateAnswerCount(meaningfulCaseAnswerCount()) : meaningfulCaseAnswerCount() < 1) {
                window.alert('অন্তত একটি কেস টেকিং প্রশ্নের উত্তর দিন।');
                return;
            }
            // Smart ID entered in the legacy ID field must resolve to the existing canonical key.
            const existingKey = publicCase ? null : window.RogilipiPatientSearchV1024?.resolve(patient.patientId);
            if (existingKey && window.RogilipiMaster?.get(existingKey))
                patient.patientId = existingKey;
            const oldPatient = publicCase ? null : window.RogilipiMaster?.get(patient.patientId);
            if (oldPatient && String(oldPatient.patient?.name || '').trim() && String(patient.name || '').trim() && oldPatient.patient.name.trim() !== patient.name.trim()) {
                if (!window.confirm('এই Patient ID-তে আগে অন্য নাম ছিল (' + oldPatient.patient.name + '). পরিচয় নিশ্চিত করে একই রোগীর রেকর্ডে জমা দিতে চান?'))
                    return;
            }
            const selectionNames = state.selected.map(id => byId.get(id)?.name).filter(Boolean);
            const caseData = { patientName: String(patient.name || ''), patientId: String(patient.patientId), age: String(patient.age || ''), gender: String(patient.gender || ''),
                contact: [patient.phone, patient.address].filter(Boolean).join(' · '), complaints: [selectionNames.join(', '), patient.opening].filter(Boolean).join(' — '),
                onset: '', location: '', modalities: '', concomitants: '', generals: Object.entries(state.physical || {}).filter(([, v]) => String(v || '').trim()).map(([k, v]) => k + ': ' + (Array.isArray(v) ? v.join(', ') : v)).join(' · '),
                history: Object.entries(state.mental || {}).filter(([, v]) => String(v || '').trim()).map(([k, v]) => k + ': ' + (Array.isArray(v) ? v.join(', ') : v)).join(' · '),
                tests: state.files.map(f => f.name).join(', '), doctorNote: '', rawText: summary };
            const questionLabels = {};
            for (const id of state.selected) {
                const item = byId.get(id);
                if (!item)
                    continue;
                if (item.custom) {
                    for (const [key, label] of Object.entries({ place: 'অবস্থান', feeling: 'অনুভূতি', duration: 'শুরু ও স্থায়িত্ব', worsePopular: 'কীসে বাড়ে', betterPopular: 'কীসে কমে', associated: 'সহযোগী লক্ষণ', causeExplanation: 'সম্ভাব্য কারণ', ownWords: 'নিজের ভাষায় বিস্তারিত' }))
                        questionLabels[id + ':' + key] = label;
                    continue;
                }
                const questions = uniq([...(getTemplate(item).extra || []).filter(q => !/^কখন প্রথম হয়েছিল|^আগে এমন হয়েছিল/.test(q)), ...(window.conditionQuestionSets?.[item.ci]?.[item.ii] || [])]);
                questions.forEach((q, index) => { questionLabels[id + ':question:' + index] = q; });
                for (const q of window.RogilipiV10?.questionBank(item.name, { conditionId: id }) || []) {
                    questionLabels[id + ':' + q.field] = q.text;
                    questionLabels[id + ':' + q.field + ':other'] = q.text + ' — নিজের ভাষায়';
                }
            }
            // Store human-readable labels for ALL answered fields, including legacy dynamic keys.
            for (const [complaintId, answers] of Object.entries(state.complaints || {})) {
                for (const key of Object.keys(answers || {})) {
                    if (!questionLabels[complaintId + ':' + key])
                        questionLabels[complaintId + ':' + key] = describe(key);
                }
            }
            for (const section of ['physical', 'mental', 'menstrual']) {
                for (const key of Object.keys(state[section] || {})) {
                    if (!questionLabels[section + ':' + key])
                        questionLabels[section + ':' + key] = describe(key);
                }
            }
            for (const card of window.RogilipiExpandedGenerals.cards(state.generalModules, state.physical, window.RogilipiV6.modules)) {
                questionLabels['physical:' + card.field] = card.text;
                questionLabels['physical:' + card.field + ':other'] = card.text + ' — নিজের ভাষায়';
                for (const follow of card.details || []) {
                    questionLabels['physical:' + follow.field] = follow.text;
                    questionLabels['physical:' + follow.field + ':other'] = follow.text + ' — নিজের ভাষায়';
                }
            }
            for (const key of ['name', 'age', 'gender', 'phone', 'address', 'heightFeet', 'heightInches', 'weight', 'opening']) {
                const names = { name: 'রোগীর নাম', age: 'বয়স', gender: 'লিঙ্গ/পরিচয়', phone: 'মোবাইল', address: 'ঠিকানা', heightFeet: 'উচ্চতা ফুট', heightInches: 'উচ্চতা ইঞ্চি', weight: 'ওজন কেজি', opening: 'প্রধান অভিযোগ' };
                questionLabels['patient:' + key] = names[key];
            }
            if (publicCase) {
                if (!$id('rlOnlineConsent')?.checked) {
                    window.alert('তথ্য পাঠানোর সম্মতি দিন।');
                    $id('rlOnlineConsent')?.focus();
                    return;
                }
                const button = root.querySelector('[data-action="send-to-rx"]');
                if (button)
                    button.disabled = true;
                const status = $id('saveStatus');
                if (status)
                    status.textContent = 'জমা হচ্ছে…';
                try {
                    const full = snapshot();
                    for (const q of state.hybrid.questions || [])
                        questionLabels['hybrid:' + q.id] = q.title;
                    const { patient, selected, customConditions, complaints, physical, menstrual, mental, generalModules } = full;
                    const conversation = full.hybrid.conversation;
                    const payload = window.RogilipiCaseView?.business ? window.RogilipiCaseView.business.publicPayload(state.draftId, full, selectionNames, questionLabels) : { requestId: state.draftId, consent: true, version: 'shared-case-v1', snapshot: { patient, selected, customConditions, complaints, physical, menstrual, mental, generalModules, hybrid: { answers: full.hybrid.answers, conversation: conversation ? { messages: conversation.messages } : null } }, labels: { selected: selectionNames, questions: questionLabels } };
                    if ((window.navigator?.onLine === false || /(?:^|[?&])doctor=1(?:&|$)/.test(window.location?.search || '')) && window.RogilipiOfflineQueue) {
                        const saved = await window.RogilipiOfflineQueue.save(payload);
                        if (saved) {
                            submittedDraftId = state.draftId;
                            showWizard(null);
                            window.alert('কেস এনক্রিপ্ট করে ডিভাইসে রাখা হয়েছে। এখনো Online Inbox-এ জমা হয়নি। হোম পেজের অপেক্ষমাণ কেস থেকে সিঙ্ক করুন।');
                            if (/(?:^|[?&])doctor=1(?:&|$)/.test(window.location?.search || ''))
                                window.location.assign('/offline-doctor/');
                        }
                        else if (status)
                            status.textContent = 'কেস জমা হয়নি; ফর্মে তথ্য আছে।';
                        return;
                    }
                    const r = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                    const result = await r.json();
                    if (!r.ok || result?.ok !== true || result.id !== payload.requestId)
                        throw Error(result?.error || 'জমা নিশ্চিত হয়নি; একই কেস আবার চেষ্টা করুন।');
                    submittedDraftId = state.draftId;
                    if (status)
                        status.textContent = 'কেস চিকিৎসকের Online Inbox-এ জমা হয়েছে।';
                    showSubmittedCase();
                }
                catch (err) {
                    if (status)
                        status.textContent = err.message;
                    window.alert(err.message);
                }
                finally {
                    if (button)
                        button.disabled = false;
                }
                return;
            }
            if (caseEditContext && patient.patientId !== caseEditContext.patientId) {
                window.alert('এডিট করার সময় Patient ID পরিবর্তন করা যাবে না।');
                return;
            }
            let record;
            try {
                const input = { patientId: patient.patientId, snapshot: snapshot(), summary, rxCase: caseData, labels: { selected: selectionNames, questions: questionLabels } };
                record = caseEditContext ? window.RogilipiMaster.replaceCurrentCase(patient.patientId, input) : window.RogilipiMaster.submit(input);
                if (!record?.id)
                    throw Error('কেস সংরক্ষিত হয়নি।');
                try {
                    window.RogilipiPatientSearchV1024?.ensure([record.id]);
                }
                catch (err) {
                    console.warn("Smart ID deferred", err);
                }
            }
            catch (error) {
                window.alert('জমা দেওয়া যায়নি: ' + error.message);
                return;
            }
            // The master record is already durable. Do not allow a draft/redirect error to resubmit it.
            submittedDraftId = state.draftId;
            if (saveTimer) {
                clearTimeout(saveTimer);
                saveTimer = null;
            }
            state.saveOnDevice = true;
            await saveDraft(true);
            try {
                sessionStorage.removeItem('rogilipi_v10_7_repertory_candidates');
                sessionStorage.setItem('rogilipi_v4_pending_case', JSON.stringify({ format: 'rogilipi-v4-handoff', createdAt: Date.now(), caseData: window.RogilipiMaster.caseForRx(record), mode: caseEditContext ? 'case-edit' : 'case-submit' }));
            }
            catch (error) {
                console.warn('Prescription handoff unavailable; case remains in Doctor Inbox', error?.name);
            }
            if (caseEditContext) {
                if (sessionStorage.getItem('rogilipi_v4_pending_case')) {
                    window.alert('Update Successful — একই কেস সংশোধিত হয়েছে।');
                    window.location.assign('/prescription/#import-case');
                    return;
                }
                window.alert('কেস সংশোধিত হয়েছে। প্রেসক্রিপশন হ্যান্ডঅফ হয়নি; আগের রোগী নির্বাচন করে খুলুন।');
            }
            showSubmittedCase();
        }
        catch (error) {
            window.alert('জমা দেওয়া যায়নি: ' + (error?.message || 'আবার চেষ্টা করুন।'));
        }
        finally {
            transferBusy = false;
            if (submitButton && submittedDraftId !== state.draftId)
                submitButton.disabled = false;
        }
    }
    function action(name) {
        if (publicCase && name !== 'send-to-rx')
            return;
        if (name === 'gemini') {
            window.RogilipiGemini.show(geminiDraftPrompt());
            return;
        }
        const text = serialize();
        if (name === 'send-to-rx') {
            transferToPrescription();
            return;
        }
        if (name === 'save-draft') {
            state.saveOnDevice = true;
            const toggle = $id('autoSaveToggle');
            if (toggle)
                toggle.checked = true;
            void saveDraft(false);
        }
        else if (name === 'copy') {
            if (navigator.clipboard?.writeText)
                navigator.clipboard.writeText(text).then(() => window.alert('সারাংশ কপি হয়েছে।')).catch(() => window.alert('কপি করা যায়নি। টেক্সট নির্বাচন করে কপি করুন।'));
            else
                window.alert('এই ব্রাউজারে কপি সমর্থিত নয়। সারাংশ নির্বাচন করে কপি করুন।');
        }
        else if (name === 'download') {
            const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/plain;charset=utf-8' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = 'rogilipi-case-summary.txt';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        else if (name === 'print') {
            window.print();
        }
        else if (name === 'share-link') {
            const link = location.href.split('#')[0];
            window.open('https://wa.me/?text=' + encodeURIComponent('রোগীলিপি — স্বতন্ত্র কেস টেকিং ফর্ম\n' + link), '_blank', 'noopener');
        }
        else if (name === 'share-case' && window.confirm('কেস সারাংশে ব্যক্তিগত স্বাস্থ্যতথ্য থাকতে পারে। রোগীর সম্মতি নিয়ে WhatsApp-এ পাঠাবেন?')) {
            window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
        }
    }
    // Event delegation keeps the old Site completely separate from the new case form.
    root.addEventListener('input', e => {
        if (e.target.matches('[data-entry]'))
            saveAnswer(e.target);
        if (e.target.matches('[data-ai-answer]')) {
            state.hybrid.answers[e.target.dataset.aiAnswer] = e.target.value;
            queueDraftSave();
        }
        if (e.target.matches('[data-ai-note]')) {
            state.hybrid.notes = e.target.value;
            queueDraftSave();
        }
        if (e.target.hasAttribute('data-file-meta') && e.target.dataset.fileMeta === 'note') {
            const f = state.files.find(x => x.id === e.target.dataset.fileId);
            if (f) {
                f.note = e.target.value.slice(0, 1000);
                queueDraftSave();
            }
        }
        if (e.target.id === 'caseSearch')
            renderSearchResults(e.target.value);
    });
    root.addEventListener('change', event => {
        if (event.target.matches('[data-v6-module]')) {
            const c = state.hybrid.conversation;
            if (!c)
                return;
            const name = event.target.dataset.v6Module;
            if (!Object.prototype.hasOwnProperty.call(window.RogilipiV6.modules, name))
                return;
            c.modules = event.target.checked ? [...new Set([...(c.modules || []), name])] : (c.modules || []).filter(x => x !== name);
            c.modulesExpanded = true;
            if (c.complete || !c.current) {
                c.current = window.RogilipiV6.nextOffline(c.chief, c.asked, c.facts, { gender: state.patient.gender, modules: c.modules });
                c.complete = !c.current;
            }
            drawWizard();
            queueDraftSave();
            return;
        }
        if (event.target.matches('[data-v62-correction], [data-v62-note]')) {
            const c = state.hybrid.conversation;
            if (!c)
                return;
            const idx = Number(event.target.dataset.v62Correction ?? event.target.dataset.v62Note);
            if (!Number.isInteger(idx) || idx < 0 || idx >= (c.answerLog || []).length)
                return;
            const item = c.doctorReview ??= {};
            const field = event.target.matches('[data-v62-correction]') ? 'correction' : 'note';
            item[idx] ??= { status: 'pending' };
            item[idx][field] = event.target.value.trim().slice(0, 500);
            item[idx].updatedAt = new Date().toISOString();
            queueDraftSave();
            return;
        }
        if (event.target.matches('[data-ai-rubric]')) {
            const key = event.target.dataset.aiRubric;
            state.hybrid.selectedRubrics = window.RogilipiCaseView?.business ? window.RogilipiCaseView.business.toggleSelection(state.hybrid.selectedRubrics, key, event.target.checked) : event.target.checked ? [...new Set([...state.hybrid.selectedRubrics, key])] : state.hybrid.selectedRubrics.filter(v => v !== key);
            queueDraftSave();
            return;
        }
        if (event.target.hasAttribute('data-file-meta')) {
            const f = state.files.find(x => x.id === event.target.dataset.fileId);
            if (!f)
                return;
            const field = event.target.dataset.fileMeta;
            if (field === 'type' && reportKinds.includes(event.target.value))
                f.reportType = event.target.value;
            if (field === 'date')
                f.reportDate = event.target.value;
            if (field === 'note')
                f.note = event.target.value.slice(0, 1000);
            queueDraftSave();
            return;
        }
        if (event.target.id === 'evidenceInput')
            void addFiles(event.target);
    });
    root.addEventListener('click', async (e) => {
        const button = e.target.closest('button');
        if (!button)
            return;
        if (button.id === 'wizardClose')
            return confirmWizardExit();
        if (button.hasAttribute('data-v9-load-patient')) {
            if (publicCase)
                return;
            const master = window.RogilipiMaster?.get(button.dataset.v9LoadPatient);
            if (!master)
                return;
            if (!window.confirm(`${master.patient?.name || master.id} — আগের রোগীলিপি খুলে Follow-up শুরু করবেন? বর্তমান অসম্পূর্ণ উত্তর আগে সেভ করুন।`))
                return;
            const chosen = [...new Set([...master.current.selected, ...state.selected])];
            let previous = null;
            try {
                previous = await window.RogilipiDrafts?.get(master.current.id);
            }
            catch { }
            // Only restored IndexedDB drafts carry the actual report Blob objects.
            const restored = { ...master.current, id: newId(), files: previous?.files || [], fileTrash: previous?.fileTrash || [], patient: { ...master.current.patient, visitDate: today() }, selected: chosen, step: 0 };
            if (!previous) {
                restored.files = [];
                restored.fileTrash = [];
            }
            showWizard(null, restored);
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-set-wizard-mode')) {
            const m = button.dataset.setWizardMode;
            if (!['standard', 'ai'].includes(m))
                return;
            state.mode = m;
            requestedMode = m;
            renderMode();
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-general-page')) {
            const page = Number(button.dataset.generalPage);
            const count = window.RogilipiExpandedGenerals.cards(state.generalModules, state.physical, window.RogilipiV6.modules).length;
            if (!Number.isInteger(page) || page < 0 || page >= Math.ceil(count / window.RogilipiExpandedGenerals.pageSize))
                return;
            state.generalPage = page;
            drawWizard();
            $id('wizardBody')?.scrollTo(0, 0);
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-chat-begin')) {
            beginConversation($id('chatChiefInWizard')?.value);
            return;
        }
        if (button.hasAttribute('data-chat-choice')) {
            const c = state.hybrid.conversation;
            const chosen = c?.current?.options?.[Number(button.dataset.chatChoice)];
            if (!chosen || c.loading)
                return;
            c.selectedChoices = window.RogilipiV6.normalizeChoice(c.selectedChoices, chosen, !!c.current.multiple);
            for (const target of root.querySelectorAll('[data-chat-choice]')) {
                const on = c.selectedChoices.includes(c.current.options[Number(target.dataset.chatChoice)]);
                target.classList.toggle('is-selected', on);
                target.setAttribute('aria-pressed', String(on));
                target.textContent = (on ? '✓ ' : '') + c.current.options[Number(target.dataset.chatChoice)];
            }
            return;
        }
        if (button.hasAttribute('data-chat-send')) {
            sendConversationAnswer(selectedConversationAnswer($id('chatReply')?.value));
            return;
        }
        if (button.hasAttribute('data-chat-skip')) {
            sendConversationAnswer('জানি না');
            return;
        }
        if (button.hasAttribute('data-doctor-login')) {
            void doctorSession('login');
            return;
        }
        if (button.hasAttribute('data-doctor-logout')) {
            void doctorSession('logout');
            return;
        }
        if (button.hasAttribute('data-chat-review')) {
            state.step = 1;
            drawWizard();
            root.scrollTop = 0;
            return;
        }
        if (button.hasAttribute('data-chat-confirm-all')) {
            reviewSuggestedFacts('all');
            return;
        }
        if (button.hasAttribute('data-chat-confirm')) {
            reviewSuggestedFacts('one', button.dataset.chatConfirm);
            return;
        }
        if (button.hasAttribute('data-chat-reject')) {
            reviewSuggestedFacts('reject', button.dataset.chatReject);
            return;
        }
        if (button.hasAttribute('data-chat-show-qa')) {
            const c = state.hybrid.conversation;
            if (!c)
                return;
            const index = Number(button.dataset.chatShowQa);
            if (!Number.isInteger(index) || index < 0 || index >= c.answerLog.length)
                return;
            c.reportView = 'all';
            c.reportOpen = true;
            drawWizard();
            $id('v61-qa-' + index)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            return;
        }
        if (button.hasAttribute('data-v62-review')) {
            const c = state.hybrid.conversation;
            if (!c)
                return;
            const idx = Number(button.dataset.v62Index);
            if (!Number.isInteger(idx) || idx < 0 || idx >= (c.answerLog || []).length)
                return;
            c.doctorReview ??= {};
            const item = c.doctorReview[idx] ??= {};
            item.status = button.dataset.v62Review === 'checked' ? 'checked' : button.dataset.v62Review === 'clarify' ? 'clarify' : 'pending';
            item.updatedAt = new Date().toISOString();
            c.reportView = 'review';
            c.reportOpen = true;
            state.hybrid.reviewed = false;
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-standard-review')) {
            state.reportView = button.dataset.standardReview;
            drawWizard();
            return;
        }
        if (button.hasAttribute('data-chat-report')) {
            const c = state.hybrid.conversation;
            if (c) {
                c.reportView = button.dataset.chatReport;
                c.reportOpen = true;
                drawWizard();
            }
            return;
        }
        if (button.hasAttribute('data-ai-offline')) {
            generateOfflineFollowups();
            drawWizard();
            return;
        }
        if (button.hasAttribute('data-ai-online')) {
            void generateOnlineFollowups();
            return;
        }
        if (button.hasAttribute('data-ai-add-rubric')) {
            const value = String($id('manualRubricText')?.value || '').trim();
            const ref = String($id('manualRubricReference')?.value || '').trim();
            if (!value || !ref) {
                window.alert('Rubric এবং বই/পৃষ্ঠা বা নির্ভরযোগ্য সূত্র—উভয়টি লিখুন।');
                return;
            }
            state.hybrid.manualRubrics.push({ text: value.slice(0, 200), reference: ref.slice(0, 200) });
            state.hybrid.reviewed = false;
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-ai-remove-rubric')) {
            state.hybrid.manualRubrics.splice(Number(button.dataset.aiRemoveRubric), 1);
            state.hybrid.reviewed = false;
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.id === 'wizardBack' && state.step > 0) {
            state.step--;
            openSteps.add(state.step);
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.id === 'wizardNext' && state.step < hybridSteps.length - 1) {
            state.step++;
            openSteps.add(state.step);
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-jump')) {
            const i = Number(button.dataset.jump);
            if (!Number.isInteger(i) || i < 0 || i >= hybridSteps.length)
                return;
            state.step = i;
            if (openSteps.has(i))
                openSteps.delete(i);
            else
                openSteps.add(i);
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-custom')) {
            const item = registerCustom(button.dataset.custom);
            if (item && !state.selected.includes(item.id)) {
                state.selected.push(item.id);
                state.complaints[item.id] = {};
            }
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-add')) {
            const id = button.dataset.add;
            if (!state.selected.includes(id)) {
                state.selected.push(id);
                state.complaints[id] = {};
                state.generalModules = [...new Set([...state.generalModules, ...window.RogilipiExpandedGenerals.suggest(byId.get(id)?.name || '')])];
            }
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-remove')) {
            if (!window.confirm('এই সমস্যাটি ও এর দেওয়া উত্তরগুলো সরাতে চান?'))
                return;
            state.selected = state.selected.filter(id => id !== button.dataset.remove);
            delete state.complaints[button.dataset.remove];
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-remove-file')) {
            const f = state.files.find(x => x.id === button.dataset.removeFile);
            if (f && window.confirm('এই রিপোর্টটি Recycle Bin-এ পাঠাবেন? পরে Restore করা যাবে।')) {
                state.files = state.files.filter(x => x.id !== f.id);
                state.fileTrash.push({ ...f, deletedAt: new Date().toISOString() });
                drawWizard();
                queueDraftSave();
            }
            return;
        }
        if (button.hasAttribute('data-file-restore')) {
            const f = state.fileTrash.find(x => x.id === button.dataset.fileRestore);
            if (!f)
                return;
            if (state.files.length >= 8) {
                window.alert('৮টির সীমা পূর্ণ। একটি সক্রিয় রিপোর্ট আগে সরান।');
                return;
            }
            state.fileTrash = state.fileTrash.filter(x => x.id !== f.id);
            state.files.push(f);
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-file-purge')) {
            const id = button.dataset.filePurge, f = state.fileTrash.find(x => x.id === id);
            if (!f || !window.confirm('এই ডিভাইসের Draft থেকে রিপোর্টটি স্থায়ীভাবে মুছবেন? অন্য কোনো ডাউনলোড করা কপি মুছবে না।'))
                return;
            state.fileTrash = state.fileTrash.filter(x => x.id !== id);
            const url = fileUrls.get(id);
            if (url)
                URL.revokeObjectURL(url);
            fileUrls.delete(id);
            drawWizard();
            queueDraftSave();
            return;
        }
        if (button.hasAttribute('data-action')) {
            action(button.dataset.action);
            return;
        }
        if (button.hasAttribute('data-choice')) {
            const collection = button.dataset.collection, id = button.dataset.id, key = button.dataset.key, option = button.dataset.option;
            const model = obj(collection, id), value = selected(collection, id, key);
            if (window.RogilipiCaseView?.business?.nextChoice)
                model[key] = window.RogilipiCaseView.business.nextChoice(value, option, button.dataset.many === '1');
            else if (button.dataset.many === '1') {
                const abstentions = ['জানি না', 'প্রযোজ্য নয়', 'উত্তর দিতে চাই না', 'কোনো লক্ষণ নেই', 'বিশেষ কিছু নেই', 'বিশেষ পরিবর্তন নেই', 'বিশেষ অসুবিধা নেই', 'বিশেষ প্রভাব নেই', 'উপসর্গ নেই', 'পূর্বলক্ষণ নেই', 'স্বাভাবিক'];
                if (value.includes(option))
                    model[key] = value.filter(x => x !== option);
                else if (abstentions.some(x => option === x || option.startsWith(x + ' —')))
                    model[key] = [option];
                else
                    model[key] = [...value.filter(x => !abstentions.some(y => x === y || x.startsWith(y + ' —'))), option];
            }
            else
                model[key] = value.includes(option) ? '' : option;
            if (collection === 'complaint' && key === 'specificPattern') {
                const picks = selected(collection, id, key).filter(x => !['জানি না', 'অন্যান্য', 'উপসর্গ নেই', 'বিশেষ পরিবর্তন নেই', 'বিশেষ অসুবিধা নেই'].includes(x));
                const used = rx => picks.some(x => rx.test(x));
                const rules = {
                    patternBlood: /রক্তপাত|রক্তযুক্ত|রক্তমিশ্রিত|রক্তের জমাট|উজ্জ্বল লাল রক্ত|গাঢ় লাল রক্ত|চুলকিয়ে রক্ত|মলে রক্ত|প্রস্রাবে রক্ত|মাড়ি থেকে রক্ত|রক্তবমি|কালো মল/,
                    patternFluid: /স্রাব|রস|কফ|পুঁজ|বমি(?!ভাব)|ভেজা|পানিভর্তি|কান দিয়ে|হলুদ রস|সবুজ/,
                    patternPain: /ব্যথা|চাপধরা|ধুকপুক|মোচড়ানো|জ্বালা|টানটান|খচখচ|বিদ্যুৎ/,
                    patternCough: /কাশি|কফ/,
                    patternLesion: /ফোলা|গাঁট|দানা|ফোসকা|চাকা|খোসা|ক্ষত/,
                    patternNerve: /ঝিনঝিন|অবশ|সুঁই|শিরশির|দুর্বল|শক্তি কম|কাঁপ|খিঁচুনি/,
                    patternBreath: /শ্বাস|হাঁপ|শোঁশোঁ|কথা বলতে কষ্ট/,
                    patternCycle: /মাসিক|চক্র|প্যাড|রজঃ|মেনোপজ/,
                    patternBehavior: /ঘুম|স্বপ্ন|আতঙ্ক|ভয়|উদ্বেগ|মেজাজ|মনোযোগ|আচরণ|অবাধ্য|শান্ত/,
                    patternReport: /রিপোর্ট|স্ক্যান|গ্রেড|HbA1c|ALT|AST|বিলিরুবিন|শর্করা|ইসিজি|ডায়ালাইসিস|এনজিওগ্রাম|ইকো/
                };
                for (const [followup, rx] of Object.entries(rules))
                    if (!used(rx))
                        delete model[followup];
                if (!picks.length)
                    for (const followup of ['patternCategory', 'patternHead', 'patternEye', 'patternCardiac', 'patternImpact', 'patternNotes'])
                        delete model[followup];
            }
            drawWizard();
            queueDraftSave();
        }
    });
    root.addEventListener('toggle', event => {
        const detail = event.target;
        if (!detail.matches?.('details[data-general-key]') || !detail.open)
            return;
        const key = detail.dataset.generalKey;
        if (key === 'core' || state.generalModules.includes(key))
            return;
        if (!window.RogilipiExpandedGenerals.allModules.includes(key))
            return;
        state.generalModules.push(key);
        activeOpen.add('gen:' + key);
        const host = detail.querySelector('[data-lazy-general]');
        if (host) {
            const items = window.RogilipiExpandedGenerals.cards([key], state.physical, window.RogilipiV6.modules).filter(c => c.source === key);
            const content = items.map(generalCard).join('');
            if (window.RogilipiCaseView)
                window.RogilipiCaseView.markup(host, content);
            else
                host.innerHTML = content;
            host.removeAttribute('data-lazy-general');
            const count = detail.querySelector('summary small');
            if (count)
                count.textContent = '0/' + items.length + ' উত্তর';
        }
        queueDraftSave();
    }, true);
    const catalog = $id('catalog');
    catalog.addEventListener('click', e => {
        const custom = e.target.closest('[data-custom-open]');
        if (custom) {
            const item = registerCustom(custom.dataset.customOpen);
            if (item)
                showWizard(item.id);
            return;
        }
        const expand = e.target.closest('[data-expand]');
        if (expand) {
            const id = Number(expand.dataset.expand);
            const wasOpen = expand.getAttribute('aria-expanded') === 'true';
            expandedCategories.clear();
            if (wasOpen) {
                collapsedSearchCategories.add(id);
            }
            else {
                collapsedSearchCategories.delete(id);
                expandedCategories.add(id);
            }
            renderCatalog();
            $id('catalog').querySelector(`[data-expand="${id}"]`)?.focus({ preventScroll: true });
            return;
        }
        const opened = e.target.closest('[data-open]');
        if (opened) {
            showWizard(opened.dataset.open);
            return;
        }
    });
    $id('jump').addEventListener('click', e => { const b = e.target.closest('[data-filter]'); if (b) {
        selectedCategory = b.dataset.filter;
        expandedCategories.clear();
        collapsedSearchCategories.clear();
        renderCatalog();
    } });
    // The previous preview registered its search handlers before this engine loaded.
    // Replace only those two controls to drop the superseded section-first handlers.
    for (const nodeId of ['search', 'resetSearch']) {
        const previous = $id(nodeId);
        previous.replaceWith(previous.cloneNode(true));
    }
    $id('search').addEventListener('input', () => { expandedCategories.clear(); collapsedSearchCategories.clear(); renderCatalog(); });
    $id('resetSearch').addEventListener('click', () => { selectedCategory = 'সব'; $id('search').value = ''; expandedCategories.clear(); collapsedSearchCategories.clear(); renderCatalog(); });
    $id('rlCustomDiseaseForm')?.addEventListener('submit', e => { e.preventDefault(); const item = registerCustom($id('rlCustomDisease').value); if (item)
        showWizard(item.id); });
    $id('overlay').addEventListener('click', e => { if (e.target.id === 'overlay' && isWizardOpen())
        confirmWizardExit(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && isWizardOpen()) {
        e.preventDefault();
        confirmWizardExit();
    } });
    window.addEventListener('popstate', () => { if (isWizardOpen()) {
        wizardHistoryToken = null;
        confirmWizardExit(true);
    } });
    // Legacy click handlers call these bindings; overriding avoids the original minimal 3-fieldset form.
    openCase = (categoryIndex, problem = '') => showWizard(all.find(item => item.ci === categoryIndex && item.name === problem)?.id || all.find(item => item.ci === categoryIndex)?.id);
    draw = renderCatalog;
    const heading = document.querySelector('.section-title h2');
    if (heading)
        heading.textContent = '১৯০টি সাধারণ রোগ ও উপসর্গ';
    const desc = document.querySelector('.section-title p');
    if (desc)
        desc.textContent = 'ক্যাটাগরিতে চাপ দিন, তারপর রোগের নাম বেছে নিন।';
    const intro = document.querySelector('.hero .intro');
    if (intro)
        intro.textContent = '২২টি স্বাস্থ্য বিভাগ · ১৯০টি রোগ ও উপসর্গ।';
    const demo = document.querySelector('.demo');
    if (demo)
        demo.textContent = '✦ CASE TAKING ONLY';
    renderCatalog();
    const editPatientId = new URLSearchParams(location.search).get('editPatient');
    if (!publicCase && editPatientId) {
        void (async () => {
            const record = window.RogilipiMaster?.get(editPatientId);
            if (!record?.current) {
                window.alert('সম্পাদনার জন্য রোগীর পূর্ণাঙ্গ কেস পাওয়া যায়নি।');
                return;
            }
            let draft = null;
            try {
                draft = await window.RogilipiDrafts?.get(record.current.id);
            }
            catch (err) {
                console.warn('Previously saved case attachments unavailable', err);
            }
            caseEditContext = { patientId: record.id, visitId: record.visits?.at(-1)?.id };
            const restored = { ...record.current,
                files: draft?.files || [], fileTrash: draft?.fileTrash || [],
                patient: { ...record.current.patient, patientId: record.id }, step: 0 };
            showWizard(null, restored);
            const submit = root.querySelector('[data-action="send-to-rx"]');
            if (submit) {
                submit.textContent = 'Update & Save';
                const cancel = document.createElement('button');
                cancel.type = 'button';
                cancel.className = 'secondary';
                cancel.textContent = 'Cancel';
                cancel.addEventListener('click', () => { if (confirm('সংশোধন বাতিল করে প্রেসক্রিপশনে ফিরবেন?'))
                    location.assign('/prescription/'); });
                submit.before(cancel);
            }
            $id('caseCurrentSection').textContent = 'প্রেসক্রিপশন থেকে রোগীলিপি সংশোধন · Save করলে একই Case Record আপডেট হবে';
        })();
    }
})();

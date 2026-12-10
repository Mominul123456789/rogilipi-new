"use strict";
/* Same DB, version, object stores and record format as V8. No network calls. */
var RogilipiDraftStorage;
(function (RogilipiDraftStorage) {
    RogilipiDraftStorage.DB_NAME = 'rogilipi-case-taking-device-drafts';
    let connection;
    function db() {
        if (!('indexedDB' in window))
            return Promise.reject(new Error('IndexedDB unavailable'));
        if (!connection) {
            const attempt = new Promise((resolve, reject) => {
                const req = indexedDB.open(RogilipiDraftStorage.DB_NAME, 2);
                req.onupgradeneeded = () => { for (const name of ['cases', 'trash']) {
                    if (!req.result.objectStoreNames.contains(name)) {
                        req.result.createObjectStore(name, { keyPath: 'id' }).createIndex('updatedAt', 'updatedAt');
                    }
                } };
                req.onsuccess = () => { const database = req.result; database.onversionchange = () => { database.close(); connection = undefined; }; database.onclose = () => { connection = undefined; }; resolve(database); };
                req.onerror = () => reject(req.error ?? new Error('Cannot open IndexedDB'));
                req.onblocked = () => reject(new Error('Draft database is open in another tab'));
            });
            connection = attempt;
            void attempt.catch(() => { if (connection === attempt)
                connection = undefined; });
        }
        return connection;
    }
    async function transaction(names, mode, op) {
        const database = await db();
        return new Promise((resolve, reject) => {
            const tx = database.transaction(names, mode);
            let request;
            tx.oncomplete = () => resolve(request?.result);
            tx.onerror = () => reject(tx.error ?? new Error('Device draft operation failed'));
            tx.onabort = () => reject(tx.error ?? new Error('Device draft operation cancelled'));
            try {
                request = op(tx);
            }
            catch (err) {
                try {
                    tx.abort();
                }
                catch { }
                reject(err);
            }
        });
    }
    const op = (name, mode, fn) => transaction([name], mode, tx => fn(tx.objectStore(name)));
    function info({ id, patient, selected, updatedAt, mode, deletedAt }) { return { id, updatedAt, deletedAt, mode, patientName: patient?.name?.trim() || 'নামহীন কেস', selectedCount: selected?.length || 0 }; }
    async function list(name) { const rows = (await op(name, 'readonly', s => s.getAll())) ?? []; return rows.map(info).sort((a, b) => name === 'trash' ? String(b.deletedAt ?? '').localeCompare(String(a.deletedAt ?? '')) : b.updatedAt.localeCompare(a.updatedAt)); }
    function move(id, source, target) {
        return transaction([source, target], 'readwrite', tx => {
            const from = tx.objectStore(source), to = tx.objectStore(target);
            const req = from.get(id);
            req.onsuccess = () => { if (!req.result)
                return; const record = req.result; if (target === 'trash') {
                to.put({ ...record, deletedAt: new Date().toISOString() });
            }
            else {
                const { deletedAt, ...data } = record;
                to.put({ ...data, updatedAt: new Date().toISOString() });
            } from.delete(id); };
        });
    }
    RogilipiDraftStorage.api = {
        save: async (data) => { if (!('indexedDB' in window))
            throw Error('IndexedDB unavailable'); const raw = localStorage.getItem('rogilipi_v6_purged_ids'); const ids = raw ? JSON.parse(raw) : {}; if (Object.prototype.hasOwnProperty.call(ids, 'draft:' + data.id) || Object.prototype.hasOwnProperty.call(ids, String(data.patient?.patientId || '')))
            throw Error('স্থায়ীভাবে ডিলেট করা কেস আর সেভ হবে না।'); return op('cases', 'readwrite', s => s.put(data)); },
        get: (id) => op('cases', 'readonly', s => s.get(id)),
        remove: (id) => op('cases', 'readwrite', s => s.delete(id)),
        list: () => list('cases'), trash: (id) => move(id, 'cases', 'trash'),
        trashList: () => list('trash'), restore: (id) => move(id, 'trash', 'cases'),
        permanentlyDelete: (id) => op('trash', 'readwrite', s => s.delete(id))
    };
})(RogilipiDraftStorage || (RogilipiDraftStorage = {}));
// Server gate still restricts this script to the authenticated doctor page.
window.RogilipiDrafts = RogilipiDraftStorage.api;

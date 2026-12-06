# Rogilipi V10.8.0 — Installation & Use

## Deploy
1. Existing patient records এবং Knowledge Center-এর JSON backup নিন।
2. আগের Live Domain ও Browser Profile অক্ষত রাখুন।
3. Complete Source ZIP extract করুন।
4. Git-based Netlify deploy ব্যবহার করুন, server-side Functions দরকার হলে।
5. Build command: `npm run build`
6. Publish directory: `dist`
7. `netlify/` directory repository-তে রাখুন। Static Drop ZIP-এ server functions নেই।

## Case-to-Repertory workflow
1. Case Taking খুলে নতুন কেস শুরু করুন বা Draft resume করুন।
2. রোগীর clinical answers Case-to-Repertory Workspace-এ আসবে।
3. একটি উত্তর থেকে Symptom খুঁজুন; Accepted Symptom source page দেখে নির্বাচন করুন।
4. “নির্বাচিত Symptom থেকে Rubric খুঁজুন” চালান।
5. একই বই/সংস্করণের explicit source-linked Rubric নির্বাচন করুন।
6. প্রয়োজনে manual Rubric search ব্যবহার করুন।
7. নির্বাচিত Rubric দিয়ে Repertory candidate comparison চালান।
8. প্রার্থী Remedy-গুলো চিকিৎসক নিজে checkbox দিয়ে নির্বাচন করুন।
9. “Prescription Studio-তে পাঠানোর জন্য প্রস্তুত করুন” চাপুন।
10. Case Taking-এর “সারাংশ ও জমা” থেকে Doctor Inbox/Prescription Studio handoff সম্পন্ন করুন।

## Prescription Studio-তে Candidate ব্যবহার
1. একই রোগীর Prescription Studio খুললে Repertory Candidate panel দেখা যাবে।
2. Candidate-এর বই, সংস্করণ, Rubric ও source quote পর্যালোচনা করুন।
3. Draft Medicine Mode নির্বাচন করুন: Bori, Liquid অথবা LM।
4. যে Remedy-র নাম Draft-এ নিতে চান সেটির “Remedy নাম Draft-এ যোগ করুন” চাপুন।
5. Medicine Editor-এ Potency, Dose, Interval, Frequency ও Duration চিকিৎসক নিজে পূরণ করবেন।
6. Candidate list নিজে কোনো finalized prescription তৈরি করে না।

## Candidate handoff-এর সীমা
- Candidate list sessionStorage-এ সাময়িকভাবে থাকে এবং current Patient ID-র সঙ্গে বাঁধা।
- নতুন রোগী শুরু করলে shortlist পরিষ্কার হয়।
- ২৪ ঘণ্টার বেশি পুরোনো shortlist restore হয় না।
- Candidate name Draft-এ যোগ করতে আলাদা Doctor click আবশ্যক।
- পূর্বের finalized treatment entries অপরিবর্তিত থাকে; নতুন নাম কেবল Draft-এ যায়।

## Tests

```bash
npm run build
npm test
python scripts/test-case-repertory-v10-7.py
python scripts/test-browser-v10.py
```

## Data preservation
Browser-local patient data নতুন domain/device-এ নিজে থেকে যায় না। Live update-এর আগে backup নিন। এই release নিজে থেকে আপনার production website-এ deploy করে না।

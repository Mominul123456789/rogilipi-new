# Rogilipi V10.7.0 — Case-to-Repertory Workflow

## নতুন সক্ষমতা

### ১. Case Taking → Local Clinical Facts
- Case Taking-এর প্রধান অভিযোগ ও রোগীর দেওয়া clinical answers স্থানীয় Knowledge Bridge-এ পাঠানো হয়।
- Patient name, Patient ID, phone, address, email, age, gender, height, weight ইত্যাদি পরিচয়/প্রোফাইল field bridge-এ পাঠানো হয় না।
- কোনো রোগীর উত্তর AI service বা external server-এ এই bridge থেকে পাঠানো হয় না।
- নতুন কেস শুরু বা Draft resume করলে bridge বর্তমান কেসের clinical facts দিয়ে reset হয়।
- কেস বন্ধ করলে bridge-এর current case facts পরিষ্কার হয়।

### ২. Symptom → Rubric Source Mapping
- চিকিৎসক Case Taking answer থেকে একটি শব্দ/বাক্য নিয়ে Accepted Symptom খুঁজতে পারেন।
- Structured source database-এ explicit `symptom_rubric` relation থাকলে সেই বই/সংস্করণের Rubric দেখায়।
- কোনো NLP guess বা অযাচাইকৃত mapping-কে accepted relation হিসেবে দেখানো হয় না।
- Rubric-এর বই, লেখক, edition, page ও exact source quote দেখানো হয়।

### ৩. Repertory Comparison
- চিকিৎসক suggested বা manually searched Accepted Rubric নির্বাচন করেন।
- নির্বাচিত Rubric থেকে existing source-specific Repertory candidate engine চালানো যায়।
- বই/সংস্করণ ও Grade Scale আলাদা থাকে।
- Coverage কেবল source-linked Rubric coverage; clinical score নয়।

### ৪. Materia Medica Comparison
- একই Case Workspace থেকে Accepted Symptom/Modality নির্বাচন করে source-specific comparison চালানো যায়।
- মূল বই, edition, page এবং quote দেখানো হয়।
- কোনো source-এ তথ্য না থাকা contradiction হিসেবে গণ্য হয় না।
- efficacy score, cure probability বা automatic prescription নেই।

### ৫. Structured search
- Accepted entity name/description-এর exact phrase ও conservative multi-token overlap search।
- ৬০% বা তার বেশি query-token overlap হলে candidate দেখানো হয়; চিকিৎসককে উৎস দেখে যাচাই করতে হবে।

## আগের সুবিধা অক্ষত
- ২২ বিভাগ, ১৯০ রোগ/সমস্যা, existing dynamic Case Taking, Doctor Inbox।
- Patient Master, visit history, Reports & Documents।
- Bori/Liquid/LM Prescription Studio এবং Delete/Trash/Restore workflow।
- Versioned Knowledge Center, source checking, structured review, backup/restore।

## সীমাবদ্ধতা
- Repertory/Materia Medica পূর্ণ বইয়ের corpus ZIP-এ যোগ করা হয়নি; অনুমোদিত source books upload/import করতে হবে।
- Symptom-to-Rubric mapping কেবল Structured Knowledge-এ explicit accepted relation থাকলে পাওয়া যায়।
- Bengali/English synonym dictionary এবং clinically reviewed concept graph পরবর্তী ধাপে আরও বিস্তৃত হবে।
- Prescription Studio-তে Remedy candidate-এর direct Draft handoff এই release-এ নেই; এটি পরবর্তী ধাপ।
- Cloud Sync, multi-device EHR, server-side encryption এবং live production deployment সম্পন্ন নয়।
- Software test clinical validity, efficacy বা patient outcome প্রমাণ করে না।

## Test commands

```bash
npm run build
npm test
python scripts/test-browser-v10.py
python scripts/test-case-repertory-v10-7.py
```

The new Chromium bridge test uses a mock Knowledge Engine to verify the UI flow. Pure source-link mapping is separately tested using Node fixtures. The full regression suite currently passes 154/154 Node tests.

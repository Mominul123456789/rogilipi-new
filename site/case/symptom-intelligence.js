/* Rogilipi Symptom Intelligence v1
 * Conservative Bangla/English phrase-to-facet suggestions. It extracts only
 * explicit positive phrases and never marks a suggestion as a patient answer.
 */
(() => {
  'use strict';
  const normalize = value => String(value ?? '').normalize('NFC').toLocaleLowerCase('bn').replace(/[“”‘’]/g, "'").replace(/[\u200b-\u200f\ufeff]/g, '').replace(/\s+/g, ' ').trim();
  const clauses = value => String(value ?? '').slice(0, 1200).split(/[।;،,\n]+/).map(x => x.trim()).filter(Boolean);
  const NEGATIVE = /(?:^|\s)(?:না|নেই|নয়|নয়|হয়নি|হয়নি|কোনোটিই নেই)(?:\s|$)|(?:হয়|হয়)\s*না|\b(?:not|never|without|no)\b/i;
  const isPositive = clause => !!clause && !NEGATIVE.test(normalize(clause));
  const RULES = {
    generalSensation: {
      label: 'লক্ষণটির অনুভূতি',
      rules: [
        ['জ্বালাপোড়া', /জ্বালা|জ্বালাপোড়া|পোড়ে|burning/i],
        ['চুলকানি', /চুলকানি|চুলকায়|itch(?:ing)?/i],
        ['ধকধক', /ধক\s*ধক|ধকধক|throbbing|pulsating/i],
        ['মোচড় বা খিঁচুনি', /মোচড়|মোচড়|খিঁচুনি|cramp(?:ing)?/i],
        ['সুঁচ ফোটার মতো', /সুঁচ\s*ফোট|সুচ\s*ফোট|stabbing|pricking/i],
        ['চাপ বা ভার', /চাপ\s*লাগে|ভারী\s*লাগে|pressure|heaviness/i],
        ['অবশভাব', /অবশ|numb(?:ness)?/i],
        ['ঝিনঝিনি', /ঝিনঝিনি|tingling|pins\s*and\s*needles/i],
        ['টান', /টান\s*ধরে|টান\s*লাগে|pulling/i]
      ]
    },
    generalAggravation: {
      label: 'কীসে লক্ষণ বাড়ে',
      rules: [
        ['গরমে', /গরমে|গরম\s*আবহাওয়ায়|heat/i],
        ['ঠান্ডায়', /ঠান্ডায়|শীতে|cold/i],
        ['আলোতে', /আলোতে|আলোয়|light/i],
        ['শব্দে', /শব্দে|শব্দ\s*হলে|noise/i],
        ['নড়াচড়া বা পরিশ্রমে', /নড়াচড়া|নড়াচড়া|হাঁটলে|পরিশ্রম|ব্যায়াম|ব্যায়াম|movement|exertion/i],
        ['খাওয়ার পরে', /খাওয়ার\s*পরে|খাওয়ার\s*পরে|খাবারের\s*পরে|after\s*eating/i],
        ['খালি পেটে', /খালি\s*পেটে|empty\s*stomach/i],
        ['শোয়ার সময়', /শোয়ার\s*সময়|শোয়ার\s*সময়|শুয়ে\s*থাকলে|lying\s*down/i],
        ['সিঁড়ি উঠলে', /সিঁড়ি|সিড়ি|stairs/i]
      ],
      qualifier: /বাড়ে|বাড়ে|বেশি|খারাপ|কষ্ট\s*হয়|কষ্ট\s*বাড়ে|worse|aggravated/i
    },
    generalAmelioration: {
      label: 'কীসে লক্ষণ কমে',
      rules: [
        ['বিশ্রামে', /বিশ্রামে|বিশ্রাম\s*নিলে|rest/i],
        ['ঘুমালে', /ঘুমালে|ঘুমের\s*পরে|sleep/i],
        ['গরম সেঁকে', /গরম\s*সেঁক|গরম\s*পানিতে|warm\s*compress/i],
        ['ঠান্ডা সেঁকে', /ঠান্ডা\s*সেঁক|ঠান্ডা\s*পানিতে|cold\s*compress/i],
        ['চাপ দিলে', /চাপ\s*দিলে|চেপে\s*ধরলে|pressure/i],
        ['খোলা বাতাসে', /খোলা\s*বাতাস|open\s*air/i],
        ['বসে থাকলে', /বসে\s*থাকলে|বসলে|sitting/i]
      ],
      qualifier: /কমে|আরাম|ভালো|উপশম|স্বস্তি|better|relieved/i
    },
    generalTime: {
      label: 'লক্ষণ হওয়ার সময়',
      rules: [
        ['সকালে', /সকালে|ভোরে|morning/i], ['দুপুরে', /দুপুরে|noon/i],
        ['বিকেলে', /বিকেলে|afternoon/i], ['সন্ধ্যায়', /সন্ধ্যায়|সন্ধ্যায়|evening/i],
        ['রাতে', /রাতে|রাত্রে|night/i], ['মধ্যরাতে', /মধ্যরাতে|midnight/i],
        ['ঘুম থেকে উঠলে', /ঘুম\s*থেকে\s*উঠলে|ঘুম\s*ভাঙার\s*পর|on\s*waking/i]
      ],
      qualifier: /হয়|হয়|শুরু|বাড়ে|বাড়ে|কমে|দেখা\s*দেয়|দেখা\s*দেয়|সময়|সময়|during|at\s*night/i
    },
    generalConcomitants: {
      label: 'একই সঙ্গে থাকা লক্ষণ',
      rules: [
        ['বমিভাব', /বমি\s*বমি|বমিভাব|nausea/i], ['বমি', /বমি(?!\s*বমি)(?!\s*ভাব)|vomit/i],
        ['মাথা ঘোরা', /মাথা\s*ঘোরা|ঘোরে|dizz(?:y|iness)/i], ['জ্বর', /জ্বর|fever/i],
        ['ঘাম', /ঘাম|sweat/i], ['দুর্বলতা', /দুর্বল|weakness/i],
        ['বুক ধড়ফড়', /বুক\s*ধড়ফড়|বুক\s*ধড়ফড়|palpitation/i],
        ['শ্বাসকষ্ট', /শ্বাসকষ্ট|শ্বাস\s*নিতে\s*কষ্ট|breathlessness|dyspnea/i],
        ['ডায়রিয়া', /ডায়রিয়া|ডায়রিয়া|পাতলা\s*পায়খানা|পাতলা\s*পায়খানা|diarrhea/i],
        ['র‍্যাশ বা ফুসকুড়ি', /র‍্যাশ|ফুসকুড়ি|ফুসকুড়ি|rash/i]
      ],
      qualifier: /সঙ্গে|একই\s*সময়|একই\s*সময়ে|হয়|হয়|থাকে|দেখা\s*দেয়|দেখা\s*দেয়|with|along\s*with/i
    },
    generalCausation: {
      label: 'সমস্যা শুরুর সঙ্গে সম্পর্কিত ঘটনা',
      rules: [
        ['আঘাতের পরে', /আঘাতের\s*পরে|পড়ে\s*গিয়ে|পড়ে\s*গিয়ে|injury/i],
        ['খাবারের পরে', /খাওয়ার\s*পরে|খাওয়ার\s*পরে|খাবার\s*খেয়ে|খাবার\s*খেয়ে|after\s*food/i],
        ['মানসিক চাপের পরে', /মানসিক\s*চাপের\s*পরে|দুশ্চিন্তার\s*পরে|stress/i],
        ['ঠান্ডা লাগার পরে', /ঠান্ডা\s*লাগার\s*পরে|ভিজে\s*যাওয়ার\s*পরে|ভিজে\s*যাওয়ার\s*পরে/i],
        ['নতুন ওষুধের পরে', /নতুন\s*ওষুধ|ওষুধ\s*শুরু\s*করার\s*পরে|medicine\s*started/i],
        ['মাসিকের সঙ্গে সম্পর্ক', /মাসিকের\s*আগে|মাসিকের\s*পরে|মাসিকের\s*সময়|menstruation/i],
        ['প্রসবের পরে', /প্রসবের\s*পরে|সন্তান\s*জন্মের\s*পরে|after\s*delivery/i]
      ],
      qualifier: /পরে|থেকে|শুরু|কারণে|পর|since|after/i
    },
    generalFrequency: {
      label: 'লক্ষণের পুনরাবৃত্তি', valueFromMatch: true,
      rules: [
        ['', /প্রতিদিন|রোজ|daily|every\s*day/i],
        ['', /সপ্তাহে\s*(?:কয়েক|কয়েক|দুই|তিন|[০-৯0-9]+)\s*(?:বার)?|সপ্তাহে\s*বার/i],
        ['', /মাসে\s*(?:কয়েক|কয়েক|দুই|তিন|[০-৯0-9]+)\s*(?:বার)?|মাসে\s*বার/i],
        ['', /মাঝেমধ্যে|মাঝে\s*মধ্যে|কখনো\s*কখনো|occasionally/i],
        ['', /বারবার|ঘনঘন|ঘন\s*ঘন|frequently/i],
        ['', /একটানা|সারাক্ষণ|constantly/i]
      ]
    },
    generalSide: {
      label: 'সমস্যার পাশ',
      rules: [['ডান পাশে', /ডান\s*পাশে|ডান\s*দিকে|right\s*side/i], ['বাম পাশে', /বাম\s*পাশে|বাম\s*দিকে|left\s*side/i], ['দুই পাশে', /দুই\s*পাশে|উভয়\s*পাশে|উভয়\s*পাশে|both\s*sides/i], ['মাঝখানে', /মাঝখানে|মধ্যভাগে|centre|center/i]]
    },
    generalImpact: {
      label: 'দৈনন্দিন জীবনে প্রভাব', allowNegatedPattern: /কাজ\s*করতে\s*(?:পারিনা|পারি\s*না)|ঘুমাতে\s*পারি\s*না|স্কুলে\s*যেতে\s*পারি\s*না/i,
      rules: [
        ['কাজ করতে অসুবিধা', /কাজ\s*করতে\s*(?:পারিনা|পারি\s*না|কষ্ট)|কাজ\s*বন্ধ/i],
        ['ঘুমে বাধা', /ঘুমাতে\s*পারি\s*না|ঘুম\s*ভেঙে\s*যায়|ঘুম\s*ভেঙে\s*যায়/i],
        ['বিছানায় থাকতে হয়', /বিছানায়\s*থাকতে\s*হয়|বিছানায়\s*থাকতে\s*হয়/i],
        ['পড়াশোনায় প্রভাব', /পড়াশোনা|পড়াশোনা|স্কুলে\s*যেতে\s*পারি\s*না/i]
      ]
    },
    thermal: {
      label: 'গরম-ঠান্ডার সাধারণ প্রতিক্রিয়া', allowNegatedPattern: /(?:গরম|ঠান্ডা)\s*সহ্য\s*হয়\s*না/i,
      rules: [['গরমে অস্বস্তি', /গরমে\s*(?:অস্বস্তি|কষ্ট|বেশি\s*খারাপ)|গরম\s*সহ্য\s*হয়\s*না/i], ['ঠান্ডায় অস্বস্তি', /ঠান্ডায়\s*(?:অস্বস্তি|কষ্ট|বেশি\s*খারাপ)|ঠান্ডা\s*সহ্য\s*হয়\s*না/i]]
    },
    sweat: {
      label: 'ঘামের ধরন', allowNegatedPattern: /ঘাম\s*হয়\s*না|ঘাম\s*হয়\s*না/i,
      rules: [['বেশি ঘাম', /ঘাম\s*(?:বেশি|অতিরিক্ত)|প্রচুর\s*ঘাম/i], ['রাতে ঘাম', /রাতে\s*ঘাম|night\s*sweat/i], ['কম ঘাম', /ঘাম\s*কম|ঘাম\s*হয়\s*না|ঘাম\s*হয়\s*না/i]]
    },
    appetite: {
      label: 'ক্ষুধার অবস্থা',
      rules: [['ক্ষুধা কম', /ক্ষুধা\s*কম|খিদে\s*কম|রুচি\s*কম/i], ['ক্ষুধা বেশি', /ক্ষুধা\s*বেশি|খিদে\s*বেশি/i]]
    }
  };
  function extract(text, knownFacts = {}, existingFields = []) {
    const chunks = clauses(text);
    const seen = new Set([...Object.keys(knownFacts || {}), ...(existingFields || [])]);
    const out = [];
    for (const [field, group] of Object.entries(RULES)) {
      if (seen.has(field)) continue;
      const found = [];
      for (const clause of chunks) {
        const negated = !isPositive(clause);
        for (const [value, pattern] of group.rules) {
          const match = clause.match(pattern);
          if (match && (!negated || (group.allowNegatedPattern && group.allowNegatedPattern.test(clause)))) found.push({ value: group.valueFromMatch ? match[0] : value, clause });
        }
      }
      const filtered = found.filter(item => !group.qualifier || group.qualifier.test(item.clause));
      if (!filtered.length) continue;
      const values = [...new Set(filtered.map(item => item.value))];
      const evidence = [...new Set(filtered.map(item => item.clause))].slice(0, 3).join(' · ');
      out.push({
        field, value: values.join(' · '), label: group.label,
        evidence: evidence.slice(0, 220), suggestionType: 'patient-confirmation-required',
        source: 'symptom-dictionary-v1'
      });
      seen.add(field);
    }
    return out.slice(0, 12);
  }
  function canonicalField(field) {
    const map = {
      generalSide: 'place', side: 'place', generalSensation: 'feeling',
      generalAggravation: 'worsePopular', generalAmelioration: 'betterPopular',
      generalTime: 'time', generalConcomitants: 'associated',
      generalFrequency: 'frequency', generalCausation: 'causation',
      generalImpact: 'impact'
    };
    return map[field] || field;
  }
  function concepts(text) {
    const rows = extract(text);
    return rows.map(row => ({ field: row.field, canonicalField: canonicalField(row.field), value: row.value, evidence: row.evidence }));
  }
  window.RogilipiSymptomIntelligence = Object.freeze({ normalize, clauses, isPositive, extract, concepts, canonicalField, version: '1.0.0' });
})();

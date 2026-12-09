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
    const MEDICINE_CATALOG = [{ "name": "Abies canadensis", "aliases": ["ABIES CANADENSIS—PINUS CANADENSIS", "Abies Canadensis—Pinus Canadensis"] }, { "name": "Abies nigra", "aliases": ["Abies n"] }, { "name": "Abrotanum", "aliases": [] }, { "name": "Absinthium", "aliases": [] }, { "name": "Acalypha Indica", "aliases": [] }, { "name": "Acetanilidum", "aliases": [] }, { "name": "Acetic Acid", "aliases": [] }, { "name": "Aceticum acidum", "aliases": [] }, { "name": "Acidum aceticum glaciale", "aliases": ["Ac. acet"] }, { "name": "Acidum inuriaticum,", "aliases": ["Ac. mur"] }, { "name": "Acidum nitricum", "aliases": ["Ac. nit"] }, { "name": "Acidum nitro-muriaiicum", "aliases": ["Ac. nit. mur"] }, { "name": "Acidum phosphoricum", "aliases": ["Ac. phos"] }, { "name": "Acidum picricuni", "aliases": ["Ac. pier"] }, { "name": "Acidum sulphuricum", "aliases": ["Ac. sul"] }, { "name": "Acidum sulphurosuni", "aliases": ["Ac. sulphuros"] }, { "name": "Aciduni boracicum", "aliases": ["Ac. borac"] }, { "name": "Aciduni carbolicum", "aliases": ["Ac. carb"] }, { "name": "Aciduni fluoricum", "aliases": ["Ac. fluor"] }, { "name": "Aconitum napellus", "aliases": ["Aco. or Aeon"] }, { "name": "Actaea racemosa", "aliases": [] }, { "name": "Actea Racemosa", "aliases": [] }, { "name": "Actea Spicata", "aliases": [] }, { "name": "Adonis vernalis", "aliases": [] }, { "name": "Adrenalin", "aliases": [] }, { "name": "Aesculus hippocastanum", "aliases": [] }, { "name": "Aethiops Mercurialis-Mineralis", "aliases": [] }, { "name": "Aethusa Cynapium", "aliases": [] }, { "name": "Aetsea racemosa", "aliases": ["Act rac"] }, { "name": "Agaricus", "aliases": [] }, { "name": "Agaricus muscarius", "aliases": ["Agar", "AGARICUS MUSCARIUS—AMANITA", "Agaricus Muscarius—Amanita"] }, { "name": "Agnus Castus", "aliases": ["Agn. cast"] }, { "name": "Agraphis Nutans", "aliases": [] }, { "name": "Ailanthus", "aliases": ["Ail"] }, { "name": "Ailanthus Glandulosa", "aliases": [] }, { "name": "Aletris Farinosa", "aliases": [] }, { "name": "Alfalfa", "aliases": [] }, { "name": "Allium cepa", "aliases": ["All. c"] }, { "name": "Allium Sativum", "aliases": ["All. sat"] }, { "name": "Alnus", "aliases": [] }, { "name": "Aloe", "aliases": [] }, { "name": "Aloe socotrina", "aliases": [] }, { "name": "Alstonia Scholaris", "aliases": [] }, { "name": "Alumen", "aliases": [] }, { "name": "Alumina", "aliases": [] }, { "name": "Ambra", "aliases": ["Amb"] }, { "name": "Ambra Grisea", "aliases": [] }, { "name": "Ambrosia", "aliases": [] }, { "name": "Ammoniacum-Dorema", "aliases": [] }, { "name": "Ammonium Benzoicum", "aliases": [] }, { "name": "Ammonium Bromatum", "aliases": [] }, { "name": "Ammonium Carb", "aliases": [] }, { "name": "Ammonium carbonicum", "aliases": ["Amm. c"] }, { "name": "Ammonium Causticum", "aliases": [] }, { "name": "Ammonium Jodatum", "aliases": [] }, { "name": "Ammonium muriaticum", "aliases": ["Amm. mur"] }, { "name": "Ammonium Phosphoricum", "aliases": [] }, { "name": "Ammonium Picratum", "aliases": [] }, { "name": "Ammonium Valerianicum", "aliases": [] }, { "name": "Ampelopsis", "aliases": [] }, { "name": "Amygdalus Persica", "aliases": [] }, { "name": "Amyl Nitrosum", "aliases": ["Amyl nit"] }, { "name": "Amylenium Nitrate", "aliases": [] }, { "name": "Anacardium", "aliases": ["Anac"] }, { "name": "Anacardium orientale", "aliases": [] }, { "name": "Anacardium Orientalis", "aliases": [] }, { "name": "Anagallis", "aliases": [] }, { "name": "Anatherum", "aliases": [] }, { "name": "Anemopsis Californica", "aliases": [] }, { "name": "Angustura Vera", "aliases": ["Angust"] }, { "name": "Anhalonium", "aliases": [] }, { "name": "Anilinum", "aliases": [] }, { "name": "Anthemis Nobilis", "aliases": [] }, { "name": "Anthracinum", "aliases": ["Anthrac"] }, { "name": "Anthrakokali", "aliases": [] }, { "name": "Antimonium arsenicosum", "aliases": [] }, { "name": "Antimonium crudum", "aliases": ["Ant. c"] }, { "name": "Antimonium Sulphuratum Auratum", "aliases": [] }, { "name": "Antimonium tartaricum", "aliases": ["Ant. tar"] }, { "name": "Antipyrine", "aliases": [] }, { "name": "Apis", "aliases": [] }, { "name": "Apis mellifica", "aliases": [] }, { "name": "Apium Graveolens", "aliases": [] }, { "name": "Apocynum Androsaemifolium", "aliases": [] }, { "name": "Apocynum Cannabinum", "aliases": [] }, { "name": "Apomorphia", "aliases": ["Apom"] }, { "name": "Aquilegia", "aliases": [] }, { "name": "Aragallus Lamberti", "aliases": [] }, { "name": "Aralia Racemosa", "aliases": ["Aral, rac"] }, { "name": "Aranea Diadema", "aliases": [] }, { "name": "Arbutus Andrachne", "aliases": [] }, { "name": "Areca", "aliases": [] }, { "name": "Argemone Mexicana", "aliases": [] }, { "name": "Argentum Metallicum", "aliases": ["Arg. m"] }, { "name": "Argentum nitricum", "aliases": ["Arg. n"] }, { "name": "Aristolochia Milhomens", "aliases": [] }, { "name": "Arnica", "aliases": ["Arn"] }, { "name": "Arnica montana", "aliases": ["Arn.", "Arn"] }, { "name": "Arsenicum album", "aliases": ["Ars", "Ars.", "Ars alb"] }, { "name": "Arsenicum Bromatum", "aliases": [] }, { "name": "Arsenicum Hydrogenisatum", "aliases": [] }, { "name": "Arsenicum iodatum", "aliases": [] }, { "name": "Arsenicum Metallicum", "aliases": [] }, { "name": "Artemisia", "aliases": ["Artem"] }, { "name": "Artemisia Vulgaris", "aliases": [] }, { "name": "Arum Dracontium", "aliases": [] }, { "name": "Arum Triphyllum", "aliases": ["Arum t"] }, { "name": "Arundo", "aliases": [] }, { "name": "Asafcetida", "aliases": ["Asa"] }, { "name": "Asafoetida", "aliases": [] }, { "name": "Asarum Europum", "aliases": [] }, { "name": "Asclepias Syriaca (Cornuti)", "aliases": [] }, { "name": "Asclepias Tuberosa", "aliases": ["Ascl"] }, { "name": "Asimina Triloba", "aliases": [] }, { "name": "Asparagus Officinalis", "aliases": [] }, { "name": "Aspidosperma", "aliases": [] }, { "name": "Astacus fiuviatilis", "aliases": ["Astacus"] }, { "name": "Astacus Fluviatilis", "aliases": ["ASTACUS FLUVIATILIS—CANCER ASTACUS", "Astacus Fluviatilis—Cancer Astacus"] }, { "name": "Asterias Rubens", "aliases": ["Ast. r"] }, { "name": "Astragalus Mollissimus", "aliases": [] }, { "name": "Atropinum", "aliases": ["Atr"] }, { "name": "Atropinum sulphuricum", "aliases": ["Atrop. s"] }, { "name": "Aurum", "aliases": ["Aur"] }, { "name": "Aurum et natrum muriati-", "aliases": ["Aur. n. m"] }, { "name": "Aurum iodidum", "aliases": ["Aur. iod"] }, { "name": "Aurum metallicum", "aliases": [] }, { "name": "Aurum Muriaticum Natronatum", "aliases": [] }, { "name": "Avena Sativa", "aliases": [] }, { "name": "Azadirachta Indica", "aliases": [] }, { "name": "Bacillinum", "aliases": ["Bacill"] }, { "name": "Badiaga", "aliases": ["Badig"] }, { "name": "Balsamum Peruvianum", "aliases": ["Balsam of Peru"] }, { "name": "Baptisia tinctoria", "aliases": [] }, { "name": "Baptista", "aliases": [] }, { "name": "Barosma Crenata", "aliases": [] }, { "name": "Baryta Acetica", "aliases": [] }, { "name": "Baryta Carb", "aliases": [] }, { "name": "Baryta carbonica", "aliases": ["Baryt. c"] }, { "name": "Baryta Iodata", "aliases": [] }, { "name": "Baryta muriatica", "aliases": [] }, { "name": "Belladonna", "aliases": ["Bell"] }, { "name": "Bellis Perennis", "aliases": ["Bellis"] }, { "name": "Benzenum", "aliases": ["BENZENUM—COAL NAPHTHA", "Benzenum—Coal Naphtha"] }, { "name": "Benzoic Acid", "aliases": [] }, { "name": "Benzoicum Acidum", "aliases": [] }, { "name": "Benzoin (Friars' balsam)", "aliases": ["Benzoin"] }, { "name": "Berberis", "aliases": ["Berb"] }, { "name": "Berberis Aquifolium", "aliases": ["Berberis Aquifolium—Mahonia", "BERBERIS AQUIFOLIUM—MAHONIA"] }, { "name": "Berberis vulgaris", "aliases": [] }, { "name": "Beta Vulgaris", "aliases": [] }, { "name": "Betonica", "aliases": [] }, { "name": "Bismuth", "aliases": [] }, { "name": "Bismuthum", "aliases": ["Bism"] }, { "name": "Blatta Americana", "aliases": [] }, { "name": "Blatta Orientalis", "aliases": ["Blatt"] }, { "name": "Borax", "aliases": ["Bor"] }, { "name": "Borax Veneta", "aliases": [] }, { "name": "Bothrops Lanciolatus.", "aliases": ["BOTHROPS LANCIOLATUS.—LACHESIS", "Bothrops Lanciolatus.—Lachesis"] }, { "name": "Botulinum", "aliases": [] }, { "name": "Bovista", "aliases": ["Bov"] }, { "name": "Brachyglottis", "aliases": [] }, { "name": "Bromium", "aliases": ["Brom"] }, { "name": "Bromum", "aliases": [] }, { "name": "Bryonia", "aliases": [] }, { "name": "Bryonia alba", "aliases": ["Bry"] }, { "name": "Bufo", "aliases": [] }, { "name": "Bufo rana", "aliases": ["Bufo"] }, { "name": "Butyric Acid", "aliases": [] }, { "name": "Cactus grandiflorus", "aliases": ["Cact"] }, { "name": "Cadmium Sulph.", "aliases": [] }, { "name": "Cadmium sulphuratum", "aliases": ["Cadm. s"] }, { "name": "Cahinca", "aliases": [] }, { "name": "Cajuputum (Oleum Wittnebianum)", "aliases": [] }, { "name": "Caladium", "aliases": ["Calad"] }, { "name": "Caladium Seguinum", "aliases": [] }, { "name": "Calcarea Acetica", "aliases": ["Calc. ac"] }, { "name": "Calcarea Arsenica", "aliases": ["Calc. ars"] }, { "name": "Calcarea carbonica", "aliases": ["Calc. c", "CALCAREA CARBONICA—OSTREARUM", "Calcarea Carbonica—Ostrearum", "Calc-c"] }, { "name": "Calcarea caustica", "aliases": ["Calc. caus"] }, { "name": "Calcarea chlorata", "aliases": ["Calc. chlor"] }, { "name": "Calcarea fluorata", "aliases": ["Calc. fluor"] }, { "name": "Calcarea fluorica", "aliases": ["Calcarea Fluorica—Fluor Spar.", "CALCAREA FLUORICA—FLUOR SPAR."] }, { "name": "Calcarea Hypophosphorica", "aliases": [] }, { "name": "Calcarea Iodata", "aliases": ["Calc. iod"] }, { "name": "Calcarea muriatica", "aliases": ["Calc. m"] }, { "name": "Calcarea Ostrearum", "aliases": [] }, { "name": "Calcarea phosphorica", "aliases": ["Calc. phos"] }, { "name": "Calcarea picrata", "aliases": ["Calc. pic"] }, { "name": "Calcarea Silicata", "aliases": [] }, { "name": "Calcarea sulphurica", "aliases": [] }, { "name": "Calendula", "aliases": ["Calend"] }, { "name": "Calendula officinalis", "aliases": [] }, { "name": "Calotropis", "aliases": [] }, { "name": "Camphor", "aliases": [] }, { "name": "Camphora", "aliases": ["Camph"] }, { "name": "Camphora Mono-Bromata", "aliases": [] }, { "name": "Canchalagua", "aliases": [] }, { "name": "Cannabis Indica", "aliases": ["Cann. Ind"] }, { "name": "Cannabis Sativa", "aliases": ["Cann. sat"] }, { "name": "Cantharis", "aliases": [] }, { "name": "Cantharis Vesicatoria", "aliases": [] }, { "name": "Capsicum", "aliases": ["Caps"] }, { "name": "Capsicum annuum", "aliases": [] }, { "name": "Carbo Animalis", "aliases": ["Carb. a"] }, { "name": "Carbo vegetabilis", "aliases": ["Carb. V"] }, { "name": "Carbolicum Acidum", "aliases": [] }, { "name": "Carboneum Hydrogenisatum", "aliases": [] }, { "name": "Carboneum Oxygenisatum", "aliases": [] }, { "name": "Carboneum Sulphuratum", "aliases": [] }, { "name": "Carcinosin", "aliases": [] }, { "name": "Carduus Marianus", "aliases": [] }, { "name": "Carlsbad", "aliases": ["Carl"] }, { "name": "Carron oil", "aliases": [] }, { "name": "Cascarilla", "aliases": [] }, { "name": "Castor Equi", "aliases": [] }, { "name": "Castoreum", "aliases": [] }, { "name": "Cataria Nepeta", "aliases": [] }, { "name": "Caulophyllum", "aliases": ["Caul"] }, { "name": "Caulophyllum Thalictroides", "aliases": [] }, { "name": "Causticum", "aliases": ["Caust"] }, { "name": "Cbamomilla", "aliases": ["Cham"] }, { "name": "Ceanothus", "aliases": [] }, { "name": "Cedron", "aliases": ["Cedr"] }, { "name": "Cedron-Simaruba Ferroginea", "aliases": [] }, { "name": "Cenchris Contortrix", "aliases": ["Cenchris Contortrix—Ancistrodon", "CENCHRIS CONTORTRIX—ANCISTRODON"] }, { "name": "Cereus Bonplandii", "aliases": [] }, { "name": "Cerium Oxalicum", "aliases": [] }, { "name": "Chamomilla", "aliases": [] }, { "name": "Chamomilla Matricaria", "aliases": [] }, { "name": "Chaparro Amargoso", "aliases": [] }, { "name": "Chelidonium majus", "aliases": ["Chel"] }, { "name": "Chelone", "aliases": [] }, { "name": "Chenopodi Glauci Aphis", "aliases": [] }, { "name": "Chenopodium", "aliases": [] }, { "name": "Chenopodium Anthelminticum", "aliases": [] }, { "name": "Chimaphila Umbellata", "aliases": ["Chim"] }, { "name": "China officinalis", "aliases": [] }, { "name": "Chininum Arsenicosum", "aliases": ["Chin. ars"] }, { "name": "Chininum Sulphuricum", "aliases": ["Chin, sul"] }, { "name": "Chionanthus", "aliases": [] }, { "name": "Chloralum", "aliases": [] }, { "name": "Chloroformum", "aliases": [] }, { "name": "Chlorum", "aliases": [] }, { "name": "Cholesterinum", "aliases": [] }, { "name": "Chromicum Acidum", "aliases": [] }, { "name": "Chrysarobinum", "aliases": [] }, { "name": "Cicuta", "aliases": ["Cic"] }, { "name": "Cicuta Virosa", "aliases": [] }, { "name": "Cimex", "aliases": ["CIMEX —", "Cimex —"] }, { "name": "Cimex Lectularius", "aliases": [] }, { "name": "Cina", "aliases": [] }, { "name": "Cinchona Officinalis", "aliases": ["China"] }, { "name": "Cinchona rubra", "aliases": ["Cinchona rub"] }, { "name": "Cineraria", "aliases": [] }, { "name": "Cinnabaris", "aliases": ["Cinnab"] }, { "name": "Cinnamonum", "aliases": [] }, { "name": "Cistus Canadensis", "aliases": [] }, { "name": "Citrus Vulgaris", "aliases": [] }, { "name": "Clematis erecta", "aliases": ["Clern"] }, { "name": "Cobaltum", "aliases": [] }, { "name": "Coca", "aliases": ["COCA —", "Coca —"] }, { "name": "Cocaina", "aliases": [] }, { "name": "Coccinella Septempunctata", "aliases": [] }, { "name": "Cocculus", "aliases": [] }, { "name": "Cocculus indicus", "aliases": [] }, { "name": "Coccus Cacti", "aliases": ["Coc. cact"] }, { "name": "Cochlearia Armoracia", "aliases": ["Cochlearia Armoracia—Armoracia", "COCHLEARIA ARMORACIA—ARMORACIA"] }, { "name": "Codeia", "aliases": ["Cod"] }, { "name": "Codeinum", "aliases": [] }, { "name": "Coffea cruda", "aliases": [] }, { "name": "Coifea cruda", "aliases": ["Coflf"] }, { "name": "Colchicum", "aliases": ["Colch"] }, { "name": "Colchicum Autumnale", "aliases": [] }, { "name": "Collinsonia", "aliases": ["Collin"] }, { "name": "Collinsonia Canadensis", "aliases": [] }, { "name": "Colocynthis", "aliases": ["Coloc"] }, { "name": "Comocladia", "aliases": ["Como"] }, { "name": "Comocladia Dentata", "aliases": [] }, { "name": "Condurango", "aliases": ["Condur"] }, { "name": "Conium", "aliases": ["Con"] }, { "name": "Conium maculatum", "aliases": [] }, { "name": "Convallaria Majalis", "aliases": [] }, { "name": "Copaiba", "aliases": ["Cop"] }, { "name": "Copaiva", "aliases": [] }, { "name": "Corallium", "aliases": [] }, { "name": "Corallium rubrum", "aliases": ["Coral, r"] }, { "name": "Corallorhiza", "aliases": [] }, { "name": "Cornus Circinata", "aliases": [] }, { "name": "Corydalis (Dicentra Canadensis)", "aliases": [] }, { "name": "Cotyledon", "aliases": [] }, { "name": "Crataegus", "aliases": [] }, { "name": "Crocus Sativa", "aliases": [] }, { "name": "Crocus sativus", "aliases": ["Croc"] }, { "name": "Crotalus Horridus", "aliases": ["Crotal.h"] }, { "name": "Croton Tiglium", "aliases": [] }, { "name": "Cubeba", "aliases": [] }, { "name": "Cucurbita Citrullus", "aliases": [] }, { "name": "Cucurbita Pepo", "aliases": [] }, { "name": "Cuprum Aceticum", "aliases": ["Cupr. acet"] }, { "name": "Cuprum arsenicosum", "aliases": ["Cupr. ars"] }, { "name": "Cuprum Arsenitum", "aliases": [] }, { "name": "Cuprum Metallicum", "aliases": ["Cupr"] }, { "name": "Curare", "aliases": ["Curare —Wo Orari", "CURARE —WO ORARI"] }, { "name": "Cyclamen", "aliases": ["Cycl"] }, { "name": "Cypripedium", "aliases": [] }, { "name": "Daphne Indica", "aliases": [] }, { "name": "Daphne niezereum", "aliases": ["Mez"] }, { "name": "Delphinium staphisagria", "aliases": ["Staph"] }, { "name": "Digitalinum", "aliases": ["Dign"] }, { "name": "Digitalis", "aliases": ["Dig"] }, { "name": "Digitalis purpurea", "aliases": [] }, { "name": "Dioscorea Villosa", "aliases": ["Diosc"] }, { "name": "Diosma Lincaris", "aliases": [] }, { "name": "Diphtherinum", "aliases": [] }, { "name": "Dolichos Puriens", "aliases": ["DOLICHOS PURIENS —MUCUNA", "Dolichos Puriens —Mucuna"] }, { "name": "Doryphora", "aliases": [] }, { "name": "Drosera", "aliases": [] }, { "name": "Drosera rotundifolia", "aliases": ["Dros"] }, { "name": "Duboisia", "aliases": [] }, { "name": "Dulcamara", "aliases": [] }, { "name": "Ecchinacea angustifolia", "aliases": ["Ecchin"] }, { "name": "Echinacea", "aliases": ["Echinacea—Rudbeckia", "ECHINACEA—RUDBECKIA"] }, { "name": "Elaps Corallinus", "aliases": ["Elap"] }, { "name": "Elaterium", "aliases": ["Elaterium—Ecbalium", "ELATERIUM—ECBALIUM"] }, { "name": "Epigea", "aliases": [] }, { "name": "Epigea Repens", "aliases": [] }, { "name": "Epiphegus", "aliases": ["EPIPHEGUS—OROBANCHE", "Epiphegus—Orobanche"] }, { "name": "Equisetum", "aliases": [] }, { "name": "Equisetum Hyemale", "aliases": [] }, { "name": "Erechthites", "aliases": [] }, { "name": "Erigeron", "aliases": ["Erigeron—Leptilon Canadense", "ERIGERON—LEPTILON CANADENSE"] }, { "name": "Eriodictyon", "aliases": [] }, { "name": "Eryngium Aquaticum", "aliases": [] }, { "name": "Eschscholtzia Californica", "aliases": [] }, { "name": "Eucalyptus", "aliases": ["Eucal"] }, { "name": "Eucalyptus Globulus", "aliases": [] }, { "name": "Eugenia Jambos", "aliases": ["EUGENIA JAMBOS—JAMBOSA VULGARIS", "Eugenia Jambos—Jambosa Vulgaris"] }, { "name": "Euonymus Atropurpurea", "aliases": [] }, { "name": "Eupatorium Aromaticum", "aliases": [] }, { "name": "Eupatorium perfoliatum", "aliases": ["Eup. perf"] }, { "name": "Eupatorium Purpureum", "aliases": ["Eup. purp"] }, { "name": "Euphorbia Lathyris", "aliases": [] }, { "name": "Euphorbium", "aliases": [] }, { "name": "Euphorbium coralliuum", "aliases": ["Euphor. cor"] }, { "name": "Euphrasia", "aliases": ["Euph"] }, { "name": "Euphrasia officinalis", "aliases": [] }, { "name": "Eupion", "aliases": [] }, { "name": "Extract of Super-renal Cap-", "aliases": ["Adrenalin"] }, { "name": "Fabiana Imbricata", "aliases": [] }, { "name": "Fagopyrum", "aliases": [] }, { "name": "Fel Tauri", "aliases": [] }, { "name": "Ferrum", "aliases": ["Ferr"] }, { "name": "Ferrum aceticum", "aliases": ["Ferr. ac"] }, { "name": "Ferrum Iodatum", "aliases": ["Ferr. iod"] }, { "name": "Ferrum Magneticum", "aliases": [] }, { "name": "Ferrum metallicum", "aliases": [] }, { "name": "Ferrum Metallicum Or Aceticum", "aliases": [] }, { "name": "Ferrum muriaticum", "aliases": ["Ferr. mur"] }, { "name": "Ferrum phosphoricum", "aliases": ["Ferr. phos"] }, { "name": "Ferrum Picricum", "aliases": ["Ferr. pier"] }, { "name": "Ferrum pyrophosphoricum", "aliases": ["Ferr. pyrophos"] }, { "name": "Ferrum redactum", "aliases": ["Ferr. redact"] }, { "name": "Ficus Religiosa", "aliases": [] }, { "name": "Filix mas", "aliases": ["Fil. mas", "FILIX MAS—ASPIDIUM", "Filix Mas—Aspidium"] }, { "name": "Fluoricum Acidum", "aliases": [] }, { "name": "Formalin", "aliases": [] }, { "name": "Formica Rufa (Myrmexine)", "aliases": [] }, { "name": "Fr A Nciscea", "aliases": [] }, { "name": "Fragaria", "aliases": [] }, { "name": "Fragaria vesca", "aliases": ["Frag. vesCo"] }, { "name": "Fraxinus Americana", "aliases": [] }, { "name": "Fraxinus Americanus", "aliases": ["Frax. Am"] }, { "name": "Fucus Vesiculosus", "aliases": [] }, { "name": "Fuligo Ligni", "aliases": [] }, { "name": "Galanthus Nivalis", "aliases": [] }, { "name": "Galium Aparine", "aliases": [] }, { "name": "Galium aperinum", "aliases": ["Gal. ap"] }, { "name": "Gallicum Acidum", "aliases": [] }, { "name": "Gambogia", "aliases": ["GAMBOGIA—GARCINIA MORELLA", "Gambogia—Garcinia Morella"] }, { "name": "Gaultheria", "aliases": [] }, { "name": "Gelsemium", "aliases": ["Gels"] }, { "name": "Gelsemium Nitidum", "aliases": [] }, { "name": "Gelsemium sempervirens", "aliases": [] }, { "name": "Geranium Maculatum", "aliases": [] }, { "name": "Gettysburg Water", "aliases": [] }, { "name": "Ginseng", "aliases": [] }, { "name": "Glonoine", "aliases": [] }, { "name": "Glonoinum", "aliases": ["Glon"] }, { "name": "Glycerinum", "aliases": [] }, { "name": "Gnaphalium", "aliases": [] }, { "name": "Golondrina", "aliases": [] }, { "name": "Gossypium", "aliases": [] }, { "name": "Granatum", "aliases": [] }, { "name": "Graphites", "aliases": ["Graph"] }, { "name": "Gratiola", "aliases": [] }, { "name": "GrindeHa squarrosa", "aliases": ["Grind"] }, { "name": "Grindelia", "aliases": [] }, { "name": "Guaco", "aliases": [] }, { "name": "Guaiacum", "aliases": ["Guaiac"] }, { "name": "Guarea", "aliases": [] }, { "name": "Gymnocladus", "aliases": ["Gymno"] }, { "name": "Haematoxylon", "aliases": [] }, { "name": "Hamamelis virginiana", "aliases": [] }, { "name": "Hamamelis Virginica", "aliases": [] }, { "name": "Hatnamehs", "aliases": ["Ham"] }, { "name": "Hedeoma", "aliases": [] }, { "name": "Hekla Lava", "aliases": [] }, { "name": "Helianthus", "aliases": [] }, { "name": "Helleborus", "aliases": [] }, { "name": "Helleborus niger", "aliases": ["Hell, n"] }, { "name": "Heloderma", "aliases": [] }, { "name": "Helonias Dioica", "aliases": [] }, { "name": "Helonius dioica", "aliases": ["Helon. d"] }, { "name": "Hepar sulphuris", "aliases": ["Hep"] }, { "name": "Hepar Sulphuris Calcareum", "aliases": [] }, { "name": "Hepatica", "aliases": [] }, { "name": "Heracleum", "aliases": ["HERACLEUM—BRANCA URSINA", "Heracleum—Branca Ursina"] }, { "name": "Hippomanes", "aliases": [] }, { "name": "Hippozaenium", "aliases": [] }, { "name": "Hippuric Acid", "aliases": [] }, { "name": "Hoang Nan", "aliases": ["HOANG NAN—STRYCHNOS GAULTHERIANA", "Hoang Nan—Strychnos Gaultheriana"] }, { "name": "Homarus", "aliases": [] }, { "name": "Hura Braziliensis", "aliases": [] }, { "name": "Hydrangea", "aliases": [] }, { "name": "Hydrastia muriatica", "aliases": ["Hydrastia mur"] }, { "name": "Hydrastis", "aliases": ["Hydras"] }, { "name": "Hydrastis Canadensis", "aliases": [] }, { "name": "Hydrocotyle", "aliases": ["Hydro"] }, { "name": "Hydrocyanic Acid", "aliases": [] }, { "name": "Hydrophobinum", "aliases": [] }, { "name": "Hyoscyamus", "aliases": [] }, { "name": "Hyoscyamus niger", "aliases": ["Hyo"] }, { "name": "Hypericum", "aliases": ["Hyper"] }, { "name": "Hypericum perforatum", "aliases": [] }, { "name": "i. . Arsenicum iodatum", "aliases": ["Ars"] }, { "name": "i. fl Mercurius iodatus iiavus", "aliases": ["Merc"] }, { "name": "i. Kali iodatum", "aliases": ["Kali"] }, { "name": "Iberis", "aliases": [] }, { "name": "Ichthyolum", "aliases": [] }, { "name": "Ignatia", "aliases": ["Ign"] }, { "name": "Ignatia amara", "aliases": [] }, { "name": "Ilex Aquifolium", "aliases": [] }, { "name": "Illicium", "aliases": [] }, { "name": "Indigo", "aliases": ["Ind"] }, { "name": "Indium", "aliases": [] }, { "name": "Insulin", "aliases": [] }, { "name": "Inula", "aliases": [] }, { "name": "Iodoformum", "aliases": [] }, { "name": "Iodum", "aliases": [] }, { "name": "Ipecacuanha", "aliases": [] }, { "name": "Iridium", "aliases": [] }, { "name": "Iris Versicolor", "aliases": ["Iris V"] }, { "name": "Jaborandi", "aliases": ["Jab"] }, { "name": "Jacaranda", "aliases": [] }, { "name": "Jalapa", "aliases": ["Jalapa—Exogonium Purga", "JALAPA—EXOGONIUM PURGA"] }, { "name": "Jatropha", "aliases": [] }, { "name": "Jatropha curcas", "aliases": ["Jatr"] }, { "name": "Jequirity", "aliases": ["Jequirity—Arbrus Precatorius", "JEQUIRITY—ARBRUS PRECATORIUS"] }, { "name": "Jonosia Asoca", "aliases": [] }, { "name": "Juglans Cinerea", "aliases": ["Jug. c"] }, { "name": "Juglans Regia", "aliases": ["Jug. r"] }, { "name": "Juncus Effusus", "aliases": [] }, { "name": "Juniperus Communis", "aliases": [] }, { "name": "Justicia Adhatoda Basaka", "aliases": [] }, { "name": "Kali Arsenicum", "aliases": [] }, { "name": "Kali bichromicum", "aliases": ["Kali bich"] }, { "name": "Kali bromatum", "aliases": ["Kali brom"] }, { "name": "Kali Carbonica", "aliases": [] }, { "name": "Kali carbonicum", "aliases": ["Kali c"] }, { "name": "Kali Chloricum", "aliases": ["Kali clilor"] }, { "name": "Kali cyanatum", "aliases": ["Kali cy"] }, { "name": "Kali Hydriodicum", "aliases": [] }, { "name": "Kali muriaticum", "aliases": [] }, { "name": "Kali Nitricum", "aliases": ["KALI NITRICUM—NITRUM", "Kali Nitricum—Nitrum"] }, { "name": "Kali nitricum or Nitrum", "aliases": ["Kali n"] }, { "name": "Kali Permanganicum", "aliases": [] }, { "name": "Kali phosphoricum", "aliases": [] }, { "name": "Kali Silicatum", "aliases": [] }, { "name": "Kali sulphuricum", "aliases": [] }, { "name": "Kalmia", "aliases": ["Kalm"] }, { "name": "Kalmia Latifolia", "aliases": [] }, { "name": "Kaolin", "aliases": [] }, { "name": "Kousso", "aliases": ["Kousso—Brayera", "KOUSSO—BRAYERA"] }, { "name": "Kreasotum", "aliases": ["Kreas"] }, { "name": "Kreosotum", "aliases": [] }, { "name": "Laburnum", "aliases": [] }, { "name": "Lac caninum", "aliases": ["Lac. can", "Lac. caninum"] }, { "name": "Lac Defloratum", "aliases": [] }, { "name": "Lachesis", "aliases": [] }, { "name": "Lachesis mutus", "aliases": [] }, { "name": "Lachesis Trigonocephalus", "aliases": [] }, { "name": "Lachnantes", "aliases": [] }, { "name": "Lactic Acid", "aliases": [] }, { "name": "Lacticum Acidum", "aliases": [] }, { "name": "Lactuca Virosa", "aliases": ["Lact. V"] }, { "name": "Lamium", "aliases": [] }, { "name": "Lapis Albus", "aliases": [] }, { "name": "Lappa", "aliases": ["LAPPA—ARCTIUM", "Lappa—Arctium"] }, { "name": "Lathyrus", "aliases": [] }, { "name": "Latrodectus Mactans", "aliases": [] }, { "name": "Laurocerasus", "aliases": [] }, { "name": "Lecithin", "aliases": [] }, { "name": "Ledum", "aliases": [] }, { "name": "Ledum palustre", "aliases": ["Led"] }, { "name": "Lemna Minor", "aliases": [] }, { "name": "Lepidium Bonariense", "aliases": [] }, { "name": "Leptandra", "aliases": ["Lept"] }, { "name": "Leptandra Virginica", "aliases": [] }, { "name": "Liatris Spicata", "aliases": ["LIATRIS SPICATA—SERRATULA", "Liatris Spicata—Serratula"] }, { "name": "Lilium tigrinum", "aliases": ["Lil. t"] }, { "name": "Limulus. (Xiphosura)", "aliases": [] }, { "name": "Linaria", "aliases": [] }, { "name": "Linum Usitatissimum", "aliases": [] }, { "name": "Liquor sodee chlorinatse (na-", "aliases": ["Liq. sod. chlor"] }, { "name": "Lithium Carbonicum", "aliases": [] }, { "name": "Lobelia Inflata", "aliases": ["Lobel"] }, { "name": "Lobelia Purpurascens", "aliases": [] }, { "name": "Lolium Temulentum", "aliases": [] }, { "name": "Lonicera Xylosteum", "aliases": [] }, { "name": "Lueticum (Syphilinum)", "aliases": ["Luet"] }, { "name": "Lupulus", "aliases": ["Lupulus—Humulus", "LUPULUS—HUMULUS"] }, { "name": "Lycopodium", "aliases": [] }, { "name": "Lycopodium clavatum", "aliases": ["Lyc."] }, { "name": "Lycopus Virginicus", "aliases": [] }, { "name": "Lyssin (Hydrophobinum)", "aliases": ["Lyss"] }, { "name": "Macrotinum", "aliases": ["Macrotin"] }, { "name": "Magnes australis ( South Pole", "aliases": ["Magnes aus"] }, { "name": "Magnesia Carbonica", "aliases": ["Mag. c"] }, { "name": "Magnesia Muriatica", "aliases": ["Mag. m"] }, { "name": "Magnesia phosphorica", "aliases": ["Mag. phos"] }, { "name": "Magnesia Sulphurica", "aliases": [] }, { "name": "Magnolia Grandiflora", "aliases": [] }, { "name": "Malandrinum", "aliases": [] }, { "name": "Mancinella", "aliases": [] }, { "name": "Manganum", "aliases": ["Mang"] }, { "name": "Manganum Aceticum", "aliases": [] }, { "name": "Mangifera Indica", "aliases": [] }, { "name": "Marum Verum Teucrium", "aliases": [] }, { "name": "Medorrhinum", "aliases": ["Medor"] }, { "name": "Medusa", "aliases": [] }, { "name": "Mel Cum Sale", "aliases": [] }, { "name": "Melilotus", "aliases": [] }, { "name": "Menispermum", "aliases": [] }, { "name": "Mentha Piperita", "aliases": ["Menth. pip"] }, { "name": "Menthol", "aliases": [] }, { "name": "Menyanthes", "aliases": [] }, { "name": "Mephitis", "aliases": [] }, { "name": "Mercurialis Perennis", "aliases": [] }, { "name": "Mercurius", "aliases": ["MERCURIUS—HYDRARGYRUM", "Mercurius—Hydrargyrum"] }, { "name": "Mercurius biniodatus", "aliases": ["Merc, bin"] }, { "name": "Mercurius Corrosivus", "aliases": ["Merc, c", "Mercurius corrosivus,"] }, { "name": "Mercurius Cyanatus", "aliases": ["Merc, cy"] }, { "name": "Mercurius Dulcis", "aliases": [] }, { "name": "Mercurius Iodatus Flavus", "aliases": [] }, { "name": "Mercurius Iodatus Ruber", "aliases": [] }, { "name": "Mercurius protoiodide", "aliases": [] }, { "name": "Mercurius solubilis", "aliases": [] }, { "name": "Mercurius sulphuratus ruber", "aliases": ["Merc. sul. r"] }, { "name": "Mercurius Sulphuricus", "aliases": ["MERCURIUS SULPHURICUS—-", "Mercurius Sulphuricus—-"] }, { "name": "Mercurius vivus", "aliases": ["Merc. V"] }, { "name": "Methylene Blue", "aliases": [] }, { "name": "Mezereum", "aliases": [] }, { "name": "Micromeria", "aliases": [] }, { "name": "Millefolium", "aliases": ["Mill"] }, { "name": "Mitchella", "aliases": [] }, { "name": "Momordica Balsamina", "aliases": [] }, { "name": "Morphia", "aliases": ["Morph"] }, { "name": "Morphinum", "aliases": [] }, { "name": "Moschus", "aliases": ["Mosch"] }, { "name": "Murex", "aliases": [] }, { "name": "Murex purpurea", "aliases": ["Mur p"] }, { "name": "Muriatic Acid", "aliases": [] }, { "name": "Muriaticum Acidum", "aliases": [] }, { "name": "Mygale Lasiodora", "aliases": [] }, { "name": "Myosotis", "aliases": [] }, { "name": "Myrica", "aliases": [] }, { "name": "Myristica Sebifera", "aliases": [] }, { "name": "Myrtus Communis", "aliases": [] }, { "name": "Naja Tripudians", "aliases": ["Naja"] }, { "name": "Naphthaline", "aliases": [] }, { "name": "Naphthalinum", "aliases": ["Naphthal"] }, { "name": "Narcissus", "aliases": [] }, { "name": "Natrum Arsenicum", "aliases": [] }, { "name": "Natrum carbonicum", "aliases": ["Nat. c"] }, { "name": "Natrum Chloratum", "aliases": [] }, { "name": "Natrum muriaticum", "aliases": ["Nat. m", "Nat-m"] }, { "name": "Natrum Nitricum", "aliases": [] }, { "name": "Natrum phosphoricum", "aliases": ["Nat. phos"] }, { "name": "Natrum sulphuricum", "aliases": ["Nat. s"] }, { "name": "Niccolum", "aliases": [] }, { "name": "Niccolum Sulphuricum", "aliases": [] }, { "name": "nit. Strychninum nitricum", "aliases": ["Strych"] }, { "name": "Nitri Spiritus Dulcis", "aliases": ["Nit. s. d"] }, { "name": "Nitric acid", "aliases": [] }, { "name": "Nitricum Acidum", "aliases": [] }, { "name": "Nitro-Muriatic Acid", "aliases": [] }, { "name": "Nitrum (see Kali nit.)", "aliases": ["Nitrum"] }, { "name": "Nosode of fowl-phthisis", "aliases": ["Aviaire"] }, { "name": "Nuphar Luteum", "aliases": ["Nuph"] }, { "name": "Nux Moschata", "aliases": ["Nux m"] }, { "name": "Nux vomica", "aliases": ["Nux V", "Nux-v", "Nux v"] }, { "name": "Nyctanthes Arbor-Tristis", "aliases": [] }, { "name": "Ocimum Canum", "aliases": [] }, { "name": "Oenanthe Crocata", "aliases": [] }, { "name": "Oleander", "aliases": ["Olean", "OLEANDER—NERIUM ODORUM", "Oleander—Nerium Odorum"] }, { "name": "Oleum Animale", "aliases": [] }, { "name": "Oleum Jecoris Aselli", "aliases": [] }, { "name": "Oleum Santali", "aliases": [] }, { "name": "Oniscus Asellus", "aliases": ["Oniscus Asellus—Millepedes", "ONISCUS ASELLUS—MILLEPEDES"] }, { "name": "Onosmodium", "aliases": [] }, { "name": "Oophorinum", "aliases": [] }, { "name": "Operculina Turpethum", "aliases": [] }, { "name": "Opium", "aliases": ["Op"] }, { "name": "Opium.", "aliases": ["Opium.—Papa Ver Somniferum", "OPIUM.—PAPA VER SOMNIFERUM"] }, { "name": "Opuntia", "aliases": ["OPUNTIA—FICUS INDICA", "Opuntia—Ficus Indica"] }, { "name": "Oreodaphne", "aliases": [] }, { "name": "Origanum", "aliases": ["Orig"] }, { "name": "Ornithogalum Umbellatum", "aliases": [] }, { "name": "Osmium", "aliases": ["Osm"] }, { "name": "Ostrya Virginica", "aliases": [] }, { "name": "Ovi Gallinae Pellicula", "aliases": [] }, { "name": "Oxalic acid", "aliases": [] }, { "name": "Oxalicum Acidum", "aliases": [] }, { "name": "Paeonia", "aliases": ["Paeon"] }, { "name": "Palladium", "aliases": ["Pall"] }, { "name": "Paraffine", "aliases": [] }, { "name": "Pareira brava", "aliases": ["Pareir. b", "PAREIRA BRAVA—CHONDRODENDRON", "Pareira Brava—Chondrodendron"] }, { "name": "Paris Quadrifolia", "aliases": [] }, { "name": "Parthenium", "aliases": ["PARTHENIUM—ESCOBA AMARGO", "Parthenium—Escoba Amargo"] }, { "name": "Passiflora Incarnata", "aliases": [] }, { "name": "Paullinia Sorbilis", "aliases": [] }, { "name": "Penthorum", "aliases": [] }, { "name": "Pertussin", "aliases": [] }, { "name": "Petroleum", "aliases": ["Petr"] }, { "name": "Petroselinum", "aliases": ["Petrosel"] }, { "name": "Phaseolus", "aliases": [] }, { "name": "Phellandrium", "aliases": ["Phell"] }, { "name": "Phosphoric acid", "aliases": [] }, { "name": "Phosphoricum Acidum", "aliases": [] }, { "name": "Phosphorus", "aliases": ["Phos"] }, { "name": "Physalis", "aliases": ["PHYSALIS—SOLANUM VESICARIUM", "Physalis—Solanum Vesicarium"] }, { "name": "Physostigma", "aliases": ["Physos"] }, { "name": "Phytolacca", "aliases": ["Phyt"] }, { "name": "Phytolacca decandra", "aliases": [] }, { "name": "Picric Acid", "aliases": [] }, { "name": "Picricum Acidum", "aliases": [] }, { "name": "Pilocarpus Microphyllus", "aliases": [] }, { "name": "Pinus Sylvestris", "aliases": [] }, { "name": "Piper Methysticum", "aliases": [] }, { "name": "Piper Nigrum", "aliases": [] }, { "name": "Pituitary Gland", "aliases": [] }, { "name": "Pix Liquida", "aliases": [] }, { "name": "Plantago major", "aliases": ["Plant"] }, { "name": "Platanus Occidentalis", "aliases": [] }, { "name": "Platina", "aliases": ["Plat"] }, { "name": "Plumbum", "aliases": ["Plumb"] }, { "name": "Plumbum aceticum", "aliases": ["Plumb, ac"] }, { "name": "Plumbum Metallicum", "aliases": [] }, { "name": "Plumbum Metallicum Or Aceticum", "aliases": [] }, { "name": "Podophyllum", "aliases": [] }, { "name": "Podophyllum peltatum", "aliases": ["Pod"] }, { "name": "Polyporus Pinicola", "aliases": [] }, { "name": "Populus Candicans", "aliases": [] }, { "name": "Populus Tremuloides", "aliases": [] }, { "name": "Pothos Foetidus", "aliases": [] }, { "name": "Primula Obconica", "aliases": [] }, { "name": "Primula Veris", "aliases": [] }, { "name": "Propylamin", "aliases": ["Propylamin—Trimethylaminum", "PROPYLAMIN—TRIMETHYLAMINUM"] }, { "name": "Prunus Spinosa", "aliases": ["Pru. s"] }, { "name": "Psorinum", "aliases": [] }, { "name": "Ptelea", "aliases": [] }, { "name": "Ptelea trifoliata", "aliases": [] }, { "name": "Pulex Irritans", "aliases": [] }, { "name": "Pulsatilla", "aliases": [] }, { "name": "Pulsatilla nigricans", "aliases": ["Puis"] }, { "name": "Pumpkin seed ( Cucurbita", "aliases": ["Pumpkin seed"] }, { "name": "Punica Granatum", "aliases": ["Granat"] }, { "name": "Pyrogenium", "aliases": [] }, { "name": "Quassia", "aliases": ["QUASSIA—PICRAENA EXCELSA", "Quassia—Picraena Excelsa"] }, { "name": "Quercus Glandium Spiritus", "aliases": [] }, { "name": "Quillaya Saponaria", "aliases": [] }, { "name": "Radium", "aliases": [] }, { "name": "Ranunculus Bulbosus", "aliases": ["Ran. b"] }, { "name": "Ranunculus Sceleratus", "aliases": [] }, { "name": "Raphanus", "aliases": [] }, { "name": "Ratanhia", "aliases": ["Ratan"] }, { "name": "Rhamnus Californica", "aliases": [] }, { "name": "Rheum", "aliases": ["Rhe"] }, { "name": "Rhodium", "aliases": [] }, { "name": "Rhododendron", "aliases": ["Rho"] }, { "name": "Rhus Aromatica", "aliases": [] }, { "name": "Rhus Glabra", "aliases": [] }, { "name": "Rhus toxicodendron", "aliases": ["Rhus-t"] }, { "name": "Rhus Venenata", "aliases": ["Rhus V"] }, { "name": "Ricinus Communis", "aliases": ["RICINUS COMMUNIS—BOFAREIRA", "Ricinus Communis—Bofareira"] }, { "name": "Robinia", "aliases": ["Rob"] }, { "name": "Rosa Damascena", "aliases": [] }, { "name": "Rumex Crispus", "aliases": ["Rum. c"] }, { "name": "Ruta", "aliases": ["Rut"] }, { "name": "Ruta graveolens", "aliases": [] }, { "name": "s Mercurius solubilis", "aliases": ["Merc,"] }, { "name": "s Ranunculus sceleratus", "aliases": ["Ran"] }, { "name": "Sabadilla", "aliases": ["Saba"] }, { "name": "Sabal Serrulata", "aliases": [] }, { "name": "Sabal serrulata (Saw Pal-", "aliases": ["Sabal. serr"] }, { "name": "Sabina", "aliases": ["Sabin"] }, { "name": "Saccharum Officinale", "aliases": ["SACCHARUM OFFICINALE—SUCROSE", "Saccharum Officinale—Sucrose"] }, { "name": "Salicylicum Acidum", "aliases": [] }, { "name": "Salix Nigra", "aliases": [] }, { "name": "Salvia Officinalis", "aliases": [] }, { "name": "Sambucus niger", "aliases": ["Samb"] }, { "name": "Sambucus Nigra", "aliases": [] }, { "name": "Sanguinaria", "aliases": [] }, { "name": "Sanguinaria canadensis", "aliases": ["Sang"] }, { "name": "Sanguinarina Nitrica", "aliases": [] }, { "name": "Sanicula (Aqua)", "aliases": [] }, { "name": "Santoninum", "aliases": [] }, { "name": "Saponaria", "aliases": [] }, { "name": "Sarcolactic Acid", "aliases": [] }, { "name": "Sarracenia Purpurea", "aliases": [] }, { "name": "Sarsaparilla", "aliases": ["Sarsa"] }, { "name": "Scilla", "aliases": ["Scil"] }, { "name": "Scrophularia Nodosa", "aliases": [] }, { "name": "Scutellaria Lateriflora", "aliases": [] }, { "name": "Secale cornutum", "aliases": ["Sec", "SECALE CORNUTUM—CLAVICEPS PURPUREA", "Secale Cornutum—Claviceps Purpurea"] }, { "name": "See Chinin. ars", "aliases": ["Quinse arsenias"] }, { "name": "See Chinin. sulph", "aliases": ["Quinse sulphas"] }, { "name": "Selenium", "aliases": ["Sel"] }, { "name": "Sempervivum Tectorum", "aliases": [] }, { "name": "Senecio", "aliases": ["Senec"] }, { "name": "Senecio Aureus", "aliases": [] }, { "name": "Senega", "aliases": ["Seneg"] }, { "name": "Senna", "aliases": [] }, { "name": "Sepia", "aliases": ["Sep"] }, { "name": "Serum Anguillar Ichthyotoxin", "aliases": [] }, { "name": "Siannum", "aliases": ["Stan"] }, { "name": "Silica", "aliases": ["Sil"] }, { "name": "Silicea", "aliases": [] }, { "name": "Silpiiium", "aliases": [] }, { "name": "Sinapis Nigra", "aliases": ["SINAPIS NIGRA—BRASSICA NIGRA", "Sinapis Nigra—Brassica Nigra"] }, { "name": "Skatol", "aliases": [] }, { "name": "Skookum-Chuck", "aliases": [] }, { "name": "Sodse salicylas (natrum sali-", "aliases": ["Sodae salicyl"] }, { "name": "Solanise acetas", "aliases": ["Solan, acet"] }, { "name": "Solanum dulcamara", "aliases": ["Dulc"] }, { "name": "Solanum Lycopersicum", "aliases": ["Solanum Lycopersicum—-", "SOLANUM LYCOPERSICUM—-"] }, { "name": "Solanum Nigrum", "aliases": [] }, { "name": "Solidago Virga", "aliases": [] }, { "name": "Solidago virga aurea", "aliases": ["Solidago V. a"] }, { "name": "Spartium Scoparium", "aliases": ["Spartium Scoparium—Cystisus", "SPARTIUM SCOPARIUM—CYSTISUS"] }, { "name": "Spigelia", "aliases": [] }, { "name": "Spigelia Anthelmintica", "aliases": [] }, { "name": "Spiraea Ulmaria", "aliases": [] }, { "name": "Spiranthes", "aliases": [] }, { "name": "Spongia", "aliases": ["Spon"] }, { "name": "Spongia tosta", "aliases": [] }, { "name": "Squilla", "aliases": [] }, { "name": "Squilla Maritima", "aliases": [] }, { "name": "Stannum", "aliases": [] }, { "name": "Stannum Metallicum", "aliases": [] }, { "name": "Staphisagria", "aliases": [] }, { "name": "Staphysagria", "aliases": [] }, { "name": "Stellaria Media", "aliases": ["Stell. med"] }, { "name": "Sterculia", "aliases": [] }, { "name": "Sticta", "aliases": [] }, { "name": "Sticta pulmonaria", "aliases": ["Stict"] }, { "name": "Stigmata Maydis", "aliases": ["STIGMATA MAYDIS—ZEA", "Stigmata Maydis—Zea"] }, { "name": "Stillingia", "aliases": [] }, { "name": "Stillingia sylvatica", "aliases": ["Still"] }, { "name": "Stramonium", "aliases": ["Stram"] }, { "name": "Strontia", "aliases": [] }, { "name": "Strophanthus Hispidus", "aliases": ["Stroph,"] }, { "name": "Strychnia Phosphorica", "aliases": [] }, { "name": "Strychninum", "aliases": [] }, { "name": "Succinum", "aliases": [] }, { "name": "sul Carboneum sulphuratum", "aliases": ["Carb"] }, { "name": "sul. rub Arsenicum sulphuricum rub-", "aliases": ["Ars"] }, { "name": "Sulfonal", "aliases": [] }, { "name": "Sulphur", "aliases": ["Sul"] }, { "name": "Sulphur Iodatum", "aliases": [] }, { "name": "Sulphuric Acid", "aliases": [] }, { "name": "Sulphuricum Acidum", "aliases": [] }, { "name": "Sulphurosum Acidum", "aliases": [] }, { "name": "Sumbul", "aliases": ["Sumbul—Ferula Sumbul", "SUMBUL—FERULA SUMBUL"] }, { "name": "Symphoricarpus Racemosa", "aliases": [] }, { "name": "Symphytum", "aliases": ["Symp"] }, { "name": "Symphytum officinale", "aliases": [] }, { "name": "Syphilinum", "aliases": [] }, { "name": "Syzygium Jambolanum", "aliases": [] }, { "name": "Syzygium. -", "aliases": ["Syz"] }, { "name": "t Croton tiglium", "aliases": ["Crot"] }, { "name": "t. . . Viola tricolor", "aliases": ["Viol"] }, { "name": "Tabacum", "aliases": ["Tab", "Tabacum. ,"] }, { "name": "Tanacetum Vulgare", "aliases": [] }, { "name": "Tannic Acid", "aliases": [] }, { "name": "Taraxacum", "aliases": [] }, { "name": "Taraxicum", "aliases": ["Tara"] }, { "name": "Tarentula Cubensis", "aliases": ["Tarent. Cub"] }, { "name": "Tarentula Hispana", "aliases": ["Tarent"] }, { "name": "Tarentula Hispania", "aliases": [] }, { "name": "Tarentula hispanica", "aliases": [] }, { "name": "Tartaricum Acidum", "aliases": [] }, { "name": "Taxus Baccata", "aliases": [] }, { "name": "Tellurium", "aliases": ["Tell"] }, { "name": "Terebinthina", "aliases": ["Tereb"] }, { "name": "Teucrium Marum", "aliases": [] }, { "name": "Thallium", "aliases": [] }, { "name": "Thaspium Aureum", "aliases": ["THASPIUM AUREUM—ZIZIA", "Thaspium Aureum—Zizia"] }, { "name": "Thea", "aliases": [] }, { "name": "Theridion", "aliases": [] }, { "name": "Theridion Curassavicum", "aliases": [] }, { "name": "Thiosinaminum", "aliases": ["THIOSINAMINUM—RHODALLIN", "Thiosinaminum—Rhodallin"] }, { "name": "Thlaspi bursa pastoris", "aliases": ["Thlasp. b. p", "THLASPI BURSA PASTORIS—CAPSELLA", "Thlaspi Bursa Pastoris—Capsella"] }, { "name": "Thrombidium", "aliases": ["Thrombid"] }, { "name": "Thuja occidentalis", "aliases": [] }, { "name": "Thymol", "aliases": [] }, { "name": "Thymus Serpyllum", "aliases": [] }, { "name": "Thyroidin (Extract of Thy-", "aliases": ["Thyr"] }, { "name": "Thyroidinum", "aliases": [] }, { "name": "Tilia Buropoea", "aliases": ["Til"] }, { "name": "Tilia Europa", "aliases": [] }, { "name": "Titanium", "aliases": [] }, { "name": "Tongo", "aliases": ["Tongo—Diptrix Odorata", "TONGO—DIPTRIX ODORATA"] }, { "name": "Torula Cerevisiae", "aliases": [] }, { "name": "Tribulus Terrestris", "aliases": [] }, { "name": "Trifolium Pratense", "aliases": [] }, { "name": "Trillium Pendulum", "aliases": [] }, { "name": "Trinitrotoluene", "aliases": [] }, { "name": "Triosteum Perfoliatum", "aliases": [] }, { "name": "Triticum", "aliases": ["TRITICUM—AGROPYRON REPENS", "Triticum—Agropyron Repens"] }, { "name": "Trombidium", "aliases": [] }, { "name": "Tuberculinum", "aliases": [] }, { "name": "Tuberculinum Kochii", "aliases": ["Tuberc. K"] }, { "name": "Turnera", "aliases": [] }, { "name": "Tussilago Petasites", "aliases": [] }, { "name": "Upas Tiente", "aliases": [] }, { "name": "Uranium Nitricum", "aliases": ["Uran. n"] }, { "name": "Urea", "aliases": [] }, { "name": "Urtica urens", "aliases": [] }, { "name": "Usnea Barbata", "aliases": [] }, { "name": "Ustilago Maydis", "aliases": ["Ustil"] }, { "name": "Uva Ursi", "aliases": ["Uva u"] }, { "name": "Vaccininum", "aliases": ["Vaccin"] }, { "name": "Valerian", "aliases": [] }, { "name": "Valeriana", "aliases": ["Valer"] }, { "name": "Vanadium", "aliases": [] }, { "name": "Vanilla", "aliases": ["Vanilla—Planifolia", "VANILLA—PLANIFOLIA"] }, { "name": "Variolinum", "aliases": ["Variol"] }, { "name": "Veratrum album", "aliases": ["Verat"] }, { "name": "Veratrum viride", "aliases": [] }, { "name": "Verbascum", "aliases": [] }, { "name": "Verbascum thapsus", "aliases": ["Verb"] }, { "name": "Verbena", "aliases": [] }, { "name": "Viburnum Opulus", "aliases": ["Vib. op"] }, { "name": "Vinca Minor", "aliases": ["Vine, m"] }, { "name": "Viola Odorata", "aliases": ["Viol"] }, { "name": "Viola Tricolor", "aliases": [] }, { "name": "Vipera", "aliases": [] }, { "name": "Viscum Album", "aliases": [] }, { "name": "Wyethia", "aliases": [] }, { "name": "X-Ray", "aliases": [] }, { "name": "Xanthoxylum", "aliases": ["Xanth"] }, { "name": "Xerophyllum", "aliases": [] }, { "name": "Yohimbinum", "aliases": [] }, { "name": "Yucca Filamentosa", "aliases": [] }, { "name": "Zincum", "aliases": ["Zinc"] }, { "name": "Zincum metallicum", "aliases": [] }, { "name": "Zincum muriaticum", "aliases": ["Zinc, m"] }, { "name": "Zincum phosphoricum", "aliases": ["Zinc, phos"] }, { "name": "Zincum valerianicuni", "aliases": ["Zinc, valer"] }, { "name": "Zincum Valerianum", "aliases": [] }, { "name": "Zincutn sulphuricum", "aliases": ["Zinc, s"] }, { "name": "Zingiber", "aliases": [] }];
    const MEDICINE_ALIASES = new Map(MEDICINE_CATALOG.map(r => [r.name.toLowerCase(), r.aliases]));
    for (const row of MEDICINE_CATALOG)
        if (!REMEDIES.some(n => n.toLowerCase() === row.name.toLowerCase()))
            REMEDIES.push(row.name);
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
    const purgeEpoch = localStorage.getItem('rogilipi_v6_purged_ids');
    const write = (key, value) => { try {
        if ([K.draft, K.records, K.trash, K.cases].includes(key) && localStorage.getItem('rogilipi_v6_purged_ids') !== purgeEpoch)
            throw Error('Permanent Delete changed records; reload required');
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
    const normRx = raw => { const x = raw && typeof raw === 'object' ? raw : {}; const out = { ...blankRx(), ...x, id: String(x.id || uid()), status: x.status === 'final' ? 'final' : 'draft', caseOriginal: x.caseOriginal ? normCase(x.caseOriginal) : null, caseWorking: x.caseWorking ? normCase(x.caseWorking) : null, medicines: Array.isArray(x.medicines) ? x.medicines.map(normMed) : [], treatmentEntries: Array.isArray(x.treatmentEntries) ? x.treatmentEntries : [], visitHistory: Array.isArray(x.visitHistory) ? x.visitHistory.slice(0, 1000) : [], revisions: Array.isArray(x.revisions) ? x.revisions.slice(-100) : [] }; out.treatmentEntries = window.RogilipiPrescriptionRecords.migrate(out); if (out.status === 'final' && out.medicines.some(m => m.entrySaved)) {
        out.status = 'draft';
        out.finalizedAt = null;
        out.approvalConfirmedAt = null;
    } return out; };
    const normProfile = x => ({ ...((x && typeof x === 'object') ? x : {}), chambers: Array.isArray(x?.chambers) ? x.chambers.filter(c => c && typeof c.id === 'string' && typeof c.chamber === 'string') : [], designation: String(x?.designation || ''), hours: String(x?.hours || ''), whatsapp: String(x?.whatsapp || ''), name: String(x?.name || ''), degree: String(x?.degree || ''), reg: String(x?.reg || ''), chamber: String(x?.chamber || ''), phone: String(x?.phone || ''), address: String(x?.address || ''), signature: String(x?.signature || '') });
    let profile = normProfile(read(K.profile, null));
    let savedRecords = read(K.records, []);
    if (!Array.isArray(savedRecords))
        savedRecords = [];
    savedRecords = savedRecords.map(normRx);
    let rules = read(K.rules, []);
    if (!Array.isArray(rules))
        rules = [];
    let quickAdvice = read('rogilipi_rx_clean_advice', []);
    if (!Array.isArray(quickAdvice))
        quickAdvice = [];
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
    let inboxPage = 0;
    let inboxOpen = false;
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
    let rxWorkspaceOpen = "";
    let rxQuickPage = 0;
    let rxQuickQuery = "";
    let rxQuickFilter = 'all';
    let onlineInbox = { rows: [], page: 0, q: '', more: false, status: '', busy: false, epoch: 0 };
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
    function persist() { if (localStorage.getItem('rogilipi_v6_purged_ids') !== purgeEpoch) {
        toast('রেকর্ড পরিবর্তিত হয়েছে; পেজ পুনরায় খুলুন।');
        return;
    } let stored = write(K.draft, state); if (Array.isArray(savedRecords) && state.caseWorking?.patientId) {
        const index = savedRecords.findIndex(r => r.id === state.id);
        if (index >= 0) {
            savedRecords[index] = clone(state);
            stored = write(K.records, savedRecords) && stored;
        }
    } const el = $('saveStatus'); if (el && !stored)
        el.textContent = '⚠ সংরক্ষণ হয়নি — ব্যাকআপ নিন';
    else if (el)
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
    function currentProfile() { const latest = (state.treatmentEntries || []).filter(e => !e.deletedAt).slice().sort((a, b) => String(b.finalizedAt || b.date).localeCompare(String(a.finalizedAt || a.date)))[0]; const pending = draftMeds().some(m => m.name || combinedRule(m)) || state.advice || state.followUp; if (!pending && latest?.doctor)
        return latest.doctor; const c = (profile.chambers || []).find(c => c.id === state.chamberId); return c ? { ...profile, ...c } : (profile.name ? profile : (state.doctorSnapshot || profile)); }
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
        const prev = type === 'inbox' ? 'inboxPrev' : type === 'patient' ? 'patientPrev' : 'archivePrev', next = type === 'inbox' ? 'inboxNext' : type === 'patient' ? 'patientNext' : 'archiveNext';
        const size = type === 'inbox' ? 20 : 10;
        return `<div class="v1024-pager" aria-label="রোগীর তালিকার পৃষ্ঠা"><span>${bn(view.index * size + 1)}–${bn(Math.min(view.total, (view.index + 1) * size))} / ${bn(view.total)} · পৃষ্ঠা ${bn(view.index + 1)}/${bn(view.pages)}</span><div><button type="button" class="button button-small button-line" data-action="${prev}" ${view.index === 0 ? 'disabled' : ''}>← আগের ${bn(size)} জন</button><button type="button" class="button button-small button-line" data-action="${next}" ${view.index + 1 >= view.pages ? 'disabled' : ''}>পরের ${bn(size)} জন →</button></div></div>`;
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
    } state.date = today(); const row = clone(state); const nextRecords = window.RogilipiRxView?.business ? window.RogilipiRxView.business.upsertRecord(savedRecords, row) : [row, ...savedRecords.filter(r => r.id !== row.id)]; if (!write(K.records, nextRecords))
        return false; savedRecords = nextRecords; persist(); if (!silent)
        toast('ড্রাফট ও রোগীর তথ্য সংরক্ষিত হয়েছে।'); return true; }
    function powerText(m) { if (typeof m.cleanRule === 'string')
        return ''; return m.potency === 'Others' ? m.potencyOther : m.potency; }
    function doseText(m) {
        if (typeof m.cleanRule === 'string')
            return m.cleanRule;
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
    function combinedRule(m) { return typeof m.cleanRule === 'string' ? m.cleanRule : [powerText(m), doseText(m)].filter(Boolean).join(' · '); }
    function medTypeLabel(m) { return typeof m.cleanRule === 'string' ? '' : (TYPES.find(t => t.id === m.type)?.name || ''); }
    function selection(field, value, options, placeholder = 'নির্বাচন করুন', extra = '') {
        return `<select ${extra} data-med-field="${field}" aria-label="${safe(placeholder)}"><option value="">${safe(placeholder)}</option>${options.map(opt => `<option value="${safe(opt)}"${value === opt ? ' selected' : ''}>${['morning', 'noon', 'night'].includes(field) ? bn(opt) : safe(opt)}</option>`).join('')}</select>`;
    }
    const field = (name, label, value = '', placeholder = '', extra = '') => `<label class="field">${label}<input ${extra} data-profile-field="${name}" value="${safe(value)}" placeholder="${safe(placeholder)}"></label>`;
    function baseHtml() {
        return `<div id="react-nav"></div><div class="app">
  <header class="topbar"><div class="identity"><span class="emblem">✳</span><div><strong>রোগীলিপি <span class="english">Rx Studio</span></strong><small>Smart Prescription Workspace · V6 Pro</small></div></div><div class="top-actions">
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
  </aside></main><footer class="appfoot"><span>রোগীলিপি Rx Studio · পরীক্ষামূলক সংস্করণ</span><span>মূল রোগিলিপি অ্যাপ অপরিবর্তিত আছে</span></footer>
  <dialog class="dialog" id="profileDialog"><div class="dialog-head"><div><div class="kicker">একবার সংরক্ষণ · পরে পরিবর্তনযোগ্য</div><h2>চিকিৎসকের স্থায়ী তথ্য</h2></div><button class="close" data-action="closeProfile" aria-label="বন্ধ করুন">×</button></div><div id="profileContent"></div><div class="footer-editor"><span class="tiny muted">এই ব্রাউজারে প্রতিটি পরিবর্তন স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়।</span><button class="button button-green" data-action="closeProfile">সম্পন্ন</button></div></dialog>

  <dialog class="dialog" id="casePasteDialog"><div class="dialog-head"><div><div class="kicker">রোগীর জমা দেওয়া তথ্য</div><h2>WhatsApp/JSON থেকে রোগিলিপি আনুন</h2></div><button class="close" data-action="closePaste" aria-label="বন্ধ করুন">×</button></div><p class="tiny muted">JSON অথবা রোগীলিপির বাংলা সারাংশ কপি-পেস্ট করুন। রোগীর মূল তথ্য স্থানীয়ভাবে আলাদা সংরক্ষিত থাকবে।</p><textarea id="casePasteText" rows="10" style="width:100%;min-height:180px" placeholder="রোগীর নাম: ...&#10;বয়স: ...&#10;নির্বাচিত সমস্যা: ..."></textarea><div class="footer-editor"><button class="button button-line" data-action="closePaste">বাতিল</button><button class="button button-green" data-action="importCasePaste">✓ রোগিলিপি যুক্ত করুন</button></div></dialog>
  <dialog class="dialog" id="rulesDialog"><div class="dialog-head"><div><div class="kicker">নিজের নিয়ম</div><h2>My Saved Rules সম্পাদনা</h2></div><button class="close" data-action="closeRules" aria-label="বন্ধ করুন">×</button></div><div id="rulesManager"></div><div class="footer-editor"><button class="button button-green" data-action="closeRules">সম্পন্ন</button></div></dialog>
  <input id="rxReportUpload" type="file" accept="image/*,application/pdf,.pdf" multiple hidden><input id="caseImport" type="file" accept=".json,application/json" hidden><input id="backupImport" type="file" accept=".json,application/json" hidden><div class="toast" id="toast" role="status" aria-live="polite"></div>
</div>`;
    }
    function renderProfile() { const items = [field('name', 'চিকিৎসকের নাম', profile.name, 'ডা. ...'), field('degree', 'ডিগ্রি ও যোগ্যতা', profile.degree, 'DHMS, ...'), field('reg', 'রেজিস্ট্রেশন নম্বর', profile.reg), field('chamber', 'চেম্বারের নাম', profile.chamber), field('phone', 'মোবাইল নম্বর', profile.phone), field('address', 'চেম্বারের ঠিকানা', profile.address), field('signature', 'স্বাক্ষরের নিচের নাম', profile.signature), field('designation', 'পদবি', profile.designation), field('hours', 'রোগী দেখার সময়', profile.hours), field('whatsapp', 'WhatsApp', profile.whatsapp)]; rxMarkup($('profileContent'), `<div class="fields">${items.join('')}</div><h3>অতিরিক্ত চেম্বার</h3>${(profile.chambers || []).map(c => `<div class="rl-inline-entry"><span>${safe(c.chamber)} · ${safe(c.address)}</span><button data-action="cleanChamberEdit" data-id="${safe(c.id)}">Edit</button><button data-action="cleanChamberDelete" data-id="${safe(c.id)}">×</button></div>`).join('')}<button class="button button-line" data-action="cleanChamberAdd">＋ চেম্বার যোগ করুন</button>`); }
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
        if (prepared.patientId && window.RogilipiPermanentDelete?.tombstone(localStorage, prepared.patientId))
            continue;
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
    function patientIdentityHtml() { const p = state.caseWorking || blankCase(), pid = p.patientId, disabled = !state.caseWorking ? 'disabled' : ''; return `<section class="rl-clean-identity rl-smart-patient"><div><strong>${safe(p.patientName || 'রোগী নির্বাচন করুন')}</strong><small>${safe([p.age, p.gender, p.phone].filter(Boolean).join(' · '))}</small></div><div class="rl-patient-controls"><button type="button" class="button button-small button-line" data-action="editCompleteCase" ${disabled}>✎ Edit</button><button type="button" class="button button-small button-line" data-action="smartDelete" ${disabled}>Delete</button><details class="rl-inline-rules"><summary aria-label="অন্যান্য কাজ">More ⋮</summary><div class="rl-rule-pop"><button data-action="new">নতুন রোগী</button><button data-action="smartHistory" ${disabled}>পুরোনো প্রেসক্রিপশন / Follow-up</button><button data-action="uploadRxReport" ${currentMaster() ? '' : 'disabled'}>রিপোর্ট আপলোড</button><button data-action="discardDraft" ${disabled}>অসমাপ্ত প্রেসক্রিপশন বাতিল</button></div></details></div></section>`; }
    function showPermanentDelete(pid, fromTrash) {
        const master = window.RogilipiMaster?.get(pid) || window.RogilipiMaster?.trashList().find(r => r.id === pid);
        if (!master)
            return toast('কেস পাওয়া যায়নি।');
        const d = document.createElement('dialog');
        d.className = 'dialog';
        d.innerHTML = `<form><h2>Delete — ${safe(master.patient?.name || pid)}</h2><p>স্থায়ীভাবে মুছে ফেলার আগে রেকর্ড ও চিকিৎসকের পাসওয়ার্ড যাচাই হবে। চূড়ান্ত চিকিৎসা রেকর্ড সুরক্ষিত।</p>${fromTrash ? '' : `<button type="button" class="button button-line" data-action="v9DeleteMaster" data-id="${safe(pid)}">Trash-এ পাঠান</button>`}<label class="field">স্থায়ী ডিলেটের বিষয়<select name="mode"><option value="case">পূর্ণাঙ্গ Case Taking (একটি ভিজিট)</option><option value="patient">সম্পূর্ণ রোগীর রেকর্ড (সব ভিজিট ও খসড়া)</option></select></label><label class="field">চিকিৎসকের লগইন পাসওয়ার্ড<input type="password" name="password" autocomplete="current-password" required></label><p role="status" class="tiny"></p><div class="action-row"><button type="submit" class="button button-line">Permanent Delete</button><button type="button" data-cancel class="button button-line">বাতিল</button></div></form>`;
        const form = d.querySelector('form'), status = form.querySelector('[role=status]'), submit = form.querySelector('[type=submit]');
        let busy = false;
        d.querySelector('[data-cancel]').onclick = () => { if (!busy)
            d.close(); };
        d.querySelector('[data-action]')?.addEventListener('click', () => d.close());
        d.addEventListener('cancel', e => { if (busy)
            e.preventDefault(); });
        d.addEventListener('close', () => d.remove(), { once: true });
        form.onsubmit = async (e) => { e.preventDefault(); if (busy)
            return; const mode = form.elements.mode.value, password = form.elements.password.value; if (!navigator.onLine) {
            status.textContent = 'স্থায়ী ডিলেটের জন্য অনলাইন সংযোগ ও পাসওয়ার্ড যাচাই প্রয়োজন।';
            return;
        } if (!confirm('নির্বাচিত রেকর্ড স্থায়ীভাবে মুছে ফেলবেন? ফিরিয়ে আনা যাবে না।'))
            return; busy = true; submit.disabled = true; status.textContent = 'যাচাই হচ্ছে…'; try {
            await window.RogilipiPermanentDelete.execute(pid, mode, password);
            form.elements.password.value = '';
            d.close();
            location.reload();
        }
        catch (err) {
            status.textContent = String(err.message || 'ডিলেট সম্পন্ন হয়নি।');
        }
        finally {
            form.elements.password.value = '';
            busy = false;
            submit.disabled = false;
        } };
        document.body.append(d);
        d.showModal();
    }
    function currentMaster() { return state.caseWorking?.patientId ? window.RogilipiMaster?.get(state.caseWorking.patientId) : null; }
    function completeCaseHtml(record, fallback) { return window.RogilipiClinicalDisplay?.htmlSections(record, fallback) || ''; }
    function completeCaseSections() { const pid = state.caseWorking?.patientId; if (pid && window.RogilipiMaster?.trashList().some(r => r.id === pid))
        return []; return window.RogilipiClinicalDisplay?.sections(currentMaster(), state.caseWorking || blankCase()) || []; }
    function caseHighlightKey(section, row) { return JSON.stringify([section.title, row.label, row.value]); }
    function compactCaseSectionsHtml() {
        const sections = completeCaseSections();
        if (!sections.length) {
            const master = currentMaster(), p = state.caseWorking || blankCase();
            if (p.patientId && window.RogilipiMaster?.trashList().some(r => r.id === p.patientId))
                return '<p>কেস Trash-এ রয়েছে। Restore করলে আবার দেখা যাবে।</p>';
            return completeCaseHtml(master, p) || `<p class="tiny muted">এখনো পূর্ণাঙ্গ রোগীলিপি জমা হয়নি।</p>`;
        }
        return sections.map((section, i) => `<details class="rx-compact-section" data-case-summary="${i}" ${rxCaseExpanded.has(i) ? 'open' : ''}><summary><span>${safe(section.title)}</span><small>${bn(section.rows.length)}টি উত্তর</small><span class="rx-caret" aria-hidden="true">⌄</span></summary><div class="rx-compact-rows">${section.rows.map((row, j) => { const marked = (state.caseHighlights || []).includes(caseHighlightKey(section, row)); return `<div class="rx-compact-row ${marked ? 'rl-highlighted' : ''}"><b>${safe(row.label || 'বিবরণ')}</b><span>${safe(row.value)} <button type="button" class="rl-case-mark" data-action="cleanHighlight" data-index="${i}" data-row="${j}" aria-label="গুরুত্বপূর্ণ লক্ষণ" aria-pressed="${marked}">${marked ? '★' : '☆'}</button></span></div>`; }).join('')}<button type="button" class="rx-compact-copy" data-action="copyCaseSection" data-index="${i}">▣ এই বিভাগ কপি</button></div></details>`).join('');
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
        return `<details class="card rx-complete-case rx-smart-case-panel" name="rx-v6-workspace" data-v6-panel="case" ${rxWorkspaceOpen === 'case' ? 'open' : ''}><summary><strong>সম্পূর্ণ কেস টেকিং</strong></summary><div class="rx-complete-case-body">
 
 <div class="action-row rx-compact-case-tools"><button type="button" class="button button-small button-line" data-action="openAllCase">সব খুলুন</button><button type="button" class="button button-small button-line" data-action="closeAllCase">সব বন্ধ করুন</button></div>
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
            const medRows = meds.map(m => `<div class="rx-immutable-med"><div class="rx-immutable-med-main"><strong>${safe(m.name || 'ওষুধের নাম নেই')} ${safe(powerText(m) || '')}</strong><small>${safe(medTypeLabel(m))} · ${safe(doseText(m))}</small><small>চিকিৎসার তারিখ: ${safe(displayDate(m.addedAt || entry.date))} · <b>${safe(window.RogilipiPrescriptionRecords.STATUSES[m.treatmentStatus || 'active'] || 'চলমান')}</b></small></div>${treatmentStatusSelect(m)}</div>`).join('');
            return `<details class="rx-treatment-entry" data-treatment-entry="${safe(entry.id)}" ${index === 0 || editing ? 'open' : ''}><summary><span><strong>${safe(displayDate(entry.date || entry.finalizedAt))}</strong><small>${bn(meds.length)}টি ওষুধ · ${safe(entry.doctor?.name || 'চিকিৎসক')}</small></span><span class="pill">Finalized</span></summary><div class="rx-treatment-body">${editing ? finalizedEditorHtml(entry, meds) : `${medRows || '<p class="tiny muted">এই চিকিৎসায় শুধু পরামর্শ/Follow-up আছে।</p>'}${entry.advice ? `<p class="rx-entry-note"><b>পরামর্শ:</b> ${safe(entry.advice)}</p>` : ''}${entry.followUp ? `<p class="rx-entry-note"><b>Follow-up:</b> ${safe(entry.followUp)}</p>` : ''}<div class="rx-entry-actions"><button class="button button-small button-line" data-action="editFinalCorrection" data-id="${safe(entry.id)}">✎ Edit / সংশোধন</button><button class="button button-small button-danger" data-action="deleteTreatmentEntry" data-id="${safe(entry.id)}">Delete → Trash</button></div>`}</div></details>`;
        }).join('');
        const trashHtml = trash.length ? `<details class="card soft"><summary>Prescription Trash · ${bn(trash.length)}টি</summary>${trash.map(e => `<div class="history-item"><div><strong>${safe(displayDate(e.date || e.finalizedAt))}</strong><small>${bn(treatmentMeds(e).length)}টি ওষুধ · Trash-এ: ${safe(displayDate(e.deletedAt))}</small></div><button class="button button-small button-line" data-action="restoreTreatmentEntry" data-id="${safe(e.id)}">Restore</button></div>`).join('')}</details>` : '';
        return `<section class="card soft rx-treatment-history"><div class="section-title">চিকিৎসার রেকর্ড · ${bn(live.length)}টি</div>${rows}${trashHtml}</section>`;
    }
    const cleanOnlineLabels = { duration: 'স্থায়িত্ব', location: 'অবস্থান', sensation: 'অনুভূতি', extension: 'ছড়িয়ে যাওয়া', aggravation: 'কীসে বাড়ে', amelioration: 'কীসে কমে', concomitant: 'সহযোগী লক্ষণ', general: 'সাধারণ লক্ষণ', mental: 'মানসিক লক্ষণ', history: 'ইতিহাস', other: 'অন্যান্য লক্ষণ' };
    function importOnlineCase(r) { const p = r.payload, patientId = 'ONLINE-' + r.id; if (window.RogilipiMaster.get(patientId))
        return false; if (p.version === 'shared-case-v1') {
        const snapshot = { ...p.snapshot, id: r.id, patient: { ...p.snapshot.patient, patientId, visitDate: p.snapshot.patient.visitDate || r.created_at.slice(0, 10) } };
        window.RogilipiMaster.submit({ patientId, snapshot, labels: p.labels });
        return true;
    } const complaint = 'remote'; const fields = {}, physical = {}, mental = {}, questionLabels = {}; for (const [k, v] of Object.entries(p.fields)) {
        if (!v)
            continue;
        if (k === 'general') {
            physical.generalNote = v;
            questionLabels['physical:generalNote'] = cleanOnlineLabels[k];
        }
        else if (['mental', 'history'].includes(k)) {
            mental[k] = v;
            questionLabels['mental:' + k] = cleanOnlineLabels[k];
        }
        else {
            const target = ({ location: 'place', sensation: 'feeling', aggravation: 'worsePopular', amelioration: 'betterPopular', concomitant: 'associated', extension: 'radiates', other: 'ownWords' })[k] || k;
            fields[target] = v;
            questionLabels[complaint + ':' + target] = cleanOnlineLabels[k] || k;
        }
    } for (const [i, a] of p.answers.entries()) {
        fields['question:' + i] = a.answer;
        questionLabels[complaint + ':question:' + i] = a.question;
    } const patient = { ...p.patient, patientId, opening: p.complaint, visitDate: r.created_at.slice(0, 10) }; window.RogilipiMaster.submit({ patientId, snapshot: { id: r.id, patient, selected: [complaint], customConditions: { remote: p.complaint }, complaints: { remote: fields }, physical, mental, menstrual: {}, files: [] }, labels: { selected: [p.complaint], questions: questionLabels } }); return true; }
    function onlineInboxHtml() { return `<details class="rl-online-inbox" ${onlineInbox.busy || onlineInbox.status || onlineInbox.rows.length ? 'open' : ''}><summary>অনলাইনে জমা দেওয়া কেস</summary><div class="rl-inline-entry"><input id="rlOnlineQuery" type="search" maxlength="100" value="${safe(onlineInbox.q)}" placeholder="অনলাইন কেস খুঁজুন"><button data-action="cleanOnlineLoad" ${onlineInbox.busy ? 'disabled' : ''}>খুঁজুন / রিফ্রেশ</button></div><p class="tiny muted" role="status">${safe(onlineInbox.status || 'অনলাইন কেস দেখতে রিফ্রেশ করুন।')}</p><div class="v6-inbox-scroll" style="max-height:320px;overflow:auto">${onlineInbox.rows.map((r, i) => { const id = 'ONLINE-' + r.id, imported = window.RogilipiMaster?.get(id); return `<div class="v9-inbox-item"><div><strong>${safe(r.payload?.patient?.name || r.payload?.snapshot?.patient?.name || 'রোগী')}</strong><small>${safe(r.payload?.complaint || (r.payload?.labels?.selected || []).join(', '))} · ${safe(displayDate(r.created_at))}</small></div><button type="button" class="button button-small button-line" data-action="cleanOnlineOpen" data-index="${i}">${imported ? 'খুলুন' : 'যুক্ত করে খুলুন'}</button></div>`; }).join('')}</div><div class="action-row"><button data-action="cleanOnlinePrev" ${onlineInbox.busy || !onlineInbox.page ? 'disabled' : ''}>আগের ২০</button><button data-action="cleanOnlineNext" ${onlineInbox.busy || !onlineInbox.more ? 'disabled' : ''}>পরের ২০</button><a href="/admin/">Online Inbox</a></div><small>অনলাইনের কেস স্থানীয়ভাবে যুক্ত করে সম্পাদনা করুন। সার্ভারের মূল জমা অপরিবর্তিত থাকে।</small></details>`; }
    async function loadCleanOnline(page = 0, q = '') { const epoch = ++onlineInbox.epoch; onlineInbox = { ...onlineInbox, busy: true, status: 'লোড হচ্ছে…', rows: [], q, page, more: false }; renderRx(); try {
        const r = await fetch('/api/cases-page?' + new URLSearchParams({ page: String(page), q }), { cache: 'no-store', credentials: 'same-origin' });
        if (epoch !== onlineInbox.epoch)
            return;
        if (r.status === 403 || r.status === 401)
            throw Error('অনলাইন কেসের জন্য চিকিৎসকের লগইন প্রয়োজন।');
        const data = await r.json();
        if (!r.ok || !Array.isArray(data.rows))
            throw Error('অনলাইন কেস লোড হয়নি।');
        onlineInbox = { ...onlineInbox, rows: data.rows, more: data.hasNext === true, status: bn(data.rows.length) + 'টি অনলাইন কেস' };
    }
    catch (e) {
        if (epoch === onlineInbox.epoch)
            onlineInbox.status = String(e.message || 'সংযোগ নেই');
    }
    finally {
        if (epoch === onlineInbox.epoch) {
            onlineInbox.busy = false;
            if (rxWorkspaceOpen === 'inbox')
                renderRx();
        }
    } }
    function quickInboxHtml() {
        const all = window.RogilipiMaster?.list() || [], q = rxQuickQuery.trim();
        const status = r => { const rx = state.caseWorking?.patientId === r.id ? state : savedRecords.find(x => x.caseWorking?.patientId === r.id); return rx && (rx.medicines.some(m => !m.entrySaved && (m.name || combinedRule(m))) || rx.advice || rx.followUp) ? 'draft' : r.inbox === 'completed' ? 'completed' : r.inbox === 'new' ? 'new' : 'review'; };
        const rows = all.filter(r => (rxQuickFilter === 'all' || status(r) === rxQuickFilter) && (!q || (smartSearch?.matchPatient(q, r.patient, r.id) || smartSearch?.searchMatch(q, r.labels?.selected || []))));
        const pages = Math.max(1, Math.ceil(rows.length / 20));
        rxQuickPage = Math.min(rxQuickPage, pages - 1);
        const items = rows.slice(rxQuickPage * 20, rxQuickPage * 20 + 20), names = { new: 'নতুন', review: 'পর্যালোচিত', draft: 'অসমাপ্ত', completed: 'সম্পন্ন' };
        return `<details class="rx-main-accordion" name="rx-v6-workspace" data-v6-panel="inbox" ${rxWorkspaceOpen === 'inbox' ? 'open' : ''}><summary><strong>জমা দেওয়া Case Taking · ${bn(all.length)}টি</strong><small>${bn(all.filter(r => status(r) === 'new').length)} নতুন</small></summary><div class="rx-main-body">${onlineInboxHtml()}<div class="rl-inline-entry"><input id="v6QuickQuery" type="search" value="${safe(rxQuickQuery)}" placeholder="নাম / মোবাইল / রোগ" aria-label="কেস খুঁজুন"><button type="button" data-action="v6QuickSearch">খুঁজুন</button></div><select id="rlInboxFilter" aria-label="কেস ফিল্টার">${Object.entries({ all: 'সব', ...names }).map(([k, v]) => `<option value="${k}" ${rxQuickFilter === k ? 'selected' : ''}>${v}</option>`).join('')}</select><p class="tiny muted">${bn(rows.length)}টি মিলেছে · প্রতি পৃষ্ঠায় ২০টি</p><div class="v6-inbox-scroll" style="max-height:320px;overflow:auto" tabindex="0">${items.map(r => `<div class="v9-inbox-item"><button type="button" class="rl-inbox-select" data-action="v6QuickOpen" data-id="${safe(r.id)}"><strong>${safe(r.patient?.name || r.id)} · ${names[status(r)]}</strong><small>${safe([r.patient?.age, r.patient?.gender, r.patient?.phone].filter(Boolean).join(' · '))}</small><small>${safe((r.labels?.selected || []).join(', '))} · ${safe(displayDate(r.current?.patient?.visitDate || r.updatedAt))}</small></button></div>`).join('') || '<p>কেস পাওয়া যায়নি।</p>'}</div><div class="action-row"><button type="button" class="button button-small button-line" data-action="v6QuickPrev" ${rxQuickPage === 0 ? 'disabled' : ''}>আগের ২০</button><small>${bn(rxQuickPage + 1)} / ${bn(pages)}</small><button type="button" class="button button-small button-line" data-action="v6QuickNext" ${rxQuickPage + 1 >= pages ? 'disabled' : ''}>পরের ২০</button></div></div></details>`;
    }
    const aiReportProviders = ['ChatGPT', 'Gemini', 'Claude', 'Grok'];
    let aiReportView = { key: '', rows: [] };
    let aiReportBusy = false;
    let aiReportEpoch = 0;
    function aiReportScope() { const patient = String(state.caseWorking?.patientId || ''); return patient && state.id && currentMaster() ? `rogilipi_ai_reports_v1:${encodeURIComponent(patient)}:${encodeURIComponent(state.id)}` : ''; }
    function aiReportRows() { const key = aiReportScope(); if (aiReportView.key !== key)
        aiReportView = { key: '', rows: [] }; return aiReportView.rows; }
    function aiReportPanelHtml(compare = false) {
        const rows = aiReportRows(), key = aiReportScope();
        const disabled = !key || !window.RogilipiRxView?.encryptRxBackup ? 'disabled' : '';
        const controls = `<div class="action-row"><button type="button" class="button button-line" data-action="aiReportUnlock" ${disabled}>রিপোর্ট খুলুন</button><button type="button" class="button button-line" data-action="aiReportLock">লক করুন</button></div>`;
        const list = rows.filter(r => !r.deletedAt).map(r => `<article><strong>${safe(r.provider)} · ${safe(new Date(r.createdAt).toLocaleString('bn-BD'))}</strong><small class="muted">কেস সংস্করণ: ${safe(r.caseVersion || 'অজানা')}</small><pre>${safe(r.text)}</pre>${compare ? '' : `<button type="button" class="button button-small button-line" data-action="aiReportTrash" data-id="${safe(r.id)}">Trash-এ পাঠান</button>`}</article>`).join('');
        const trash = rows.filter(r => r.deletedAt);
        return `<p class="tiny muted">নিজের ডিভাইসে পাসফ্রেজ দিয়ে এনক্রিপ্টেড সংরক্ষণ। AI-এর উত্তর কপি করে দিন; স্বয়ংক্রিয় চিকিৎসা নির্বাচন নয়। পাসফ্রেজ হারালে রিপোর্ট খোলা যাবে না।</p>${controls}${!compare ? `<label class="field">AI উৎস<select id="rlAiReportProvider">${aiReportProviders.map(p => `<option>${p}</option>`).join('')}</select></label><label class="field">AI থেকে পাওয়া পরিচয়বিহীন রিপোর্ট<textarea id="rlAiReportText" rows="5" maxlength="50000" placeholder="এখানে AI রিপোর্ট পেস্ট করুন"></textarea></label><button type="button" class="button button-green" data-action="aiReportSave" ${disabled}>এনক্রিপ্টেড রিপোর্ট সংরক্ষণ</button>` : ''}<div class="rl-ai-report-list ${compare ? 'rl-ai-comparison' : ''}">${list || '<p class="tiny muted">সংরক্ষিত রিপোর্ট খুলে দেখুন।</p>'}</div>${!compare && trash.length ? `<details><summary>AI রিপোর্ট Trash · ${bn(trash.length)}টি</summary>${trash.map(r => `<div><span>${safe(r.provider)} · ${safe(r.createdAt)}</span><button type="button" class="button button-small button-line" data-action="aiReportRestore" data-id="${safe(r.id)}">Restore</button></div>`).join('')}</details>` : ''}`;
    }
    async function aiReportAction(action, id) {
        if (action === 'aiReportLock') {
            aiReportEpoch++;
            aiReportView = { key: '', rows: [] };
            renderRx();
            return;
        }
        if (aiReportBusy)
            return;
        const key = aiReportScope(), helper = window.RogilipiRxView;
        if (!key || !helper?.encryptRxBackup) {
            toast('প্রথমে রোগীর কেস খুলুন; নিরাপদ রিপোর্ট মডিউল প্রয়োজন।');
            return;
        }
        const provider = $('rlAiReportProvider')?.value, text = $('rlAiReportText')?.value?.trim();
        if (action === 'aiReportSave' && (!aiReportProviders.includes(provider) || !text || text.length > 50000)) {
            toast('AI উৎস ও রিপোর্ট লিখুন (সর্বোচ্চ ৫০,০০০ অক্ষর)।');
            return;
        }
        if (action === 'aiReportTrash' && !confirm('শুধু এই AI রিপোর্ট Trash-এ যাবে। মূল কেস ও প্রেসক্রিপশন অপরিবর্তিত থাকবে। নিশ্চিত?'))
            return;
        const epoch = aiReportEpoch;
        aiReportBusy = true;
        try {
            const before = localStorage.getItem(key);
            if (!before && action !== 'aiReportSave') {
                toast('সংরক্ষিত AI রিপোর্ট নেই।');
                return;
            }
            const pass = await backupPassphrase(!before, 'AI রিপোর্ট');
            if (!pass || aiReportScope() !== key || epoch !== aiReportEpoch || document.hidden)
                return;
            const archive = before ? await helper.decryptRxBackup(JSON.parse(before), pass) : { format: 'rl-ai-report-v1', scope: key, rows: [] };
            if (archive?.format !== 'rl-ai-report-v1' || archive.scope !== key || !Array.isArray(archive.rows) || archive.rows.length > 40 || archive.rows.some(r => !r || typeof r.id !== 'string' || !aiReportProviders.includes(r.provider) || typeof r.text !== 'string' || r.text.length > 50000 || typeof r.createdAt !== 'string' || typeof r.deletedAt !== 'string') || new Set(archive.rows.map(r => r.id)).size !== archive.rows.length)
                throw Error('এই রোগীর রিপোর্টের সঙ্গে মিল নেই।');
            const rows = archive.rows;
            if (action === 'aiReportSave') {
                if (rows.length >= 40)
                    throw Error('এই রেকর্ডে ৪০টি রিপোর্টের সীমা পূর্ণ হয়েছে।');
                rows.push({ id: uid(), provider, text, createdAt: new Date().toISOString(), caseVersion: String(currentMaster()?.updatedAt || ''), deletedAt: '' });
            }
            if (action === 'aiReportTrash' || action === 'aiReportRestore') {
                const row = rows.find(r => r.id === id);
                if (!row)
                    throw Error('রিপোর্ট পাওয়া যায়নি।');
                row.deletedAt = action === 'aiReportTrash' ? new Date().toISOString() : '';
            }
            if (action !== 'aiReportUnlock') {
                const sealed = await helper.encryptRxBackup(archive, pass);
                if (aiReportScope() !== key || epoch !== aiReportEpoch || document.hidden || localStorage.getItem(key) !== before)
                    throw Error('কেস বা রিপোর্ট পরিবর্তিত হয়েছে। আবার চেষ্টা করুন।');
                localStorage.setItem(key, JSON.stringify(sealed));
            }
            if (aiReportScope() !== key || epoch !== aiReportEpoch || document.hidden)
                return;
            aiReportView = { key, rows };
            renderRx();
            toast(action === 'aiReportUnlock' ? 'রিপোর্ট খোলা হয়েছে।' : 'AI রিপোর্ট আপডেট হয়েছে।');
        }
        catch (err) {
            toast('AI রিপোর্ট: ' + String(err.message || err));
        }
        finally {
            aiReportBusy = false;
        }
    }
    function ruleText(r) { return typeof r.cleanText === 'string' ? r.cleanText : combinedRule({ ...r.values, type: r.type }); }
    function quickRuleMenu(kind, medId = '') {
        const list = kind === 'medicine' ? rules : quickAdvice;
        return `<details class="rl-inline-rules"><summary aria-label="সংরক্ষিত নিয়ম">⌄</summary><div class="rl-rule-pop"><input type="search" placeholder="নিয়ম খুঁজুন" data-quick-rule-search aria-label="নিয়ম খুঁজুন">${list.length ? list.map(r => `<div class="rl-rule-row"><button type="button" class="rl-rule-use" data-action="cleanApplyRule" data-kind="${kind}" data-med="${safe(medId)}" data-id="${safe(r.id)}">${safe(kind === 'medicine' ? ruleText(r) : r.text)}</button><button type="button" data-action="cleanEditRule" data-kind="${kind}" data-id="${safe(r.id)}" aria-label="Edit">✎</button><button type="button" data-action="cleanDeleteRule" data-kind="${kind}" data-id="${safe(r.id)}" aria-label="Delete">×</button></div>`).join('') : '<p>কোনো নিয়ম সেভ হয়নি।</p>'}</div></details>`;
    }
    function cleanMedHtml(m, i) { return `<section class="rl-clean-med"><div class="rl-clean-med-head"><small>${bn(i + 1)}</small><button type="button" class="rx-small-icon rx-small-delete" data-action="removeMed" data-id="${safe(m.id)}" aria-label="ওষুধ সরান">×</button></div><div class="medicine-search"><input data-med-field="name" data-med-id="${safe(m.id)}" value="${safe(m.name)}" placeholder="ওষুধের নাম লিখুন বা খুঁজুন" aria-label="ওষুধের নাম" autocomplete="off" aria-expanded="false"><div class="remedy-results" role="listbox" hidden></div></div><label class="field">পটেন্সি, মাত্রা, কতবার, কতদিন</label><div class="rl-inline-entry"><textarea rows="2" data-med-field="cleanRule" data-med-id="${safe(m.id)}" placeholder="একসঙ্গে লিখুন…" aria-label="পটেন্সি, মাত্রা, কতবার, কতদিন">${safe(combinedRule(m))}</textarea><button type="button" data-action="cleanSaveRule" data-kind="medicine" data-id="${safe(m.id)}" aria-label="নিয়ম সংরক্ষণ" title="নিয়ম সংরক্ষণ">▣</button>${quickRuleMenu('medicine', m.id)}</div></section>`; }
    function cleanOutputActions() { return `<div class="rl-clean-bottom"><button class="button button-green" data-action="smartView" ${state.caseWorking ? '' : 'disabled'}>◉ View</button></div>`; }
    function renderRx() {
        const root = $('rxTab');
        if (!draftMeds().length) {
            const m = blankMed('pill');
            m.cleanRule = '';
            state.medicines.push(m);
        }
        const fresh = draftMeds();
        rxMarkup(root, `<button type="button" class="button button-line rl-existing-search" data-action="smartSearch">⌕ রোগী খুঁজুন</button>${quickInboxHtml()}
   ${prescriptionCasePanelHtml()}
   <details class="rx-main-accordion" name="rx-v6-workspace" data-v6-panel="ai" ${rxWorkspaceOpen === 'ai' ? 'open' : ''}><summary><strong>AI Analysis</strong></summary><div class="rx-main-body"><div class="action-row">${[['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['claude', 'Claude'], ['grok', 'Grok']].map(([key, name]) => `<button type="button" class="button button-line" data-action="smartAI" data-provider="${key}" ${currentMaster() ? '' : 'disabled'}>${name}</button>`).join('')}</div><small>রোগীর সম্মতি ও পরিচয়বিহীন তথ্য প্রয়োজন। ইন্টারনেট সংযোগে বাইরের AI খুলুন।</small></div></details>
   <details class="rx-main-accordion" name="rx-v6-workspace" data-v6-panel="history" ${rxWorkspaceOpen === 'history' ? 'open' : ''}><summary><strong>Patient History & Follow-up</strong></summary><div class="rx-main-body">${treatmentHistoryHtml()}</div></details>
   ${patientIdentityHtml()}
   <section class="card rl-clean-editor"><div class="section-title">Rx · প্রেসক্রিপশন লিখুন</div>${fresh.map(cleanMedHtml).join('')}
   <button type="button" class="rx-smart-add button button-line" data-action="cleanAddMed">＋ আরও ওষুধ যোগ করুন</button>
   <div class="rl-clean-advice"><div class="rl-inline-entry"><strong>সেবনবিধি ও পরামর্শ</strong><button type="button" data-action="cleanSaveRule" data-kind="advice" aria-label="পরামর্শ সংরক্ষণ">▣</button>${quickRuleMenu('advice')}</div><textarea rows="3" data-rx-field="advice" placeholder="একসঙ্গে লিখুন…">${safe(state.advice)}</textarea><input data-rx-field="followUp" value="${safe(state.followUp)}" placeholder="পরবর্তী সাক্ষাৎ (ঐচ্ছিক)" aria-label="পরবর্তী সাক্ষাৎ"></div>
   <label class="field" ${(profile.chambers || []).length ? '' : 'hidden'}>চেম্বার<select id="rlChamberChoice"><option value="">${safe(profile.chamber || 'প্রধান চেম্বার')}</option>${(profile.chambers || []).map(c => `<option value="${safe(c.id)}" ${state.chamberId === c.id ? 'selected' : ''}>${safe(c.chamber)}</option>`).join('')}</select></label>
   <div class="footer-editor rx-smart-sticky-actions"><div class="action-row"><button class="button button-gold" data-action="finalize">প্রেসক্রিপশন চূড়ান্ত করুন</button>${cleanOutputActions()}</div></div></section>

`);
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
                (smartSearch?.searchMatch(recordFilter, [r.rx?.id, ...(r.master?.labels?.selected || []), r.rx?.caseWorking?.complaints]) ?? false);
        }).sort((a, b) => patientSort === 'oldest' ? String(a.latest).localeCompare(String(b.latest)) : String(b.latest).localeCompare(String(a.latest)));
        const view = smartSearch.page(filtered, patientPage);
        patientPage = view.index;
        if (window.RogilipiRxView?.history) {
            window.RogilipiRxView.history($('historyTab'), { totalPatients: bn(merged.size), inboxHtml: v9InboxHtml(masters), open: patientSearchOpen, filter: recordFilter, status: patientStatusFilter, sort: patientSort, total: bn(view.total), rows: view.items.map(r => ({ key: r.key, name: String(r.name || r.key), short: smartAlias(r.key), age: String(r.patient?.age || 'বয়স নেই'), phone: String(r.patient?.phone || 'মোবাইল নেই'), address: String(r.patient?.address || 'ঠিকানা নেই'), completed: r.completed, date: displayDate(r.latest), medicineCount: r.rx ? bn(activeMeds(r.rx).length) : null, action: r.rx ? 'loadRecord' : 'v9OpenInbox', id: String(r.rx?.id || r.key) })), pagerHtml: searchPager('patient', view), deleted: deletedRecords.map(r => ({ id: String(r.id), title: patientTitle(r) })) });
            return;
        }
        rxMarkup($('historyTab'), `<button class="button button-line" data-tab="rx">← প্রেসক্রিপশনে ফিরুন</button><div class="pane-head"><div><h2>রোগী খুঁজুন</h2><p>একজন রোগীর একটি স্থায়ী Prescription Page; সব তারিখের চিকিৎসা একই রেকর্ডে থাকবে।</p></div><span class="pill">${bn(merged.size)} জন রোগী</span></div>
 ${v9InboxHtml(masters)}
 <details class="card soft v10-search-accordion" id="patientSearchAccordion" ${patientSearchOpen ? 'open' : ''}><summary>⌕ রোগী খুঁজুন — নাম / Smart ID / পুরোনো ID / মোবাইল</summary><div class="v10-search-body"><label class="field">সব রোগীর রেকর্ডে খুঁজুন<input id="historySearch" type="search" value="${safe(recordFilter)}" placeholder="নাম / ID / মোবাইল / ঠিকানা" autocomplete="off"></label><div class="v1024-filters"><label class="field">অবস্থা<select id="patientStatusFilter"><option value="all" ${patientStatusFilter === 'all' ? 'selected' : ''}>সব রোগী</option><option value="active" ${patientStatusFilter === 'active' ? 'selected' : ''}>চলমান</option><option value="completed" ${patientStatusFilter === 'completed' ? 'selected' : ''}>সম্পন্ন</option></select></label><label class="field">সাজান<select id="patientSort"><option value="newest" ${patientSort === 'newest' ? 'selected' : ''}>সর্বশেষ আগে</option><option value="oldest" ${patientSort === 'oldest' ? 'selected' : ''}>পুরোনো আগে</option></select></label></div><div class="action-row" style="margin-top:11px"><button class="button button-small button-line" data-action="exportBackup">↓ ব্যাকআপ</button><button class="button button-small button-line" data-action="importBackup">↑ ব্যাকআপ আনুন</button></div><small class="v1024-result-summary">মোট ${bn(view.total)} জন মিলেছে · প্রতি পৃষ্ঠায় সর্বোচ্চ ১০ জন</small><div class="history-list">${view.items.length ? view.items.map(r => { const short = smartAlias(r.key); return `<div class="history-item"><div><strong>${safe(r.name || r.key)}</strong><small>${short ? `<b class="v1024-short-id">${safe(short)}</b> · ` : ''}${safe(r.patient?.age || 'বয়স নেই')} · ${safe(r.patient?.phone || 'মোবাইল নেই')} · ${safe(r.patient?.address || 'ঠিকানা নেই')}</small><small>${r.completed ? '✓ Completed' : '● চলমান'} · সর্বশেষ ${safe(displayDate(r.latest))}${r.rx ? ` · ${bn(activeMeds(r.rx).length)}টি ওষুধ` : ''}</small></div><div class="history-actions">${short ? `<button data-action="copySmartId" data-id="${safe(short)}" aria-label="Smart ID কপি">⧉ ID কপি</button>` : ''}<button data-action="${r.rx ? 'loadRecord' : 'v9OpenInbox'}" data-id="${safe(r.rx?.id || r.key)}">খুলুন</button></div></div>`; }).join('') : '<div class="empty"><strong>কোনো রোগী পাওয়া যায়নি</strong><small>নাম, ID বা মোবাইল দিয়ে আবার খুঁজুন।</small></div>'}</div>${searchPager('patient', view)}</div></details>
 ${deletedRecords.length ? `<details class="card soft" style="margin-top:14px"><summary>Recycle Bin — ${bn(deletedRecords.length)}টি</summary><div class="history-list">${deletedRecords.map(r => `<div class="history-item"><strong>${safe(patientTitle(r))}</strong><button data-action="restoreRx" data-id="${safe(r.id)}">↶ ফিরিয়ে আনুন</button></div>`).join('')}</div></details>` : ''}`);
    }
    function renderPreview() {
        const pr = currentProfile();
        const p = state.caseWorking || blankCase();
        $('pvDoctor').textContent = pr.name || 'চিকিৎসকের নাম';
        $('pvDegree').textContent = [pr.degree, pr.designation].filter(Boolean).join(' · ');
        $('pvReg').textContent = pr.reg ? `রেজিঃ ${pr.reg}` : '';
        $('pvChamber').textContent = pr.chamber || 'হোমিওপ্যাথিক চেম্বার';
        $('pvAddress').textContent = pr.address || '';
        $('pvPhone').textContent = [pr.phone, pr.whatsapp ? 'WhatsApp: ' + pr.whatsapp : '', pr.hours].filter(Boolean).join(' · ');
        rxMarkup($('pvPatientRow'), prescriptionPatientRows(p));
        const complete = completeCaseHtml(currentMaster(), p);
        rxMarkup($('pvCase'), complete ? `<h3>সম্পূর্ণ রোগীলিপি — প্রশ্ন ও উত্তর</h3><div class="rx-clinical-complete">${complete}</div>` : '');
        const meds = activeMeds();
        if (window.RogilipiRxView)
            window.RogilipiRxView.medicines($('pvMedicine'), meds.map((m, i) => ({ serial: bn(m.serial || i + 1), name: [m.name, powerText(m)].filter(Boolean).join(' — ') || 'ওষুধের নাম লেখা হয়নি', type: medTypeLabel(m), dose: doseText(m), date: m.addedAt ? displayDate(m.addedAt) : '', draft: !m.entrySaved })));
        else
            $('pvMedicine').innerHTML = meds.length ? meds.map((m, i) => `<div class="rx-med"><span class="rx-med-num">${bn(m.serial || i + 1)}</span><div><div class="rx-med-name">${safe([m.name, powerText(m)].filter(Boolean).join(' — ') || 'ওষুধের নাম লেখা হয়নি')} <small style="font-weight:400;color:#748678">${medTypeLabel(m) ? '(' + safe(medTypeLabel(m)) + ')' : ''}</small></div><div class="rx-med-instruction">${safe(doseText(m))}${m.addedAt ? ' · তারিখ: ' + safe(displayDate(m.addedAt)) : ''}${!m.entrySaved ? ' · [নতুন খসড়া]' : ''}</div></div></div>`).join('') : '<div class="empty" style="padding:18px;font-size:11px">নতুন ওষুধ যুক্ত করলে এখানে দেখা যাবে।</div>';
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
        document.querySelector(`.tabbar [data-tab="${tab}"]`)?.classList.toggle('active', activeTab === tab);
    } }
    function v9InboxHtml(existing) {
        const all = existing || window.RogilipiMaster?.list() || [], trash = window.RogilipiMaster?.trashList() || [];
        const pending = all.filter(r => r.inbox !== 'completed'), completed = all.filter(r => r.inbox === 'completed');
        const newCount = pending.filter(r => r.inbox === 'new').length;
        const pages = Math.max(1, Math.ceil(pending.length / 20));
        inboxPage = Math.min(inboxPage, pages - 1);
        const activeView = { index: inboxPage, pages, total: pending.length, items: pending.slice(inboxPage * 20, inboxPage * 20 + 20) };
        const followCount = pending.filter(r => (r.visits || []).length > 1).length;
        const matching = completed.filter(r => (smartSearch?.matchPatient(archiveFilter, r.patient, r.id) ?? true) || smartSearch?.searchMatch(archiveFilter, r.labels?.selected || [])).sort((a, b) => archiveSort === 'oldest' ? String(a.updatedAt || '').localeCompare(String(b.updatedAt || '')) : String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
        const view = smartSearch.page(matching, archivePage);
        archivePage = view.index;
        const item = (r, done = false) => { const short = smartAlias(r.id); return `<div class="v9-inbox-item"><div><strong>${safe(r.patient?.name || r.id)}</strong><small>${short ? `<b class="v1024-short-id">${safe(short)}</b> · ` : ''}${safe(r.patient?.age || 'বয়স নেই')} · ${safe(r.patient?.phone || 'মোবাইল নেই')} · ${safe(r.patient?.address || 'ঠিকানা নেই')}</small><small>${safe(r.labels?.selected?.join(', ') || '')} · ${(r.visits || []).length}টি ভিজিট</small><span class="pill">${done ? 'Completed' : (r.visits || []).length > 1 ? 'Follow-up' : r.inbox === 'new' ? 'New Case' : 'Review / Draft'}</span></div><div class="v1024-inline-actions">${short ? `<button type="button" class="button button-small button-line" data-action="copySmartId" data-id="${safe(short)}" aria-label="Smart ID কপি">⧉ Copy</button>` : ''}<button type="button" class="button button-small ${!done && r.inbox === 'new' ? 'button-green' : 'button-line'}" data-action="v9OpenInbox" data-id="${safe(r.id)}">${done ? 'রোগীর রেকর্ড খুলুন' : 'কেস খুলুন'}</button>${done ? '' : `<button type="button" class="button button-small button-line" data-action="v9DeleteMaster" data-id="${safe(r.id)}" aria-label="কেস Recycle Bin-এ রাখুন">🗑</button>`}</div></div>`; };
        return `<section class="card v9-inbox"><div class="section-title">📥 Doctor Case Inbox · ${bn(pending.length)}টি সক্রিয়</div><a class="button button-small button-line" href="/admin/">অনলাইন জমা দেওয়া কেস খুলুন</a><p class="tiny muted">নতুন ${bn(newCount)} · Follow-up ${bn(followCount)} · Draft/Review ${bn(pending.length - newCount)}। এটি এই ব্রাউজারের Inbox; Cloud Sync নয়।</p><details id="v6ActiveInbox" ${inboxOpen ? 'open' : ''}><summary>জমা দেওয়া Case Taking · ${bn(pending.length)}টি</summary><div class="v6-inbox-scroll" style="max-height:320px;overflow:auto" tabindex="0">${activeView.items.map(r => item(r)).join('') || '<p class="tiny muted">সক্রিয় কেস নেই।</p>'}</div>${searchPager('inbox', activeView)}</details>
 <details class="v10-completed-archive v10-search-accordion" id="completedSearchAccordion" ${archiveSearchOpen ? 'open' : ''}><summary>✓ Completed Archive · ${bn(completed.length)}টি <span aria-hidden="true">⌕</span></summary><div class="v10-search-body"><label class="field">শুধু Completed Case খুঁজুন<input id="archiveSearch" type="search" value="${safe(archiveFilter)}" placeholder="নাম / Smart ID / পুরোনো ID / মোবাইল / ঠিকানা" autocomplete="off"></label><label class="field">সাজান<select id="archiveSort"><option value="newest" ${archiveSort === 'newest' ? 'selected' : ''}>সর্বশেষ আগে</option><option value="oldest" ${archiveSort === 'oldest' ? 'selected' : ''}>পুরোনো আগে</option></select></label><small class="v1024-result-summary">মোট ${bn(view.total)} জন মিলেছে · প্রতি পৃষ্ঠায় সর্বোচ্চ ১০ জন</small><div id="archiveResults">${view.items.map(r => item(r, true)).join('') || '<p class="tiny muted">কোনো সম্পন্ন Case পাওয়া যায়নি।</p>'}</div>${searchPager('archive', view)}</div></details>
 ${trash.length ? `<details><summary>🗑 রোগীলিপি Recycle Bin (${trash.length})</summary>${trash.map(r => `<div class="v9-inbox-item"><span>${safe(r.patient?.name || r.id)} · ${safe(r.id)}</span><button class="button button-small button-line" type="button" data-action="v9RestoreMaster" data-id="${safe(r.id)}">Restore</button><button type="button" class="button button-small button-line" data-action="permanentTrash" data-id="${safe(r.id)}">Permanent Delete</button></div>`).join('')}</details>` : ''}</section>`;
    }
    function openV9Inbox(id) {
        inboxOpen = false;
        const r = window.RogilipiMaster?.get(id);
        if (!r)
            return;
        const saved = savedRecords.find(x => x.caseWorking?.patientId === id);
        if (state.caseWorking?.patientId !== id && saved) {
            if ((state.caseWorking?.patientName || state.medicines.some(m => m.name)) && !upsertRecord(true))
                return;
            state = normRx(saved);
        }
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
        activeTab = 'rx';
        rxWorkspaceOpen = '';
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
        const fields = [['name', 'ওষুধের নাম'], ['cleanRule', 'পটেন্সি, মাত্রা, কতবার, কতদিন']];
        const legacyFields = [['type', 'ওষুধের ধরন'], ['name', 'ওষুধের নাম'], ['potency', 'Potency'], ['potencyOther', 'অন্য Potency'], ['qty', 'পরিমাণ'], ['qtyOther', 'অন্য পরিমাণ'], ['interval', 'LM Interval'], ['frequency', 'কতবার'], ['morning', 'সকাল'], ['noon', 'দুপুর'], ['night', 'রাত'], ['meal', 'খাবারের সঙ্গে'], ['method', 'সেবনের পদ্ধতি'], ['duration', 'Duration'], ['durationOther', 'অন্য Duration'], ['other', 'বিশেষ নির্দেশনা']];
        return `<div class="rx-final-correction"><p class="tiny muted">এখানে শুধু ভুল তথ্য সংশোধন করুন; নতুন চিকিৎসা হলে নতুন তারিখের এন্ট্রি তৈরি করুন।</p>${meds.map((m, i) => `<section class="rx-final-med-edit"><h4>${bn(i + 1)}. ${safe(m.name || 'ওষুধ')}</h4><div class="fields">${fields.map(([key, label]) => `<label class="field ${key === 'other' ? 'span2' : ''}">${label}${key === 'type' ? `<select data-final-med-id="${safe(m.id)}" data-final-med-field="type">${TYPES.map(t => `<option value="${t.id}" ${t.id === m.type ? 'selected' : ''}>${safe(t.name)}</option>`).join('')}</select>` : key === 'other' ? `<textarea data-final-med-id="${safe(m.id)}" data-final-med-field="${key}" rows="2">${safe(m[key] || '')}</textarea>` : `<input data-final-med-id="${safe(m.id)}" data-final-med-field="${key}" value="${safe(key === 'cleanRule' ? combinedRule(m) : m[key] || '')}">`}</label>`).join('')}</div></section>`).join('')}<div class="fields"><label class="field span2">এই চিকিৎসার পরামর্শ<textarea rows="2" data-final-entry-field="advice">${safe(entry.advice || '')}</textarea></label><label class="field span2">Follow-up<input data-final-entry-field="followUp" value="${safe(entry.followUp || '')}"></label></div><div class="action-row"><button type="button" class="button button-small button-green" data-action="saveFinalCorrection" data-id="${safe(entry.id)}">✓ সংশোধন সংরক্ষণ</button><button type="button" class="button button-small button-line" data-action="cancelFinalCorrection" data-id="${safe(entry.id)}">বাতিল</button></div></div>`;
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
        const prior = { at: new Date().toISOString(), doctor: profile.name || "Doctor", medicineSnapshots: clone(snapshots), advice: entry.advice || "", followUp: entry.followUp || "" };
        for (const field of form.querySelectorAll('[data-final-med-field]')) {
            const med = snapshots.find(m => m.id === field.dataset.finalMedId);
            if (!med)
                continue;
            const key = field.dataset.finalMedField;
            if (!['cleanRule', 'type', 'name', 'potency', 'potencyOther', 'qty', 'qtyOther', 'interval', 'frequency', 'morning', 'noon', 'night', 'meal', 'method', 'duration', 'durationOther', 'other'].includes(key))
                continue;
            med[key] = String(field.value || '').slice(0, key === 'other' || key === 'cleanRule' ? 2000 : 300);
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
        entry.corrections = [...(entry.corrections || []), prior];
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
        return; if (!confirm('এই তারিখের প্রেসক্রিপশন বাতিল করে Trash-এ রাখবেন? চিকিৎসার রেকর্ড পুনরুদ্ধার করা যাবে।'))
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
        const pending = draftMeds().filter(m => m.name.trim() || combinedRule(m).trim());
        if (!state.caseWorking?.patientName && !state.caseWorking?.patientId)
            return toast('প্রথমে রোগী নির্বাচন করুন।');
        if (pending.some(m => !m.name.trim() || !combinedRule(m).trim()))
            return toast('ওষুধের নাম ও সেবনের তথ্য সম্পূর্ণ করুন।');
        if (!pending.length && !state.advice.trim() && !state.followUp.trim())
            return toast('সংরক্ষণের জন্য নতুন তথ্য নেই।');
        const before = clone(state);
        const entry = window.RogilipiPrescriptionRecords.createEntry(state, clone(currentProfile()));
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
    function loadRecord(id) { if (state.id !== id && (state.caseWorking?.patientName || state.medicines.some(m => m.name)) && !upsertRecord(true))
        return; rxMedicineEditorId = null; rxMedicineMode = 'pill'; const found = savedRecords.find(r => r.id === id); if (!found)
        return; state = normRx(found); const master = currentMaster(); if (master) {
        const doc = state.caseWorking?.doctorNote || '';
        state.caseWorking = normCase({ ...window.RogilipiMaster.caseForRx(master), doctorNote: doc });
        state.caseOriginal = clone(state.caseWorking);
    } restoreRepertoryCandidateInbox(); editingCase = false; activeTab = 'rx'; persist(); renderAll(); editingMedId = null; toast('একই প্রেসক্রিপশন খোলা হয়েছে। নতুন ওষুধের ঘর খালি থাকবে।'); }
    function demoCase() { const caseData = normCase({ patientName: 'নমুনা রোগী', age: '৩৫ বছর', gender: 'মহিলা', patientId: 'DEMO-001', complaints: 'রোগীর প্রধান সমস্যার নমুনা বিবরণ', onset: 'সমস্যা শুরু ও স্থায়িত্বের নমুনা', location: 'সমস্যার স্থান ও ধরন', modalities: 'যে অবস্থায় সমস্যা বাড়ে বা কমে', concomitants: 'প্রধান সমস্যার সঙ্গে অন্য লক্ষণ', generals: 'ঘুম, ক্ষুধা ও তৃষ্ণার প্রাসঙ্গিক তথ্য', history: 'পূর্বের রোগের প্রয়োজনীয় ইতিহাস', tests: 'প্রযোজ্য পরীক্ষার সংক্ষিপ্ত তথ্য' }); state.caseOriginal = clone(caseData); state.caseWorking = clone(caseData); state.caseEditedAt = null; editingCase = false; persist(); renderCase(); renderPreview(); toast('পরীক্ষার জন্য নমুনা রোগিলিপি যুক্ত হয়েছে।'); }
    function importCase(data) { const items = Array.isArray(data) ? data : [data]; saveImportedCases(items.map(item => fromImportedCase(item, JSON.stringify(item, null, 2)))); }
    function modifyMed(id, action) { const pos = state.medicines.findIndex(m => m.id === id); if (pos < 0 || state.medicines[pos].entrySaved)
        return; if (action === 'removeMed') {
        if (!confirm('এই অসমাপ্ত ওষুধের সারিটি সরাবেন? অন্য তথ্য অক্ষত থাকবে।'))
            return;
        state.medicines.splice(pos, 1);
    }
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
        const recent = [...state.medicines.filter(m => m.id !== input.dataset.medId), ...savedRecords.flatMap(r => r.medicines || []).filter(m => m.id !== input.dataset.medId)].map(m => m.name).filter(Boolean).reverse();
        const names = [...new Set([...recent, ...REMEDIES])];
        const normalizeName = v => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const nq = normalizeName(query);
        const matches = names.filter(name => !nq || [name, ...(MEDICINE_ALIASES.get(name.toLowerCase()) || [])].some(v => normalizeName(v).includes(nq)));
        const matched = matches.slice(0, 100);
        const medId = input.dataset.medId;
        if (!matched.length) {
            menu.hidden = true;
            input.setAttribute('aria-expanded', 'false');
            return;
        }
        if (window.RogilipiRxView)
            window.RogilipiRxView.menu(menu, matched, favorites, medId, bn(matches.length), bn(REMEDIES.length));
        else
            menu.innerHTML = `<div class="remedy-count">${bn(matches.length)}টি মিলেছে · মোট ${bn(REMEDIES.length)}টি ওষুধ</div>${matched.length ? matched.map(name => `<button type="button" role="option" data-action="chooseMedicine" data-id="${safe(medId)}" data-name="${safe(name)}">${favorites.includes(name) ? '★ ' : ''}${safe(name)}</button>`).join('') : '<div class="remedy-empty">তালিকায় নেই—ওষুধের নাম নিজে লিখতে পারবেন।</div>'}`;
        menu.hidden = false;
        input.setAttribute('aria-expanded', 'true');
    }
    function validateInputChange(target) {
        if (target.hasAttribute('data-quick-rule-search')) {
            const q = target.value.toLowerCase();
            target.closest('.rl-rule-pop').querySelectorAll('.rl-rule-row').forEach(row => row.hidden = !row.textContent.toLowerCase().includes(q));
            return;
        }
        if (target.dataset.medField === 'cleanRule') {
            const med = state.medicines.find(m => m.id === target.dataset.medId && !m.entrySaved);
            if (med) {
                med.cleanRule = target.value;
                persist();
                renderPreview();
            }
            return;
        }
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
            document.querySelector('.rl-top-menu')?.removeAttribute('open');
            $('mainLayout').classList.remove('show-preview');
            renderTabs();
            return;
        }
        if (!action)
            return;
        if (action === 'smartSearch') {
            activeTab = 'history';
            patientSearchOpen = true;
            renderHistory();
            renderTabs();
            requestAnimationFrame(() => $('historySearch')?.focus());
            return;
        }
        if (action === 'smartHistory') {
            rxWorkspaceOpen = 'history';
            activeTab = 'rx';
            renderRx();
            renderTabs();
            return;
        }
        if (action === 'smartView') {
            smartViewDialog();
            return;
        }
        if (action === 'smartViewClose') {
            closeSmartView();
            return;
        }
        if (action === 'smartViewChoose') {
            smartViewChoose(btn.dataset.kind);
            return;
        }
        if (action === 'smartViewExport') {
            void smartViewExport(btn.dataset.kind);
            return;
        }
        if (action === 'smartDelete') {
            const pid = state.caseWorking?.patientId;
            if (!pid || !currentMaster())
                return toast('নির্বাচিত পূর্ণাঙ্গ কেস পাওয়া যায়নি।');
            showPermanentDelete(pid, false);
            return;
        }
        if (action === 'permanentTrash') {
            showPermanentDelete(id, true);
            return;
        }
        if (['cleanChamberAdd', 'cleanChamberEdit', 'cleanChamberDelete'].includes(action)) {
            const rows = Array.isArray(profile.chambers) ? profile.chambers : [], old = rows.find(c => c.id === id);
            let next;
            if (action === 'cleanChamberDelete') {
                if (!confirm('এই চেম্বার তালিকা থেকে বাদ দেবেন? পুরোনো রেকর্ড অপরিবর্তিত।'))
                    return;
                next = rows.filter(c => c.id !== id);
            }
            else {
                const chamber = prompt('চেম্বারের নাম', old?.chamber || '');
                if (!chamber?.trim())
                    return;
                const address = prompt('ঠিকানা', old?.address || '');
                if (address === null)
                    return;
                const phone = prompt('যোগাযোগ', old?.phone || '');
                if (phone === null)
                    return;
                const hours = prompt('রোগী দেখার সময়', old?.hours || '');
                if (hours === null)
                    return;
                const row = { id: old?.id || uid(), chamber: chamber.trim(), address, phone, hours };
                next = [...rows.filter(c => c.id !== row.id), row];
            }
            const updated = { ...profile, chambers: next };
            if (!write(K.profile, updated))
                return;
            profile = updated;
            renderProfile();
            renderRx();
            renderPreview();
            return;
        }
        if (action === 'cleanAddMed') {
            const m = blankMed('pill');
            m.cleanRule = '';
            m.serial = nextSerial();
            state.medicines.push(m);
            persist();
            renderRx();
            renderPreview();
            document.querySelector(`[data-med-id="${m.id}"][data-med-field="name"]`)?.focus();
            return;
        }
        if (['cleanSaveRule', 'cleanApplyRule', 'cleanEditRule', 'cleanDeleteRule'].includes(action)) {
            const medicine = btn.dataset.kind === 'medicine', list = medicine ? rules : quickAdvice, key = medicine ? K.rules : 'rogilipi_rx_clean_advice', r = list.find(x => x.id === id), text = x => medicine ? ruleText(x) : x.text;
            if (action === 'cleanSaveRule') {
                const m = state.medicines.find(x => x.id === id && !x.entrySaved);
                const value = String(medicine ? (m ? combinedRule(m) : '') : state.advice).trim();
                if (!value)
                    return toast('প্রথমে নিয়ম লিখুন।');
                if (list.some(x => text(x) === value))
                    return toast('এই নিয়ম আগে থেকেই সংরক্ষিত।');
                const row = medicine ? { id: uid(), type: 'universal', label: value, values: {}, cleanText: value } : { id: uid(), text: value };
                const next = [...list, row];
                if (!write(key, next))
                    return;
                if (medicine)
                    rules = next;
                else
                    quickAdvice = next;
            }
            if (action === 'cleanApplyRule' && r) {
                if (!confirm('বর্তমান রোগী ও ওষুধের জন্য নিয়মটি যাচাই করে ব্যবহার করবেন?'))
                    return;
                if (medicine) {
                    const m = state.medicines.find(x => x.id === btn.dataset.med && !x.entrySaved);
                    if (!m)
                        return;
                    m.cleanRule = text(r);
                }
                else
                    state.advice = text(r);
                persist();
            }
            if (action === 'cleanEditRule' && r) {
                const value = prompt('সংরক্ষিত নিয়ম সংশোধন করুন', text(r));
                if (value === null || !value.trim())
                    return;
                if (list.some(x => x.id !== id && text(x) === value.trim()))
                    return toast('একই নিয়ম আছে।');
                const next = list.map(x => x.id === id ? (medicine ? { ...x, cleanText: value.trim(), label: value.trim() } : { ...x, text: value.trim() }) : x);
                if (!write(key, next))
                    return;
                if (medicine)
                    rules = next;
                else
                    quickAdvice = next;
            }
            if (action === 'cleanDeleteRule' && r) {
                if (!confirm('শুধু সংরক্ষিত নিয়ম মুছবেন? পুরোনো প্রেসক্রিপশন অপরিবর্তিত।'))
                    return;
                const next = list.filter(x => x.id !== id);
                if (!write(key, next))
                    return;
                if (medicine)
                    rules = next;
                else
                    quickAdvice = next;
            }
            renderRx();
            renderPreview();
            toast('নিয়ম আপডেট হয়েছে।');
            return;
        }
        if (action === 'cleanHighlight') {
            const section = completeCaseSections()[Number(btn.dataset.index)], row = section?.rows[Number(btn.dataset.row)];
            if (!row || !state.caseWorking)
                return;
            const key = caseHighlightKey(section, row), marked = Array.isArray(state.caseHighlights) ? state.caseHighlights : [];
            state.caseHighlights = marked.includes(key) ? marked.filter(x => x !== key) : [...marked, key];
            persist();
            renderRx();
            return;
        }
        if (action === 'cleanOnlineLoad') {
            void loadCleanOnline(0, $('rlOnlineQuery')?.value?.trim() || '');
            return;
        }
        if (action === 'cleanOnlinePrev' || action === 'cleanOnlineNext') {
            void loadCleanOnline(Math.max(0, onlineInbox.page + (action === 'cleanOnlineNext' ? 1 : -1)), onlineInbox.q);
            return;
        }
        if (action === 'cleanOnlineOpen') {
            const row = onlineInbox.rows[Number(btn.dataset.index)];
            if (!row)
                return;
            try {
                const pid = 'ONLINE-' + row.id;
                if (!window.RogilipiMaster.get(pid))
                    importOnlineCase(row);
                rxWorkspaceOpen = '';
                openV9Inbox(pid);
                if (state.caseWorking?.patientId === pid) {
                    activeTab = 'rx';
                    renderTabs();
                }
            }
            catch (e) {
                toast('কেস খোলা যায়নি: ' + e.message);
            }
            return;
        }
        if (action === 'cleanInboxEdit') {
            openV9Inbox(id);
            if (state.caseWorking?.patientId === id && currentMaster()) {
                persist();
                window.location.assign('../case/?editPatient=' + encodeURIComponent(id));
            }
            return;
        }
        if (['aiReportUnlock', 'aiReportLock', 'aiReportSave', 'aiReportTrash', 'aiReportRestore'].includes(action)) {
            void aiReportAction(action, id);
            return;
        }
        if (action === 'smartAI' || action === 'geminiHandoff') {
            const record = currentMaster(), legacy = state.caseWorking || {};
            const provider = action === 'geminiHandoff' ? 'gemini' : btn.dataset.provider;
            if (!window.RogilipiRxView?.launchAI) {
                toast('AI পেজ লোড হয়নি। পেজ রিলোড করুন।');
                return;
            }
            window.RogilipiRxView.launchAI(provider, record, legacy, window.RogilipiClinicalDisplay?.sections(record, legacy) || []);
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
            if (preview) {
                document.querySelector('.preview-pane')?.scrollIntoView({ block: 'start' });
            }
            else {
                document.querySelector('.work-pane')?.scrollIntoView({ block: 'start' });
            }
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
            if (!upsertRecord(true))
                return;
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
            if (confirm('নির্বাচিত রোগীর প্রেসক্রিপশন যাচাই করে চূড়ান্ত করবেন?'))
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
        if (action === 'v6QuickSearch') {
            rxQuickQuery = $('v6QuickQuery')?.value || '';
            rxQuickPage = 0;
            rxWorkspaceOpen = 'inbox';
            renderRx();
            return;
        }
        if (action === 'v6QuickPrev' || action === 'v6QuickNext') {
            rxQuickPage = Math.max(0, rxQuickPage + (action === 'v6QuickNext' ? 1 : -1));
            rxWorkspaceOpen = 'inbox';
            renderRx();
            return;
        }
        if (action === 'v6QuickOpen') {
            rxWorkspaceOpen = '';
            openV9Inbox(id);
            if (state.caseWorking?.patientId === id) {
                activeTab = 'rx';
                renderTabs();
            }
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
                if (state.caseWorking?.patientId === id && !upsertRecord(true))
                    return;
                window.RogilipiMaster.deletePatient(id);
                if (state.caseWorking?.patientId === id) {
                    state = blankRx();
                    persist();
                }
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
            activeTab = 'rx';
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
        if (['patientPrev', 'patientNext', 'archivePrev', 'archiveNext', 'inboxPrev', 'inboxNext'].includes(action)) {
            if (action === 'inboxPrev') {
                inboxPage = Math.max(0, inboxPage - 1);
                inboxOpen = true;
            }
            if (action === 'inboxNext') {
                inboxPage++;
                inboxOpen = true;
            }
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
    function backupPassphrase(creating, kind = 'স্থানীয় ব্যাকআপ') { return new Promise(resolve => { const d = document.createElement('dialog'); d.className = 'dialog'; d.innerHTML = `<h2>${creating ? 'এনক্রিপ্টেড ' + kind : kind + ' খুলুন'}</h2><p>স্থানীয় ব্যাকআপে Master, Rx, Trash ও এনক্রিপ্টেড AI রিপোর্ট থাকে; IndexedDB ফাইল/অফলাইন Vault/Cloud থাকে না। Cloud বা অন্য ডিভাইসে নিজে থেকে সিঙ্ক হবে না। পাসফ্রেজ হারালে খোলা যাবে না।</p><form><label class="field">পাসফ্রেজ<input type="password" autocomplete="${creating ? 'new-password' : 'current-password'}" required minlength="12" maxlength="256"></label>${creating ? '<label class="field">আবার লিখুন<input type="password" autocomplete="new-password" required minlength="12" maxlength="256"></label>' : ''}<p role="status"></p><div class="action-row"><button type="submit" class="button button-green">${creating ? 'সংরক্ষণ' : 'খুলুন'}</button><button type="button" class="button button-line">বাতিল</button></div></form>`; document.body.append(d); const finish = value => { d.close(); d.remove(); resolve(value); }; d.addEventListener('cancel', e => { e.preventDefault(); finish(null); }); d.querySelector('button[type=button]').onclick = () => finish(null); d.querySelector('form').onsubmit = e => { e.preventDefault(); const values = [...d.querySelectorAll('input')].map(x => x.value); if (values[0].length < 12 || creating && values[0] !== values[1]) {
        d.querySelector('[role=status]').textContent = 'পাসফ্রেজ মিলিয়ে দিন; অন্তত ১২ অক্ষর।';
        return;
    } finish(values[0]); }; d.showModal(); }); }
    async function exportBackup() { try {
        if (!window.RogilipiRxView?.encryptRxBackup)
            throw Error('নিরাপদ ব্যাকআপ মডিউল প্রস্তুত নয়।');
        const pass = await backupPassphrase(true);
        if (!pass)
            return;
        const bundle = window.RogilipiRxView.captureLocalBackup(localStorage);
        const encrypted = await window.RogilipiRxView.encryptRxBackup(bundle, pass);
        const blob = new Blob([JSON.stringify(encrypted)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Rogilipi-Local-Encrypted-${today()}.json`;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 8000);
        toast('এনক্রিপ্টেড স্থানীয় ব্যাকআপ ডাউনলোড হচ্ছে। (IndexedDB/Cloud নয়)');
    }
    catch (err) {
        toast('ব্যাকআপ তৈরি হয়নি: ' + err.message);
    } }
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
    function datedPrescriptionGroups(rx = state) {
        const entries = (rx.treatmentEntries || []).filter(e => !e.deletedAt).slice().sort((a, b) => String(b.date || b.finalizedAt).localeCompare(String(a.date || a.finalizedAt)) || String(b.finalizedAt).localeCompare(String(a.finalizedAt)));
        const groups = entries.map((e, i) => ({ date: e.date || e.finalizedAt, title: (i === 0 ? 'সর্বশেষ সংরক্ষিত প্রেসক্রিপশন' : 'পূর্ববর্তী প্রেসক্রিপশন — চিকিৎসার ইতিহাস') + ' · ' + displayDate(e.date || e.finalizedAt), items: treatmentMeds(e, rx).filter(m => m.name).map(m => ({ name: [m.name, powerText(m)].filter(Boolean).join(' — '), directions: [doseText(m), medTypeLabel(m), m.treatmentStatus && m.treatmentStatus !== 'active' ? 'অবস্থা: ' + (window.RogilipiPrescriptionRecords.STATUSES[m.treatmentStatus] || m.treatmentStatus) : ''].filter(Boolean).join(' · ') })), advice: e.advice || '', followUp: e.followUp || '', doctor: e.doctor || null }));
        const known = new Set((rx.treatmentEntries || []).flatMap(e => e.medicineIds || []));
        for (const m of (rx.medicines || []).filter(m => m.entrySaved && !m.deleted && !m.treatmentEntryId && !known.has(m.id) && m.name)) {
            const date = m.addedAt || rx.date;
            let group = groups.find(g => g.legacy && g.date === date);
            if (!group) {
                group = { date, title: 'পূর্ববর্তী প্রেসক্রিপশন — চিকিৎসার ইতিহাস · ' + displayDate(date), items: [], advice: '', followUp: '', legacy: true };
                groups.push(group);
            }
            group.items.push({ name: [m.name, powerText(m)].filter(Boolean).join(' — '), directions: [doseText(m), medTypeLabel(m)].filter(Boolean).join(' · ') });
        }
        for (const v of (rx.visitHistory || [])) {
            if (!v.advice && !v.followUp)
                continue;
            groups.push({ date: v.at, title: 'পূর্ববর্তী পরামর্শ — ' + displayDate(v.at), items: [], advice: v.advice || '', followUp: v.followUp || '' });
        }
        groups.sort((a, b) => String(b.date).localeCompare(String(a.date)));
        const draft = (rx.medicines || []).filter(m => !m.entrySaved && !m.deleted && (m.name || combinedRule(m)));
        if (draft.length || rx.advice || rx.followUp)
            groups.unshift({ date: rx.date || today(), title: 'খসড়া — চূড়ান্ত নয় · ' + displayDate(rx.date || today()), draft: true, items: draft.map(m => ({ name: m.name || 'নাম লেখা হয়নি', directions: combinedRule(m) })), advice: rx.advice || '', followUp: rx.followUp || '' });
        return groups;
    }
    function pdfModel(kind = 'full') {
        const groups = datedPrescriptionGroups();
        return { doctor: currentProfile(), patient: clone(state.caseWorking || blankCase()), date: state.date, caseLines: [], caseSections: kind === 'patient' ? [] : completeCaseSections(), medicines: groups.map(g => ({ type: g.title, items: g.items.map((m, i) => ({ ...m, serial: i + 1 })), advice: g.advice, followUp: g.followUp, doctor: g.doctor })), advice: '', followUp: '', draft: groups.some(g => g.draft) };
    }
    function modelText(model) { const p = model.patient, dr = model.doctor; return [dr.name, dr.degree, dr.designation, dr.reg, 'নাম: ' + (p.patientName || '—') + ' · বয়স: ' + (p.age || '—'), p.gender ? 'লিঙ্গ: ' + p.gender : '', 'মোবাইল: ' + (p.phone || (p.contact || '').split(' · ')[0] || '—'), 'উচ্চতা: ' + (p.height || '—') + ' · ওজন: ' + (p.weight ? p.weight + ' কেজি' : '—'), 'ঠিকানা: ' + (p.address || '—'), ...model.caseSections.flatMap(g => [g.title, ...g.rows.map(r => r.label + ': ' + r.value)]), 'Rx', ...model.medicines.flatMap(g => [g.type, ...g.items.map(m => m.serial + '. ' + m.name + '\n' + m.directions), g.advice ? 'সেবনবিধি ও পরামর্শ: ' + g.advice : '', g.followUp ? 'পরবর্তী সাক্ষাৎ: ' + g.followUp : '', g.doctor?.name ? 'চিকিৎসক: ' + g.doctor.name : '']), 'চিকিৎসকের যাচাইকৃত নির্দেশনা অনুযায়ী চলুন।', dr.signature || dr.name, dr.chamber, dr.address, dr.phone, dr.whatsapp ? 'WhatsApp: ' + dr.whatsapp : '', dr.hours].filter(Boolean).join('\n'); }
    let smartViewModel = null, smartViewPatient = '', smartViewKind = 'full', smartExportBusy = false;
    function closeSmartView() { const d = $('rlSmartView'); if (d?.open)
        d.close(); d?.remove(); smartViewModel = null; smartViewPatient = ''; }
    function smartViewDialog() { if (!state.caseWorking)
        return; closeSmartView(); const d = document.createElement('dialog'); d.id = 'rlSmartView'; d.className = 'dialog rl-smart-view'; d.innerHTML = `<div class="dialog-head"><h2>View</h2><button class="close" data-action="smartViewClose" aria-label="ফিরুন">×</button></div><div class="rl-view-choices"><button class="button button-green" data-action="smartViewChoose" data-kind="full">সম্পূর্ণ Case Taking সহ Prescription</button><button class="button button-line" data-action="smartViewChoose" data-kind="patient">শুধু Prescription</button></div><button class="button button-line" data-action="smartViewClose">← প্রেসক্রিপশনে ফিরুন</button>`; document.body.append(d); d.addEventListener('cancel', e => { e.preventDefault(); closeSmartView(); }); d.showModal(); }
    function smartViewChoose(kind) { const d = $('rlSmartView'); if (!d || !state.caseWorking)
        return; smartViewKind = kind === 'patient' ? 'patient' : 'full'; smartViewModel = pdfModel(smartViewKind); smartViewPatient = state.id; const model = smartViewModel; d.innerHTML = `<div class="dialog-head"><h2>${smartViewKind === 'full' ? 'সম্পূর্ণ Case Taking সহ Prescription' : 'শুধু Prescription'}</h2><button class="close" data-action="smartViewClose" aria-label="ফিরুন">×</button></div><article class="rl-view-document" id="rlSmartPrint">${safe(modelText(model)).replace(/\n/g, '<br>')}</article>${model.draft ? '<p role="status">খসড়া রয়েছে — PDF, Print ও Share করার আগে চূড়ান্ত করুন।</p>' : ''}<div class="rl-view-actions">${['Copy', 'PDF', 'Print', 'Share'].map(a => `<button class="button button-line" data-action="smartViewExport" data-kind="${a}" ${model.draft ? 'disabled' : ''}>${a}</button>`).join('')}</div><button class="button button-line" data-action="smartViewClose">← প্রেসক্রিপশনে ফিরুন</button>`; }
    async function smartViewExport(action) { if (smartExportBusy || !smartViewModel || smartViewPatient !== state.id || smartViewModel.draft)
        return; const model = smartViewModel, kind = smartViewKind; if (action === 'Share' && !confirm('নির্বাচিত রোগীর এই ডকুমেন্ট শেয়ার করার অনুমতি আছে?'))
        return; smartExportBusy = true; try {
        if (action === 'Copy') {
            await copyPlainText(modelText(model));
        }
        else if (action === 'Print') {
            document.body.classList.add('rl-print-smart');
            try {
                window.print();
            }
            finally {
                document.body.classList.remove('rl-print-smart');
            }
        }
        else {
            const blob = await window.RxPdf.create(model);
            if (action === 'PDF')
                savePdfBlob(blob, kind);
            else {
                const file = new File([blob], downloadName(kind), { type: 'application/pdf' });
                if (navigator.share && navigator.canShare?.({ files: [file] }))
                    await navigator.share({ files: [file], title: 'রোগীলিপি Prescription' });
                else {
                    savePdfBlob(blob, kind);
                    toast('PDF ডাউনলোড হয়েছে; ফোন থেকে শেয়ার করুন।');
                }
            }
        }
        closeSmartView();
    }
    catch (e) {
        if (e.name !== 'AbortError')
            toast('Export সম্পন্ন হয়নি: ' + e.message);
    }
    finally {
        smartExportBusy = false;
    } }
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
    function plainMedicineText() { return latestPatientMeds().map((med, i) => `${bn(i + 1)}. ${med.name || 'ওষুধের নাম নেই'} ${powerText(med) || ''} ${medTypeLabel(med) ? '[' + medTypeLabel(med) + ']' : ''}\n${doseText(med)}`).join('\n\n'); }
    function plainPatientText() { return modelText(pdfModel('patient')); }
    function plainCaseText() { return window.RogilipiClinicalDisplay?.textSections(currentMaster(), state.caseWorking || blankCase()) || ''; }
    function plainPrescriptionText() { return modelText(pdfModel('full')); }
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
    function shareAppLink() { const url = 'https://rogilipi-prescription-studio-2026.fariyaakter406t.chatgpt.site'; const msg = `রোগীলিপি Rx Studio অ্যাপ দেখতে এই লিংক খুলুন:\n${url}\n(এটি অ্যাপের লিংক, কোনো নির্দিষ্ট রোগীর প্রেসক্রিপশন নয়।)`; const link = `https://wa.me/?text=${encodeURIComponent(msg)}`; window.open(link, '_blank', 'noopener,noreferrer'); }
    async function handleFile(input) { const file = input.files?.[0]; if (!file)
        return; try {
        if (file.size > 30_000_000)
            throw new Error('ফাইল অত্যন্ত বড়');
        let data = JSON.parse(await file.text());
        if (input.id === 'backupImport' && Object.keys(JSON.parse(localStorage.getItem('rogilipi_v6_purged_ids') || '{}')).length)
            throw Error('স্থায়ী ডিলেটের পর পুরোনো Backup Restore বন্ধ।');
        const wasEncrypted = data?.format === 'rogilipi-rx-encrypted-v1';
        if (input.id === 'backupImport' && wasEncrypted) {
            const pass = await backupPassphrase(false);
            if (!pass)
                return;
            data = await window.RogilipiRxView.decryptRxBackup(data, pass);
        }
        if (input.id === 'caseImport')
            importCase(data);
        else {
            if (data?.format === 'rogilipi-local-v1') {
                if (!wasEncrypted)
                    throw Error('নতুন স্থানীয় ব্যাকআপ অবশ্যই এনক্রিপ্টেড হতে হবে।');
                if (!confirm('খালি ব্রাউজারে স্থানীয় কেস, Rx, Trash ও এনক্রিপ্টেড AI রিপোর্ট পুনরুদ্ধার করবেন?'))
                    return;
                window.RogilipiRxView.restoreLocalBackup(localStorage, data);
                toast('স্থানীয় ব্যাকআপ পুনরুদ্ধার হয়েছে। পেজ আবার খুলুন।');
                location.reload();
                return;
            }
            if (!['rogilipi-rx-v2', 'rogilipi-rx-v3'].includes(data.format) || !Array.isArray(data.records))
                throw new Error('সঠিক ব্যাকআপ নয়');
            if (savedRecords.length || caseLibrary.length || state.caseWorking?.patientId || state.caseWorking?.patientName || state.medicines.length) {
                throw Error('বর্তমান Rx তথ্য রয়েছে। প্রতিস্থাপন বন্ধ রাখা হয়েছে; খালি পরীক্ষামূলক ব্রাউজার প্রোফাইলে Restore করুন।');
            }
            if (data.records.length > 1000)
                throw Error('এই পুরোনো Restore পথে ১০০০-এর বেশি Rx রেকর্ড সমর্থিত নয়; কোনো তথ্য কাটা হয়নি।');
            if (!confirm('খালি Rx তালিকায় ব্যাকআপ ফিরিয়ে আনবেন?'))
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
        if (window.RogilipiPermanentDelete?.tombstone(localStorage, incoming.caseData.patientId)) {
            sessionStorage.removeItem('rogilipi_v4_pending_case');
            return;
        }
        const latest = window.RogilipiMaster?.get(incoming.caseData.patientId);
        const fresh = normCase(latest ? window.RogilipiMaster.caseForRx(latest) : incoming.caseData);
        const saved = savedRecords.find(r => r.caseWorking?.patientId && r.caseWorking.patientId === fresh.patientId);
        const sameCurrent = state.caseWorking?.patientId === fresh.patientId;
        const filled = Boolean((state.caseWorking?.patientName || state.caseWorking?.patientId) || state.medicines.some(m => m.name || combinedRule(m)) || state.advice || state.followUp);
        if (filled && !sameCurrent && !saved) {
            if (!confirm('বর্তমান অন্য রোগীর ড্রাফট আছে। আগে সংরক্ষণ করে নতুন রোগীর কেস খুলবেন?'))
                return;
            if (!upsertRecord(true))
                return;
        }
        if (saved && !sameCurrent) {
            if (filled && !upsertRecord(true))
                return;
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
        if (incoming.mode === 'case-edit')
            rxWorkspaceOpen = 'case';
        persist();
        renderAll();
        sessionStorage.removeItem('rogilipi_v4_pending_case');
        if (location.hash === '#import-case')
            history.replaceState(null, '', location.pathname);
        toast(saved || sameCurrent ? 'আগের একই প্রেসক্রিপশনে নতুন রোগীলিপি যুক্ত হয়েছে।' : 'Doctor Inbox-এ নতুন রোগীলিপি এসেছে।');
    }
    function init() {
        addEventListener('storage', e => { if (e.key === 'rogilipi_v9_patient_master' && localStorage.getItem('rogilipi_v6_purged_ids') !== purgeEpoch)
            location.reload(); });
        document.addEventListener('visibilitychange', () => { if (document.hidden) {
            aiReportEpoch++;
            if (aiReportView.key) {
                aiReportView = { key: '', rows: [] };
                renderRx();
            }
        } });
        if (window.RogilipiRxView)
            window.RogilipiRxView.shell();
        else
            document.body.innerHTML = baseHtml();
        document.querySelector('.top-actions')?.insertAdjacentHTML('beforeend', '<details class="rl-top-menu"><summary aria-label="মেনু">⋮</summary><div class="rl-rule-pop"><button data-action="profile">ডা. তথ্য ও চেম্বার</button><button data-action="new">নতুন রোগী</button><button data-tab="history">রোগী খুঁজুন / Trash</button><button data-tab="case">রোগীলিপি / কেস</button><button data-tab="rx">প্রেসক্রিপশন লিখুন</button><a href="/offline-doctor/">অফলাইন চেম্বার</a><button data-action="uploadRxReport">রিপোর্ট আপলোড</button><button data-action="exportBackup">Backup</button><button data-action="importBackup">Restore Backup</button><a href="/admin/">Online Inbox / Logout</a></div></details>');
        const statusbar = document.querySelector('.statusbar');
        statusbar?.insertAdjacentHTML('beforeend', '<span id="rlConnectionStatus" class="tiny muted" role="status"></span>');
        const updateConnection = () => { const el = $('rlConnectionStatus'); if (el)
            el.textContent = navigator.onLine ? '● অনলাইন' : '○ অফলাইন'; };
        updateConnection();
        addEventListener('online', updateConnection);
        addEventListener('offline', updateConnection);
        document.querySelector('.preview-top')?.insertAdjacentHTML('afterbegin', '<button class="button button-line rl-preview-back" data-action="mobileEditor">← লিখুন</button>');
        restoreRepertoryCandidateInbox();
        renderAll();
        persist();
        document.addEventListener('toggle', e => {
            const part = e.target;
            if (part.matches?.('details[data-v6-panel]') && part.isConnected) {
                if (part.open) {
                    rxWorkspaceOpen = part.dataset.v6Panel;
                    for (const other of document.querySelectorAll('details[data-v6-panel]'))
                        if (other !== part && other.open)
                            other.open = false;
                }
                else if (rxWorkspaceOpen === part.dataset.v6Panel)
                    rxWorkspaceOpen = '';
            }
            if (part.id === 'patientSearchAccordion')
                patientSearchOpen = part.open;
            if (part.id === 'completedSearchAccordion')
                archiveSearchOpen = part.open;
            if (part.id === 'v6ActiveInbox')
                inboxOpen = part.open;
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
        document.addEventListener('keydown', e => { if (e.key === 'Escape')
            closeMedicineMenus(); });
        document.addEventListener('input', e => { validateInputChange(e.target); if (e.target.matches('input[data-med-field="name"]'))
            showMedicineMenu(e.target); });
        document.addEventListener('change', e => { const el = e.target; if (el.id === 'rlInboxFilter') {
            rxQuickFilter = el.value;
            rxQuickPage = 0;
            renderRx();
            return;
        } if (el.id === 'rlChamberChoice') {
            state.chamberId = el.value;
            persist();
            renderPreview();
            return;
        } if (el.id === 'patientStatusFilter') {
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

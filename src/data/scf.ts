import type { AccountingExample, ScfAccount } from '../types/domain';

export const SCF_CLASSES = [
  { num: 1, name: { fr: 'Comptes de capitaux', ar: 'حسابات رؤوس الأموال' } },
  { num: 2, name: { fr: 'Comptes d’immobilisations', ar: 'حسابات التثبيتات' } },
  { num: 3, name: { fr: 'Comptes de stocks et en-cours', ar: 'حسابات المخزونات والمنتجات قيد التنفيذ' } },
  { num: 4, name: { fr: 'Comptes de tiers', ar: 'حسابات الغير' } },
  { num: 5, name: { fr: 'Comptes financiers', ar: 'الحسابات المالية' } },
  { num: 6, name: { fr: 'Comptes de charges', ar: 'حسابات الأعباء' } },
  { num: 7, name: { fr: 'Comptes de produits', ar: 'حسابات المنتوجات' } },
] as const;

export const SCF_ACCOUNTS: ScfAccount[] = [
  { number: '101', classNum: 1, label: { fr: 'Capital émis ou capital social', ar: 'رأس المال الصادر أو الاجتماعي' }, normalBalance: 'credit', functioning: { fr: 'Crédité des apports des associés lors de la constitution ou augmentation de capital.', ar: 'يُدائن بمساهمات الشركاء عند التأسيس أو الزيادة في رأس المال.' } },
  { number: '106', classNum: 1, label: { fr: 'Réserves (légale, statutaire, facultative)', ar: 'الاحتياطيات (القانونية والاختيارية)' }, normalBalance: 'credit', functioning: { fr: 'Reçoit la part des bénéfices affectée en réserves (réserve légale : 5 % du résultat jusqu’à 10 % du capital).', ar: 'يستقبل جزءاً من الأرباح المخصصة للاحتياطيات (الاحتياطي القانوني 5%).' } },
  { number: '11', classNum: 1, label: { fr: 'Report à nouveau', ar: 'الترحيل من جديد' }, normalBalance: 'mixte', functioning: { fr: 'Solde des résultats antérieurs non encore affectés ou déficits reportés.', ar: 'رصيد النتائج السابقة غير الموزعة أو العجز المرحل.' } },
  { number: '12', classNum: 1, label: { fr: 'Résultat de l’exercice', ar: 'نتيجة السنة المالية' }, normalBalance: 'mixte', functioning: { fr: 'Créditeur en cas de bénéfice, débiteur en cas de perte.', ar: 'دائن في حالة الربح ومدين في حالة الخسارة.' } },
  { number: '153', classNum: 1, label: { fr: 'Provisions pour pensions et obligations similaires', ar: 'مؤونات المعاشات والالتزامات المماثلة' }, normalBalance: 'credit', functioning: { fr: 'Enregistre les engagements sociaux à long terme envers le personnel.', ar: 'يسجل الالتزامات الاجتماعية طويلة الأجل تجاه العمال.' } },
  { number: '164', classNum: 1, label: { fr: 'Emprunts auprès des établissements de crédit', ar: 'الاقتراضات لدى مؤسسات القرض' }, normalBalance: 'credit', functioning: { fr: 'Crédité lors du déblocage du prêt bancaire ; débité des remboursements en capital.', ar: 'يُدائن عند استلام القرض ويُمدين عند تسديد أصل القرض.' } },

  { number: '204', classNum: 2, label: { fr: 'Logiciels informatiques et assimilés', ar: 'برمجيات المعلوماتية وما شابهها' }, normalBalance: 'debit', functioning: { fr: 'Immobilisations incorporelles acquises ou créées pour un usage durable.', ar: 'تثبيتات معنوية مشتراة أو منتجة لاستخدام طويل.' } },
  { number: '211', classNum: 2, label: { fr: 'Terrains', ar: 'الأراضي' }, normalBalance: 'debit', functioning: { fr: 'Non amortissables sauf terrains de gisement.', ar: 'غير قابلة للاهتلاك إلا أراضي المناجم.' } },
  { number: '213', classNum: 2, label: { fr: 'Constructions', ar: 'البنايات' }, normalBalance: 'debit', functioning: { fr: 'Bâtiments industriels, commerciaux et administratifs.', ar: 'المباني الصناعية والتجارية والإدارية.' } },
  { number: '215', classNum: 2, label: { fr: 'Installations techniques, matériel et outillage', ar: 'المنشآت التقنية والمعدات والأدوات' }, normalBalance: 'debit', functioning: { fr: 'Équipements de production amortis selon leur durée d’utilité.', ar: 'معدات الإنتاج المهتلكة حسب مدة المنفعة.' } },
  { number: '218', classNum: 2, label: { fr: 'Autres immobilisations corporelles (matériel bureau, transport)', ar: 'تثبيتات عينية أخرى (معدات مكتب ونقل)' }, normalBalance: 'debit', functioning: { fr: 'Matériel informatique, mobilier, véhicules de société.', ar: 'أجهزة الإعلام الآلي، الأثاث، المركبات.' } },
  { number: '281', classNum: 2, label: { fr: 'Amortissements des immobilisations corporelles', ar: 'اهتلاك التثبيتات العينية' }, normalBalance: 'credit', functioning: { fr: 'Compte soustractif d’actif crédité en fin d’exercice par le débit du 681.', ar: 'حساب مخصوم من الأصول يُدائن مقابل حساب 681.' } },

  { number: '30', classNum: 3, label: { fr: 'Stocks de marchandises', ar: 'مخزونات البضائع' }, normalBalance: 'debit', functioning: { fr: 'Biens achetés pour être revendus en l’état.', ar: 'السلع المشتراة لإعادة بيعها على حالها.' } },
  { number: '31', classNum: 3, label: { fr: 'Matières premières et fournitures', ar: 'المواد الأولية واللوازم' }, normalBalance: 'debit', functioning: { fr: 'Éléments destinés à être incorporés dans le cycle de production.', ar: 'مواد مخصصة للدخول في عملية الإنتاج.' } },
  { number: '355', classNum: 3, label: { fr: 'Produits finis', ar: 'المنتجات المصنعة' }, normalBalance: 'debit', functioning: { fr: 'Produits ayant atteint le stade final de fabrication.', ar: 'المنتجات التي بلغت مرحلة التصنيع النهائية.' } },
  { number: '380', classNum: 3, label: { fr: 'Marchandises stockées (compte de transit achats)', ar: 'المشتريات المخزنة (بضائع)' }, normalBalance: 'debit', functioning: { fr: 'Débité à réception de la facture fournisseur ; soldé par 30 à l’entrée en stock.', ar: 'يُمدين عند الفاتورة ويُرصد بحساب 30 عند دخول المخزون.' } },
  { number: '390', classNum: 3, label: { fr: 'Pertes de valeur sur stocks de marchandises', ar: 'خسائر القيمة عن مخزونات البضائع' }, normalBalance: 'credit', functioning: { fr: 'Constate une dépréciation probable à la clôture.', ar: 'يثبت انخفاضاً محتملاً في قيمة المخزون.' } },

  { number: '401', classNum: 4, label: { fr: 'Fournisseurs de stocks et services', ar: 'موردو المخزونات والخدمات' }, normalBalance: 'credit', functioning: { fr: 'Dettes commerciales TTC envers les fournisseurs.', ar: 'الديون التجارية شامل الرسم تجاه الموردين.' } },
  { number: '404', classNum: 4, label: { fr: 'Fournisseurs d’immobilisations', ar: 'موردو التثبيتات' }, normalBalance: 'credit', functioning: { fr: 'Dettes résultant de l’acquisition d’actifs durables.', ar: 'الديون الناتجة عن اقتناء التثبيتات.' } },
  { number: '411', classNum: 4, label: { fr: 'Clients', ar: 'الزبائن' }, normalBalance: 'debit', functioning: { fr: 'Créances TTC sur les ventes et prestations à crédit.', ar: 'الحقوق شامل الرسم على المبيعات والخدمات.' } },
  { number: '421', classNum: 4, label: { fr: 'Personnel — rémunérations dues', ar: 'المستخدمون — الأجور المستحقة' }, normalBalance: 'credit', functioning: { fr: 'Salaire net à payer aux employés après retenues CNAS et IRG.', ar: 'الأجر الصافي المستحق للعمال بعد اقتطاعي CNAS وIRG.' } },
  { number: '431', classNum: 4, label: { fr: 'Sécurité sociale (CNAS)', ar: 'الضمان الاجتماعي (CNAS)' }, normalBalance: 'credit', functioning: { fr: 'Regroupe les cotisations salariales (9 %) et patronales (25,5 % / 26 %).', ar: 'يجمع اشتراكات العمال (9%) وأرباب العمل.' } },
  { number: '442', classNum: 4, label: { fr: 'État — impôts et taxes recouvrables / retenues (IRG salaires)', ar: 'الدولة — الضرائب المحصلة (IRG الأجور)' }, normalBalance: 'credit', functioning: { fr: 'IRG retenu sur salaires et retenues à la source à reverser via G50.', ar: 'IRG المقتطع من الأجور والمستحق للدفع في G50.' } },
  { number: '444', classNum: 4, label: { fr: 'État — impôts sur les résultats (IBS)', ar: 'الدولة — الضرائب على النتائج (IBS)' }, normalBalance: 'credit', functioning: { fr: 'Acomptes IBS versés et solde annuel dû.', ar: 'تسبيقات IBS المدفوعة ورصيد التصفية.' } },
  { number: '4456', classNum: 4, label: { fr: 'TVA déductible', ar: 'الرسم على القيمة المضافة القابل للخصم' }, normalBalance: 'debit', functioning: { fr: 'TVA récupérable sur achats et immobilisations.', ar: 'TVA القابل للاسترجاع على المشتريات والاستثمارات.' } },
  { number: '4457', classNum: 4, label: { fr: 'TVA collectée', ar: 'الرسم على القيمة المضافة المحصل' }, normalBalance: 'credit', functioning: { fr: 'TVA facturée aux clients à reverser à l’État.', ar: 'TVA المفوتر للزبائن والمستحق للدولة.' } },
  { number: '4455', classNum: 4, label: { fr: 'TVA à décaisser (G50)', ar: 'الرسم على القيمة المضافة الواجب دفعه' }, normalBalance: 'credit', functioning: { fr: 'Solde net de TVA à payer lors de la liquidation mensuelle G50.', ar: 'صافي الرسم المستحق الدفع عند تسوية G50.' } },

  { number: '512', classNum: 5, label: { fr: 'Banques comptes courants', ar: 'البنوك الحسابات الجارية' }, normalBalance: 'debit', functioning: { fr: 'Mouvements d’encaissements et décaissements bancaires.', ar: 'حركات المقبوضات والمدفوعات البنكية.' } },
  { number: '53', classNum: 5, label: { fr: 'Caisse', ar: 'الصندوق' }, normalBalance: 'debit', functioning: { fr: 'Espèces détenues par l’entreprise (solde jamais créditeur).', ar: 'السيولة النقدية (لا يكون رصيدها دائناً أبداً).' } },

  { number: '600', classNum: 6, label: { fr: 'Achats de marchandises vendues', ar: 'مشتريات البضائع المباعة' }, normalBalance: 'debit', functioning: { fr: 'Coût d’achat des marchandises revendues durant l’exercice.', ar: 'تكلفة شراء البضائع المباعة خلال السنة.' } },
  { number: '607', classNum: 6, label: { fr: 'Achats non stockés de matières et fournitures', ar: 'مشتريات غير مخزنة من المواد واللوازم' }, normalBalance: 'debit', functioning: { fr: 'Électricité, eau, carburant, fournitures consommables.', ar: 'الكهرباء والماء والوقود ولوازم المكتب.' } },
  { number: '613', classNum: 6, label: { fr: 'Locations', ar: 'الإيجارات' }, normalBalance: 'debit', functioning: { fr: 'Loyers professionnels des bureaux, locaux ou équipements.', ar: 'إيجارات المكاتب والمحلات والمعدات.' } },
  { number: '622', classNum: 6, label: { fr: 'Rémunérations d’intermédiaires et honoraires', ar: 'أجور الوسطاء والأتعاب' }, normalBalance: 'debit', functioning: { fr: 'Honoraires d’avocat, expert-comptable, commissaire aux comptes.', ar: 'أتعاب المحامي والخبير المحاسب ومحافظ الحسابات.' } },
  { number: '631', classNum: 6, label: { fr: 'Rémunérations du personnel', ar: 'أجور المستخدمين' }, normalBalance: 'debit', functioning: { fr: 'Salaires bruts, primes et indemnités du personnel.', ar: 'الأجور الخام والعلاوات والتعويضات.' } },
  { number: '635', classNum: 6, label: { fr: 'Cotisations aux organismes sociaux (patronales)', ar: 'الاشتراكات الاجتماعية (حصة رب العمل)' }, normalBalance: 'debit', functioning: { fr: 'Charges patronales CNAS / CACOBATPH.', ar: 'أعباء رب العمل CNAS / CACOBATPH.' } },
  { number: '681', classNum: 6, label: { fr: 'Dotations aux amortissements et provisions', ar: 'مخصصات الاهتلاكات والمؤونات' }, normalBalance: 'debit', functioning: { fr: 'Charges calculées en fin d’exercice pour constater l’usure des actifs.', ar: 'أعباء محسوبة في نهاية السنة لإثبات اهتلاك الأصول.' } },
  { number: '695', classNum: 6, label: { fr: 'Impôts sur les bénéfices (IBS)', ar: 'الضرائب على الأرباح (IBS)' }, normalBalance: 'debit', functioning: { fr: 'Charge fiscale annuelle d’impôt sur les sociétés.', ar: 'العبء الجبائي السنوي لضريبة الشركات.' } },

  { number: '700', classNum: 7, label: { fr: 'Ventes de marchandises', ar: 'مبيعات البضائع' }, normalBalance: 'credit', functioning: { fr: 'Chiffre d’affaires HT des ventes de marchandises.', ar: 'رقم الأعمال خارج الرسم لمبيعات البضائع.' } },
  { number: '701', classNum: 7, label: { fr: 'Ventes de produits finis', ar: 'مبيعات المنتجات المصنعة' }, normalBalance: 'credit', functioning: { fr: 'Chiffre d’affaires HT de production vendue.', ar: 'رقم الأعمال للإنتاج المباع.' } },
  { number: '706', classNum: 7, label: { fr: 'Autres prestations de services', ar: 'تقديم خدمات أخرى' }, normalBalance: 'credit', functioning: { fr: 'Honoraires, études, maintenance et services facturés HT.', ar: 'الأتعاب والدراسات والخدمات المفوترة خارج الرسم.' } },
  { number: '76', classNum: 7, label: { fr: 'Produits financiers', ar: 'المنتوجات المالية' }, normalBalance: 'credit', functioning: { fr: 'Intérêts reçus, dividendes, gains de change.', ar: 'الفوائد المقبوضة وأرباح الأسهم وفروقات الصرف.' } },
];

export const ACCOUNTING_EXAMPLES: AccountingExample[] = [
  {
    id: 'ex-vente-tva',
    code: 'VTE-01',
    title: { fr: 'Vente de marchandises à crédit avec TVA 19 %', ar: 'بيع بضائع على الحساب مع TVA 19%' },
    category: { fr: 'Ventes & TVA', ar: 'المبيعات وTVA' },
    description: { fr: 'Facturation client : 200 000 DA HT + TVA 19 % (38 000 DA) = 238 000 DA TTC.', ar: 'فاتورة زبون: 200,000 دج خارج الرسم + 38,000 دج رسم = 238,000 دج.' },
    lines: [
      { account: '411', label: { fr: 'Clients', ar: 'الزبائن' }, debit: 238000, credit: 0 },
      { account: '700', label: { fr: 'Ventes de marchandises', ar: 'مبيعات البضائع' }, debit: 0, credit: 200000 },
      { account: '4457', label: { fr: 'TVA collectée (19 %)', ar: 'TVA محصل (19%)' }, debit: 0, credit: 38000 },
    ],
    legalNote: { fr: 'Conforme au SCF et à l’article 21 du CTCA.', ar: 'مطابق للنظام المحاسبي المالي والمادة 21 ق.ر.ر.أ.' },
  },
  {
    id: 'ex-achat-tva',
    code: 'ACH-01',
    title: { fr: 'Achat de marchandises à crédit avec TVA 19 %', ar: 'شراء بضائع على الحساب مع TVA 19%' },
    category: { fr: 'Achats & Stocks', ar: 'المشتريات والمخزون' },
    description: { fr: 'Facture fournisseur : 100 000 DA HT + TVA déductible 19 000 DA = 119 000 DA TTC.', ar: 'فاتورة مورد: 100,000 دج خارج الرسم + 19,000 دج رسم قابل للخصم.' },
    lines: [
      { account: '380', label: { fr: 'Achats de marchandises stockées', ar: 'مشتريات بضائع مخزنة' }, debit: 100000, credit: 0 },
      { account: '4456', label: { fr: 'TVA déductible (19 %)', ar: 'TVA قابل للخصم (19%)' }, debit: 19000, credit: 0 },
      { account: '401', label: { fr: 'Fournisseurs', ar: 'الموردون' }, debit: 0, credit: 119000 },
    ],
    legalNote: { fr: 'Suivie d’une écriture d’entrée en stock (Débit 30 / Crédit 380).', ar: 'تليها عملية إدخال المخزون (مدين 30 / دائن 380).' },
  },
  {
    id: 'ex-paie',
    code: 'PAIE-01',
    title: { fr: 'Comptabilisation d’une paie mensuelle (brut 60 000 DA)', ar: 'تسجيل الأجر الشهري (الخام 60,000 دج)' },
    category: { fr: 'Paie & Social', ar: 'الأجور والضمان الاجتماعي' },
    description: { fr: 'Salaire brut 60 000 DA ; CNAS salariale 9 % (5 400 DA) ; Salaire imposable 54 600 DA ; IRG net 7 042 DA.', ar: 'أجر خام 60,000 دج؛ CNAS العامل 5,400 دج؛ صافي IRG = 7,042 دج.' },
    lines: [
      { account: '631', label: { fr: 'Rémunérations du personnel', ar: 'أجور المستخدمين' }, debit: 60000, credit: 0 },
      { account: '431', label: { fr: 'CNAS part salariale (9 %)', ar: 'CNAS حصة العامل' }, debit: 0, credit: 5400 },
      { account: '442', label: { fr: 'État — IRG retenu sur salaires', ar: 'الدولة — IRG الأجور' }, debit: 0, credit: 7042 },
      { account: '421', label: { fr: 'Personnel — net à payer', ar: 'المستخدمون — الصافي للدفع' }, debit: 0, credit: 47558 },
    ],
    legalNote: { fr: 'La part patronale (25,5 %) s’enregistre en Débit 635 / Crédit 431.', ar: 'حصة رب العمل تسجل في مدين 635 / دائن 431.' },
  },
  {
    id: 'ex-amort',
    code: 'CLO-01',
    title: { fr: 'Dotation annuelle aux amortissements (matériel bureau)', ar: 'مخصص الاهتلاك السنوي لمعدات المكتب' },
    category: { fr: 'Travaux de clôture', ar: 'أعمال نهاية السنة' },
    description: { fr: 'Matériel acquis 500 000 DA HT, durée d’utilité 5 ans (linéaire 20 % = 100 000 DA/an).', ar: 'معدات بقيمة 500,000 دج، مدة المنفعة 5 سنوات (خطي 20%).' },
    lines: [
      { account: '681', label: { fr: 'Dotations aux amortissements', ar: 'مخصصات الاهتلاكات' }, debit: 100000, credit: 0 },
      { account: '2818', label: { fr: 'Amort. matériel de bureau', ar: 'اهتلاك معدات المكتب' }, debit: 0, credit: 100000 },
    ],
    legalNote: { fr: 'Écriture d’inventaire obligatoire avant établissement du bilan.', ar: 'قيد جرد إجباري قبل إعداد الميزانية.' },
  },
];

import { FORMS_DATA } from '../data/forms';
import { GUIDES_DATA } from '../data/guides';
import { ACCOUNTING_EXAMPLES, SCF_ACCOUNTS } from '../data/scf';
import { TAXES_DATA } from '../data/taxes';
import { LEGAL_UPDATES } from '../data/updates';
import type { Lang } from '../types/domain';
import { globalSearch } from './searchEngine';

export interface RagCitation {
  label: string;
  reference: string;
  route: string;
  sourceUrl: string;
}

export interface RagResponse {
  answer: string;
  ruleSummary?: string;
  exceptionNote?: string;
  followUpQuestion?: string;
  fiscalYear: number;
  confidence: 'high' | 'medium' | 'low';
  citations: RagCitation[];
}

export function answerFiscalQuestion(question: string, lang: Lang): RagResponse {
  const q = question.toLowerCase();
  const isAr = lang === 'ar' || /[\u0600-\u06FF]/.test(question);

  // Intent: G50
  if (q.includes('g50')) {
    const g50 = FORMS_DATA.find((f) => f.code === 'G50')!;
    const guide = GUIDES_DATA.find((g) => g.slug === 'declaration-g50')!;
    return {
      answer: isAr
        ? 'التصريح الشهري G50 هو الوثيقة الجبائية المركزية للنظام الحقيقي. يُودع ويدفع في أجل أقصاه 20 من كل شهر (أو فصلياً لبعض المهن الحرة). يشمل: الرسم على القيمة المضافة TVA، اقتطاع IRG على الأجور، تسبيقات IBS، حقوق الطابع، والاقتطاعات من المصدر. حتى عند انعدام النشاط، يجب إيداع تصريح بعبارة «لا شيء / Néant».'
        : 'La déclaration mensuelle G50 est le bordereau-avis central du régime réel. Elle doit être déposée et payée au plus tard le 20 du mois suivant (ou trimestriellement pour certains BNC/petits contribuables). Elle regroupe la TVA, l’IRG/salaires, les acomptes IBS, le droit de timbre et les retenues à la source. Même sans opérations, la mention « Néant » est obligatoire.',
      ruleSummary: isAr
        ? 'خطوات الإعداد: (1) إقفال يوميتي المبيعات والمشتريات، (2) حساب TVA المحصلة ناقص القابلة للخصم، (3) إدراج IRG الأجور والاقتطاعات، (4) الإيداع عبر جبايتك قبل يوم 20.'
        : 'Étapes : (1) Clôturer ventes et achats, (2) Liquider TVA collectée − déductible − précompte, (3) Ajouter IRG salaires et RAS, (4) Déposer sur Jibayatic avant le 20.',
      exceptionNote: isAr
        ? 'المكلفون الخاضعون لنظام IFU والمقاولون الذاتيون معفون من G50 ويستعملون G12 وG12 bis.'
        : 'Les contribuables sous le régime IFU et auto-entrepreneurs ne déposent pas de G50 (ils utilisent G12 / G12 bis).',
      fiscalYear: 2026,
      confidence: 'high',
      citations: [
        { label: g50.code, reference: g50.legalReference, route: `/formulaires/${g50.slug}`, sourceUrl: g50.officialSourceUrl },
        { label: guide.title[lang], reference: 'Guide pratique', route: `/guides/${guide.slug}`, sourceUrl: 'https://www.mfdgi.gov.dz/' },
      ],
    };
  }

  // Intent: IBS
  if (q.includes('ibs') || q.includes('ارباح الشركات') || q.includes('أرباح الشركات')) {
    const ibs = TAXES_DATA.find((t) => t.code === 'IBS')!;
    return {
      answer: isAr
        ? 'تُحسب الضريبة على أرباح الشركات IBS على الربح الجبائي السنوي (النتيجة المحاسبية + الاستردادات − الخصومات). المعدلات السارية: 19% لإنتاج السلع، 23% لقطاع البناء والأشغال العمومية والسياحة، و26% لباقي الأنشطة (التجارة والخدمات). الحد الأدنى السنوي للضريبة هو 10,000 دج حتى في حالة العجز. تُدفع 3 تسبيقات بنسبة 30% في 20 مارس و20 جوان و20 نوفمبر، وتودع الحصيلة G4/G2 قبل 30 أفريل.'
        : 'L’IBS se calcule sur le bénéfice fiscal annuel (Résultat comptable + Réintégrations − Déductions). Taux en vigueur (CIDTA art. 150) : 19 % (production de biens), 23 % (BTPH, tourisme et thermalisme hors agences), 26 % (commerce et services). Minimum d’imposition annuel : 10 000 DA. Trois acomptes de 30 % sont exigibles les 20 mars, 20 juin et 20 novembre, suivis de la liasse G4/G2 avant le 30 avril.',
      exceptionNote: isAr
        ? 'تستفيد بعض الأنشطة في ولايات الجنوب والشركات الناشئة الحاملة للعلامة من تخفيضات أو إعفاءات مؤقتة.'
        : 'Des exonérations temporaires s’appliquent aux startups labellisées et un abattement de 50 % existe dans certaines wilayas du Sud.',
      followUpQuestion: isAr
        ? 'للحصول على حساب دقيق، ما هو نشاط شركتك وما هو الربح الجبائي التقديري بالدينار الجزائري؟'
        : 'Pour un calcul personnalisé, précisez votre secteur d’activité et votre bénéfice fiscal estimé (DA).',
      fiscalYear: 2026,
      confidence: 'high',
      citations: [{ label: 'IBS', reference: ibs.legalReference + ' ' + ibs.articleNumber, route: '/impots/ibs', sourceUrl: ibs.officialSourceUrl }],
    };
  }

  // Intent: IFU vs Réel
  if (q.includes('ifu') || q.includes('جزافية') || q.includes('مقاول ذاتي') || q.includes('auto-entrepreneur') || q.includes('régime') || q.includes('نظام')) {
    const ifu = TAXES_DATA.find((t) => t.code === 'IFU')!;
    const ae = TAXES_DATA.find((t) => t.code === 'ANAE')!;
    return {
      answer: isAr
        ? 'الفرق الجوهري بين النظام الحقيقي ونظام IFU: نظام IFU مخصص للأشخاص الطبيعيين فقط برقم أعمال سنوي لا يتجاوز 8,000,000 دج (5% لبيع السلع، 12% للخدمات، مع حد أدنى 10,000 دج سنوياً) ويعفي من TVA ومن G50. أما المقاول الذاتي (ANAE) فله سقف 5,000,000 دج ومعدل 0.5% فقط مع اشتراك CASNOS سنوي قدره 24,000 دج. أما الشركات (SARL, EURL, SPA) فتخضع إجبارياً للنظام الحقيقي وضريبة IBS.'
        : 'Différence clé : l’IFU s’applique uniquement aux personnes physiques avec un CA annuel ≤ 8 000 000 DA (5 % vente/production, 12 % services, min. 10 000 DA/an) et dispense de TVA et de G50. Le statut d’auto-entrepreneur (ANAE) applique un plafond de 5 000 000 DA, un taux de 0,5 % (min. 10 000 DA) et une CASNOS forfaitaire de 24 000 DA/an. Les sociétés (SARL, EURL, SPA) relèvent obligatoirement du régime réel (IBS + TVA + G50).',
      followUpQuestion: isAr
        ? 'ما هي صفتك القانونية (شخص طبيعي / مقاول ذاتي / شركة) وما هو رقم الأعمال السنوي المتوقع؟'
        : 'Indiquez votre forme juridique (personne physique / auto-entrepreneur / SARL-EURL) et votre chiffre d’affaires annuel estimé.',
      fiscalYear: 2026,
      confidence: 'high',
      citations: [
        { label: 'IFU', reference: ifu.legalReference, route: '/impots/ifu', sourceUrl: ifu.officialSourceUrl },
        { label: 'Auto-entrepreneur', reference: ae.legalReference, route: '/impots/auto-entrepreneurs', sourceUrl: ae.officialSourceUrl },
      ],
    };
  }

  // Intent: Écriture comptable / SCF
  if (q.includes('ecriture') || q.includes('écriture') || q.includes('comptab') || q.includes('قيد') || q.includes('محاسب') || q.includes('scf')) {
    const ex = ACCOUNTING_EXAMPLES[0];
    const acc = SCF_ACCOUNTS.slice(0, 3);
    return {
      answer: isAr
        ? `في النظام المحاسبي المالي SCF، يجب أن يكون كل قيد متوازناً (المدين = الدائن). مثال بيع بضائع بـ 200,000 دج خارج الرسم مع TVA 19%: مدين 411 (الزبائن) 238,000 دج / دائن 700 (المبيعات) 200,000 دج ودائن 4457 (TVA محصل) 38,000 دج. يمكنك استكشاف جميع الحسابات (الأصناف 1 إلى 7) ومُختبر التوازن في قسم SCF.`
        : `Selon le SCF, toute écriture doit être équilibrée (Total Débit = Total Crédit). Exemple de vente 200 000 DA HT + TVA 19 % : Débit 411 (Clients) 238 000 DA / Crédit 700 (Ventes) 200 000 DA et Crédit 4457 (TVA collectée) 38 000 DA. Retrouvez le plan comptable (classes 1 à 7) et le vérificateur d’équilibre dans la rubrique SCF.`,
      fiscalYear: 2026,
      confidence: 'high',
      citations: [
        { label: ex.code, reference: 'Plan comptable SCF', route: '/scf', sourceUrl: 'https://www.mf.gov.dz/' },
        { label: `Comptes ${acc.map((a) => a.number).join(', ')}`, reference: 'SCF', route: '/scf', sourceUrl: 'https://www.mf.gov.dz/' },
      ],
    };
  }

  // Intent: Monthly deadlines
  if (q.includes('ce mois') || q.includes('هذا الشهر') || q.includes('delai') || q.includes('délai') || q.includes('اجل') || q.includes('أجل')) {
    return {
      answer: isAr
        ? 'الالتزامات الشهرية المعتادة: (1) قبل يوم 20: إيداع ودفع التصريح G50 (للنظام الحقيقي) أو G50 ter. (2) قبل يوم 30: اشتراكات CNAS (إن كان عدد العمال ≥ 10) وCACOBATPH لقطاع البناء. كما توجد آجال سنوية كبرى في 20 جانفي (G12 bis)، 31 جانفي (DAS)، 30 أفريل (G4/G2/G11/G13/G1/G29)، و30 جوان (G12 وCASNOS).'
        : 'Échéances récurrentes mensuelles : (1) Au plus tard le 20 : déclaration et paiement G50 (régime réel) ou G50 ter. (2) Au plus tard le 30 : cotisations CNAS (≥ 10 salariés) et CACOBATPH (BTPH). Échéances annuelles majeures : 20 janvier (G12 bis), 31 janvier (DAS), 30 avril (G4/G2/G11/G13/G1/G29), 30 juin (G12 et CASNOS).',
      exceptionNote: isAr
        ? 'راجع بلاغات المديرية العامة للضرائب بانتظام لاحتمال صدور تمديدات استثنائية.'
        : 'Consultez régulièrement les communiqués DGI pour d’éventuelles prorogations exceptionnelles.',
      fiscalYear: 2026,
      confidence: 'high',
      citations: [{ label: 'Calendrier fiscal & social', reference: 'CIDTA / CTCA / CNAS', route: '/calendrier', sourceUrl: 'https://www.mfdgi.gov.dz/' }],
    };
  }

  // Fallback: grounded search over KB
  const hits = globalSearch(question, lang).slice(0, 4);
  if (hits.length > 0) {
    return {
      answer: isAr
        ? `بناءً على قاعدة المعرفة الموثقة، وجدتُ هذه المراجع المرتبطة بسؤالك: ${hits.map((h) => `«${h.title}» (${h.code})`).join('، ')}. يُرجى فتح المرجع المناسب للاطلاع على التفاصيل القانونية الدقيقة.`
        : `D’après la base de connaissances vérifiée, voici les fiches les plus pertinentes : ${hits.map((h) => `« ${h.title} » (${h.code})`).join(', ')}. Ouvrez chaque fiche pour consulter les taux, articles et conditions exactes.`,
      exceptionNote: isAr
        ? 'تنبيه: هذه إجابة استرجاعية مبنية على المعطيات المخزنة محلياً دون اختلاق مواد قانونية.'
        : 'Note : réponse strictement ancrée dans la base locale vérifiée (aucun article ni taux n’est inventé).',
      fiscalYear: 2026,
      confidence: 'medium',
      citations: hits.map((h) => ({ label: h.code, reference: h.subtitle, route: h.route, sourceUrl: 'https://www.mfdgi.gov.dz/' })),
    };
  }

  // Honest uncertainty
  const latestUpdate = LEGAL_UPDATES[0];
  return {
    answer: isAr
      ? 'لا تتوفر في قاعدة المعرفة الحالية معلومة موثقة ومباشرة للإجابة بيقين عن هذا السؤال. لتجنب تقديم أي معلومة غير دقيقة، أنصحك بالرجوع إلى النصوص الرسمية (DGI أو الجريدة الرسمية) أو استشارة خبير محاسبي معتمد.'
      : 'La base de connaissances actuelle ne contient pas de source vérifiée suffisante pour répondre avec certitude à cette question. Pour éviter toute information erronée, consultez les textes officiels (DGI / JORADP) ou un expert-comptable agréé.',
    followUpQuestion: isAr
      ? 'هل يمكنك إعادة صياغة السؤال بذكر رمز نموذج (مثل G50) أو اسم ضريبة (TVA, IBS, IRG, IFU) أو رقم حساب SCF؟'
      : 'Essayez de préciser un code de formulaire (ex. G50), un impôt (TVA, IBS, IRG, IFU) ou un numéro de compte SCF.',
    fiscalYear: 2026,
    confidence: 'low',
    citations: [{ label: 'Sources officielles', reference: latestUpdate.sourceName, route: '/sources', sourceUrl: 'https://www.mfdgi.gov.dz/' }],
  };
}

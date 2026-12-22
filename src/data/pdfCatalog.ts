export interface PdfAsset {
  code: string;
  localFile: string; // relative to public/
  officialUrl: string;
  labelFr: string;
  labelAr: string;
  kind: 'form' | 'notice' | 'annexe' | 'special';
}

export const DGI_PDF_MAP: Record<string, { pdf: string; notice?: string; jibayatic?: string; officialUrl: string }> = {
  G1: { pdf: './forms/G1.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/40/GN-01---2025' },
  G2: { pdf: './forms/G2.pdf', notice: './forms/G2-notice.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/43/GN-2' },
  G3: { pdf: './forms/G3.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/57/GN3' },
  'G3 bis': { pdf: './forms/G3-bis.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/41/GN-3-BIS-INTERCALAIRES' },
  G4: { pdf: './forms/G4.pdf', notice: './forms/G4-notice.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/45/GN-4--2025' },
  G5: { pdf: './forms/G5.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/46/GN-5-IBS' },
  G8: { pdf: './forms/G8.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/39/GN-08' },
  G9: { pdf: './forms/G9.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/3142/G-9-Etat-fournisseurs--2025' },
  G11: { pdf: './forms/G11.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/42/GN-11-IRG---BIC' },
  G12: { pdf: './forms/G12.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/44/GN-12-Previsionelle---2025' },
  'G12 bis': { pdf: './forms/G12-bis.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/47/GN-12-Bis-definitive---2025' },
  G13: { pdf: './forms/G13.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/54/GN-13--IRG---BNC' },
  G15: { pdf: './forms/G15.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/48/GN-15--IRG---revenus-Agricoles' },
  G17: { pdf: './forms/G17.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/56/GN17-IRG---plus-values-de-cessions' },
  'G17 bis': { pdf: './forms/G17-bis.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/49/GN-17-Bis-IRG---plus-values-de-cessions' },
  'G17 ter': { pdf: './forms/G17-ter.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/2052/G17-ter--IBS---plus-values-de-cessions' },
  G23: { pdf: './forms/G23.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/50/GN-23' },
  G29: { pdf: './forms/G29-jibayatic.zip', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/3820/Declaration-G-n29--SI-Jibayatic' },
  G31: { pdf: './forms/G31.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/53/GN31' },
  G37: { pdf: './forms/G37.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/55/GN37---2025' },
  G38: { pdf: './forms/G38.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/52/GN-38' },
  G50: {
    pdf: './forms/G50.pdf',
    notice: './forms/G50-notice.pdf',
    jibayatic: './forms/G50-jibayatic.pdf',
    officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/66/GN50---Bordereau-avis-de-versement',
  },
  'G50 ter': { pdf: './forms/G50-ter.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/67/G50-TER-IRG--Salaires-IFU' },
  G51: { pdf: './forms/G51.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/62/GN51-IRG---revenus-Fonciers' },
};

export const EXTRA_DGI_PDFS: PdfAsset[] = [
  { code: 'G50-SI', localFile: './forms/G50-jibayatic.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/68/GN50--SI-jibayatic', labelFr: 'G50 version SI-Jibayatic', labelAr: 'G50 نسخة جبايتك', kind: 'special' },
  { code: 'G50-NOTICE', localFile: './forms/G50-notice.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/63/Notice-comment-remplir-GN50', labelFr: 'Notice explicative G50', labelAr: 'دليل ملء نموذج G50', kind: 'notice' },
  { code: 'G4-NOTICE', localFile: './forms/G4-notice.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/61/Notice-comment-remplir-la-declaration-GN-4-de-l-impot-sur-les-benefices-de-societes', labelFr: 'Notice explicative G4 (IBS)', labelAr: 'دليل ملء نموذج G4', kind: 'notice' },
  { code: 'G2-NOTICE', localFile: './forms/G2-notice.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/58/Notice-liasse-fiscale-GN-2', labelFr: 'Notice liasse fiscale G2', labelAr: 'دليل ملء الحصيلة G2', kind: 'notice' },
  { code: 'TFPC-1', localFile: './forms/TFPC-TA-annexe1.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/60/Taxe-de-formation-professionnelle-continue-et-taxe-dapprentissage--annexe1', labelFr: 'TFPC / TA — Annexe 1', labelAr: 'رسم التكوين والتمهين — ملحق 1', kind: 'annexe' },
  { code: 'TFPC-2', localFile: './forms/TFPC-TA-annexe2.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/59/Taxe-de-formation-professionnelle-continue-et-taxe-dapprentissage--annexe2', labelFr: 'TFPC / TA — Annexe 2', labelAr: 'رسم التكوين والتمهين — ملحق 2', kind: 'annexe' },
  { code: 'TFPC-3', localFile: './forms/TFPC-TA-annexe3.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/64/Taxe-de-formation-professionnelle-continue-et-taxe-dapprentissage--annexe3', labelFr: 'TFPC / TA — Annexe 3', labelAr: 'رسم التكوين والتمهين — ملحق 3', kind: 'annexe' },
  { code: 'TFPC-4', localFile: './forms/TFPC-TA-annexe4.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/65/Taxe-de-formation-professionnelle-continue-et-taxe-dapprentissage--annexe4', labelFr: 'TFPC / TA — Annexe 4', labelAr: 'رسم التكوين والتمهين — ملحق 4', kind: 'annexe' },
  { code: 'CESS-IFU', localFile: './forms/Cessation-IFU.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/3111/Declaration-de-cessation-d-activite----Regime-de-I-Impot-Forfaitaire-Unique---RCIFUserieDn1ter', labelFr: 'Cessation d’activité IFU (D1 ter)', labelAr: 'التوقف عن النشاط (نظام IFU)', kind: 'special' },
  { code: 'REG-FISC', localFile: './forms/Regularisation-Fiscale.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/3731/Formulaire-Dispositif-Exceptionnel-de-Regularisation-Fiscale-Volontaire-remplissable', labelFr: 'Régularisation fiscale volontaire (remplissable)', labelAr: 'التسوية الجبائية الطوعية (قابل للملء)', kind: 'special' },
  { code: 'EFF-122', localFile: './forms/Effacement-Dettes-122.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/3732/Formulaire-effacement-et-assainissement-des-dettes-fiscales----art-122-remplissable', labelFr: 'Effacement dettes fiscales art. 122 (remplissable)', labelAr: 'مسح الديون الجبائية م.122 (قابل للملء)', kind: 'special' },
  { code: 'INV-PROJ', localFile: './forms/Projet-Investissement.pdf', officialUrl: 'https://www.mfdgi.gov.dz/files/521/Formulaires-de-declaration/33/Declaration-de-projet-d-investissement', labelFr: 'Déclaration projet d’investissement', labelAr: 'تصريح مشروع استثماري', kind: 'special' },
];

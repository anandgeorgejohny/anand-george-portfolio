/* Real credential data from Credly (credly.com/users/agm_dev). Names/issuers
   corrected 2026-12-28 against the actual badge artwork + Credly detail pages
   (earlier extraction mis-paired several labels with images).
   and Microsoft Learn (learn.microsoft.com/en-us/users/agm-dev).
   LinkedIn certifications were behind an auth wall — none are listed here. */

export type CredlyBadge = {
  rank: number; name: string; issuer: string; group: string; issued: string; expiry?: string;
  imageUrl: string; imageFallbackUrl: string; verifyUrl: string;
};

const img = (path: string) => ({
  imageUrl: `https://images.credly.com/size/340x340/images/${path}`,
  imageFallbackUrl: `https://images.credly.com/size/128x128/images/${path}`,
});

export const CREDLY_BADGES: CredlyBadge[] = [
  { rank: 1, name: 'OPSWAT ICIP', issuer: 'OPSWAT', group: 'OPSWAT', issued: 'Dec 16, 2026', expiry: 'Dec 16, 2027', ...img('f9f3c533-9b5a-47eb-8a3e-5734663116c0/image.png'), verifyUrl: 'https://www.credly.com/badges/c145bc46-7e4b-45d2-8bc5-f2b660af4bef' },
  { rank: 2, name: 'Harness Security Testing Orchestration Practitioner', issuer: 'Harness', group: 'Harness', issued: 'Dec 4, 2026', ...img('2bb39137-aa08-4b2b-babb-87d3d1283737/image.png'), verifyUrl: 'https://www.credly.com/badges/0ad89f23-944f-4107-9a39-10f7f82e14bc' },
  { rank: 7, name: 'Harness DataBase DevOps Practitioner', issuer: 'Harness', group: 'Harness', issued: 'Nov 14, 2026', ...img('be4cbcd4-ac63-408f-a42f-30ef82b74a8b/blob'), verifyUrl: 'https://www.credly.com/badges/41e106cb-22bd-493a-9737-2ebffdda18b8' },
  { rank: 12, name: 'LFS147 Introduction to AI/ML Toolkits with Kubeflow', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 11, 2026', ...img('906144d4-60a6-467f-8b0f-006d4548844f/blob'), verifyUrl: 'https://www.credly.com/badges/d02cdccd-75be-465f-a5b6-83add6265fba' },
  { rank: 14, name: 'LFS118 Ethical Principles for Conversational AI', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 11, 2026', ...img('d504af50-e3f2-4fc8-87bb-9d4452fb09f9/blob'), verifyUrl: 'https://www.credly.com/badges/20b4bacf-7e6c-4e5b-9448-2ea11c239bb0' },
  { rank: 3, name: 'Introduction to Cybersecurity', issuer: 'Cisco', group: 'Cisco', issued: 'Jul 7, 2025', ...img('af8c6b4e-fc31-47c4-8dcb-eb7a2065dc5b/I2CS__1_.png'), verifyUrl: 'https://www.credly.com/badges/b76a59d2-bda7-4ea7-b043-a2ca5b7ccc56' },
  { rank: 8, name: 'Harness Continuous Delivery & GitOps Practitioner', issuer: 'Harness', group: 'Harness', issued: 'Jul 3, 2026', ...img('74906bef-749e-4e7e-b0a5-ae2f6eff5a06/image.png'), verifyUrl: 'https://www.credly.com/badges/21fe9392-1876-4bb3-b499-fab3d6916a51' },
  { rank: 10, name: 'Harness Internal Developer Portal Practitioner', issuer: 'Harness', group: 'Harness', issued: 'Dec 4, 2026', ...img('0ba869ae-4148-4f37-b69b-eed890a19ae8/image.png'), verifyUrl: 'https://www.credly.com/badges/33934342-7fc7-4d8c-b535-318e2aa5983e' },
  { rank: 11, name: 'Harness Cloud Cost Management Practitioner', issuer: 'Harness', group: 'Harness', issued: 'Dec 4, 2026', ...img('c665adab-e247-4edb-b573-e0cd3799ee68/image.png'), verifyUrl: 'https://www.credly.com/badges/758e1a0a-5bc1-40df-a11a-703d58be422d' },
  { rank: 9, name: 'Academy Accreditation - AI Security Fundamentals', issuer: 'Databricks Academy', group: 'Databricks', issued: 'Jul 16, 2025', ...img('a86e3d66-2b79-4c92-9262-b6e70c09a693/1238c899-22e6-4f61-846e-63b0324db610_cached_image_20260519-30-1kfk4s.png'), verifyUrl: 'https://www.credly.com/users/agm_dev/badges/other' },
  { rank: 13, name: 'LFS116 PyTorch and Deep Learning for Decision Makers', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 16, 2026', ...img('9b88ea8b-bd05-4196-b338-10521ec8305d/blob'), verifyUrl: 'https://www.credly.com/badges/6c076a7b-5549-4aea-9a8d-98e7bee82a7e' },
  { rank: 5, name: 'LFEL1012 Secure AI/ML-Driven Software Development', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 11, 2026', ...img('831b4845-11b7-4449-b157-19743f57107a/blob'), verifyUrl: 'https://www.credly.com/badges/55a06017-b8f6-40b8-a58d-752763249bf4' },
  { rank: 4, name: 'LFS184 Introduction to JavaScript Security', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 11, 2026', ...img('0302dc68-7df0-4b46-8df8-9065a20f96c6/blob'), verifyUrl: 'https://www.credly.com/badges/91cea6b3-312f-4abe-8c77-487ef29955b2' },
  { rank: 6, name: 'LFEL1004 Authentication & Authorization for Web/API', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 11, 2026', ...img('e4780fc4-274f-4751-b632-72c4df0ceb22/blob'), verifyUrl: 'https://www.credly.com/badges/d99d4768-b2a0-4caa-baca-decbef777b4a' },
  { rank: 17, name: 'LFEL1016 Introduction to the Common Domain Model (CDM)', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 11, 2026', ...img('655c6902-8aab-46f5-a847-4ff00628c498/blob'), verifyUrl: 'https://www.credly.com/badges/dcfc840a-ab19-4645-bb2d-b36319dc0f36' },
  { rank: 16, name: 'LFW111 Introduction to Node.js', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Dec 9, 2025', ...img('80f8381f-784d-4872-8959-a0af8bfe9609/blob'), verifyUrl: 'https://www.credly.com/badges/f82a49ea-b298-448a-9c20-25a9396262e8' },
  { rank: 15, name: 'Harness Code Repository Practitioner', issuer: 'Harness', group: 'Harness', issued: 'Dec 9, 2025', ...img('e488c393-6dc8-4f17-a2c8-29f87beb3046/blob'), verifyUrl: 'https://www.credly.com/badges/b87ce296-d71d-4a4c-ae73-ee020c12b756' },
  { rank: 18, name: 'LFD103 Beginner\'s Guide to Linux Kernel Development', issuer: 'Linux Foundation', group: 'Linux Foundation', issued: 'Jul 11, 2026', ...img('c6d2f560-62c8-4b89-a825-aa982fdafed7/blob'), verifyUrl: 'https://www.credly.com/badges/99d90802-e926-4d1d-8b1b-442b03ea7798' },
  { rank: 19, name: 'Academy Accreditation - Generative AI Fundamentals', issuer: 'Databricks Academy', group: 'Databricks', issued: 'Jun 14, 2024', ...img('6039a313-9f32-4565-be67-2171de4ea2d6/f8b78f2f-efd8-458a-bbfd-e2ab64282c01_cached_image_20260522-33-4rqsuj.png'), verifyUrl: 'https://www.credly.com/users/agm_dev/badges/other' },
  { rank: 20, name: 'Lifelong Learning', issuer: 'CertiProf', group: 'CertiProf', issued: 'May 20, 2026', ...img('5e2afabf-62f3-48ae-bbed-7e57c2e78c6a/blob'), verifyUrl: 'https://www.credly.com/badges/669fa0a1-b959-4068-be4e-53195d5038da' },
];

/* Value-ranked (not date-ranked): rank 1 = highest-value credential.
   CREDLY_BADGES is stored in rank order; always sort by rank when presenting. */
export const CREDLY_BADGES_BY_VALUE: CredlyBadge[] = [...CREDLY_BADGES].sort((a, b) => a.rank - b.rank);
export const TOP_CREDLY_BADGES = CREDLY_BADGES_BY_VALUE.slice(0, 8);

export const CREDLY_FILTERS = ['All', 'Linux Foundation', 'Harness', 'Databricks', 'OPSWAT', 'Cisco', 'CertiProf'];
export const CREDLY_PROFILE_URL = 'https://www.credly.com/users/agm_dev/badges/credly';

export const MS_LEARN = {
  level: 10, xp: 132150, xpForNextLevel: 155899, badges: 91, trophies: 19,
  profileUrl: 'https://learn.microsoft.com/en-us/users/agm-dev/',
  trophyList: [
    { name: 'Write your first code using C#', date: 'Aug 11, 2026' },
    { name: 'AZ-305 Architect Design Prerequisites', date: 'Aug 11, 2026' },
    { name: 'Build .NET applications with C#', date: 'Aug 11, 2026' },
    { name: 'Define and implement CI', date: 'Jun 25, 2026' },
    { name: 'Azure management & governance', date: 'Jun 25, 2026' },
    { name: 'Azure architecture & services', date: 'Jun 25, 2026' },
    { name: 'AI concepts for developers', date: 'Jun 23, 2026' },
    { name: 'Create an AI agent with Microsoft Foundry (Applied Skill)', date: 'May 18, 2026' },
    { name: 'Work smarter with AI', date: 'May 17, 2026' },
    { name: 'Transform ideas into action with Copilot Chat', date: 'May 17, 2026' },
    { name: 'SC-100 security best practices', date: 'Aug 9, 2025' },
    { name: 'Security, Compliance & Identity Fundamentals', date: 'Apr 7, 2025' },
    { name: 'Basic concepts of cybersecurity', date: 'Mar 22, 2025' },
    { name: 'SC-200 Mitigate threats with Defender XDR', date: 'Jan 24, 2025' },
    { name: 'Defend against cyberthreats with Defender XDR', date: 'Jan 24, 2025' },
    { name: 'Azure Fundamentals — cloud concepts', date: 'Jan 24, 2025' },
    { name: 'Azure AI Fundamentals — NLP', date: 'Jan 24, 2025' },
    { name: 'Azure AI Fundamentals — Computer Vision', date: 'Jan 23, 2025' },
    { name: 'Azure AI Fundamentals — AI Overview', date: 'Jan 23, 2025' },
  ],
};

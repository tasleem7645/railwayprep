import { MONETIZATION_CONFIG, isPlaceholderValue } from '../config/monetizationConfig.js';

export const POLICY_LAST_UPDATED = 'December 18, 2026';

export function getPublicBusinessMeta() {
  const { business, community, payments } = MONETIZATION_CONFIG;
  return {
    brandName: business?.brandName || 'RailwayPrep PRO',
    websiteUrl: business?.websiteUrl || 'https://railwayprep.com',
    legalEntityName: !isPlaceholderValue(business?.legalEntityName) ? business.legalEntityName.trim() : '',
    registeredAddress: !isPlaceholderValue(business?.registeredAddress) ? business.registeredAddress.trim() : '',
    supportPhone: !isPlaceholderValue(business?.supportPhone) ? business.supportPhone.trim() : '',
    supportEmail: business?.supportEmail || community?.emailContact || 'support@railwayprep.com',
    grievanceOfficerName: business?.grievanceOfficerName || 'Compliance & Grievance Redressal Cell, RailwayPrep PRO',
    supportHours: business?.supportHours || 'Monday – Saturday, 10:00 AM – 6:00 PM IST',
    responseSla: business?.responseSla || 'Within 24–48 business hours',
    telegramChannelName: community?.telegramChannelName || '@RailwayPrep_Official',
    telegramChannelUrl: community?.telegramChannelUrl || 'https://t.me/RailwayPrep_Official',
    telegramGroupName: community?.telegramGroupName || '@RailwayPrepDiscuss',
    telegramGroupUrl: community?.telegramGroupUrl || 'https://t.me/RailwayPrepDiscuss',
  hasRazorpayCheckout: true,
    hasManualUpi: false,
    upiId: '',
    passProPrice: payments?.passProPrice || 99,
    passProRegularPrice: payments?.passProRegularPrice || 350,
    passProValidityDays: payments?.passProValidityDays || 547,
  };
}

export function getLegalPolicySections() {
  const meta = getPublicBusinessMeta();

  return {
    about: {
      key: 'about',
      slug: '/about-us',
      tabLabel: 'About Us',
      title: `About ${meta.brandName}`,
      subtitle: 'Independent Computer-Based Test (CBT) Practice & Bilingual Science Revision Portal for Railway Aspirants',
      alertBanner: null,
      sections: [
        {
          heading: '1. Who We Are',
          paragraphs: [
            `${meta.brandName} (${meta.websiteUrl}) is an independent online educational and exam-preparation platform built specifically for candidates preparing for Indian Railway competitive examinations, including RRB Assistant Loco Pilot (ALP CBT-1, CBT-2 Part A & 15 ITI Trades, Stage-3 CBAT), RRB Technician Grade I & III, RRB NTPC (Graduate & Undergraduate), RRB Group D (Level-1), RRB JE, and RPF SI/Constable.`,
            ...(meta.legalEntityName
              ? [`This portal is operated by ${meta.legalEntityName}.`]
              : []),
          ],
        },
        {
          heading: '2. What We Provide',
          paragraphs: [
            '• Realistic CBT Exam Simulation: Bilingual (English & हिंदी) timed mock test interface with real-exam question palettes, section navigation, negative marking (-1/3), per-question speed radar analytics, and mistake tracking.',
            '• Topic-Wise PYQ Bank & Solved Papers: 21,483+ structured bilingual previous year questions filterable by exam, year, subject, chapter, and topic, plus printable A4 bilingual practice & solved PDF sheets.',
            '• Complete NCERT Class 9 & 10 Bilingual Pro Science Notes: Chapter-wise Physics, Chemistry & Biology notes featuring animated SVG interactive labs, visual diagrams, railway hotspot callouts, and memory tricks.',
          ],
        },
        {
          heading: '3. Accessible & Affordable Learning Model',
          paragraphs: [
            `Shift 1 of every exam series and full NCERT Science text notes remain open for free student access. Students seeking full test series coverage across 8,300+ mocks, interactive labs, and printable solved PDFs can unlock Pass Pro by paying ₹49 for 18 months (base ₹99, with wallet and auto offer applied; one-time Razorpay payment, no auto-debit) or earn a 90-day trial by inviting verified friends during launch promotions.`,
          ],
        },
        {
          heading: '4. Independent Status',
          paragraphs: [
            `${meta.brandName} is a private educational initiative and is NOT affiliated with the Ministry of Railways, any Railway Recruitment Board (RRB/RRC), RDSO, or Tata Consultancy Services (TCS / TCS iON).`,
          ],
        },
        {
          heading: '5. Editorial & Content Verification Standards',
          paragraphs: [
            'Every mock test series, bilingual science note, exam calendar table, and syllabus guide published on RailwayPrep PRO is compiled and cross-checked against official Railway Recruitment Board (RRB) CEN notifications, Digialm candidate response keys, and NCERT Class 9–10 textbooks.',
            'Previous-year questions are enriched with original step-by-step solutions written specifically for student preparation. When students submit an error report or new question correction, our editorial review team verifies it against official sources before updating the question bank.',
          ],
        },
      ],
    },

    privacy: {
      key: 'privacy',
      slug: '/privacy-policy',
      tabLabel: 'Privacy Policy',
      title: `Privacy Policy — ${meta.brandName}`,
      subtitle: `Last updated: ${POLICY_LAST_UPDATED}`,
      alertBanner: null,
      sections: [
        {
          heading: '1. Overview & Scope',
          paragraphs: [
            `At ${meta.brandName} (${meta.websiteUrl}), protecting student privacy and account security is a core priority. This Privacy Policy describes what information we collect, how we use and protect it, and your rights over your personal data under applicable Indian law including the Digital Personal Data Protection (DPDP) framework.`,
          ],
        },
        {
          heading: '2. Information We Collect',
          paragraphs: [
            '• Account Information: When you register or sign in using Google OAuth or email authentication (powered by Supabase Auth), we store your full name, email address, target exam preference, and optional referral code.',
            '• Study & Performance Telemetry: Test scores, answer logs, per-question time profiles, study streaks, and Mistake Notebook items are stored in browser localStorage and synced to your cloud account so you can resume tests and review solutions across devices.',
            '• Account Activity & Device Information: When you are signed in, we record login and session events, the pages you visit on the platform, and basic device information (device type, operating system, browser, app version, language and screen size) to keep accounts secure, prevent misuse of referrals and rewards, and provide support. For security checks we store only a one-way hashed form of your IP address, never the raw IP address. This activity information is visible only to authorised administrators, is never sold or used for advertising, and is automatically deleted after 90 days.',
            '• Support Communications: Emails sent to our support desk along with transaction reference numbers needed to resolve activation or refund queries.',
            '• Email Delivery Records: For emails we send you (such as account, payment and support messages), we record delivery status and whether the email was opened or a link in it was clicked. This helps us confirm important messages reached you and fix delivery problems. These records are visible only to authorised administrators and are never sold.',
          ],
        },
        {
          heading: '3. Payment Processing & Security',
          paragraphs: [
            `Online checkout payments for Pass Pro memberships (INR ₹${meta.passProPrice}) are processed securely through Razorpay (an RBI-authorized, PCI-DSS compliant payment aggregator supporting UPI, GPay, PhonePe, Paytm, Debit/Credit Cards & NetBanking) using TLS/HTTPS encryption.`,
            `${meta.brandName} does NOT collect, process, or store your debit/credit card numbers, CVV, net-banking passwords, or UPI PINs on our servers. We only store Razorpay order/payment IDs, transaction status, plan amount, and activation timestamp to unlock your subscription and generate support records.`,
          ],
        },
        {
          heading: '4. Cookies, Consent Choices & Advertising Partners',
          paragraphs: [
            'We use essential browser storage (localStorage and session tokens) strictly required for login persistence, saved exam sessions, language preferences, and progress sync.',
            'Free-tier pages may display advertisements served by Google AdSense. Third-party vendors, including Google, use cookies to serve ads based on a visitor\'s prior visits to this website or other websites. Google\'s use of advertising cookies enables it and its partners to serve personalised ads based on visits to this site and/or other sites on the Internet.',
            'Anonymous Visitor ID (Analytics Consent Only): If you accept analytics cookies, we store a random anonymous visitor ID in your browser (localStorage) together with first-seen and last-seen dates and a visit count. Its only purpose is to measure new versus returning students in aggregate so we can improve RailwayPrep. It is not derived from your IP address, device fingerprint, name, email or phone number, and your IP address is never used to identify you across visits. If you later sign in, this anonymous ID may be linked to your account so you are not counted twice, and Google Analytics receives only a pseudonymous account ID, never your email, phone number or name. Visitor records are deleted after 90 days without a visit. If you reject analytics cookies or withdraw consent later through Cookie Settings, the visitor ID is deleted from your browser and no cross-visit identity is stored; a separate short-lived session ID that disappears when the browser session ends may still be used to count visits within that session.',
            'We honour your privacy choices using Regional Google Consent Mode v2: visitors from the EEA, UK, and Switzerland start with non-essential analytics and personalised ad cookies turned off until explicitly accepted, while visitors in India and other regions can opt out anytime using the Cookie Settings link in the website footer. Selecting "Reject All" or "Essential" disables analytics storage cookies and personalised ad cookies; free-tier pages may then serve only non-personalised / cookieless contextual Limited Ads. You can also opt out of personalised advertising via Google Ads Settings (adssettings.google.com) or www.aboutads.info. Paid Pass Pro members receive a completely ad-free learning environment.',
          ],
        },
        {
          heading: '5. Data Sharing, Retention & Account Deletion',
          paragraphs: [
            `We do NOT sell, rent, or trade student personal information to third-party telemarketers or data brokers. Data is shared strictly with essential infrastructure providers (Supabase for authentication/database hosting, Cloudflare for edge security/delivery, and Razorpay for checkout processing).`,
            `You may request permanent deletion of your ${meta.brandName} account and associated cloud test history at any time by emailing ${meta.supportEmail} from your registered email address. Verified deletion requests are completed within 7 business days.`,
          ],
        },
      ],
    },

    terms: {
      key: 'terms',
      slug: '/terms-and-conditions',
      tabLabel: 'Terms & Conditions',
      title: 'Terms and Conditions',
      subtitle: `Last updated: ${POLICY_LAST_UPDATED}`,
      alertBanner: null,
      sections: [
        {
          heading: '1. Acceptance of Terms',
          paragraphs: [
            `By accessing, browsing, creating an account, or purchasing Pass Pro on ${meta.brandName} (${meta.websiteUrl}), you agree to be bound by these Terms and Conditions and all applicable policies published on this website.`,
          ],
        },
        {
          heading: '2. Educational Use & Content License',
          paragraphs: [
            `${meta.brandName} provides computer-based exam simulations, solved shift papers, NCERT Science visuals, and revision notes strictly for individual, non-commercial educational preparation. Automated scraping, bulk downloading for commercial redistribution, or reselling paid study PDFs and mock test banks is strictly prohibited and may result in immediate account suspension.`,
          ],
        },
        {
          heading: '3. Account Integrity & Pricing (INR)',
          paragraphs: [
            `Accounts are licensed for single-student personal usage. Pass Pro pricing is listed clearly in Indian Rupees (INR ₹) at ₹${meta.passProPrice} per ${meta.passProValidityDays}-day term (promotional rate compared against standard ₹${meta.passProRegularPrice} tier). Final payable amounts are displayed transparently prior to Razorpay checkout confirmation.`,
            'Payments are processed online through Razorpay, and Pass Pro access activates automatically upon cryptographic signature / webhook verification.',
          ],
        },
        {
          heading: '4. Simulated Scores & Examination Results',
          paragraphs: [
            'All-India ranks, expected cutoffs, score predictors, and percentile metrics displayed on the portal are statistical estimates derived from user submissions and historical exam trends. They are provided purely for practice analytics and do not represent or guarantee selection in official Railway Recruitment Board (RRB) examinations.',
          ],
        },
        {
          heading: '5. Intellectual Property & Third-Party Trademarks',
          paragraphs: [
            `All platform UI designs, original bilingual explanations, animated SVG science simulators, and software workflows are the intellectual property of ${meta.brandName}. References to RRB, Railway Recruitment Boards, Indian Railways, or TCS / TCS iON are strictly descriptive of exam syllabi and CBT interface familiarity and imply zero endorsement or affiliation.`,
          ],
        },
        {
          heading: '6. Governing Law & Disputes',
          paragraphs: [
            'These Terms are governed by and construed in accordance with the laws of India. Any disputes arising from use of this portal or digital subscriptions shall first be addressed through our Grievance Officer before invoking competent courts in India.',
          ],
        },
      ],
    },

    refund: {
      key: 'refund',
      slug: '/refund-policy',
      tabLabel: 'Refund & Cancellation',
      title: 'Refund & Cancellation Policy',
      subtitle: `Last updated: ${POLICY_LAST_UPDATED}`,
      alertBanner: null,
      sections: [
        {
          heading: '1. Cancellation Policy (Digital Subscriptions)',
          paragraphs: [
            `${meta.brandName} Pass Pro memberships (₹${meta.passProPrice} / Year) and downloadable/printable PDF libraries are 100% digital educational services unlocked on your account after payment verification and activation. Because digital access to all mock tests, interactive labs, and PDF downloads begins upon activation, standard order cancellations after digital delivery/activation are not applicable.`,
          ],
        },
        {
          heading: '2. Eligible Refund Cases (100% Full Refund)',
          paragraphs: [
            'You are eligible for a full refund in the following verified situations:',
            '• Duplicate Payment: Amount was debited more than once for the same Pass Pro order.',
            '• Failed / Pending Debit Without Activation: Payment was deducted from your bank account/UPI/card, you shared your Razorpay Payment ID, and Pass Pro access was still not activated within 24 hours of reporting.',
            '• Unresolved Service Outage: Verified technical inability to access paid Pass Pro features reported within 48 hours of purchase that our support engineers cannot resolve.',
          ],
        },
        {
          heading: '3. Refund Processing Timeline',
          paragraphs: [
            'Approved refunds are initiated within 48 hours of verification and credited to your original payment method within 5–7 business days, subject to your bank / UPI app settlement schedule.',
          ],
        },
        {
          heading: '4. How to Request Activation Support or a Refund',
          paragraphs: [
            `Write to ${meta.supportEmail} with your registered account email, Razorpay Payment ID, payment date, and brief issue note. Our team verifies and responds within 24 business hours.`,
          ],
        },
      ],
    },

    shipping: {
      key: 'shipping',
      slug: '/shipping-policy',
      tabLabel: 'Digital Delivery Policy',
      title: 'Shipping & Digital Delivery Policy',
      subtitle: `Last updated: ${POLICY_LAST_UPDATED}`,
      alertBanner: null,
      sections: [
        {
          heading: '1. 100% Digital Educational Platform (Zero Physical Shipping)',
          paragraphs: [
            `${meta.brandName} offers exclusively digital educational products and online SaaS services—namely CBT Mock Test Series access, Interactive NCERT Science Labs, Topic-Wise PYQ Drills, and A4 Printable Study PDFs. We do NOT sell or ship physical books, printed courier packages, or hardware goods directly (third-party bookstore links on our Books page redirect to Amazon.in, whose own shipping terms apply).`,
            'Consequently, there are zero courier charges, zero packaging fees, and zero physical shipping timelines on any purchase made on RailwayPrep PRO.',
          ],
        },
        {
          heading: '2. Delivery Method & Activation Timeline',
          paragraphs: [
            '• Razorpay Online Checkout: Upon successful payment and cryptographic verification via Razorpay (UPI, GPay, PhonePe, Cards, or NetBanking), Pass Pro access is provisioned digitally onto your registered RailwayPrep PRO account immediately.',
            '• Access Location: Once activated, you receive online dashboard access to all unlocked mock tests, pro visual science chapters, and browser-generated A4 PDF exports—accessible 24×7 from mobile, tablet, or desktop browsers.',
          ],
        },
        {
          heading: '3. Non-Delivery Troubleshooting',
          paragraphs: [
            `If your account still shows Free status after your payment has been verified, sign out and log back in to refresh your profile. If it is still not active, email your Razorpay Payment ID and registered email to ${meta.supportEmail} and our team will check the verification status.`,
          ],
        },
      ],
    },

    disclaimer: {
      key: 'disclaimer',
      slug: '/disclaimer',
      tabLabel: 'Disclaimer',
      title: 'Government & Trademark Disclaimer',
      subtitle: `Last updated: ${POLICY_LAST_UPDATED}`,
      alertBanner: {
        title: 'Important Non-Affiliation Notice',
        body: `${meta.brandName} is an independent private educational portal. It is NOT an official website of, nor affiliated with, endorsed by, or connected to the Ministry of Railways, Railway Recruitment Boards (RRBs), Railway Recruitment Cells (RRCs), RDSO, Government of India, or Tata Consultancy Services (TCS / TCS iON).`,
      },
      sections: [
        {
          heading: '1. Previous Year Question Papers & Fair Educational Use',
          paragraphs: [
            'Past RRB ALP, Technician, NTPC, and Group D question papers and answer keys referenced on this platform were originally released in the public domain for candidate response sheets and objection review. RailwayPrep PRO compiles, translates, and enriches them with original step-by-step explanations and visual simulations strictly for educational exam practice.',
          ],
        },
        {
          heading: '2. Always Verify Official Recruitment Notices',
          paragraphs: [
            'For authentic CEN recruitment notifications, exam dates, admit cards, city intimation slips, fee rules, and official results, candidates must always rely solely on government portals such as indianrailways.gov.in and regional RRB websites (e.g., rrbcdg.gov.in, rrbapply.gov.in).',
          ],
        },
        {
          heading: '3. Statistical Cutoffs, Ranks & Calculators',
          paragraphs: [
            'Cutoff predictors, shift normalisation averages, salary estimates, and score percentiles shown across RailwayPrep PRO tools are independent statistical projections derived from student-submitted scores and published 7th CPC / CEN formulas. They are strictly educational aids and do not guarantee final merit list selection or normalised official marks.',
          ],
        },
        {
          heading: '4. Content Accuracy & Corrections',
          paragraphs: [
            `While our editorial team reviews bilingual solutions, diagrams, and exam summaries regularly against NCERT textbooks and official keys, candidates who notice any clerical discrepancy or translation issue are encouraged to write to ${meta.supportEmail} with the Question ID or URL for prompt review.`,
          ],
        },
      ],
    },

    contact: {
      key: 'contact',
      slug: '/contact-us',
      tabLabel: 'Contact & Grievance',
      title: 'Contact Us & Grievance Redressal',
      subtitle: `${meta.brandName} • Student Support & Compliance Desk`,
      alertBanner: null,
      sections: [
        {
          heading: '1. Student Support & Payment Helpdesk',
          paragraphs: [
            `For Pass Pro activation support, refund inquiries, account deletion requests, error reports, or copyright queries, contact us at ${meta.supportEmail}. Please include your registered account email and any relevant Transaction / Payment ID so we can assist swiftly.`,
          ],
        },
        {
          heading: '2. Operating Hours & SLA',
          paragraphs: [
            `Support Hours: ${meta.supportHours}`,
            `Target Response Time: ${meta.responseSla}`,
            ...(meta.supportPhone ? [`Support Helpline: ${meta.supportPhone}`] : []),
            ...(meta.registeredAddress ? [`Operating Address: ${meta.registeredAddress}`] : []),
          ],
        },
        {
          heading: '3. Grievance Redressal Officer',
          paragraphs: [
            `Designated Desk: ${meta.grievanceOfficerName}`,
            ...(meta.legalEntityName ? [`Entity: ${meta.legalEntityName}`] : []),
            `Grievance Email: ${meta.supportEmail}`,
            'All formal payment, consumer, and content takedown grievances are acknowledged within 48 business hours and resolved within applicable statutory timelines.',
          ],
        },
        {
          heading: '4. Independent Status',
          paragraphs: [
            `${meta.brandName} is an independent educational practice portal. It is NOT affiliated with the Ministry of Railways, any Railway Recruitment Board (RRB/RRC), RDSO, or TCS / TCS iON. For official notifications, admit cards and results, always check the official RRB website for your zone.`,
          ],
        },
        {
          heading: '5. Editorial Corrections & Institutional Feedback',
          paragraphs: [
            `Teachers, coaching educators, and students who wish to report an answer-key discrepancy, syllabus update, copyright concern, or broken link can write directly to ${meta.supportEmail}. Validated academic corrections are prioritised across our 8,300+ mock papers and 21,483+ bilingual PYQ explanations.`,
          ],
        },
      ],
    },
    dmca: {
      key: 'dmca',
      slug: '/dmca-policy',
      tabLabel: 'DMCA & Copyright',
      title: 'DMCA & Copyright Policy',
      subtitle: 'How to report copyright infringement on RailwayPrep PRO and how takedown and counter-notice requests are handled',
      alertBanner: null,
      sections: [
        {
          heading: '1. Respect for Copyright',
          paragraphs: [
            `${meta.brandName} (${meta.websiteUrl}) respects the intellectual property rights of others and expects its users to do the same. Study material, notes, explanations, diagrams and original content published on this portal are created for railway exam preparation. Previous-year questions are reproduced for educational practice with attribution to the respective examination; official notices, results and documents remain the property of Indian Railways and the Railway Recruitment Boards and are linked from their official websites.`,
            'If you believe that any content on this website infringes your copyright, you may submit a takedown notice as described below. We respond to valid notices in accordance with applicable copyright law, including the Information Technology Act, 2000 and, where applicable, the Digital Millennium Copyright Act (DMCA).',
          ],
        },
        {
          heading: '2. How to Submit a Takedown Notice',
          paragraphs: [
            `Send your notice by email to ${meta.supportEmail} with the subject line "Copyright Takedown Request". To help us act quickly, your notice should include:`,
            '• Your full name, organisation (if any) and a contact email address. • Identification of the copyrighted work you claim has been infringed (title, publication details and, where available, a link to the original work). • The exact URL(s) on railwayprep.com where the allegedly infringing material appears. • A statement that you have a good-faith belief that the use is not authorised by the copyright owner, its agent or the law. • A statement, under penalty of perjury, that the information in your notice is accurate and that you are the copyright owner or are authorised to act on the owner behalf. • Your electronic or physical signature.',
            'Incomplete notices may delay processing. Submitting a notice with false information may result in liability for damages under applicable law.',
          ],
        },
        {
          heading: '3. What Happens After a Valid Notice',
          paragraphs: [
            'We acknowledge valid takedown notices within 48 business hours. Where a notice is complete and appears valid, we will remove or disable access to the identified material within a reasonable time and, where appropriate, inform the user who provided the content.',
            'Material that is removed may be restored if we receive a valid counter-notice and no court order is obtained within the period described below.',
          ],
        },
        {
          heading: '4. Counter-Notice',
          paragraphs: [
            `If your content was removed and you believe it was removed by mistake or misidentification, you may send a counter-notice to ${meta.supportEmail} containing: your name and contact details, identification of the removed material and the URL where it appeared, a statement under penalty of perjury that you have a good-faith belief the material was removed by mistake or misidentification, and your consent to the jurisdiction of the competent courts in India.`,
            'If we receive a valid counter-notice, we may restore the material unless the original complainant informs us within 10–14 business days that they have filed a court action seeking to restrain the allegedly infringing activity.',
          ],
        },
        {
          heading: '5. Repeat Infringers and User Content',
          paragraphs: [
            'Accounts of users who repeatedly infringe copyright, or who repeatedly submit infringing questions, notes or documents, may be suspended or terminated. Students and contributors must upload or submit only content they have the right to share.',
            'Teachers, blogs and channels may use RailwayPrep open previous-year question pages with credit and a link back, as described on our Open Question Bank page. Bulk copying of our database, notes or explanations into paid apps, e-books or PDF bundles is not permitted.',
          ],
        },
        {
          heading: '6. Contact',
          paragraphs: [
            `Copyright and DMCA queries: ${meta.supportEmail}. Please include the exact URL(s) concerned so we can locate the material quickly. Support hours: ${meta.supportHours}. Target response time: ${meta.responseSla}.`,
          ],
        },
      ],
    },
  };
}

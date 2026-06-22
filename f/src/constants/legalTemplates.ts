/**
 * LEGAL DOCUMENT TEMPLATES
 * ==================================================================
 * 
 * Professional legal document templates for debt collection and litigation.
 * These templates include placeholders that can be dynamically replaced with case data.
 * 
 * Template Categories:
 * - Demand Letters
 * - Civil Complaints
 * - Motions
 * - Settlement Agreements
 * - Affidavits
 * - Summons
 * 
 * @version 1.0.0
 */

import { DocumentType, DocumentCategory } from '../types/legal-document';

export interface LegalTemplate {
  title: string;
  content: string;
  name: string;
  description: string;
  type: DocumentType;
  category: DocumentCategory;
}

export interface LegalTemplates {
  demand_letter: LegalTemplate;
  complaint: LegalTemplate;
  motion: LegalTemplate;
  settlement_agreement: LegalTemplate;
  affidavit: LegalTemplate;
  summons: LegalTemplate;
}

export const LEGAL_DOCUMENT_TEMPLATES: LegalTemplates = {
  demand_letter: {
    title: 'Demand Letter Template',
    name: 'Demand Letter',
    description: 'Formal demand letter for debt collection',
    type: 'demand_letter',
    category: 'pre_legal',
    content: `[DATE]

[DEBTOR_NAME]
[DEBTOR_ADDRESS]

Re: Outstanding Debt - Account #[ACCOUNT_NUMBER]

Dear [DEBTOR_NAME],

This letter serves as formal notice that you have an outstanding debt in the amount of $[DEBT_AMOUNT] that remains unpaid despite previous attempts to collect.

DEBT DETAILS:
- Original Creditor: [CREDITOR_NAME]
- Account Number: [ACCOUNT_NUMBER]
- Original Amount: $[ORIGINAL_AMOUNT]
- Current Balance: $[CURRENT_BALANCE]
- Date of Default: [DEFAULT_DATE]

DEMAND FOR PAYMENT:
You are hereby demanded to pay the full amount of $[DEBT_AMOUNT] within thirty (30) days from the date of this letter.

If you fail to pay this debt within the specified time period, we may pursue all available legal remedies, including but not limited to:
- Filing a lawsuit against you
- Seeking judgment for the full amount plus interest and costs
- Garnishment of wages or bank accounts
- Placement of liens on your property

DISPUTE RIGHTS:
If you dispute the validity of this debt, you must notify us in writing within thirty (30) days of receiving this letter.

Please remit payment immediately to avoid further collection action.

Sincerely,

[ATTORNEY_NAME]
[LAW_FIRM_NAME]
[ATTORNEY_ADDRESS]
[PHONE_NUMBER]`
  },
  
  complaint: {
    title: 'Civil Complaint Template',
    name: 'Civil Complaint',
    description: 'Civil complaint for debt collection lawsuit',
    type: 'complaint',
    category: 'legal_action',
    content: `IN THE [COURT_NAME]
[COUNTY] COUNTY, [STATE]

[PLAINTIFF_NAME],                    )
                                     )    Case No. [CASE_NUMBER]
    Plaintiff,                       )
                                     )    COMPLAINT
v.                                   )
                                     )
[DEFENDANT_NAME],                    )
                                     )
    Defendant.                       )

TO THE HONORABLE COURT:

NOW COMES the Plaintiff, [PLAINTIFF_NAME], by and through undersigned counsel, and for their Complaint against Defendant states as follows:

PARTIES

1. Plaintiff [PLAINTIFF_NAME] is [PLAINTIFF_DESCRIPTION].

2. Defendant [DEFENDANT_NAME] is [DEFENDANT_DESCRIPTION].

JURISDICTION AND VENUE

3. This Court has jurisdiction over this matter pursuant to [JURISDICTION_BASIS].

4. Venue is proper in this Court pursuant to [VENUE_BASIS].

FACTUAL ALLEGATIONS

5. [FACTUAL_ALLEGATION_1]

6. [FACTUAL_ALLEGATION_2]

7. [FACTUAL_ALLEGATION_3]

COUNT I - [CAUSE_OF_ACTION]

8. Plaintiff incorporates by reference all preceding paragraphs.

9. [SPECIFIC_ALLEGATIONS_FOR_COUNT_I]

WHEREFORE, Plaintiff respectfully requests that this Court:
a) Enter judgment in favor of Plaintiff and against Defendant;
b) Award damages in the amount of $[DAMAGE_AMOUNT];
c) Award costs and attorney's fees;
d) Grant such other relief as the Court deems just and proper.

Respectfully submitted,

[ATTORNEY_NAME]
[BAR_NUMBER]
[LAW_FIRM_NAME]
[ADDRESS]
[PHONE_NUMBER]
[EMAIL]

Attorney for Plaintiff`
  },
  
  motion: {
    title: 'Motion Template',
    name: 'Motion',
    description: 'Legal motion template',
    type: 'motion',
    category: 'court_documents',
    content: `IN THE [COURT_NAME]
[COUNTY] COUNTY, [STATE]

[PLAINTIFF_NAME],                    )
                                     )    Case No. [CASE_NUMBER]
    Plaintiff,                       )
                                     )    MOTION FOR [MOTION_TYPE]
v.                                   )
                                     )
[DEFENDANT_NAME],                    )
                                     )
    Defendant.                       )

TO THE HONORABLE COURT:

NOW COMES [MOVING_PARTY], by and through undersigned counsel, and respectfully moves this Court for [RELIEF_SOUGHT], and in support thereof states as follows:

BACKGROUND

1. [BACKGROUND_FACT_1]

2. [BACKGROUND_FACT_2]

3. [BACKGROUND_FACT_3]

ARGUMENT

I. [LEGAL_ARGUMENT_HEADING_1]

[LEGAL_ARGUMENT_1]

II. [LEGAL_ARGUMENT_HEADING_2]

[LEGAL_ARGUMENT_2]

CONCLUSION

For the foregoing reasons, [MOVING_PARTY] respectfully requests that this Court grant this Motion and [SPECIFIC_RELIEF_REQUESTED].

Respectfully submitted,

[ATTORNEY_NAME]
[BAR_NUMBER]
[LAW_FIRM_NAME]
[ADDRESS]
[PHONE_NUMBER]
[EMAIL]

Attorney for [MOVING_PARTY]`
  },
  
  settlement_agreement: {
    title: 'Settlement Agreement Template',
    name: 'Settlement Agreement',
    description: 'Settlement agreement for debt resolution',
    type: 'settlement_agreement',
    category: 'settlement',
    content: `SETTLEMENT AGREEMENT

This Settlement Agreement ("Agreement") is entered into on [DATE], between [PLAINTIFF_NAME] ("Plaintiff") and [DEFENDANT_NAME] ("Defendant").

RECITALS

WHEREAS, Plaintiff filed a lawsuit against Defendant in [COURT_NAME], Case No. [CASE_NUMBER];

WHEREAS, the parties desire to settle all claims and disputes between them;

NOW, THEREFORE, in consideration of the mutual covenants contained herein, the parties agree as follows:

1. SETTLEMENT PAYMENT
Defendant agrees to pay Plaintiff the sum of $[SETTLEMENT_AMOUNT] in full settlement of all claims.

2. PAYMENT TERMS
Payment shall be made as follows: [PAYMENT_TERMS]

3. RELEASE
Upon receipt of the settlement payment, Plaintiff releases Defendant from all claims related to [CLAIM_DESCRIPTION].

4. DISMISSAL
Upon execution of this Agreement, the parties will file a joint motion to dismiss the lawsuit with prejudice.

5. CONFIDENTIALITY
The terms of this Agreement shall remain confidential except as required by law.

6. ENTIRE AGREEMENT
This Agreement constitutes the entire agreement between the parties.

IN WITNESS WHEREOF, the parties have executed this Agreement on the date first written above.

PLAINTIFF:                          DEFENDANT:

_________________________          _________________________
[PLAINTIFF_NAME]                   [DEFENDANT_NAME]

Date                               Date`
  },
  
  affidavit: {
    title: 'Affidavit Template',
    name: 'Affidavit',
    description: 'Sworn affidavit template',
    type: 'affidavit',
    category: 'court_documents',
    content: `STATE OF [STATE]
COUNTY OF [COUNTY]

AFFIDAVIT OF [AFFIANT_NAME]

I, [AFFIANT_NAME], being first duly sworn, depose and state as follows:

1. I am over the age of eighteen (18) years and competent to make this affidavit.

2. I have personal knowledge of the facts stated herein.

3. [STATEMENT_1]

4. [STATEMENT_2]

5. [STATEMENT_3]

6. This affidavit is made in support of [PURPOSE].

7. I declare under penalty of perjury that the foregoing is true and correct.

FURTHER AFFIANT SAYETH NOT.

_________________________
[AFFIANT_NAME]

Subscribed and sworn to before me this ___ day of ________, 20__.

_________________________
Notary Public
My Commission Expires: ________`
  },
  
  summons: {
    title: 'Summons Template',
    name: 'Summons',
    description: 'Court summons template',
    type: 'summons',
    category: 'court_documents',
    content: `IN THE [COURT_NAME]
[COUNTY] COUNTY, [STATE]

[PLAINTIFF_NAME],                    )
                                     )    Case No. [CASE_NUMBER]
    Plaintiff,                       )
                                     )    SUMMONS
v.                                   )
                                     )
[DEFENDANT_NAME],                    )
                                     )
    Defendant.                       )

TO: [DEFENDANT_NAME]
    [DEFENDANT_ADDRESS]

YOU ARE HEREBY SUMMONED and required to serve upon plaintiff's attorney, whose address is [ATTORNEY_ADDRESS], an answer to the complaint which is herewith served upon you, within [DAYS] days after service of this summons upon you, exclusive of the day of service.

If you fail to do so, judgment by default will be taken against you for the relief demanded in the complaint.

DATED: [DATE]

_________________________
Clerk of Court

[COURT_SEAL]`
  }
};

/**
 * Get a template by type
 */
export const getTemplate = (type: keyof LegalTemplates): LegalTemplate | undefined => {
  return LEGAL_DOCUMENT_TEMPLATES[type];
};

/**
 * Replace placeholders in template with actual values
 */
export const fillTemplate = (template: string, values: Record<string, string>): string => {
  let result = template;
  Object.entries(values).forEach(([key, value]) => {
    const placeholder = `[${key}]`;
    result = result.replace(new RegExp(placeholder, 'g'), value);
  });
  return result;
};

/**
 * Get all available template types
 */
export const getTemplateTypes = (): Array<keyof LegalTemplates> => {
  return Object.keys(LEGAL_DOCUMENT_TEMPLATES) as Array<keyof LegalTemplates>;
};

/**
 * Validate if a template has all required placeholders filled
 */
export const validateTemplate = (content: string): { isValid: boolean; missingPlaceholders: string[] } => {
  const placeholderRegex = /\[([A-Z_]+)\]/g;
  const matches = content.match(placeholderRegex);
  
  return {
    isValid: !matches || matches.length === 0,
    missingPlaceholders: matches || []
  };
};
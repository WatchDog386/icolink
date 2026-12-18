import { apiFetch, ApiError, openFile } from "@/lib/api";

/**
 * The activation application, modelled on Paystack's compliance form for a
 * Kenyan business: Profile, Contact, Owners, Documents (registered businesses
 * only), Account and Service agreement.
 *
 * Field ids are the API's own keys, so a step's answers go to
 * PATCH /v1/compliance unchanged. People and documents are saved as they are
 * added, through their own endpoints. The backend (ComplianceProfile::
 * missingFields) is the final word on what's required; the rules here mirror
 * it so the stepper can show progress as the owner types.
 */

export type ComplianceStatus = "draft" | "in_review" | "approved" | "rejected";

/** Form values are strings; a ticked declaration or a "Yes" is "yes". */
export type Answers = Record<string, string>;

export interface Option {
  value: string;
  label: string;
}

export interface ComplianceField {
  id: string;
  label: string;
  type:
    | "text"
    | "email"
    | "tel"
    | "url"
    | "select"
    | "textarea"
    | "number"
    | "date"
    | "checkbox"
    | "yesno";
  required: boolean;
  /** A list, or one that depends on earlier answers (category on industry). */
  options?: Option[] | ((a: Answers) => Option[]);
  /** Keep a saved value that isn't in the list (answers from before it was a list). */
  keepUnknown?: boolean;
  placeholder?: string;
  /** A line of guidance under the input. */
  hint?: string;
  /** Half width beside its neighbour on wider screens. */
  half?: boolean;
  /** Shown, and so required, only when this holds. */
  when?: (a: Answers) => boolean;
  /** A checkbox that reads "I accept the {label}". */
  declaration?: boolean;
  /** The page a declaration accepts, opened from its label. */
  link?: string;
  /** Bounds for a number or date input. */
  min?: string;
  max?: string;
}

export type StepId = "profile" | "contact" | "owners" | "documents" | "account" | "agreement";

export interface ComplianceStep {
  id: StepId;
  label: string;
  detail: string;
  /** Plain questions, the people on the business, or its documents. */
  kind: "fields" | "people" | "documents";
  fields: ComplianceField[];
  /** Only some businesses see this step. */
  when?: (a: Answers) => boolean;
}

/* ───────────────────────────────────────────────────────── reference lists */

export const COUNTRIES: Option[] = [
  { value: "KE", label: "Kenya" },
  { value: "UG", label: "Uganda" },
  { value: "TZ", label: "Tanzania" },
  { value: "RW", label: "Rwanda" },
];

const CURRENCY: Record<string, string> = { KE: "KES", UG: "UGX", TZ: "TZS", RW: "RWF" };

export const BUSINESS_TYPES: Option[] = [
  { value: "starter", label: "Starter business (not yet registered)" },
  { value: "registered", label: "Registered business" },
];

export const REGISTRATION_TYPES: Option[] = [
  { value: "sole_proprietorship", label: "Sole proprietorship (business name)" },
  { value: "partnership", label: "Partnership" },
  { value: "limited_company", label: "Limited company" },
  { value: "ngo", label: "Non-profit organisation (NGO)" },
];

export const SIZES: Option[] = [
  { value: "1-5", label: "1 - 5 people" },
  { value: "6-20", label: "6 - 20 people" },
  { value: "21-50", label: "21 - 50 people" },
  { value: "51-200", label: "51 - 200 people" },
  { value: "200+", label: "200+ people" },
];

/** A starter business can collect up to KES 600,000 before it must register. */
export const ANNUAL_VOLUMES: Option[] = [
  { value: "under_600k", label: "Less than KES 600,000" },
  { value: "600k_5m", label: "KES 600,000 – 5 million" },
  { value: "5m_20m", label: "KES 5 – 20 million" },
  { value: "20m_100m", label: "KES 20 – 100 million" },
  { value: "100m_1b", label: "KES 100 million – 1 billion" },
  { value: "over_1b", label: "Over KES 1 billion" },
];

const opts = (pairs: [string, string][]): Option[] =>
  pairs.map(([value, label]) => ({ value, label }));

/** Industries, each with the categories Paystack-style onboarding offers under it. */
export const INDUSTRIES: Record<string, { label: string; categories: Option[] }> = {
  agriculture: {
    label: "Agriculture",
    categories: opts([
      ["farm_produce", "Farm produce"],
      ["agro_dealers", "Agro-dealers and farm inputs"],
      ["livestock", "Livestock and dairy"],
      ["agri_other", "Other agriculture"],
    ]),
  },
  digital: {
    label: "Digital services",
    categories: opts([
      ["software", "Software and SaaS"],
      ["web_development", "Web development and programming"],
      ["digital_marketing", "Digital marketing"],
      ["online_content", "Online courses and content"],
      ["apps_gaming", "Apps and online games"],
      ["digital_other", "Other digital services"],
    ]),
  },
  education: {
    label: "Education",
    categories: opts([
      ["schools", "Nursery, primary and secondary schools"],
      ["higher_education", "Colleges and universities"],
      ["tutoring", "Tutoring and training"],
      ["education_other", "Other education"],
    ]),
  },
  events: {
    label: "Events and entertainment",
    categories: opts([
      ["ticketing", "Events and ticketing"],
      ["media", "Media and entertainment"],
      ["fitness", "Gyms and fitness"],
      ["events_other", "Other events and entertainment"],
    ]),
  },
  financial: {
    label: "Financial services",
    categories: opts([
      ["saccos", "SACCOs and savings groups"],
      ["lending", "Microfinance and lending"],
      ["insurance", "Insurance"],
      ["investments", "Investments"],
      ["financial_other", "Other financial services"],
    ]),
  },
  gaming: {
    label: "Betting and gaming",
    categories: opts([
      ["betting", "Sports betting"],
      ["lottery", "Lotteries and gaming"],
    ]),
  },
  health: {
    label: "Health",
    categories: opts([
      ["clinics", "Hospitals and clinics"],
      ["pharmacy", "Pharmacies"],
      ["diagnostics", "Laboratories and diagnostics"],
      ["wellness", "Wellness and beauty"],
      ["health_other", "Other health"],
    ]),
  },
  hospitality: {
    label: "Hospitality",
    categories: opts([
      ["restaurants", "Restaurants and cafés"],
      ["hotels", "Hotels and lodging"],
      ["bars", "Bars and lounges"],
      ["catering", "Catering"],
      ["hospitality_other", "Other hospitality"],
    ]),
  },
  logistics: {
    label: "Transport and logistics",
    categories: opts([
      ["courier", "Courier and delivery"],
      ["freight", "Freight and haulage"],
      ["ride_hailing", "Taxis and ride-hailing"],
      ["logistics_other", "Other transport and logistics"],
    ]),
  },
  nonprofit: {
    label: "Non-profits and religious organisations",
    categories: opts([
      ["charity", "Charities and NGOs"],
      ["religious", "Churches and religious organisations"],
      ["nonprofit_other", "Other non-profits"],
    ]),
  },
  professional: {
    label: "Professional services",
    categories: opts([
      ["consulting", "Consulting"],
      ["legal", "Legal services"],
      ["accounting", "Accounting and tax"],
      ["agencies", "Marketing and creative agencies"],
      ["professional_other", "Other professional services"],
    ]),
  },
  real_estate: {
    label: "Real estate",
    categories: opts([
      ["rent", "Rent and property management"],
      ["construction", "Construction"],
      ["property_sales", "Property sales and agents"],
    ]),
  },
  retail: {
    label: "Retail",
    categories: opts([
      ["groceries", "Groceries and supermarkets"],
      ["fashion", "Fashion and clothing"],
      ["electronics", "Electronics and phones"],
      ["beauty", "Beauty and cosmetics"],
      ["home", "Home and furniture"],
      ["books", "Books and stationery"],
      ["retail_other", "Other retail"],
    ]),
  },
  travel: {
    label: "Travel and tourism",
    categories: opts([
      ["tours", "Travel agencies and tours"],
      ["tickets", "Airline and bus tickets"],
      ["car_hire", "Car hire"],
    ]),
  },
  utilities: {
    label: "Utilities",
    categories: opts([
      ["energy", "Energy and solar"],
      ["water", "Water"],
      ["internet", "Internet and telecoms"],
    ]),
  },
  other: {
    label: "Other",
    categories: opts([["other", "Other"]]),
  },
};

const INDUSTRY_OPTIONS: Option[] = Object.entries(INDUSTRIES).map(([value, i]) => ({
  value,
  label: i.label,
}));

export const KENYAN_COUNTIES: Option[] = [
  "Baringo",
  "Bomet",
  "Bungoma",
  "Busia",
  "Elgeyo-Marakwet",
  "Embu",
  "Garissa",
  "Homa Bay",
  "Isiolo",
  "Kajiado",
  "Kakamega",
  "Kericho",
  "Kiambu",
  "Kilifi",
  "Kirinyaga",
  "Kisii",
  "Kisumu",
  "Kitui",
  "Kwale",
  "Laikipia",
  "Lamu",
  "Machakos",
  "Makueni",
  "Mandera",
  "Marsabit",
  "Meru",
  "Migori",
  "Mombasa",
  "Murang'a",
  "Nairobi",
  "Nakuru",
  "Nandi",
  "Narok",
  "Nyamira",
  "Nyandarua",
  "Nyeri",
  "Samburu",
  "Siaya",
  "Taita-Taveta",
  "Tana River",
  "Tharaka-Nithi",
  "Trans Nzoia",
  "Turkana",
  "Uasin Gishu",
  "Vihiga",
  "Wajir",
  "West Pokot",
].map((c) => ({ value: c, label: c }));

export const KENYAN_BANKS: Option[] = opts([
  ["absa", "Absa Bank Kenya"],
  ["access", "Access Bank Kenya"],
  ["boa", "Bank of Africa Kenya"],
  ["baroda", "Bank of Baroda Kenya"],
  ["boi", "Bank of India"],
  ["citi", "Citibank Kenya"],
  ["consolidated", "Consolidated Bank of Kenya"],
  ["coop", "Co-operative Bank of Kenya"],
  ["credit", "Credit Bank"],
  ["dbk", "Development Bank of Kenya"],
  ["dtb", "Diamond Trust Bank"],
  ["dib", "DIB Bank Kenya"],
  ["ecobank", "Ecobank Kenya"],
  ["equity", "Equity Bank Kenya"],
  ["family", "Family Bank"],
  ["fcb", "First Community Bank"],
  ["gulf", "Gulf African Bank"],
  ["hfc", "HFC (HF Group)"],
  ["im", "I&M Bank"],
  ["kcb", "KCB Bank Kenya"],
  ["kingdom", "Kingdom Bank"],
  ["mayfair", "Mayfair CIB Bank"],
  ["nbk", "National Bank of Kenya"],
  ["ncba", "NCBA Bank Kenya"],
  ["paramount", "Paramount Bank"],
  ["postbank", "Postbank"],
  ["premier", "Premier Bank Kenya"],
  ["prime", "Prime Bank"],
  ["sbm", "SBM Bank Kenya"],
  ["sidian", "Sidian Bank"],
  ["stanbic", "Stanbic Bank Kenya"],
  ["standard", "Standard Chartered Bank Kenya"],
  ["uba", "UBA Kenya"],
  ["victoria", "Victoria Commercial Bank"],
]);

export const ID_TYPES: Option[] = [
  { value: "national_id", label: "National ID" },
  { value: "passport", label: "Passport" },
  { value: "alien_id", label: "Alien ID" },
];

export const ROLES: Option[] = [
  { value: "owner", label: "Owner" },
  { value: "partner", label: "Partner" },
  { value: "director", label: "Director" },
  { value: "shareholder", label: "Shareholder" },
  { value: "director_shareholder", label: "Director and shareholder" },
  { value: "trustee", label: "Trustee / board member" },
];

/** Roles that hold a share of the business, and so say how much. */
export const OWNING_ROLES = ["owner", "partner", "shareholder", "director_shareholder"];

export function labelOf(options: Option[], value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  return options.find((o) => o.value === value)?.label ?? String(value);
}

export function categoryLabel(industry: unknown, category: unknown): string | null {
  const list = typeof industry === "string" ? INDUSTRIES[industry]?.categories : undefined;
  return labelOf(list ?? [], category);
}

/* ───────────────────────────────────────────────────────────── conditions */

const registered = (a: Answers) => a["business_type"] === "registered";
const starter = (a: Answers) => a["business_type"] !== "registered";
const kenyan = (a: Answers) => (a["country"] || "KE") === "KE";

/* ──────────────────────────────────────────────────────────────── the steps */

export const complianceSteps: ComplianceStep[] = [
  {
    id: "profile",
    label: "Profile",
    detail: "Basic business information",
    kind: "fields",
    fields: [
      {
        id: "trading_name",
        label: "Trading name",
        type: "text",
        required: true,
        hint: "The name customers know you by. It appears on receipts and bank statements.",
      },
      {
        id: "description",
        label: "Description",
        type: "textarea",
        required: true,
        placeholder: "What does the business sell, and to whom?",
      },
      {
        id: "size",
        label: "Staff size",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select size",
        options: SIZES,
      },
      {
        id: "annual_volume",
        label: "Annual projected sales volume",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select volume",
        options: ANNUAL_VOLUMES,
      },
      {
        id: "industry",
        label: "Industry",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select industry",
        options: INDUSTRY_OPTIONS,
      },
      {
        id: "category",
        label: "Category",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select category",
        keepUnknown: true,
        options: (a) => INDUSTRIES[a["industry"] ?? ""]?.categories ?? [],
      },
      {
        id: "country",
        label: "Country",
        type: "select",
        required: true,
        half: true,
        options: COUNTRIES,
      },
      {
        id: "business_type",
        label: "Business type",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select business type",
        // The same two choices as sign-up.
        options: BUSINESS_TYPES,
      },
      {
        id: "registration_type",
        label: "Registration type",
        type: "select",
        required: true,
        placeholder: "How is the business registered?",
        options: REGISTRATION_TYPES,
        hint: "This decides which registration documents we ask for.",
        when: registered,
      },
      {
        id: "legal_name",
        label: "Legal business name",
        type: "text",
        required: true,
        hint: "Exactly as it appears on your registration certificate.",
        when: registered,
      },
      {
        id: "registration_number",
        label: "Registration number",
        type: "text",
        required: true,
        half: true,
        placeholder: "e.g. PVT-AB12CD3 or BN-XY34ZW5",
        when: registered,
      },
      {
        id: "registration_date",
        label: "Date of registration",
        type: "date",
        required: true,
        half: true,
        when: registered,
      },
      {
        id: "tax_pin",
        label: "Business KRA PIN",
        type: "text",
        // Optional for now; checked against the KRA format when given.
        required: false,
        half: true,
        placeholder: "e.g. P051234567X",
        hint: "Optional for now.",
        when: (a) => registered(a) && kenyan(a),
      },
      {
        id: "tax_pin",
        label: "Tax identification number",
        type: "text",
        required: true,
        half: true,
        when: (a) => registered(a) && !kenyan(a),
      },
      {
        id: "vat_number",
        label: "VAT number",
        type: "text",
        required: false,
        half: true,
        hint: "If the business is VAT registered.",
        when: registered,
      },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    detail: "How customers and ICOLINK reach you",
    kind: "fields",
    fields: [
      {
        id: "contact_name",
        label: "Contact person",
        type: "text",
        required: true,
        placeholder: "Full name",
      },
      {
        id: "contact_email",
        label: "Business email",
        type: "email",
        required: true,
        half: true,
        placeholder: "you@business.co.ke",
      },
      {
        id: "contact_phone",
        label: "Phone number",
        type: "tel",
        required: true,
        half: true,
        placeholder: "+254 7xx xxx xxx",
      },
      {
        id: "support_email",
        label: "Support email",
        type: "email",
        required: true,
        half: true,
        placeholder: "support@business.co.ke",
        hint: "Shown to customers on receipts and payment pages.",
      },
      {
        id: "dispute_email",
        label: "Disputes email",
        type: "email",
        required: false,
        half: true,
        placeholder: "disputes@business.co.ke",
        hint: "Where chargeback notices go. Defaults to your business email.",
      },
      {
        id: "address",
        label: "Office address",
        type: "text",
        required: true,
        placeholder: "Building, floor and street",
      },
      { id: "city", label: "Town / city", type: "text", required: true, half: true },
      {
        id: "county",
        label: "County",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select county",
        options: KENYAN_COUNTIES,
        when: kenyan,
      },
      {
        id: "county",
        label: "Region",
        type: "text",
        required: true,
        half: true,
        when: (a) => !kenyan(a),
      },
      {
        id: "postal_code",
        label: "Postal code",
        type: "text",
        required: false,
        half: true,
        placeholder: "e.g. 00100",
      },
      {
        id: "registered_address_same",
        label: "Is your registered address the same as your office address?",
        type: "yesno",
        required: true,
        when: registered,
      },
      {
        id: "registered_address",
        label: "Registered address",
        type: "textarea",
        required: true,
        placeholder: "As on your registration documents",
        when: (a) => registered(a) && a["registered_address_same"] === "no",
      },
      {
        id: "website",
        label: "Website",
        type: "url",
        required: false,
        placeholder: "https://business.co.ke",
      },
      {
        id: "twitter",
        label: "X (Twitter)",
        type: "text",
        required: false,
        half: true,
        placeholder: "@handle",
      },
      {
        id: "instagram",
        label: "Instagram",
        type: "text",
        required: false,
        half: true,
        placeholder: "@handle",
      },
      {
        id: "facebook",
        label: "Facebook",
        type: "text",
        required: false,
        placeholder: "facebook.com/yourpage",
      },
    ],
  },
  {
    id: "owners",
    label: "Owners",
    detail: "The people behind the business",
    kind: "people",
    fields: [],
  },
  {
    id: "documents",
    label: "Documents",
    detail: "Registration documents",
    kind: "documents",
    fields: [],
    when: registered,
  },
  {
    id: "account",
    label: "Account",
    detail: "Where we send your money",
    kind: "fields",
    fields: [
      {
        id: "settlement_method",
        label: "Settle payouts to",
        type: "select",
        required: true,
        placeholder: "Select where to receive payouts",
        options: (a) =>
          registered(a)
            ? [{ value: "bank", label: "Bank account" }]
            : [
                { value: "bank", label: "Bank account" },
                { value: "mpesa", label: "M-Pesa" },
              ],
      },
      {
        id: "bank_name",
        label: "Bank",
        type: "select",
        required: true,
        placeholder: "Select bank",
        options: KENYAN_BANKS,
        when: (a) => a["settlement_method"] === "bank" && kenyan(a),
      },
      {
        id: "bank_name",
        label: "Bank",
        type: "text",
        required: true,
        when: (a) => a["settlement_method"] === "bank" && !kenyan(a),
      },
      {
        id: "account_number",
        label: "Account number",
        type: "text",
        required: true,
        half: true,
        when: (a) => a["settlement_method"] === "bank",
      },
      {
        id: "branch_code",
        label: "Branch name or code",
        type: "text",
        required: true,
        half: true,
        when: (a) => a["settlement_method"] === "bank",
      },
      {
        id: "account_name",
        label: "Account name",
        type: "text",
        required: true,
        placeholder: "As on bank records",
        hint: "Must match your legal business name.",
        when: (a) => a["settlement_method"] === "bank" && registered(a),
      },
      {
        id: "account_name",
        label: "Account name",
        type: "text",
        required: true,
        placeholder: "As on bank records",
        hint: "Must be in the owner's name, as on their ID.",
        when: (a) => a["settlement_method"] === "bank" && starter(a),
      },
      {
        id: "account_type",
        label: "Account type",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select type",
        options: [
          { value: "current", label: "Current" },
          { value: "savings", label: "Savings" },
        ],
        when: (a) => a["settlement_method"] === "bank",
      },
      {
        id: "settlement_currency",
        label: "Account currency",
        type: "select",
        required: true,
        half: true,
        placeholder: "Select currency",
        options: (a) => {
          const local = CURRENCY[a["country"] || "KE"] ?? "KES";
          return [
            { value: local, label: local },
            { value: "USD", label: "USD" },
          ];
        },
        when: (a) => a["settlement_method"] === "bank",
      },
      {
        id: "mpesa_number",
        label: "M-Pesa number",
        type: "tel",
        required: true,
        placeholder: "+254 7xx xxx xxx",
        hint: "Registered in the owner's name.",
        when: (a) => a["settlement_method"] === "mpesa",
      },
      {
        id: "account_name",
        label: "Name on M-Pesa",
        type: "text",
        required: true,
        hint: "Must match the owner's ID.",
        when: (a) => a["settlement_method"] === "mpesa",
      },
    ],
  },
  {
    id: "agreement",
    label: "Service agreement",
    detail: "Terms and compliance agreements",
    kind: "fields",
    fields: [
      {
        id: "terms_accepted",
        label: "Terms of Service",
        type: "checkbox",
        required: true,
        declaration: true,
        link: "/terms",
      },
      {
        id: "privacy_accepted",
        label: "Privacy Policy",
        type: "checkbox",
        required: true,
        declaration: true,
        link: "/privacy",
      },
      {
        id: "aml_acknowledged",
        label: "Anti-Money Laundering Policy",
        type: "checkbox",
        required: true,
        declaration: true,
        link: "/aml",
      },
      {
        id: "data_processing_accepted",
        label: "Data Processing Agreement",
        type: "checkbox",
        required: true,
        declaration: true,
        link: "/data-processing",
      },
      {
        id: "signatory_name",
        label: "Signed by",
        type: "text",
        required: true,
        half: true,
        placeholder: "Full name",
      },
      {
        id: "signatory_title",
        label: "Title",
        type: "text",
        required: true,
        half: true,
        placeholder: "e.g. Director, Owner",
      },
    ],
  },
];

export const STEP_IDS: StepId[] = complianceSteps.map((s) => s.id);

/** The steps this business sees, given its answers so far. */
export function visibleSteps(a: Answers): ComplianceStep[] {
  return complianceSteps.filter((s) => !s.when || s.when(a));
}

export function visibleFields(step: ComplianceStep, a: Answers): ComplianceField[] {
  return step.fields.filter((f) => !f.when || f.when(a));
}

export function optionsFor(field: ComplianceField, a: Answers): Option[] {
  return typeof field.options === "function" ? field.options(a) : (field.options ?? []);
}

/** The owners step is named for who it asks about. */
export function stepLabel(step: ComplianceStep, a: Answers): string {
  return step.id === "owners" ? peopleConfig(a).stepLabel : step.label;
}

/** Whether a field has an acceptable answer. */
export function answered(field: ComplianceField, a: Answers): boolean {
  const v = (a[field.id] ?? "").trim();
  if (field.type === "yesno") return v === "yes" || v === "no";
  if (field.type === "checkbox") return v === "yes";
  if (field.type === "select" && !field.keepUnknown) {
    return optionsFor(field, a).some((o) => o.value === v);
  }
  return v !== "";
}

/* ───────────────────────────────────────────────────── people and documents */

export interface ComplianceDocument {
  id: number;
  type: string;
  label: string;
  person_id: number | null;
  name: string;
  mime_type: string;
  size: number;
  uploaded_at: string | null;
}

export interface CompliancePerson {
  id: number;
  role: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  dob: string | null;
  nationality: string | null;
  id_type: string | null;
  id_number: string | null;
  kra_pin: string | null;
  address: string | null;
  ownership_percent: number | null;
  is_pep: boolean | null;
  /** The front of their ID, or a passport's photo page. */
  id_document: ComplianceDocument | null;
  id_document_back: ComplianceDocument | null;
  /** Still needed before this person is complete, e.g. "id_document_back". */
  missing: string[];
}

/** The `missing` codes for a person's ID copies, as opposed to their details. */
export const ID_DOCUMENT_TYPES = ["id_document", "id_document_back"];

/** Whether this kind of ID has a back to copy: cards do, a passport doesn't. */
export const idHasBack = (idType: string | null) => idType !== "passport";

export interface PeopleConfig {
  stepLabel: string;
  /** "owner", "partner", "director or owner"… for "Add another …". */
  noun: string;
  intro: string;
  /** Roles to choose from; one role means it's fixed and not asked. */
  roles: Option[];
  /** The one person who owns all of it. */
  single: boolean;
  /** What must be true of the list, in words. */
  rule: string;
  sufficient: (people: CompliancePerson[]) => boolean;
}

const role = (value: string) => ROLES.filter((r) => r.value === value);

/** Who the owners step asks about, per business and registration type. */
export function peopleConfig(a: Answers): PeopleConfig {
  if (!registered(a)) {
    return {
      stepLabel: "Owner",
      noun: "owner",
      intro:
        "Tell us about the owner. Their name must match their ID and the account payouts go to.",
      roles: role("owner"),
      single: true,
      rule: "Add the business owner.",
      sufficient: (p) => p.length === 1,
    };
  }
  switch (a["registration_type"]) {
    case "sole_proprietorship":
      return {
        stepLabel: "Owner",
        noun: "owner",
        intro: "Tell us about the proprietor named on the business registration certificate.",
        roles: role("owner"),
        single: true,
        rule: "Add the business owner.",
        sufficient: (p) => p.length === 1,
      };
    case "partnership":
      return {
        stepLabel: "Partners",
        noun: "partner",
        intro: "Add every partner named on the business registration certificate.",
        roles: role("partner"),
        single: false,
        rule: "Add at least two partners.",
        sufficient: (p) => p.length >= 2,
      };
    case "ngo":
      return {
        stepLabel: "Trustees",
        noun: "trustee",
        intro: "Add the trustees or board members listed on your board resolution.",
        roles: role("trustee"),
        single: false,
        rule: "Add at least one trustee.",
        sufficient: (p) => p.length >= 1,
      };
    case "limited_company":
      return {
        stepLabel: "Directors & owners",
        noun: "director or shareholder",
        intro:
          "Add every director, and every shareholder who owns 10% or more, as listed on your CR-12.",
        roles: ROLES.filter((r) =>
          ["director", "shareholder", "director_shareholder"].includes(r.value),
        ),
        single: false,
        rule: "Add at least one director.",
        sufficient: (p) =>
          p.some((x) => x.role === "director" || x.role === "director_shareholder"),
      };
    default:
      return {
        stepLabel: "Owners",
        noun: "owner",
        intro: "Choose how your business is registered on the Profile step first.",
        roles: role("owner"),
        single: false,
        rule: "Add at least one owner.",
        sufficient: (p) => p.length >= 1,
      };
  }
}

/** The questions asked about each person. */
export function personFields(cfg: PeopleConfig): ComplianceField[] {
  return [
    ...(cfg.roles.length > 1
      ? [
          {
            id: "role",
            label: "Role",
            type: "select",
            required: true,
            placeholder: "Select role",
            options: cfg.roles,
          } satisfies ComplianceField,
        ]
      : []),
    { id: "first_name", label: "First name", type: "text", required: true, half: true },
    { id: "last_name", label: "Last name", type: "text", required: true, half: true },
    {
      id: "dob",
      label: "Date of birth",
      type: "date",
      required: true,
      half: true,
      max: adultOn(),
    },
    {
      id: "nationality",
      label: "Nationality",
      type: "text",
      required: true,
      half: true,
      placeholder: "Kenyan",
    },
    {
      id: "phone",
      label: "Phone number",
      type: "tel",
      required: true,
      half: true,
      placeholder: "+254 7xx xxx xxx",
    },
    { id: "email", label: "Email", type: "email", required: false, half: true },
    {
      id: "id_type",
      label: "ID type",
      type: "select",
      required: true,
      half: true,
      placeholder: "Select ID type",
      options: ID_TYPES,
    },
    { id: "id_number", label: "ID number", type: "text", required: true, half: true },
    {
      id: "kra_pin",
      label: "Personal KRA PIN",
      type: "text",
      required: false,
      half: true,
      placeholder: "e.g. A012345678Z",
    },
    ...(!cfg.single
      ? [
          {
            id: "ownership_percent",
            label: "Ownership %",
            type: "number",
            required: true,
            half: true,
            placeholder: "e.g. 50",
            min: "1",
            max: "100",
            when: (p: Answers) => OWNING_ROLES.includes(p["role"] ?? ""),
          } satisfies ComplianceField,
        ]
      : []),
    {
      id: "address",
      label: "Residential address",
      type: "text",
      required: true,
      placeholder: "House, street and town",
    },
    {
      id: "is_pep",
      label: "Is this person politically exposed?",
      type: "yesno",
      required: true,
      hint: "Someone who holds, or has held, a prominent public role (a minister, MP, judge, senior civil servant or military officer), or a close relative or associate of one.",
    },
  ];
}

/** The latest date of birth for someone who is 18 today. */
function adultOn(): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().slice(0, 10);
}

export function personAnswers(cfg: PeopleConfig, person: CompliancePerson | null): Answers {
  if (!person) {
    return {
      role: cfg.roles.length === 1 ? (cfg.roles[0]?.value ?? "") : "",
      nationality: "Kenyan",
      id_type: "national_id",
    };
  }
  const yesNo = person.is_pep === null ? "" : person.is_pep ? "yes" : "no";
  return {
    role: person.role,
    first_name: person.first_name,
    last_name: person.last_name,
    email: person.email ?? "",
    phone: person.phone ?? "",
    dob: person.dob ?? "",
    nationality: person.nationality ?? "",
    id_type: person.id_type ?? "",
    id_number: person.id_number ?? "",
    kra_pin: person.kra_pin ?? "",
    address: person.address ?? "",
    ownership_percent: person.ownership_percent === null ? "" : String(person.ownership_percent),
    is_pep: yesNo,
  };
}

export function personPayload(cfg: PeopleConfig, p: Answers) {
  const role = cfg.roles.length === 1 ? (cfg.roles[0]?.value ?? "owner") : (p["role"] ?? "");
  const owning = OWNING_ROLES.includes(role);
  const text = (id: string) => (p[id] ?? "").trim() || null;
  return {
    role,
    first_name: text("first_name"),
    last_name: text("last_name"),
    email: text("email"),
    phone: text("phone"),
    dob: text("dob"),
    nationality: text("nationality"),
    id_type: text("id_type"),
    id_number: text("id_number"),
    kra_pin: text("kra_pin"),
    address: text("address"),
    ownership_percent: !owning ? null : cfg.single ? 100 : Number(p["ownership_percent"]) || null,
    is_pep: p["is_pep"] === "yes" ? true : p["is_pep"] === "no" ? false : null,
  };
}

export const ROLE_LABEL = (value: string) => labelOf(ROLES, value) ?? value;

interface DocumentInfo {
  label: string;
  description: string;
}

/** Every document the form can ask for, and what we mean by it. */
export const DOCUMENTS: Record<string, DocumentInfo> = {
  business_registration_certificate: {
    label: "Business registration certificate",
    description: "Issued by the Business Registration Service, showing your registration number.",
  },
  certificate_of_incorporation: {
    label: "Certificate of incorporation",
    description: "Issued by the Business Registration Service, showing your company number.",
  },
  cr12: {
    label: "CR-12",
    description:
      "From the Registrar of Companies, listing directors and shareholders. Dated within the last 12 months.",
  },
  kra_pin_certificate: {
    label: "KRA PIN certificate",
    description: "The business's KRA PIN certificate (the owner's, for a sole proprietorship).",
  },
  board_resolution: {
    label: "Board resolution",
    description:
      "Signed and stamped, agreeing to open a ICOLINK account and listing the members of the board.",
  },
  partnership_deed: {
    label: "Partnership deed",
    description: "The agreement between the partners, if you have one.",
  },
  memorandum_articles: {
    label: "Memorandum and articles of association",
    description: "The company's constitution.",
  },
  business_permit: {
    label: "Single business permit",
    description: "Your county trading licence for the current year.",
  },
  operating_licence: {
    label: "Operating licence",
    description:
      "Needed in regulated industries, e.g. a BCLB licence for betting or a PPB licence for a pharmacy.",
  },
  proof_of_address: {
    label: "Proof of address",
    description: "A utility bill or lease for the office address, from the last 3 months.",
  },
  id_document: {
    label: "Front of ID",
    description: "A clear photo or screenshot of the front of the ID.",
  },
  id_document_back: {
    label: "Back of ID",
    description: "A clear photo or screenshot of the back of the ID.",
  },
};

const REQUIRED_DOCUMENTS: Record<string, string[]> = {
  sole_proprietorship: ["business_registration_certificate"],
  partnership: ["business_registration_certificate"],
  limited_company: ["certificate_of_incorporation", "cr12"],
  ngo: ["certificate_of_incorporation", "board_resolution"],
};

/** The KRA PIN certificate leads each list: optional for now, like the PIN. */
const OPTIONAL_DOCUMENTS: Record<string, string[]> = {
  sole_proprietorship: [
    "kra_pin_certificate",
    "business_permit",
    "operating_licence",
    "proof_of_address",
  ],
  partnership: [
    "kra_pin_certificate",
    "partnership_deed",
    "business_permit",
    "operating_licence",
    "proof_of_address",
  ],
  limited_company: [
    "kra_pin_certificate",
    "memorandum_articles",
    "business_permit",
    "operating_licence",
    "proof_of_address",
  ],
  ngo: ["kra_pin_certificate", "business_permit", "proof_of_address"],
};

/** The document slots shown for this business's registration type. */
export function documentSlots(a: Answers): { type: string; required: boolean }[] {
  const type = registered(a) ? (a["registration_type"] ?? "") : "";
  return [
    ...(REQUIRED_DOCUMENTS[type] ?? []).map((t) => ({ type: t, required: true })),
    ...(OPTIONAL_DOCUMENTS[type] ?? []).map((t) => ({ type: t, required: false })),
  ];
}

export function peopleComplete(a: Answers, people: CompliancePerson[]): boolean {
  return peopleConfig(a).sufficient(people) && people.every((p) => p.missing.length === 0);
}

export function documentsComplete(a: Answers, documents: ComplianceDocument[]): boolean {
  if (registered(a) && !a["registration_type"]) return false;
  return documentSlots(a)
    .filter((s) => s.required)
    .every((s) => documents.some((d) => d.type === s.type));
}

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const UPLOAD_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";

/* ──────────────────────────────────────────────────────────────────── API */

/** The application as the API returns it. */
export interface ComplianceProfile {
  id: string;
  status: ComplianceStatus;
  submitted_at: string | null;
  /** False while under review and once live. */
  editable: boolean;
  merchant_status: string | null;
  /** Why operations declined the last submission. */
  review_notes: string | null;
  /** Whether each person's ID copies must be uploaded; optional for now. */
  id_copies_required: boolean;
  people: CompliancePerson[];
  /** The business's own documents; each person's ID is on the person. */
  documents: ComplianceDocument[];
  [field: string]: unknown;
}

type Payload = Record<string, string | number | boolean | null>;
type ProfileResponse = { data: ComplianceProfile };

export const complianceApi = {
  get: () => apiFetch<ProfileResponse>("/v1/compliance"),
  update: (body: Payload) => apiFetch<ProfileResponse>("/v1/compliance", { method: "PATCH", body }),
  submit: () => apiFetch<ProfileResponse>("/v1/compliance/submit", { method: "POST" }),
  addPerson: (body: Payload) =>
    apiFetch<ProfileResponse>("/v1/compliance/people", { method: "POST", body }),
  updatePerson: (id: number, body: Payload) =>
    apiFetch<ProfileResponse>(`/v1/compliance/people/${id}`, { method: "PATCH", body }),
  removePerson: (id: number) =>
    apiFetch<ProfileResponse>(`/v1/compliance/people/${id}`, { method: "DELETE" }),
  upload: (type: string, file: File, personId?: number) => {
    const form = new FormData();
    form.append("type", type);
    form.append("file", file);
    if (personId !== undefined) form.append("person_id", String(personId));
    return apiFetch<ProfileResponse>("/v1/compliance/documents", { method: "POST", body: form });
  },
  removeDocument: (id: number) =>
    apiFetch<ProfileResponse>(`/v1/compliance/documents/${id}`, { method: "DELETE" }),
  openDocument: (id: number) => openFile(`/v1/compliance/documents/${id}`),
};

/** Laravel's 422 field errors, first message per field. */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || err.status !== 422) return {};
  const errors = (err.body as { errors?: Record<string, string[]> } | null)?.errors ?? {};
  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [field, messages[0] ?? "Check this field"]),
  );
}

export function toAnswers(profile: ComplianceProfile): Answers {
  const answers: Answers = {};
  for (const step of complianceSteps) {
    for (const f of step.fields) {
      const v = profile[f.id];
      answers[f.id] =
        f.type === "checkbox"
          ? v
            ? "yes"
            : ""
          : f.type === "yesno"
            ? v === true
              ? "yes"
              : v === false
                ? "no"
                : ""
            : v === null || v === undefined
              ? ""
              : String(v);
    }
  }
  return answers;
}

/**
 * One step's answers in the shape PATCH /v1/compliance expects. Hidden
 * questions are left out, and a choice that is no longer on offer (M-Pesa
 * after switching to a registered business, say) is sent as blank.
 */
export function stepPayload(step: ComplianceStep, a: Answers): Payload {
  const body: Payload = {};
  for (const f of visibleFields(step, a)) {
    const raw = (a[f.id] ?? "").trim();
    if (f.type === "checkbox") body[f.id] = raw === "yes";
    else if (f.type === "yesno") body[f.id] = raw === "yes" ? true : raw === "no" ? false : null;
    else if (f.type === "number") body[f.id] = raw ? Number(raw) : null;
    else if (f.type === "select" && !f.keepUnknown && raw && !answered(f, a)) body[f.id] = null;
    else body[f.id] = raw || null;
  }
  return body;
}

/** `profile` holds the saved people and documents; plain-field steps don't need it. */
export function stepComplete(
  step: ComplianceStep,
  a: Answers,
  profile?: Pick<ComplianceProfile, "people" | "documents">,
) {
  if (step.kind === "people") return peopleComplete(a, profile?.people ?? []);
  if (step.kind === "documents") return documentsComplete(a, profile?.documents ?? []);
  return visibleFields(step, a).every((f) => !f.required || answered(f, a));
}

/** The step to send the owner to for one of the API's `missing` codes. */
export function stepForMissing(code: string, a: Answers): StepId | null {
  if (code === "people" || code.startsWith("people.")) return "owners";
  if (code.startsWith("documents.")) return "documents";
  return visibleSteps(a).find((s) => s.fields.some((f) => f.id === code))?.id ?? null;
}

export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

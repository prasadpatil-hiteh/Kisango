export default function LandLeaseAgreementPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto prose prose-lg prose-headings:font-headline">
        <h1>KISANGO – LAND LEASE CONTRACT (FULL LEGAL AGREEMENT)</h1>
        <p className="text-muted-foreground">Effective Date: 2025</p>
        <p>This Land Lease Agreement (“Agreement”) is made between:</p>
        <ol>
            <li>KISANGO (Platform Operator) - Hereafter referred to as “Kisango”, “Lessee”, or “Operator”.</li>
            <li>Landowner / Registered User - Hereafter referred to as “Landowner”, “Lessor”, or “You”.</li>
        </ol>
        <p>Both parties agree to the following terms:</p>

        <h2>1. PURPOSE OF AGREEMENT</h2>
        <p>The Landowner leases agricultural land to Kisango to perform agricultural activities such as: Farming, Horticulture, Drip irrigation, Crop cultivation, and Smart farming operations.</p>
        <p>This contract defines the rights, responsibilities, and financial terms.</p>

        <h2>2. LEASE MODELS</h2>
        <p>The Landowner may choose ONE of the following models:</p>
        
        <h3>MODEL A — FULL LEASE (FIXED RENT MODEL)</h3>
        <p>Under this model:</p>
        <ol>
            <li>Landowner gives full rights of land usage to Kisango for the selected duration.</li>
            <li>Kisango pays a fixed monthly or yearly rent to Landowner.</li>
            <li>ALL harvest, profit, and produce belongs to Kisango.</li>
            <li>Landowner cannot demand any crop share.</li>
            <li>Kisango may choose crop, method, and farming techniques independently.</li>
            <li>Landowner must allow free access to Kisango workers and machines.</li>
        </ol>

        <h3>MODEL B — 50–50 SHARE FARMING MODEL</h3>
        <p>Under this model:</p>
        <ol>
            <li>Landowner provides land but does NOT do farming work.</li>
            <li>Kisango invests money, labor, seeds, fertilizers, irrigation, etc.</li>
            <li>After harvest, profits are divided 50% – 50% between Kisango and the Landowner.</li>
            <li>Landowner bears no upfront cost.</li>
            <li>Losses due to natural causes are shared proportionally (optional clause).</li>
        </ol>

        <h2>3. PROPERTY DETAILS</h2>
        <p>Landowner must accurately provide: Survey Number, Village / Taluka, Total land area (in acres/hectares), Irrigation type (well, drip, canal, rain-fed), Soil type, Current condition, Access road availability, and Existing disputes or boundaries.</p>
        <p>Providing false information may lead to contract termination.</p>

        <h2>4. DURATION OF LEASE</h2>
        <p>Lease duration must be one of the following: 6 months, 1 year, 3 years, 5 years, or a custom duration agreed mutually.</p>
        <p>Lease starts from the date of signing or date of field possession, whichever is earlier.</p>

        <h2>5. PAYMENT TERMS</h2>
        <h3>For Full Lease Model:</h3>
        <p>Fixed rent payable monthly or yearly. Payment mode: Cash / Bank Transfer / UPI. Payment schedule agreed during contract signing.</p>
        <h3>For Share Farming Model:</h3>
        <p>Profits shared after harvest: 50% to Landowner, 50% to Kisango. Kisango will provide expense and revenue report after each cycle.</p>
        <p>Kisango may retain profits for: Labor cost, Fertilizer, Seeds, Machinery, and Pesticides.</p>

        <h2>6. POSSESSION & ACCESS RIGHTS</h2>
        <p>Landowner must: Give uninterrupted access to Kisango staff, allow machines, tractors, pipelines, or workers to enter farm, not interfere in day-to-day farming decisions, and not restrict harvest, watering, digging, planting, or irrigation.</p>
        <p>Kisango: May fence or partition land temporarily, may add irrigation equipment or sensors, and will maintain land responsibly.</p>

        <h2>7. RESTRICTIONS ON LANDOWNER</h2>
        <p>During the lease period, Landowner shall NOT: Enter the land without prior notice to Kisango, interfere with crop decision, damage crop or disturb work, lease land to anyone else, sell land without informing Kisango, or perform farming independently unless allowed.</p>
        <p>Violation may result in contract termination and damages.</p>

        <h2>8. RESPONSIBILITIES OF KISANGO</h2>
        <p>Kisango agrees to: Maintain land and soil quality, use pesticides safely, avoid harmful chemicals, pay rent/share on time, provide workers & machinery, keep land clean after crop cycles, and ensure no illegal activities occur on land.</p>

        <h2>9. INSURANCE & LIABILITY</h2>
        <p>Kisango is NOT responsible for: Natural disasters (flood, drought, storm), wild animal damage, crop failure due to weather, government restrictions, or land disputes arising before contract.</p>
        <p>Landowner is NOT responsible for: Farming failure, fertilizer or labor cost, or machinery damage.</p>
        <p>Insurance (if available) will be optional and shared.</p>

        <h2>10. TERMINATION OF CONTRACT</h2>
        <p>The Agreement may be terminated if: Landowner provides false documents, Landowner blocks access, Kisango violates land usage terms, payment is delayed beyond agreed terms, or the land becomes legally disputed.</p>
        <p>Upon termination: Kisango will remove equipment within 30 days. Landowner must not damage installed items.</p>

        <h2>11. DOCUMENTS REQUIRED</h2>
        <p>Landowner must provide: Aadhaar card, 7/12 land extract (or official land record), Land map / survey sketch, Bank details (for rent payment), Recent land photos, and Mobile number.</p>

        <h2>12. INDEMNITY CLAUSE</h2>
        <p>Landowner agrees to indemnify Kisango against: False land claims, boundary disputes, legal issues due to relatives or co-owners, government land seizure, or fraudulent ownership documents.</p>
        <p>Kisango agrees to indemnify Landowner against: Worker safety negligence or property damage by Kisango staff.</p>

        <h2>13. DISPUTE RESOLUTION</h2>
        <p>All disputes first go to: Kisango Seva Kendra. If unresolved, escalation to Kisango Head Office. Final decision by Kisango management.</p>
        <p>Legal jurisdiction: Maharashtra, India</p>

        <h2>14. DIGITAL ACCEPTANCE</h2>
        <p>By posting land on Kisango, the Landowner confirms: I am the rightful owner or have legal rights to lease the land, I accept all terms in this agreement, Kisango may use my land for agricultural operations, I understand the financial model chosen (Full Lease or 50–50 Share), and this digital agreement is legally binding.</p>
      </div>
    </div>
  );
}

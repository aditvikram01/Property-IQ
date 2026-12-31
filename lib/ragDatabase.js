// The property-law database. The scheduled refresh (scripts/refresh-db.mjs) also edits this file.
// To undo an automatic change, revert its commit.
export const RAG_DB =
{
  "metadata": {
    "name": "PropertyIQ property-law database",
    "version": "2.0.0",
    "created": "2026-12-30",
    "last_verified": "2026-12-30",
    "states_covered": [
      "Himachal Pradesh",
      "Karnataka",
      "Maharashtra",
      "Punjab"
    ],
    "scope": "Central property laws plus the state laws of Himachal Pradesh, Maharashtra, Karnataka and Punjab. Other states are not covered. Compiled from Act texts, judgments and official or secondary sources; not yet reviewed by a lawyer.",
    "scrape_targets_for_daily_update": [
      {
        "name": "Bar and Bench",
        "url": "https://www.barandbench.com",
        "purpose": "Legal news, amendment tracking"
      },
      {
        "name": "LiveLaw",
        "url": "https://www.livelaw.in",
        "purpose": "Court orders, legislative updates"
      }
    ]
  },
  "eligibility_rules": [
    {
      "chunk_id": "HP-LR-001",
      "state": "Himachal Pradesh",
      "category": "land_purchase_restriction",
      "kind": "restriction",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed",
        "rent_agreement"
      ],
      "rent_property_types_affected": [
        "agricultural"
      ],
      "act": "HP Tenancy and Land Reforms Act, 1972",
      "section": "Section 118",
      "summary": "A person who is not an agriculturist in Himachal Pradesh cannot validly take land there by sale, gift, will, exchange, lease, tenancy or mortgage with possession unless an exception applies or the State Government has given permission. 'Land' is not only farmland: it includes building sites and houses in towns and villages. The only property left out is a built-up area inside a municipal area.",
      "who_is_blocked": "Anyone who is not an agriculturist in Himachal Pradesh: buyers from other states (even if they farm there), Himachalis who do not farm, companies, trusts and NRIs.",
      "what_is_blocked": "Farmland anywhere in the State, and also plots, houses, shops and industrial sites outside municipal areas. Vacant land inside a municipal area is not clearly exempt, because only a built-up area is. Buying in a farmer's name with your own money, or taking possession through a power of attorney or agreement, is also barred.",
      "exceptions": [
        "A built-up area inside a Nagar Panchayat, Municipal Council, Municipal Corporation or Cantonment Board area",
        "A house, shop or building plot bought from HIMUDA, a Development Authority or a statutory housing corporation",
        "Prior permission of the State Government under Section 118(2)(h)",
        "Inheritance, and a gift or will in favour of the owner's legal heirs",
        "Lease of land or a building inside a municipal area",
        "Landless labourers, landless Scheduled Caste or Scheduled Tribe persons, village artisans, and landless persons in allied work",
        "A person working in the State since the Act began and still working there: up to 500 sq m for a house or 300 sq m for a shop in a municipal area, if they own no vacant land or house in one",
        "Government bodies, and people who lost their own land to acquisition or to tenants"
      ],
      "permission_process": "Apply through the Deputy Commissioner of the district; the State Government decides. After buying with permission, the land must be put to the permitted use within 3 years (the State can allow up to 2 more), counted from registration of the sale deed.",
      "penalty_for_violation": "The Sub-Registrar must refuse to register the deed. If the Collector finds a breach, the transfer is void from the start and the land and buildings go to the State Government free of all claims. Appeal lies to the Divisional Commissioner within 30 days.",
      "nri_applicability": "NRIs and OCIs are treated as non-agriculturists here, and foreign-exchange law separately bars them from farmland.",
      "recent_amendments": "Act 3 of 2023 extended the time to use the land from 2+1 years to 3+2 years. A December 2025 Bill to relax the rule (for example for finished flats sold by builders) was sent to a Select Committee; no evidence was found that it has become law, so do not rely on it.",
      "source_url": "https://indiankanoon.org/doc/25505898/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "HP-LR-002",
      "state": "Himachal Pradesh",
      "category": "transfer_restriction",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "HP Tenancy and Land Reforms Act, 1972",
      "section": "Section 113",
      "summary": "Land that a former tenant got ownership of under the land-reform law cannot be sold, gifted or mortgaged for 10 years from the date ownership was acquired.",
      "who_is_blocked": "The former tenant as seller, and so anyone buying from them within the 10 years.",
      "what_is_blocked": "Transfer of land acquired under Chapter X of the Act within 10 years.",
      "exceptions": [
        "Transfer for a productive purpose with the State Government's prior permission",
        "Mortgage to a co-operative society or bank"
      ],
      "penalty_for_violation": "The transfer is void and cannot be registered.",
      "source_url": "https://indiankanoon.org/search/?formInput=HP%20Tenancy%20and%20Land%20Reforms%20Act%20section%20113%20bar%20of%20transfer%20of%20ownership%20rights",
      "confidence": "HIGH",
      "check_title": "Check whether the seller got this land as a former tenant.",
      "check_how": "Such land cannot be sold for 10 years after the tenant became owner. Ask the Patwari for the Jamabandi and mutation entries that show how the seller became the owner.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "HP-LR-003",
      "state": "Himachal Pradesh",
      "category": "land_ceiling",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "HP Ceiling on Land Holdings Act, 1972",
      "section": "Sections 4 and 16",
      "summary": "A person or a family (husband, wife and up to three minor children) cannot hold more than 10 acres of land irrigated for two crops a year, 15 acres irrigated for one crop, or 30 acres of other land including orchards. The last limit is 70 acres in Kinnaur, Lahaul-Spiti and some named remote areas.",
      "who_is_blocked": "Buyers whose total holding would go above the limit.",
      "what_is_blocked": "Buying land that takes the holding above the permissible area.",
      "exceptions": [
        "The limit rises by one-fifth for each extra minor member, up to twice the limit",
        "Each adult son counts as a separate unit"
      ],
      "penalty_for_violation": "Land above the limit can be taken over by the State as surplus.",
      "source_url": "https://indiankanoon.org/search/?formInput=Himachal%20Pradesh%20Ceiling%20on%20Land%20Holdings%20Act%201972%20permissible%20area%20section%204",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "HP-ST-001",
      "state": "Himachal Pradesh",
      "category": "tribal_land",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "HP Transfer of Land (Regulation) Act, 1968",
      "section": "Section 3",
      "summary": "In the tribal areas (Kinnaur, Lahaul-Spiti, Pangi and Bharmour), a Scheduled Tribe person cannot transfer land to a non-tribal person without the Deputy Commissioner's prior written permission.",
      "who_is_blocked": "Buyers who are not from a Scheduled Tribe, when the seller is.",
      "what_is_blocked": "Any transfer of an interest in the land without that permission.",
      "permission_process": "Written permission from the Deputy Commissioner before the transfer.",
      "penalty_for_violation": "The transfer is invalid and the buyer can be evicted.",
      "source_url": "https://indiankanoon.org/doc/4589379/",
      "confidence": "MEDIUM",
      "check_title": "If the land is in a tribal area, check whether the seller belongs to a Scheduled Tribe.",
      "check_how": "In Kinnaur, Lahaul-Spiti, Pangi and Bharmour, a tribal owner needs the Deputy Commissioner's written permission before selling to someone who is not tribal.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "HP-VL-001",
      "state": "Himachal Pradesh",
      "category": "government_grant_land",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "HP Nautor Land Rules, 1968 and HP village common land schemes",
      "section": "Conditions on transfer",
      "summary": "Land that was given by the government ('nautor' land or allotted village common land) usually cannot be transferred for many years after it was given. Later schemes say 20 years; the 1968 rules said 15.",
      "who_is_blocked": "The person who was given the land, and so anyone buying from them too early.",
      "what_is_blocked": "Sale or transfer within the no-transfer period.",
      "penalty_for_violation": "The government can take the land back.",
      "source_url": "https://indiankanoon.org/doc/153977474/",
      "confidence": "MEDIUM",
      "check_title": "Check that this is not land the government gave away.",
      "check_how": "'Nautor' or allotted common land often cannot be sold for 15 to 20 years. Ask the Tehsil office for the original allotment papers.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "HP-TP-001",
      "state": "Himachal Pradesh",
      "category": "land_use",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "HP Town and Country Planning Act, 1977",
      "section": "Development permission",
      "summary": "In planning areas, dividing land into plots, building, or changing the use of land needs permission from the planning authority. Buying land does not give you the right to build on it.",
      "who_is_blocked": "No one is barred from buying under this law; it controls building and land use.",
      "what_is_blocked": "Building or plotting without permission in a planning area.",
      "permission_process": "Apply to the Town and Country Planning Department or the municipal body.",
      "penalty_for_violation": "Unauthorised building can be stopped or demolished.",
      "source_url": "https://indiankanoon.org/search/?formInput=Himachal%20Pradesh%20Town%20and%20Country%20Planning%20Act%201977%20development%20permission",
      "confidence": "LOW",
      "check_title": "Check that you will actually be allowed to build there.",
      "check_how": "Ask the Town and Country Planning office about the permitted use and the slope and height limits, and ask the seller for the approved plan.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "HP-RC-001",
      "state": "Himachal Pradesh",
      "category": "tenancy",
      "kind": "check",
      "property_types_affected": [
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "rent_agreement"
      ],
      "act": "HP Urban Rent Control Act, 1987",
      "section": "Section 14",
      "summary": "In urban areas of Himachal Pradesh, a tenant can be evicted only on the grounds in this Act, such as unpaid rent or subletting without consent, and by order of the Rent Controller. Renting a home, shop or office is not barred for outsiders, but taking open land outside a municipal area on lease needs Section 118 permission.",
      "who_is_blocked": "Landlords who want to evict outside the listed grounds.",
      "what_is_blocked": "Eviction without an order, even after the agreement ends.",
      "source_url": "https://indiankanoon.org/search/?formInput=Himachal%20Pradesh%20Urban%20Rent%20Control%20Act%201987%20section%2014",
      "confidence": "MEDIUM",
      "check_title": "Know the eviction rules before you sign.",
      "check_how": "In towns, a landlord needs a legal ground and an order from the Rent Controller to evict a tenant, whatever the agreement says.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-LR-001",
      "state": "Maharashtra",
      "category": "land_purchase_restriction",
      "kind": "restriction",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed",
        "rent_agreement"
      ],
      "act": "Maharashtra Tenancy and Agricultural Lands Act, 1948",
      "section": "Section 63",
      "summary": "Farmland cannot be sold, gifted, exchanged, leased or mortgaged with possession to someone who is not an agriculturist or agricultural labourer, unless the Collector gives permission. The rule does not apply to land inside a Municipal Corporation or Council, a Special Planning Authority or New Town area, or land marked for non-farm use in a Regional Plan or Town Planning Scheme.",
      "who_is_blocked": "Non-agriculturists, and agriculturists who would then hold more than two-thirds of the ceiling area.",
      "what_is_blocked": "Taking farmland outside those municipal and planned areas, including on lease.",
      "exceptions": [
        "Prior permission of the Collector",
        "Land inside municipal or special planning areas, or marked for residential, commercial or industrial use in a Regional Plan or Town Planning Scheme",
        "Genuine industrial use or an integrated township in areas covered by Section 63-IA",
        "People, and their heirs, who became landless because their land was acquired for a public purpose",
        "A house or house site sold to an agricultural labourer or artisan"
      ],
      "permission_process": "Apply to the Collector before the transfer. If you buy exempt land for a non-farm use, you must put it to that use within 5 years; the Collector can extend this by up to 5 years for a yearly charge of 2% of market value.",
      "penalty_for_violation": "The transfer is invalid. If exempt land is not used as planned in time, the Collector can take it back and offer it to the original owner at the old price.",
      "nri_applicability": "NRIs and OCIs are separately barred from farmland by foreign-exchange law.",
      "recent_amendments": "The exemption for municipal and planned areas was added by Maharashtra Act 1 of 2016.",
      "source_url": "https://indiankanoon.org/doc/103576036/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-LR-002",
      "state": "Maharashtra",
      "category": "land_ceiling",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Maharashtra Agricultural Lands (Ceiling on Holdings) Act, 1961",
      "section": "Section 5 and First Schedule",
      "summary": "There is a maximum amount of farmland a person or family of five can hold. It depends on the district and the type of land; for dry-crop land it is 54 acres, and it is lower for irrigated land.",
      "who_is_blocked": "Buyers whose total holding would go above the ceiling.",
      "what_is_blocked": "Holding land above the ceiling.",
      "exceptions": [
        "Families of more than five get one-fifth extra per member, up to twice the ceiling"
      ],
      "penalty_for_violation": "Land above the ceiling can be taken by the State as surplus.",
      "source_url": "https://indiankanoon.org/doc/172678487/",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-LR-003",
      "state": "Maharashtra",
      "category": "transfer_restriction",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Maharashtra Tenancy and Agricultural Lands Act, 1948",
      "section": "Section 43",
      "summary": "Land that a former tenant bought under the tenancy law needs the Collector's prior permission before it can be sold. Permission is not needed once 10 years have passed, if the required charge (40 times the land assessment) is paid and the buyer is an agriculturist within the ceiling.",
      "who_is_blocked": "The former tenant as seller without permission, and so the buyer.",
      "what_is_blocked": "Sale, gift, exchange, mortgage or lease of such land without permission.",
      "exceptions": [
        "After 10 years, on payment of the charge, to an agriculturist and within the ceiling and fragmentation rules"
      ],
      "penalty_for_violation": "The transfer is invalid.",
      "recent_amendments": "A 2026 Bill (No. 27) would remove the charge; its enactment could not be confirmed.",
      "source_url": "https://indiankanoon.org/doc/146083935/",
      "confidence": "HIGH",
      "check_title": "Look for a tenancy-land restriction on the 7/12 extract.",
      "check_how": "If the 7/12 mentions 'Kul Kayda' or Section 43, the seller may need the Collector's permission first. Ask the Talathi before you pay.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-LR-004",
      "state": "Maharashtra",
      "category": "land_purchase_restriction",
      "kind": "restriction",
      "property_types_affected": [
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Maharashtra Tenancy and Agricultural Lands Act, 1948",
      "section": "Section 63-IA",
      "summary": "Anyone, farmer or not, may buy farmland for a genuine industrial use without the Collector's permission where the plan allows industry or no plan exists. The land must be put to industrial use within 5 years, with up to 5 more on paying a yearly charge of 2% of market value.",
      "who_is_blocked": "Buyers who do not actually use the land for industry in time.",
      "what_is_blocked": "Holding the land unused past the deadline.",
      "penalty_for_violation": "The Collector can take the land back and offer it to the original owner at the old price.",
      "recent_amendments": "Older purchases have longer deadlines. A 2026 Bill proposes further extensions; its enactment could not be confirmed.",
      "source_url": "https://indiankanoon.org/doc/71389306/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-FR-001",
      "state": "Maharashtra",
      "category": "minimum_plot_size",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Maharashtra Prevention of Fragmentation and Consolidation of Holdings Act, 1947",
      "section": "Sections 7, 8, 8B and 9",
      "summary": "Farmland cannot be split or sold in pieces smaller than the 'standard area' for that district, except to the owner next door. Since August 2023 the standard area is about 10 guntha (0.25 acre) for irrigated land and 20 guntha (0.5 acre) for dry land.",
      "who_is_blocked": "Buyers of small pieces of farmland who do not own the adjoining land.",
      "what_is_blocked": "Sale of a piece below the standard area, or a sale that creates one.",
      "exceptions": [
        "Sale to the adjoining landowner",
        "Land inside municipal areas or marked for non-farm use in a plan"
      ],
      "penalty_for_violation": "The transfer is void and the buyer can be evicted.",
      "recent_amendments": "The 2025 amendment regularises, free of charge, small-plot transfers made from 15 November 1965 to 15 October 2024 in municipal and planned non-farm areas.",
      "source_url": "https://indiankanoon.org/search/?formInput=Bombay%20Prevention%20of%20Fragmentation%20and%20Consolidation%20of%20Holdings%20Act%201947%20section%208%209",
      "confidence": "MEDIUM",
      "check_title": "Make sure the plot is not too small to be sold legally.",
      "check_how": "Pieces below about 10 guntha (irrigated) or 20 guntha (dry) can usually be sold only to the neighbouring owner. Confirm the limit for that taluka with the Tahsildar.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-ST-001",
      "state": "Maharashtra",
      "category": "tribal_land",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed",
        "rent_agreement"
      ],
      "act": "Maharashtra Land Revenue Code, 1966",
      "section": "Sections 36 and 36A",
      "summary": "Land held by a Scheduled Tribe person cannot pass to a non-tribal person without official approval. A lease or mortgage of up to 5 years needs the Collector's sanction; any other transfer also needs the State Government's approval.",
      "who_is_blocked": "Non-tribal buyers and tenants of tribal land.",
      "what_is_blocked": "Sale, gift, exchange, mortgage, lease or any other transfer of tribal land without approval.",
      "exceptions": [
        "Approval is considered only if no tribal person in the village or within 5 km is willing to take it"
      ],
      "permission_process": "Apply to the Collector, who obtains the State Government's approval where needed.",
      "penalty_for_violation": "The transfer is invalid and the land goes to the State Government.",
      "source_url": "https://indiankanoon.org/doc/127847697/",
      "confidence": "HIGH",
      "check_title": "Check that this is not tribal land.",
      "check_how": "Look for a tribal ('Adivasi') or Section 36A remark on the 7/12 extract or property card. Without government approval, such a purchase is invalid and you lose the land.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-CL-001",
      "state": "Maharashtra",
      "category": "government_grant_land",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Maharashtra Land Revenue Code, 1966",
      "section": "Occupancy Class II land",
      "summary": "'Class II' land (often government-granted, inam or watan land) cannot be freely sold. It needs the Collector's permission or conversion to Class I on payment of a premium. Former watan land has similar limits.",
      "who_is_blocked": "Buyers of Class II land where permission has not been taken.",
      "what_is_blocked": "Transfer without the Collector's permission.",
      "permission_process": "The owner applies to the Collector for permission or for conversion to Class I.",
      "penalty_for_violation": "The sale can be cancelled and the land resumed by the government.",
      "recent_amendments": "New Class II to Class I conversion rules were notified in May and July 2026.",
      "source_url": "https://indiankanoon.org/search/?formInput=Maharashtra%20Land%20Revenue%20Code%20occupancy%20class%20II%20transfer%20Collector%20permission",
      "confidence": "MEDIUM",
      "check_title": "Confirm the land is 'Class I', which means freely sellable.",
      "check_how": "The 7/12 extract or property card shows the class. For 'Class II' (Bhogvatadar Varg 2) land, ask to see the Collector's permission.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-NA-001",
      "state": "Maharashtra",
      "category": "land_use",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Maharashtra Land Revenue Code, 1966",
      "section": "Sections 42 and 47 (as amended in 2025)",
      "summary": "Where the development plan already allows a non-farm use, separate Collector permission to convert the land is no longer needed. A one-time premium is payable instead: 0.1% of land value up to 1,000 sq m, 0.25% up to 4,000 sq m, and 0.5% above that.",
      "who_is_blocked": "No one is barred from buying; this controls how the land may be used.",
      "what_is_blocked": "Using farmland for another purpose where the plan does not allow it.",
      "recent_amendments": "Changed by the Second Amendment Act, 2025, notified 31 December 2025. It does not turn Class II land into Class I.",
      "source_url": "https://prsindia.org/files/bills_acts/bills_states/maharashtra/2025/Bill97of2025MH.pdf",
      "confidence": "MEDIUM",
      "check_title": "Check the land may be used the way you plan.",
      "check_how": "Ask the planning authority for a zone certificate, and ask the seller for proof that the non-agricultural (NA) premium was paid.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-RG-001",
      "state": "Maharashtra",
      "category": "registration",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Registration Act, 1908 (Maharashtra Amendment)",
      "section": "Section 18A",
      "summary": "Since 28 April 2025 the Sub-Registrar must refuse to register a deed for a transaction that a law prohibits, and for government property sold without authority.",
      "who_is_blocked": "Buyers whose deal breaks another law.",
      "what_is_blocked": "Registration of the deed.",
      "source_url": "https://indiankanoon.org/search/?formInput=Registration%20Maharashtra%20Amendment%20Act%202023%20section%2018A",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-AP-001",
      "state": "Maharashtra",
      "category": "apartments",
      "kind": "check",
      "property_types_affected": [
        "residential",
        "commercial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Maharashtra Ownership Flats Act, 1963",
      "section": "Sections 4, 11 and 11A",
      "summary": "The builder must transfer the land and building to the housing society. If the builder does not, the society can apply to the District Deputy Registrar for 'deemed conveyance'. Since the 2025 amendment, buyers in RERA projects can use this route too.",
      "who_is_blocked": "No buyer is barred.",
      "what_is_blocked": "Nothing; without conveyance the society does not own its land, which can hurt resale and redevelopment.",
      "source_url": "https://www.snrlaw.in/deemed-conveyance-under-the-mofa-the-2025-amendment-and-its-implications-under-rera/",
      "confidence": "MEDIUM",
      "check_title": "For a flat, ask whether the society owns the land.",
      "check_how": "Ask the housing society for its conveyance deed (or deemed-conveyance certificate) and a no-dues letter for the flat.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-RC-001",
      "state": "Maharashtra",
      "category": "tenancy",
      "kind": "restriction",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "rent_agreement"
      ],
      "act": "Maharashtra Rent Control Act, 1999",
      "section": "Section 55",
      "summary": "Every rent or leave-and-licence agreement must be in writing and registered, however short it is. Registering it is the landlord's duty.",
      "who_is_blocked": "No one is barred from renting.",
      "what_is_blocked": "Relying on an unregistered agreement. The '11-month' shortcut does not work in Maharashtra.",
      "penalty_for_violation": "The landlord can be jailed for up to 3 months, fined up to Rs 5,000, or both. Without registration, the tenant's version of the terms is believed unless proved wrong.",
      "source_url": "https://indiankanoon.org/doc/8402442/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "MH-RC-002",
      "state": "Maharashtra",
      "category": "tenancy",
      "kind": "check",
      "property_types_affected": [
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "rent_agreement"
      ],
      "act": "Maharashtra Rent Control Act, 1999",
      "section": "Section 56",
      "summary": "A landlord may lawfully take a deposit or premium when giving a lease. The Act does not fix a general cap on the deposit for new agreements, so the amount is whatever you agree in writing.",
      "who_is_blocked": "No one.",
      "what_is_blocked": "Nothing.",
      "source_url": "https://indiankanoon.org/doc/196692406/",
      "confidence": "MEDIUM",
      "check_title": "Get the deposit terms written down.",
      "check_how": "The law does not set a general limit on the deposit. Write the amount, the permitted deductions and the refund date into the agreement.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-LR-001",
      "state": "Karnataka",
      "category": "land_purchase_restriction",
      "kind": "restriction",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Karnataka Land Reforms Act, 1961",
      "section": "Sections 79A, 79B and 79C (removed) and Section 80",
      "summary": "Resident Indians do not have to be farmers to buy farmland in Karnataka. The old bars based on not being a farmer and on income were removed in 2020. Two limits remain: the total-holding ceiling, and a bar on transferring 'A-class' irrigated land to someone who will not use it for agriculture.",
      "who_is_blocked": "Buyers who would go above the ceiling, and buyers of A-class irrigated land who will not farm it.",
      "what_is_blocked": "Buying above the ceiling, or buying A-class irrigated land for a non-farm use.",
      "exceptions": [
        "Resident Indians, farmers or not, may buy other farmland within the ceiling"
      ],
      "penalty_for_violation": "A transfer that breaks the Act is invalid and the land can go to the State.",
      "nri_applicability": "NRIs and OCIs still cannot buy farmland here, because central foreign-exchange law bars it.",
      "recent_amendments": "The State has discussed bringing the old bars back, but no such change was found in force as of December 2026.",
      "source_url": "https://prsindia.org/bills/states/the-karnataka-land-reforms-amendment-ordinance-2020",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-LR-002",
      "state": "Karnataka",
      "category": "land_ceiling",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Karnataka Land Reforms Act, 1961",
      "section": "Section 63",
      "summary": "A person or a family of up to five can hold at most 20 units of farmland, and larger families up to 40. One unit is one acre of the best irrigated land, and several acres of poorer or dry land.",
      "who_is_blocked": "Buyers whose total holding would go above the ceiling.",
      "what_is_blocked": "Holding farmland above the ceiling.",
      "penalty_for_violation": "Surplus land goes to the State.",
      "recent_amendments": "Doubled from 10 and 20 units in 2020.",
      "source_url": "https://prsindia.org/bills/states/the-karnataka-land-reforms-amendment-ordinance-2020",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-LR-003",
      "state": "Karnataka",
      "category": "tenancy",
      "kind": "restriction",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "rent_agreement"
      ],
      "act": "Karnataka Land Reforms Act, 1961",
      "section": "Section 5",
      "summary": "Farmland in Karnataka cannot be leased to anyone for any period.",
      "who_is_blocked": "Everyone, farmers included.",
      "what_is_blocked": "Any lease or tenancy of farmland.",
      "exceptions": [
        "Land leased by a serving soldier or seaman",
        "Aquaculture leases of up to 20 years in Uttara Kannada and Dakshina Kannada, in writing and registered"
      ],
      "penalty_for_violation": "The land can be forfeited to the State.",
      "source_url": "https://indiankanoon.org/doc/45093478/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-LR-004",
      "state": "Karnataka",
      "category": "transfer_restriction",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Karnataka Land Reforms Act, 1961",
      "section": "Section 61",
      "summary": "Land granted to a former tenant by the Land Tribunal cannot be transferred for 15 years from the Tribunal's final order. Similar limits apply to people granted surplus land.",
      "who_is_blocked": "The former tenant as seller, and so the buyer.",
      "what_is_blocked": "Sale, gift, lease or partition-style transfers within 15 years.",
      "exceptions": [
        "Partition within the family",
        "Mortgage to a bank or co-operative for a loan"
      ],
      "penalty_for_violation": "The transfer is invalid and the land goes to the State.",
      "source_url": "https://indiankanoon.org/doc/163823584/",
      "confidence": "HIGH",
      "check_title": "Check whether the land came from a Land Tribunal order.",
      "check_how": "Ask for 'Form 10' or the Tribunal order. Such land cannot be sold for 15 years after the final order.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-SC-001",
      "state": "Karnataka",
      "category": "sc_st_granted_land",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed",
        "rent_agreement"
      ],
      "act": "Karnataka SC and ST (Prohibition of Transfer of Certain Lands) Act, 1978",
      "section": "Sections 4 and 5",
      "summary": "Land the government granted to a Scheduled Caste or Scheduled Tribe person cannot be transferred without the government's prior permission. This binds every later buyer too.",
      "who_is_blocked": "Anyone buying or leasing such 'granted land' without permission, even many sales later.",
      "what_is_blocked": "Any transfer of granted land without prior government permission.",
      "penalty_for_violation": "The transfer is void. The land is taken back and returned to the original grantee's family, without any refund from the government.",
      "recent_amendments": "A 2023 amendment says there is no time limit for such claims. Courts have differed on very old claims, and a challenge to the amendment is pending.",
      "source_url": "https://indiankanoon.org/doc/130132810/",
      "confidence": "HIGH",
      "check_title": "Check that this is not land granted to an SC or ST family.",
      "check_how": "Such land can be taken back from any later buyer, with no time limit. Ask for the original grant records and a 'PTCL' no-objection from the Assistant Commissioner or Tahsildar.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-NA-001",
      "state": "Karnataka",
      "category": "land_use",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Karnataka Land Revenue Act, 1964",
      "section": "Section 95",
      "summary": "Farmland must be converted before it is used for anything else. Outside master-plan areas the Deputy Commissioner decides, and the conversion is treated as approved if there is no decision in 30 days. Inside master-plan areas, separate conversion is not needed where the use matches the plan and the fee is paid to the Planning Authority.",
      "who_is_blocked": "No one is barred from buying; this controls how the land may be used.",
      "what_is_blocked": "Building houses, shops or factories on unconverted farmland.",
      "exceptions": [
        "A 2025 Bill exempts up to 2 acres for new industries and renewable-energy projects; confirm it is in force"
      ],
      "permission_process": "Apply online to the Deputy Commissioner, or to the Planning Authority inside a master-plan area.",
      "penalty_for_violation": "Under Section 96, eviction, a fine, or an order to restore the land.",
      "source_url": "https://indiankanoon.org/doc/22797269/",
      "confidence": "MEDIUM",
      "check_title": "Ask for the land conversion order.",
      "check_how": "A house, shop or factory plot must have a valid conversion ('DC conversion') order or master-plan approval. Without it the building can be illegal and banks may refuse a loan.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-KH-001",
      "state": "Karnataka",
      "category": "records",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Karnataka registration rules and municipal laws",
      "section": "e-Khata requirement",
      "summary": "The municipal record (Khata) for a property is linked to the registration system. In Bengaluru an e-Khata has been needed for registration since 1 October 2024. A 'B' Khata signals a property with approval problems.",
      "who_is_blocked": "Buyers of property without a valid Khata.",
      "what_is_blocked": "Registration of the sale in areas where the link is enforced.",
      "source_url": "https://indiankanoon.org/search/?formInput=Karnataka%20e-khata%20mandatory%20registration%20Kaveri%20Bengaluru",
      "confidence": "MEDIUM",
      "check_title": "Ask for the e-Khata in the seller's name.",
      "check_how": "In Bengaluru you need it to register the sale. Prefer an 'A' Khata: a 'B' Khata usually means missing approvals and makes loans harder. For farmland, check the RTC on the Bhoomi portal.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-AP-001",
      "state": "Karnataka",
      "category": "apartments",
      "kind": "check",
      "property_types_affected": [
        "residential",
        "commercial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Karnataka Apartment Ownership Act, 1972",
      "section": "To be replaced by the Karnataka Apartment (Ownership and Management) Act, 2026 (Act 45 of 2026)",
      "summary": "Apartment ownership and associations are governed by the 1972 laws until the new 2026 Act starts. The new Act has been passed and published (15 October 2026), but its start date must be notified separately and no such notice was found.",
      "who_is_blocked": "No buyer is barred.",
      "what_is_blocked": "Nothing; it governs common areas and the owners' association.",
      "source_url": "https://prsindia.org/files/bills_acts/acts_states/karnataka/2026/Act45of2026KA.pdf",
      "confidence": "HIGH",
      "check_title": "For a flat, check the owners' association and shared areas.",
      "check_how": "Ask for the registered Deed of Declaration and a no-dues letter from the association. A new apartment law has been passed, so ask whether it has started.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "KA-RC-001",
      "state": "Karnataka",
      "category": "tenancy",
      "kind": "check",
      "property_types_affected": [
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "rent_agreement"
      ],
      "act": "Karnataka Rent Act, 1999",
      "section": "Section 2(3)(e)",
      "summary": "The Rent Act protects only low-rent homes: it does not apply where the standard rent is above Rs 3,500 a month in larger cities or Rs 2,000 elsewhere, or to most commercial premises. Most rentals today are therefore governed by the written agreement and the Transfer of Property Act.",
      "who_is_blocked": "No one.",
      "what_is_blocked": "Nothing.",
      "recent_amendments": "The 2025 amendment (in force January 2026) replaced jail terms with larger money penalties. It did not add a cap on deposits.",
      "source_url": "https://indiankanoon.org/doc/136602876/",
      "confidence": "HIGH",
      "check_title": "Rely on the written agreement, not on rent-control law.",
      "check_how": "Most rentals in Karnataka are above the rent-control limit and there is no legal cap on the deposit. Make sure notice, deposit refund and repairs are clearly written.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "PB-LR-001",
      "state": "Punjab",
      "category": "land_ceiling",
      "kind": "check",
      "property_types_affected": [
        "agricultural"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Punjab Land Reforms Act, 1972",
      "section": "Section 4",
      "summary": "A family can hold up to 7 hectares of the best irrigated land (two crops a year), 11 hectares of land irrigated for one crop, or 20.5 hectares of rain-fed land. We found no Punjab law that lets only farmers buy farmland.",
      "who_is_blocked": "Buyers whose total holding would go above the limit.",
      "what_is_blocked": "Holding farmland above the limit.",
      "exceptions": [
        "Families of more than five get one-fifth extra per member, for up to three members"
      ],
      "penalty_for_violation": "Land above the limit can be taken by the State as surplus.",
      "nri_applicability": "NRIs and OCIs cannot buy farmland in Punjab because central foreign-exchange law bars it.",
      "source_url": "https://indiankanoon.org/doc/121969261/",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "PB-DV-001",
      "state": "Punjab",
      "category": "unauthorised_colony",
      "kind": "check",
      "property_types_affected": [
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Punjab Apartment and Property Regulation Act, 1995",
      "section": "Section 20",
      "summary": "The Sub-Registrar must not register the sale of a plot or building in an unlicensed colony, and such plots cannot get water, power, sewerage or a building plan.",
      "who_is_blocked": "Buyers of plots in unauthorised colonies.",
      "what_is_blocked": "Registration, utility connections and building approval.",
      "permission_process": "Ask for the colony licence number or the regularisation certificate and no-objection certificate (NOC).",
      "penalty_for_violation": "The deed is refused registration, and developers face jail and fines.",
      "recent_amendments": "A 2024 change that waived the NOC for plots up to 500 sq yards was stopped by the High Court in 2025, so do not rely on it.",
      "source_url": "https://indiankanoon.org/doc/136330929/",
      "confidence": "MEDIUM",
      "check_title": "Make sure the colony is licensed.",
      "check_how": "Ask for the colony licence or regularisation certificate and the NOC, and confirm them with GMADA, PUDA or the municipal office. A plot in an unlicensed colony cannot be registered or connected to utilities.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "PB-VL-001",
      "state": "Punjab",
      "category": "village_common_land",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed",
        "rent_agreement"
      ],
      "act": "Punjab Village Common Lands (Regulation) Act, 1961",
      "section": "Sections 4 and 7",
      "summary": "Village common land ('shamlat deh') belongs to the Panchayat. Villagers cannot sell it as their own, and people occupying it can be removed.",
      "who_is_blocked": "Anyone buying from a private person who claims to own common land.",
      "what_is_blocked": "Private sale of shamlat land.",
      "penalty_for_violation": "You do not become the owner and can be evicted.",
      "source_url": "https://indiankanoon.org/doc/105014285/",
      "confidence": "HIGH",
      "check_title": "Check the record does not say 'Shamlat Deh'.",
      "check_how": "That means village common land, which belongs to the Panchayat and cannot be sold by a private person. Look at the ownership column in the Jamabandi (Fard).",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "PB-PC-001",
      "state": "Punjab",
      "category": "land_use",
      "kind": "check",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "act": "Punjab New Capital (Periphery) Control Act, 1952",
      "section": "Section 5",
      "summary": "In the controlled area around Chandigarh, you cannot build without the Deputy Commissioner's permission.",
      "who_is_blocked": "No one is barred from buying; it controls building.",
      "what_is_blocked": "Building in the controlled area without permission.",
      "penalty_for_violation": "Unauthorised buildings can be demolished.",
      "source_url": "https://indiankanoon.org/doc/184417692/",
      "confidence": "MEDIUM",
      "check_title": "Near Chandigarh, check that building is allowed.",
      "check_how": "Land in the periphery-controlled area (parts of Mohali district) needs official permission before you build. Some hill land is also closed forest land. Ask GMADA and the Forest Department.",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "PB-RC-001",
      "state": "Punjab",
      "category": "tenancy",
      "kind": "restriction",
      "property_types_affected": [
        "agricultural",
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "rent_agreement"
      ],
      "act": "Punjab Rent Act, 1995",
      "section": "Sections 3, 4 and 20",
      "summary": "In urban areas of Punjab, tenancy agreements made since 30 November 2013 must be in writing and registered, however short they are. The registration fee is Rs 1,000. A tenant can be evicted only on the grounds in the Act.",
      "who_is_blocked": "No one is barred from renting.",
      "what_is_blocked": "Relying on an unregistered urban rent agreement; courts have refused to accept one as evidence.",
      "exceptions": [
        "Rural areas and cantonments",
        "Buildings during the first 15 years after they were completed, if completed after 30 November 2013",
        "Premises let out before 30 November 2013, which stay under the 1949 Act",
        "Premises owned by or let to the government"
      ],
      "recent_amendments": "This Act replaced the East Punjab Urban Rent Restriction Act, 1949, which many agreements still wrongly quote. Section 4 was rewritten by Punjab Act 23 of 2014.",
      "source_url": "https://indiankanoon.org/doc/79741950/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    }
  ],
  "central_laws": [
    {
      "chunk_id": "CENTRAL-REG-001",
      "act": "Registration Act",
      "year": 1908,
      "key_sections": "Sections 17, 23, 25 and 49",
      "relevance": "Sale and gift deeds, and leases for more than one year, must be registered at the Sub-Registrar's office for the area where the property is, within 4 months of signing. Late registration is possible for up to 4 more months with a fine. An unregistered deed does not transfer the property. A planned new Registration Act is still only a draft.",
      "source_url": "https://indiankanoon.org/doc/1489134/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "CENTRAL-STAMP-001",
      "act": "Indian Stamp Act and State stamp laws",
      "year": 1899,
      "key_sections": "Section 35 and the State schedules",
      "relevance": "Stamp duty is set by the state where the property is, not where the buyer lives. A deed without full duty cannot be used as evidence until the shortfall and a penalty are paid.",
      "source_url": "https://indiankanoon.org/search/?formInput=Indian%20Stamp%20Act%20section%2035%20instruments%20not%20duly%20stamped%20inadmissible",
      "confidence": "HIGH",
      "last_verified": "2026-12-30"
    },
    {
      "chunk_id": "CENTRAL-TPA-001",
      "act": "Transfer of Property Act",
      "year": 1882,
      "key_sections": "Sections 52, 54, 55, 107 and 123",
      "relevance": "Property worth Rs 100 or more can be sold only by a registered sale deed. An agreement to sell, a will or a power of attorney does not make you the owner (Supreme Court, Suraj Lamp, 2011). If you buy while a court case about the property is pending, the result of the case binds you.",
      "source_url": "https://indiankanoon.org/doc/613871/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "show_check": true,
      "check_title": "Check for unpaid loans, old claims and court cases.",
      "check_how": "Get an Encumbrance Certificate for at least 15 years (30 is better) from the Sub-Registrar, and search the court website for cases against the seller. A pending case binds you even if you did not know about it."
    },
    {
      "chunk_id": "CENTRAL-FEMA-001",
      "act": "Foreign Exchange Management Act and Non-Debt Instruments Rules, 2019",
      "year": 1999,
      "key_sections": "Rule 24",
      "relevance": "NRIs and OCIs may buy homes and commercial property, but not agricultural land, plantation property or a farmhouse, unless the RBI specifically permits it. They may inherit such land. This overrides state law. Citizens of certain neighbouring countries who are not OCIs need RBI permission for any property except a lease of up to 5 years.",
      "source_url": "https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=117",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "buyer": "nri",
      "penalty": "Up to three times the amount involved."
    },
    {
      "chunk_id": "CENTRAL-RERA-001",
      "act": "Real Estate (Regulation and Development) Act",
      "year": 2016,
      "key_sections": "Sections 3, 4, 13 and 18",
      "relevance": "A builder's project must be registered with the State RERA before it is sold if the land is over 500 sq m or it has more than 8 units. The builder cannot take more than 10% before signing a registered agreement for sale. If possession is late, you can ask for a refund with interest.",
      "source_url": "https://indiankanoon.org/doc/65068227/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "property_types_affected": [
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "show_check": true,
      "check_title": "If you are buying from a builder, check the RERA registration.",
      "check_how": "Look the project up on the State RERA website before paying. Never pay more than 10% until the agreement for sale is registered."
    },
    {
      "chunk_id": "CENTRAL-TDS-001",
      "act": "Income-tax Act",
      "year": 2025,
      "key_sections": "Section 393 and the cash-payment limits",
      "relevance": "The buyer must deduct 1% tax when the property price is Rs 50 lakh or more, except on rural farmland. If the seller is an NRI, tax must be deducted at a different, higher rate, whatever the price. Taking Rs 20,000 or more in cash for a property deal can bring a penalty equal to the whole amount.",
      "source_url": "https://indiankanoon.org/search/?formInput=section%20194-IA%20tax%20deducted%20immovable%20property%20fifty%20lakh",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "show_check": true,
      "check_title": "Pay by bank, and deduct tax if the price is Rs 50 lakh or more.",
      "check_how": "The buyer must deduct 1% tax and deposit it for the seller (more if the seller lives abroad). Avoid cash: Rs 20,000 or more in cash can bring a penalty equal to the full amount."
    },
    {
      "chunk_id": "CENTRAL-BENAMI-001",
      "act": "Prohibition of Benami Property Transactions Act",
      "year": 1988,
      "key_sections": "Sections 2(9), 3 and 53",
      "relevance": "You cannot buy property in someone else's name while paying for it yourself. Exceptions include buying from your known income in the name of your spouse or child, and jointly with a brother, sister, parent or grandparent.",
      "source_url": "https://indiankanoon.org/doc/57071259/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "penalty": "The property can be confiscated, with 1 to 7 years in jail and a fine of up to 25% of its market value."
    },
    {
      "chunk_id": "CENTRAL-HSA-001",
      "act": "Hindu Succession Act",
      "year": 1956,
      "key_sections": "Sections 6, 8 and 22",
      "relevance": "Daughters have the same share as sons in family property. If the seller inherited the property, every heir's share must be covered. Under Section 22, a co-heir can claim the first right to buy, and the Supreme Court has applied this to farmland too. Other religions follow their own succession laws.",
      "source_url": "https://indiankanoon.org/doc/276916/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "show_check": true,
      "check_title": "If the seller inherited the property, make sure every heir has agreed.",
      "check_how": "Daughters have equal shares. Ask for the legal-heir certificate or will, and have every heir sign the deed or a registered release."
    },
    {
      "chunk_id": "CENTRAL-SUCC-001",
      "act": "Indian Succession Act",
      "year": 1925,
      "key_sections": "Section 213 (removed)",
      "relevance": "Since 20 December 2025, probate of a will is no longer compulsory to rely on it, including in Mumbai. A will can still be disputed in court.",
      "source_url": "https://theprint.in/judiciary/probate-no-longer-must-to-prove-validity-of-wills-whats-the-amendment-to-indian-succession-act/2811546/",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "CENTRAL-MINOR-001",
      "act": "Hindu Minority and Guardianship Act, and Indian Contract Act",
      "year": 1956,
      "key_sections": "Section 8 (and Contract Act Section 11)",
      "relevance": "A guardian needs the court's prior permission to sell a minor's property. Without it, the child can cancel the sale after turning 18, and the Supreme Court said in 2025 that no separate court case is needed to do so. A minor cannot sign a contract.",
      "source_url": "https://www.scobserver.in/supreme-court-observer-law-reports-scolr/k-s-shivappa-v-smt-k-neelamma-repudiation-by-conduct-valid-for-voidable-sale-of-minors-property/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "CENTRAL-WAQF-001",
      "act": "Waqf Act",
      "year": 1995,
      "key_sections": "Sections 51 and 104A",
      "relevance": "Waqf property cannot be sold, gifted or mortgaged. Any such sale is void from the start. A lease needs the Waqf Board's prior sanction.",
      "source_url": "https://indiankanoon.org/doc/1556486/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "note": "The 2025 amendment is partly on hold by the Supreme Court."
    },
    {
      "chunk_id": "CENTRAL-FOREST-001",
      "act": "Van (Sanrakshan Evam Samvardhan) Adhiniyam (forest conservation law)",
      "year": 1980,
      "key_sections": "Section 2",
      "relevance": "Forest land, even if privately owned, cannot be used for building or other non-forest purposes without the Central Government's prior approval. The Supreme Court held in 2022 that land closed under Section 4 of the Punjab Land Preservation Act counts as forest land.",
      "source_url": "https://api.sci.gov.in/supremecourt/2013/29962/29962_2013_3_1501_36491_Judgement_21-Jul-2022.pdf",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ],
      "show_check": true,
      "show_for": {
        "states": [
          "Himachal Pradesh",
          "Punjab"
        ],
        "property_types": [
          "agricultural"
        ]
      },
      "check_title": "Check the land is not recorded as forest.",
      "check_how": "Private land can still be legally 'forest', and then you cannot build on it. Check the land-use entry in the Jamabandi and ask the Divisional Forest Officer in writing."
    },
    {
      "chunk_id": "CENTRAL-FRA-001",
      "act": "Scheduled Tribes and Other Traditional Forest Dwellers (Recognition of Forest Rights) Act",
      "year": 2006,
      "key_sections": "Section 4(4)",
      "relevance": "Land held under a forest-rights title can be inherited but never sold or transferred.",
      "source_url": "https://indiankanoon.org/doc/1965046/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "property_types_affected": [
        "agricultural"
      ]
    },
    {
      "chunk_id": "CENTRAL-LARR-001",
      "act": "Right to Fair Compensation and Transparency in Land Acquisition Act",
      "year": 2013,
      "key_sections": "Section 11(4)",
      "relevance": "Once the government publishes a preliminary notice to acquire land, that land cannot be sold without the Collector's leave. The Supreme Court has held that a later buyer gets at most a claim to compensation.",
      "source_url": "https://indiankanoon.org/doc/110685803/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "CENTRAL-SARFAESI-001",
      "act": "SARFAESI Act",
      "year": 2002,
      "key_sections": "Sections 13 and 26D",
      "relevance": "If the property is mortgaged to a bank, the bank can take and sell it. After a bank's default notice, the borrower cannot sell it without the bank's consent. In a bank auction, unpaid dues may pass to the buyer.",
      "source_url": "https://indiankanoon.org/search/?formInput=SARFAESI%20Act%20section%2013(13)%20transfer%20secured%20asset%20borrower%20notice",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "CENTRAL-ENEMY-001",
      "act": "Enemy Property Act",
      "year": 1968,
      "key_sections": "Sections 5 and 6",
      "relevance": "Property left behind by people who took the nationality of Pakistan or China belongs to the Custodian of Enemy Property. Any sale by them or their heirs is void.",
      "source_url": "https://indiankanoon.org/doc/1510187/",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "CENTRAL-MONUMENT-001",
      "act": "Ancient Monuments and Archaeological Sites and Remains Act",
      "year": 1958,
      "key_sections": "Sections 20A and 20B",
      "relevance": "New construction is banned within 100 metres of a centrally protected monument, and needs permission in the next 200 metres.",
      "source_url": "https://indiankanoon.org/doc/67446635/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "CENTRAL-CRZ-001",
      "act": "Coastal Regulation Zone Notification",
      "year": 2019,
      "key_sections": "CRZ-III no-development zone",
      "relevance": "On rural coasts, building is banned within 200 metres of the high-tide line, or 50 metres in densely populated villages with an approved coastal plan.",
      "source_url": "https://keralaczma.gov.in/images/pdf/Notifications/CRZ%20Notification%202019%20with%20Amendments.pdf",
      "confidence": "MEDIUM",
      "last_verified": "2026-12-30",
      "states": [
        "Maharashtra",
        "Karnataka"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "CENTRAL-LIM-001",
      "act": "Limitation Act",
      "year": 1963,
      "key_sections": "Article 65",
      "relevance": "A person who openly occupies someone else's land for more than 12 years may be able to claim it. Buy only with vacant possession.",
      "source_url": "https://indiankanoon.org/doc/47559731/",
      "confidence": "HIGH",
      "last_verified": "2026-12-30",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    }
  ],
  "definitions": [
    {
      "chunk_id": "HP-DEF-001",
      "state": "Himachal Pradesh",
      "term": "Agriculturist",
      "definition": "A landowner who personally cultivates land in Himachal Pradesh (Section 2(2), HP Tenancy and Land Reforms Act, 1972).",
      "source": "HP Tenancy and Land Reforms Act, 1972, Section 2(2)",
      "proof_required": "Jamabandi showing you own farmland in Himachal, and an agriculturist certificate from the Tehsildar.",
      "cross_state_trap": "Owning farmland in another state does not count."
    },
    {
      "chunk_id": "HP-DEF-002",
      "state": "Himachal Pradesh",
      "term": "Jamabandi",
      "definition": "The village land record showing who owns and who cultivates each plot.",
      "source": "HP Land Revenue Act, 1954",
      "proof_required": "Get it from the Himbhoomi portal or the Patwari.",
      "cross_state_trap": "It is strong evidence of rights in the land but not a title deed.",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "MH-DEF-001",
      "state": "Maharashtra",
      "term": "Agriculturist",
      "definition": "A person who cultivates land personally: by their own labour, their family's labour, or hired labour they supervise.",
      "source": "Maharashtra Tenancy and Agricultural Lands Act, 1948, Section 2",
      "proof_required": "A 7/12 extract in your or your family's name, or a farmer certificate from the Tahsildar.",
      "cross_state_trap": "Whether farmland in another state counts is disputed in practice, so ask the Tahsildar in writing first.",
      "property_types_affected": [
        "agricultural"
      ]
    },
    {
      "chunk_id": "MH-DEF-002",
      "state": "Maharashtra",
      "term": "7/12 extract (Saat-Baara)",
      "definition": "A revenue record: Form 7 shows who holds the land, Form 12 what is grown.",
      "source": "Maharashtra Land Revenue Code, 1966",
      "proof_required": "Get it from the Mahabhulekh portal or the Talathi.",
      "cross_state_trap": "It is not a title deed.",
      "property_types_affected": [
        "agricultural"
      ]
    },
    {
      "chunk_id": "KA-DEF-001",
      "state": "Karnataka",
      "term": "RTC (Pahani)",
      "definition": "The land record showing the owner, the extent, the crops, and any loans or government claims.",
      "source": "Karnataka Land Revenue Act, 1964",
      "proof_required": "Get it from the Bhoomi portal.",
      "cross_state_trap": "Check column 11 for loans and court orders.",
      "property_types_affected": [
        "agricultural"
      ]
    },
    {
      "chunk_id": "KA-DEF-002",
      "state": "Karnataka",
      "term": "Khata",
      "definition": "The municipal record used for property tax and building plans.",
      "source": "Karnataka municipal laws",
      "proof_required": "Ask for the e-Khata extract.",
      "cross_state_trap": "Khata is not proof of ownership.",
      "property_types_affected": [
        "residential",
        "commercial",
        "industrial"
      ],
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "PB-DEF-001",
      "state": "Punjab",
      "term": "Fard (Jamabandi copy)",
      "definition": "A certified copy of the land record showing owners, shares and cultivators.",
      "source": "Punjab Land Revenue Act, 1887",
      "proof_required": "Get it from a Fard Kendra or the PLRS portal.",
      "cross_state_trap": "If the owner holds only a share of joint land, you buy a share, not a marked plot, until it is partitioned.",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "ALL-DEF-001",
      "state": "ALL",
      "term": "Encumbrance Certificate",
      "definition": "A certificate from the Sub-Registrar listing registered sales, loans and other deeds on a property for the years you ask for.",
      "source": "Registration Act, 1908, Section 57",
      "proof_required": "Apply at the Sub-Registrar's office where the property is, or online.",
      "cross_state_trap": "It does not show unregistered claims, and it does not prove ownership.",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "ALL-DEF-002",
      "state": "ALL",
      "term": "Circle rate (Ready Reckoner, Guidance Value, Collector Rate)",
      "definition": "The government's minimum value for a property. Stamp duty is charged on this or your price, whichever is higher.",
      "source": "State stamp laws",
      "proof_required": "Look it up on the state registration portal.",
      "cross_state_trap": "Paying well below this value can also create income-tax trouble for both sides.",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    },
    {
      "chunk_id": "ALL-DEF-003",
      "state": "ALL",
      "term": "NRI / OCI buyer",
      "definition": "Indians living abroad and Overseas Citizens of India may buy homes and commercial property without permission, but not farmland, plantations or farmhouses.",
      "source": "FEMA Non-Debt Instruments Rules, 2019, Rule 24",
      "proof_required": "Passport or OCI card, and payment through banking channels or an NRE, NRO or FCNR account.",
      "cross_state_trap": "This applies even in states that let non-farmers buy farmland.",
      "buyer": "nri"
    },
    {
      "chunk_id": "ALL-DEF-004",
      "state": "ALL",
      "term": "Mutation",
      "definition": "Changing the name in the government land or tax record after you buy.",
      "source": "State land revenue laws",
      "proof_required": "Apply to the revenue or municipal office with your registered deed.",
      "cross_state_trap": "Mutation does not make you the owner; the registered deed does. But without it, tax bills and records stay in the seller's name.",
      "transaction_types_affected": [
        "sale_deed",
        "gift_deed"
      ]
    }
  ],
  "stamp_duty": {
    "Himachal Pradesh": {
      "sale_deed": {
        "women": "4% up to Rs 1 crore, 8% above",
        "others": "6% up to Rs 40 lakh, 8% above",
        "bought_with_section_118_permission": "12% for everyone",
        "registration_fee": "2% (some sources say capped at Rs 25,000; not confirmed)",
        "source": "Indian Stamp (HP Second Amendment) law, 2026; start date not confirmed"
      },
      "gift_deed": {
        "husband_wife_or_blood_relatives": "0.1% of market value, at least Rs 5,000 and at most Rs 10,000",
        "others": "same as a sale"
      },
      "rent_agreement": {
        "lease": "8% x market value x years of lease / 100"
      },
      "value_name": "Circle Rate",
      "confidence": "MEDIUM"
    },
    "Maharashtra": {
      "sale_deed": {
        "mumbai": "6% in total including 1% metro cess; women 5%",
        "pune_thane_nagpur_and_similar": "7% in total including cess and local-body tax; women 6%",
        "rural": "about 5%; women 4%; confirm with the Sub-Registrar",
        "registration_fee": "1%, at most Rs 30,000"
      },
      "gift_deed": {
        "residential_or_farm_property_to_spouse_child_or_grandchild": "Rs 200 duty",
        "other_close_family": "3%",
        "others": "same as a sale"
      },
      "rent_agreement": {
        "leave_and_licence": "0.25% of total rent plus deposit-related value; registration Rs 1,000 in towns, Rs 500 in villages"
      },
      "value_name": "Ready Reckoner rate",
      "confidence": "MEDIUM"
    },
    "Karnataka": {
      "sale_deed": {
        "duty": "5%, plus cess and surcharge of about 0.6% of the value",
        "first_sale_of_a_new_flat": "2% up to Rs 20 lakh, 3% from Rs 20 lakh to Rs 45 lakh; not for resale, land or shops",
        "women": "no concession",
        "registration_fee": "2% since 31 August 2025 (it was 1%)"
      },
      "gift_deed": {
        "family": "a small fixed duty; confirm the current amount",
        "others": "same as a sale"
      },
      "rent_agreement": {
        "short_residential": "a small percentage of the rent, commonly capped at Rs 500; confirm on the Kaveri portal"
      },
      "value_name": "Guidance Value",
      "confidence": "MEDIUM"
    },
    "Punjab": {
      "sale_deed": {
        "men": "about 7%",
        "women": "about 5%",
        "joint": "about 6%",
        "infrastructure_cess": "about 1% in urban areas",
        "registration_fee": "1%",
        "warning": "Sources disagree on the exact rates. Confirm with the Sub-Registrar."
      },
      "gift_deed": {
        "blood_relatives": "reported as free of stamp duty; confirm"
      },
      "rent_agreement": {
        "registration_fee": "Rs 1,000 under the Punjab Rent Act"
      },
      "value_name": "Collector Rate",
      "confidence": "LOW"
    },
    "penalty_for_understamping": "The shortfall must be paid with a penalty that grows over time, and the document cannot be used as evidence until then.",
    "cross_state_rule": "Stamp duty follows the state where the property is, not where the buyer lives or where the deed is signed."
  },
  "registration_process": {
    "Himachal Pradesh": {
      "sale_deed": [
        {
          "step": 1,
          "title": "Check the title",
          "desc": "Get the Jamabandi, the chain of old deeds and an Encumbrance Certificate before paying more than a token amount."
        },
        {
          "step": 2,
          "title": "Work out the duty",
          "desc": "Look up the circle rate and calculate duty on that or your price, whichever is higher."
        },
        {
          "step": 3,
          "title": "Pay duty and draft the deed",
          "desc": "Have an advocate draft the sale deed, and pay stamp duty and the fee through e-stamp or treasury challan."
        },
        {
          "step": 4,
          "title": "Register",
          "desc": "Buyer, seller and two witnesses go to the Sub-Registrar with photo ID, PAN and photos, within 4 months of signing."
        },
        {
          "step": 5,
          "title": "Update the record",
          "desc": "Ask the Patwari or Tehsil to enter the mutation (Intkal) in your name."
        }
      ]
    },
    "Maharashtra": {
      "sale_deed": [
        {
          "step": 1,
          "title": "Check the title",
          "desc": "Get the 7/12 extract or property card, the chain of old deeds and an Encumbrance Certificate before paying more than a token amount."
        },
        {
          "step": 2,
          "title": "Work out the duty",
          "desc": "Look up the Ready Reckoner rate and calculate duty on that or your price, whichever is higher."
        },
        {
          "step": 3,
          "title": "Pay duty and draft the deed",
          "desc": "Have an advocate draft the sale deed, and pay stamp duty and the fee through the GRAS portal or e-stamp."
        },
        {
          "step": 4,
          "title": "Register",
          "desc": "Buyer, seller and two witnesses go to the Sub-Registrar with photo ID, PAN and photos, within 4 months of signing."
        },
        {
          "step": 5,
          "title": "Update the record",
          "desc": "Apply for the change of name (Ferfar) with the Talathi or City Survey Office, and with the housing society."
        }
      ]
    },
    "Karnataka": {
      "sale_deed": [
        {
          "step": 1,
          "title": "Check the title",
          "desc": "Get the RTC or e-Khata, the chain of old deeds and an Encumbrance Certificate before paying more than a token amount."
        },
        {
          "step": 2,
          "title": "Work out the duty",
          "desc": "Look up the guidance value and calculate duty on that or your price, whichever is higher."
        },
        {
          "step": 3,
          "title": "Pay duty and draft the deed",
          "desc": "Have an advocate draft the sale deed, and pay stamp duty and the fee through the Kaveri portal."
        },
        {
          "step": 4,
          "title": "Register",
          "desc": "Buyer, seller and two witnesses go to the Sub-Registrar with photo ID, PAN and photos, within 4 months of signing."
        },
        {
          "step": 5,
          "title": "Update the record",
          "desc": "Check that the Khata or RTC is changed to your name."
        }
      ]
    },
    "Punjab": {
      "sale_deed": [
        {
          "step": 1,
          "title": "Check the title",
          "desc": "Get the Jamabandi (Fard) and the colony NOC, the chain of old deeds and an Encumbrance Certificate before paying more than a token amount."
        },
        {
          "step": 2,
          "title": "Work out the duty",
          "desc": "Look up the collector rate and calculate duty on that or your price, whichever is higher."
        },
        {
          "step": 3,
          "title": "Pay duty and draft the deed",
          "desc": "Have an advocate draft the sale deed, and pay stamp duty and the fee through e-stamp."
        },
        {
          "step": 4,
          "title": "Register",
          "desc": "Buyer, seller and two witnesses go to the Sub-Registrar with photo ID, PAN and photos, within 4 months of signing."
        },
        {
          "step": 5,
          "title": "Update the record",
          "desc": "Ask the Patwari or Fard Kendra to enter the mutation (Intkal)."
        }
      ]
    }
  },
  "jurisdiction_rules": {
    "Himachal Pradesh": {
      "type": "Registrar/DC concurrent within district",
      "rule": "Every Sub-Registrar has specific jurisdiction (Tehsil-based). Must visit SRO covering the village/tehsil where property is located."
    },
    "Maharashtra": {
      "type": "Concurrent within city",
      "rule": "Documents can be registered at any SRO in the same city/district. Rural areas have strict SRO jurisdiction."
    },
    "Karnataka": {
      "type": "Mixed (Bangalore concurrent, others strict)",
      "rule": "In Bangalore Urban, 5 registration districts. Documents at any SRO within each. Other districts have strict SRO jurisdiction."
    },
    "Punjab": {
      "type": "Cross-jurisdiction with conditions",
      "rule": "Multi-jurisdiction properties can register at any covering SRO. Single-jurisdiction: specific SRO only."
    }
  },
  "state_languages": {
    "Himachal Pradesh": {
      "accepted": [
        "English",
        "Hindi"
      ],
      "warning": "Other languages may not be accepted."
    },
    "Maharashtra": {
      "accepted": [
        "Marathi",
        "English"
      ],
      "warning": "Deeds primarily in Marathi. English accepted."
    },
    "Karnataka": {
      "accepted": [
        "English",
        "Kannada"
      ],
      "warning": "Hindi/Punjabi NOT accepted."
    },
    "Punjab": {
      "accepted": [
        "Punjabi",
        "English"
      ],
      "warning": "Deeds primarily in Punjabi."
    }
  },
  "document_checklists": {
    "sale_deed": [
      "Original Sale Deed (on stamp paper of appropriate value)",
      "Encumbrance Certificate (EC) - 15 years recommended, 30 years ideal",
      "Title Deed / Previous Sale Deed (source of title)",
      "Khata Certificate / Property Tax Receipt",
      "Latest Tax Paid Receipt",
      "Aadhaar Card of all parties",
      "PAN Card (mandatory above Rs 30 lakh)",
      "2 Passport photos of all parties",
      "2 Witnesses with valid ID",
      "NOC from apartment association (if applicable)",
      "RERA registration certificate (new projects)",
      "Approved building plan (if applicable)",
      "Mutation record / 7/12 / Jamabandi (state-specific)",
      "Power of Attorney (if representative executing)"
    ],
    "rent_agreement": [
      "Rent/Leave & License Agreement (on stamp paper)",
      "Aadhaar of landlord and tenant",
      "PAN of landlord and tenant",
      "2 Passport photos of all parties",
      "Property ownership proof (landlord)",
      "Latest property tax receipt",
      "2 Witnesses with valid ID",
      "Police verification form (MH mandatory)",
      "NOC from housing society (if applicable)"
    ],
    "gift_deed": [
      "Gift Deed (on stamp paper)",
      "Title Deed / Previous ownership document",
      "Encumbrance Certificate",
      "Relationship proof (for family concessions)",
      "Aadhaar of donor and donee",
      "PAN of donor and donee",
      "2 Passport photos",
      "2 Witnesses with valid ID",
      "Property valuation report",
      "Latest property tax receipt"
    ]
  },
  "practical_guides": {
    "Karnataka": [
      {
        "title": "Bhoomi",
        "cat": "Services Hub",
        "desc": "Every Karnataka land record service in one place.",
        "url": "https://1acre.in/guides/karnataka/bhoomi"
      },
      {
        "title": "RTC Pahani",
        "cat": "Ownership",
        "desc": "Primary ownership record. Key columns to check.",
        "url": "https://1acre.in/guides/karnataka/rtc-pahani-karnataka"
      },
      {
        "title": "Encumbrance Certificate (Kaveri)",
        "cat": "Certified Records",
        "desc": "Apply on Kaveri portal, read Form 15 vs 16, cover 30 years.",
        "url": "https://1acre.in/guides/karnataka/encumbrance-certificate-karnataka"
      },
      {
        "title": "DC Conversion (Section 95)",
        "cat": "Land Use",
        "desc": "Apply under Section 95, check on Bhoomi, 2025 amendment.",
        "url": "https://1acre.in/guides/karnataka/dc-conversion-certificate-karnataka"
      },
      {
        "title": "Khata Extract",
        "cat": "Ownership",
        "desc": "A vs B Khata risks, get via BBMP e-Aasthi.",
        "url": "https://1acre.in/guides/karnataka/khata-extract-karnataka"
      },
      {
        "title": "E-Swathu (Form 9 & 11B)",
        "cat": "Ownership",
        "desc": "GP-area ownership, A vs B Khata risks.",
        "url": "https://1acre.in/guides/karnataka/e-swathu-karnataka"
      },
      {
        "title": "Mother Deed",
        "cat": "Registration",
        "desc": "Verify on Kaveri Online, 30-year chain, title defects.",
        "url": "https://1acre.in/guides/karnataka/mother-deed-karnataka"
      },
      {
        "title": "How to Buy Land in Karnataka",
        "cat": "Buyer Guide",
        "desc": "Full 2026 guide: A-Khata vs B-Khata, Section 80, DC Conversion, Bhoomi, Kaveri, K-RERA.",
        "url": "https://1acre.in/guides/how-to-buy-land-in-karnataka"
      }
    ],
    "Punjab": [
      {
        "title": "PLRS Jamabandi",
        "cat": "Services Hub",
        "desc": "All Punjab land record services.",
        "url": "https://1acre.in/guides/punjab/jamabandi"
      },
      {
        "title": "Jamabandi (Fard, Khewat)",
        "cat": "Ownership",
        "desc": "Download Fard, verify Khewat, mutation status.",
        "url": "https://1acre.in/guides/punjab/jamabandi-punjab"
      },
      {
        "title": "Intkal Mutation",
        "cat": "Mutation",
        "desc": "Full chain is only proof of title history.",
        "url": "https://1acre.in/guides/punjab/intkal-mutation-punjab"
      },
      {
        "title": "NRI Registered POA",
        "cat": "Registration",
        "desc": "Steps, stamp duty, why notarised-only POA fails.",
        "url": "https://1acre.in/guides/punjab/nri-registered-poa-punjab"
      },
      {
        "title": "How to Buy Land in Punjab",
        "cat": "Buyer Guide",
        "desc": "Full 2026 guide: Collector rate, Shamlat Deh risk, Jamabandi, Punjab RERA.",
        "url": "https://1acre.in/guides/how-to-buy-land-in-punjab"
      }
    ],
    "Himachal Pradesh": [
      {
        "title": "HimBhoomi",
        "cat": "Services Hub",
        "desc": "All HP land record services.",
        "url": "https://1acre.in/guides/himachal-pradesh/himbhoomi"
      },
      {
        "title": "Section 118 Permission",
        "cat": "Land Use",
        "desc": "How buyers who are not Himachal farmers apply for permission to buy land.",
        "url": "https://1acre.in/guides/himachal-pradesh/section-118-permission-himachal-pradesh"
      },
      {
        "title": "Forest Land Check",
        "cat": "Land Use",
        "desc": "68% of HP is recorded forest. Verify before purchase.",
        "url": "https://1acre.in/guides/himachal-pradesh/forest-land-check-himachal-pradesh"
      },
      {
        "title": "Slope Zone Check",
        "cat": "Land Use",
        "desc": "HP bans construction on slopes above 25%.",
        "url": "https://1acre.in/guides/himachal-pradesh/slope-zone-check-25-himachal-pradesh"
      },
      {
        "title": "How to Buy Land in HP",
        "cat": "Buyer Guide",
        "desc": "Full 2026 guide: Section 118, 12% stamp duty, Dec 2024 amendments.",
        "url": "https://1acre.in/guides/how-to-buy-land-in-himachal-pradesh"
      }
    ],
    "Maharashtra": [
      {
        "title": "Mahabhulekh",
        "cat": "Services Hub",
        "desc": "All MH land record services.",
        "url": "https://1acre.in/guides/maharashtra/mahabhulekh"
      },
      {
        "title": "7/12 Utara (Satbara)",
        "cat": "Ownership",
        "desc": "Decode every field, spot fraud.",
        "url": "https://1acre.in/guides/maharashtra/7-12-utara-satbara-maharashtra"
      },
      {
        "title": "Mutation Ferfar",
        "cat": "Mutation",
        "desc": "Confirms ownership change in 7/12.",
        "url": "https://1acre.in/guides/maharashtra/mutation-ferfar-maharashtra"
      },
      {
        "title": "NA Order",
        "cat": "Land Use",
        "desc": "Apply at Collector, decode Sanad, check 7/12 remarks.",
        "url": "https://1acre.in/guides/maharashtra/na-order-non-agricultural-maharashtra"
      },
      {
        "title": "CRZ Clearance",
        "cat": "Land Use",
        "desc": "Konkan coast buyers: check CZMP map.",
        "url": "https://1acre.in/guides/maharashtra/crz-clearance-maharashtra"
      },
      {
        "title": "How to Buy Land in MH",
        "cat": "Buyer Guide",
        "desc": "Full 2026 guide: 7/12, stamp duty, MahaRERA, Section 44 conversion.",
        "url": "https://1acre.in/guides/how-to-buy-land-in-maharashtra"
      }
    ]
  },
  "known_gaps": [
    {
      "state": "HP",
      "area": "Section 118",
      "gap": "A 2025 Bill to relax Section 118 went to a Select Committee. We found nothing showing it became law.",
      "priority": "P1"
    },
    {
      "state": "HP",
      "area": "Stamp duty",
      "gap": "The date the 2026 stamp-duty change takes effect, and any cap on the registration fee, are not confirmed.",
      "priority": "P1"
    },
    {
      "state": "MH",
      "area": "Tenancy law",
      "gap": "A 2026 Bill changing Sections 43 and 63-IA was passed by the Assembly; its enactment is not confirmed.",
      "priority": "P2"
    },
    {
      "state": "MH",
      "area": "Stamp duty",
      "gap": "Rural and smaller-town rates vary. Confirm with the local Sub-Registrar.",
      "priority": "P2"
    },
    {
      "state": "KA",
      "area": "Land conversion",
      "gap": "Whether the 2025 and 2026 land-revenue Bills are in force is not confirmed.",
      "priority": "P2"
    },
    {
      "state": "KA",
      "area": "Granted land",
      "gap": "Courts disagree on whether very old sales of SC/ST granted land can still be cancelled.",
      "priority": "P1"
    },
    {
      "state": "PB",
      "area": "Stamp duty",
      "gap": "Sources disagree on Punjab's stamp-duty rates.",
      "priority": "P1"
    },
    {
      "state": "PB",
      "area": "Farmland",
      "gap": "We found no farmers-only rule for buying farmland in Punjab, but could not confirm this from an official statement.",
      "priority": "P2"
    },
    {
      "state": "PB",
      "area": "Unauthorised colonies",
      "gap": "Rules on small plots in unlicensed colonies have changed often. Get the current NOC position in writing.",
      "priority": "P1"
    },
    {
      "state": "ALL",
      "area": "Local rules",
      "gap": "Municipal by-laws, building rules and society rules are not in this database.",
      "priority": "P2"
    }
  ]
};

import type { Coupon, PageSeoConfig, Product, StoreSettings } from './types';

export const BRAND_IMAGES = {
  heroLineup: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.36.18_749014ce.jpeg',
  lifestyleCouple: '/src/assets/images/lifestyle_joint_mobility_1797350007113.jpg',
  kneeJointCare: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.36.18_749014ce.jpeg',
  cartiShield: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_21.14.49_56c85651.jpeg',
  uriCalm: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_21.14.49__1__eb5a9542.jpeg',
  flexiRub: '/assets/aistudio/WhatsApp_Image_2026-12-15_at_21.36.17_37252f1e.jpeg',
  anatomyOsteoarthritis: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_21.12.22__1__21a71c57.jpeg',
  cartiShieldWhyChoose: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_21.12.19__1__f65c7b5a.jpeg',
  cartiShieldTrusted: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_21.12.20__1__ebf12ae1.jpeg',
  cartilageSymptoms: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_21.12.29_01e0bf6e.jpeg',
  flexiRubBodyMap: '/src/assets/images/flexi_rub_body_areas_1797351849466.jpg',
  kneeJointAnatomyMulti: '/src/assets/images/knee_joint_anatomy_multi_1797351848901.jpg',
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'knee-joint-care',
    slug: 'knee-joint-care',
    name: 'OrthoZing Knee & Joint Care',
    shortName: 'Knee & Joint Care',
    tagline: '7-Herb Ayurvedic Tablet Formulation for Joint Comfort & Daily Mobility',
    oneLineDescription: '7-herb Ayurvedic tablets supporting knee mobility, flexibility, and everyday joint comfort.',
    category: 'Ayurvedic Joint Tablets',
    concernLabel: 'Knee Pain & Joint Stiffness',
    concernHeadline: 'Knee Pain & Joint Stiffness',
    price: 315,
    packInfo: '60 Tablets · 750 mg each',
    format: 'Tablets',
    image: BRAND_IMAGES.kneeJointCare,
    stock: 120,
    eligibleForAutoOffer: true,
    isActive: true,
    problemHeadline: 'SUPPORTING YOUR JOINT-HEALTH JOURNEY.',
    problemIntro:
      'Joint stiffness and structural wear affect more than the knees alone—everyday stairs, floor seating, posture across the neck and lower back, and long-term bone-health conversations all rely on consistent joint care.',
    problemScenarios: [
      {
        title: 'Knee pain and stiffness',
        detail: 'Everyday tenderness, stiffness, or load discomfort around the knee joint.',
      },
      {
        title: 'Age-related joint discomfort',
        detail: 'Gradual loss of ease and lubrication as major joints handle decades of daily use.',
      },
      {
        title: 'Difficulty climbing stairs',
        detail: 'Strain around load-bearing knee and hip joints when ascending or descending steps.',
      },
      {
        title: 'Difficulty sitting cross-legged',
        detail: 'Tightness and reduced flexion during floor seating, prayer, or family meals.',
      },
      {
        title: 'Lower-back discomfort',
        detail: 'Stiffness across lumbar joints linked to posture strain or compensatory walking habits.',
      },
      {
        title: 'Neck discomfort',
        detail: 'Cervical joint stiffness from sustained desk posture or morning inactivity.',
      },
      {
        title: 'Joint stiffness after inactivity',
        detail: 'Slow, tight initial steps upon waking or standing up after prolonged sitting.',
      },
      {
        title: 'Bone-health concerns',
        detail: 'Nutritional Ayurvedic support featuring Hadjod alongside balanced bone-care habits.',
      },
      {
        title: 'Musculoskeletal recovery discussions',
        detail: 'Supportive daily wellness routines discussed during long-term joint mobility care.',
      },
    ],
    anatomyType: 'knee',
    anatomyCaption:
      'Anatomical overview highlighting major load-bearing and spinal joints—cervical neck, shoulders, lumbar spine, hips, and knees.',
    productIntroHeadline: 'MEET ORTHOZING KNEE & JOINT CARE',
    productIntroBody:
      'OrthoZing Knee & Joint Care brings together seven classical Ayurvedic botanicals in a standardised 750 mg tablet. Rather than masking discomfort briefly, the multi-herb blend is designed to support healthy inflammatory balance, joint lubrication, and comfortable daily movement.',
    productIntroHighlights: [
      'Seven time-tested Ayurvedic botanicals in every 750 mg tablet',
      'Standardised herbal quantities clearly disclosed on the label',
      'Convenient twice-daily tablet format for consistent routine care',
    ],
    ingredientsHeading: 'TRANSPARENT 7-HERB COMPOSITION',
    ingredientsSubheading: 'Composition per 750 mg tablet — every active botanical and exact quantity disclosed.',
    ingredients: [
      {
        name: 'Hadjod',
        botanicalName: 'Cissus quadrangularis',
        quantity: '150 mg',
        description: 'Traditionally valued in Ayurveda for supporting bone integrity, connective tissue strength, and structural joint resilience.',
      },
      {
        name: 'Sallaki',
        botanicalName: 'Boswellia serrata',
        quantity: '150 mg',
        description: 'Natural oleo-gum resin containing boswellic acids studied for supporting healthy inflammatory pathways in joints.',
      },
      {
        name: 'Rasna',
        botanicalName: 'Pluchea lanceolata',
        quantity: '100 mg',
        description: 'Classical Ayurvedic herb widely used in Vata-balancing formulations for musculoskeletal stiffness and flexibility.',
      },
      {
        name: 'Curcumin (Haldi)',
        botanicalName: 'Curcuma longa',
        quantity: '100 mg',
        description: 'Concentrated turmeric bioactives supporting cellular antioxidant defence and balanced joint tissue response.',
      },
      {
        name: 'Guggul',
        botanicalName: 'Commiphora mukul',
        quantity: '100 mg',
        description: 'Purified resin rich in guggulsterones traditionally paired with Rasna and Sallaki for joint comfort.',
      },
      {
        name: 'Jeera',
        botanicalName: 'Cuminum cyminum',
        quantity: '75 mg',
        description: 'Supports digestive assimilation (Deepana) so herbal actives are absorbed smoothly without gastric heaviness.',
      },
      {
        name: 'Ajwain',
        botanicalName: 'Trachyspermum ammi',
        quantity: '75 mg',
        description: 'Warming carminative botanical aiding metabolic clearance and comfortable nutrient utilisation.',
      },
    ],
    dosageHeading: 'Product Information & Suggested Use',
    dosage: 'Take 1 tablet twice daily after meals with lukewarm water, or as directed by the physician.',
    storage: 'Store at room temperature in a cool, dry place away from direct sunlight.',
    precautions: [
      'Pregnant or lactating women, children and individuals with known medical conditions should consult a healthcare professional before use.',
      'Keep the product out of reach of children.',
      'Do not exceed the recommended daily intake.',
    ],
    seoTitle: 'OrthoZing Knee & Joint Care | Ayurvedic Joint Care Supplement (₹315)',
    seoDescription:
      'Support knee mobility and ease joint stiffness with OrthoZing Knee & Joint Care—a 7-herb Ayurvedic supplement with Hadjod, Sallaki, Curcumin & Guggul.',
    seoKeywords: [
      'Ayurvedic knee joint care',
      'Herbal joint care supplement',
      'Joint stiffness support',
      'OrthoZing Knee & Joint Care',
    ],
  },
  {
    id: 'carti-shield',
    slug: 'carti-shield',
    name: 'OrthoZing Carti-Shield',
    shortName: 'Carti-Shield',
    tagline: '9-Ingredient Botanical & Collagen Peptide Support for Joint & Cartilage Health',
    oneLineDescription: '9-ingredient Rosehip, Collagen Peptide & Ayurvedic blend for active joint and cartilage care.',
    category: 'Cartilage & Joint Nutrition',
    concernLabel: 'Cartilage & Joint Health',
    concernHeadline: 'Cartilage & Joint Health',
    price: 315,
    packInfo: '60 Tablets',
    format: 'Tablets',
    image: BRAND_IMAGES.cartiShield,
    stock: 95,
    eligibleForAutoOffer: true,
    isActive: true,
    problemHeadline: 'YOUR JOINTS NEED MORE THAN JUST MOVEMENT.',
    problemIntro:
      'Healthy cartilage acts as a smooth shock absorber between moving bones. Repeated impact, ageing, and demanding workouts place steady mechanical stress on this protective cushion.',
    problemScenarios: [
      {
        title: 'Knee clicking and grinding sounds',
        detail: 'Audible crepitus or rough gliding sensations when bending or straightening the knee.',
      },
      {
        title: 'Joint discomfort during exercise',
        detail: 'Nagging soreness during brisk walks, squats, cycling, or stair workouts.',
      },
      {
        title: 'Cartilage wear-and-tear concerns',
        detail: 'Gradual thinning of articular cushioning from years of weight-bearing activity.',
      },
      {
        title: 'Early osteoarthritis-related discomfort',
        detail: 'Morning stiffness and tenderness after high-activity days requiring nutritional joint care.',
      },
      {
        title: 'Sports and gym-related joint strain',
        detail: 'Recovery demands on knees, ankles, and shoulders from resistance or court sports.',
      },
    ],
    anatomyType: 'cartilage',
    anatomyCaption:
      'Anatomical osteoarthritis reference illustrating cartilage damage, thinned articular cushioning, and bone ends rubbing together under joint load.',
    productIntroHeadline: 'MEET ORTHOZING CARTI-SHIELD',
    productIntroBody:
      'OrthoZing Carti-Shield combines Rosehip and Collagen Peptide with seven researched Ayurvedic herbs—including Shallaki, Hadjod, Curcumin, and Sonth. Positioned for proactive joint-health nutrition, it supports connective tissue resilience and oxidative balance in weight-bearing joints.',
    productIntroHighlights: [
      'Nine synergistic botanicals and structural peptides per tablet',
      'Includes 300 mg Rosehip alongside 40 mg Collagen Peptide and 150 mg Hadjod',
      'Designed for active adults, gym-goers, and long-term joint care routines',
    ],
    ingredientsHeading: '9-INGREDIENT JOINT NUTRITION PROFILE',
    ingredientsSubheading: 'Composition per tablet with key bioactive constituents and researched biological pathways.',
    ingredients: [
      {
        name: 'Rosehip',
        botanicalName: 'Rosa canina',
        quantity: '300 mg',
        bioactive: 'Galactolipids (GOPO) & Vitamin C polyphenols',
        description: 'Studied for supporting neutrophil chemotaxis modulation and protecting joint cartilage matrix from oxidative stress.',
      },
      {
        name: 'Hadjod',
        botanicalName: 'Cissus quadrangularis',
        quantity: '150 mg',
        bioactive: 'Ketosteroids & triterpenoids',
        description: 'Researched for supporting osteoblast activity, collagen synthesis pathways, and structural connective tissue support.',
      },
      {
        name: 'Curcumin',
        botanicalName: 'Curcuma longa',
        quantity: '100 mg',
        bioactive: 'Curcuminoids',
        description: 'Modulates NF-κB and COX-2 inflammatory signalling pathways while supporting chondrocyte antioxidant defence.',
      },
      {
        name: 'Shallaki',
        botanicalName: 'Boswellia serrata',
        quantity: '100 mg',
        bioactive: 'AKBA & boswellic acids',
        description: 'Inhibits 5-lipoxygenase (5-LOX) pathways linked to joint stiffness and supports proteoglycan preservation.',
      },
      {
        name: 'Sonth',
        botanicalName: 'Zingiber officinale',
        quantity: '100 mg',
        bioactive: 'Gingerols & shogaols',
        description: 'Supports prostaglandin balance and healthy micro-circulation around strained joints.',
      },
      {
        name: 'Guggul',
        botanicalName: 'Commiphora mukul',
        quantity: '100 mg',
        bioactive: 'E- & Z-Guggulsterones',
        description: 'Traditional oleo-gum resin supporting cellular lipid metabolism and joint tissue comfort.',
      },
      {
        name: 'Garlic',
        botanicalName: 'Allium sativum',
        quantity: '100 mg',
        bioactive: 'Allicin & organosulfur compounds',
        description: 'Provides sulfur-bearing phytonutrients studied for antioxidant and cytokine-balancing activity.',
      },
      {
        name: 'Cinnamon',
        botanicalName: 'Cinnamomum verum',
        quantity: '50 mg',
        bioactive: 'Cinnamaldehyde & proanthocyanidins',
        description: 'Supports antioxidant enzyme defence and complements curcumin and gingerol absorption.',
      },
      {
        name: 'Collagen Peptide',
        botanicalName: 'Hydrolysed Peptides',
        quantity: '40 mg',
        bioactive: 'Glycine, proline & hydroxyproline peptides',
        description: 'Supplies amino-acid building blocks utilised in normal extracellular matrix maintenance.',
      },
    ],
    dosageHeading: 'Product Information & Suggested Use',
    dosage: 'Take 1 tablet twice daily after meals with lukewarm water, or as directed by the physician.',
    storage: 'Store at room temperature in a cool, dry place away from direct sunlight.',
    precautions: [
      'Pregnant or lactating women, children and individuals with known medical conditions should consult a healthcare professional before use.',
      'Keep the product out of reach of children.',
      'Nutritional joint care supplement; not intended to claim regeneration of damaged cartilage.',
    ],
    seoTitle: 'OrthoZing Carti-Shield | Cartilage Health & Ayurvedic Joint Supplement (₹315)',
    seoDescription:
      'Explore OrthoZing Carti-Shield with Rosehip, Collagen Peptide, Curcumin, Shallaki & Hadjod—thoughtful Ayurvedic cartilage care for active joints.',
    seoKeywords: [
      'Cartilage health supplement',
      'Ayurvedic cartilage care',
      'Joint health ingredients',
      'OrthoZing Carti-Shield',
    ],
  },
  {
    id: 'uri-calm',
    slug: 'uri-calm',
    name: 'OrthoZing Uri-Calm',
    shortName: 'Uri-Calm',
    tagline: '8-Herbal-Extract Capsule Formula for Uric Acid & Gout-Related Joint Comfort',
    oneLineDescription: '8-herb Ayurvedic capsules formulated for uric acid metabolism and gout-related joint comfort.',
    category: 'Uric Acid & Metabolic Joint Care',
    concernLabel: 'Uric Acid & Gout-Related Concerns',
    concernHeadline: 'Uric Acid & Gout-Related Concerns',
    price: 285,
    packInfo: '60 Capsules',
    format: 'Capsules',
    image: BRAND_IMAGES.uriCalm,
    stock: 88,
    eligibleForAutoOffer: true,
    isActive: true,
    problemHeadline: 'UNDERSTANDING URIC ACID & GOUT-RELATED JOINT CONCERNS.',
    problemIntro:
      'When purine metabolism falls out of balance or renal clearance slows, uric acid levels can rise in the bloodstream and form sharp microscopic crystals inside cooler peripheral joints.',
    problemScenarios: [
      {
        title: 'Elevated serum uric acid',
        detail: 'Routine blood panels showing hyperuricaemia alongside dietary purine sensitivity.',
      },
      {
        title: 'Big-toe redness and pain',
        detail: 'Sudden throbbing tenderness, warmth, and redness at the base of the big toe.',
      },
      {
        title: 'Swelling around fingers and ankles',
        detail: 'Fluid puffiness and stiffness in smaller peripheral joints after rich meals or dehydration.',
      },
      {
        title: 'Gout-related joint inflammation',
        detail: 'Sharp, flare-prone discomfort triggered when urate crystals irritate the synovial lining.',
      },
    ],
    anatomyType: 'urate',
    anatomyCaption:
      'Scientific illustration depicting needle-shaped monosodium urate crystal deposition inside the first metatarsophalangeal (big-toe) joint space.',
    productIntroHeadline: 'MEET ORTHOZING URI-CALM',
    productIntroBody:
      'OrthoZing Uri-Calm unites eight targeted herbal extracts—led by Punarnava, Surnajan, Rasna, and Mulethi—to support healthy purine metabolism, renal uric acid clearance, and calm peripheral joint comfort.',
    productIntroHighlights: [
      'Eight-herbal-extract formulation in easy-to-swallow capsules',
      'Combines Punarnava and Surnajan with bioavailability-supporting Trikatu herbs',
      'Balanced Ayurvedic support for uric acid and peripheral joint comfort',
    ],
    ingredientsHeading: '8-HERB PHYTOCHEMICAL COMPOSITION',
    ingredientsSubheading: 'Composition per capsule with verified phytochemicals and researched biological activities.',
    ingredients: [
      {
        name: 'Surnajan',
        botanicalName: 'Colchicum luteum',
        quantity: '100 mg',
        bioactive: 'Colchicine-class botanical alkaloids & flavonoids',
        description: 'Classical Unani-Ayurvedic herb traditionally used for peripheral joint tenderness and gout-related swelling.',
      },
      {
        name: 'Punarnava',
        botanicalName: 'Boerhavia diffusa',
        quantity: '100 mg',
        bioactive: 'Punarnavine, boeravinones & rotenoids',
        description: 'Supports healthy renal fluid balance, diuretic clearance, and tissue anti-oedema activity.',
      },
      {
        name: 'Kali Mirch',
        botanicalName: 'Piper nigrum',
        quantity: '100 mg',
        bioactive: 'Piperine',
        description: 'Enhances gastrointestinal bioavailability of companion polyphenols and supports thermogenic digestion.',
      },
      {
        name: 'Mulethi',
        botanicalName: 'Glycyrrhiza glabra',
        quantity: '80 mg',
        bioactive: 'Glycyrrhizin & glabridin',
        description: 'Provides soothing anti-inflammatory flavonoid activity and balances warm botanicals in the gut.',
      },
      {
        name: 'Rasna',
        botanicalName: 'Pluchea lanceolata',
        quantity: '80 mg',
        bioactive: 'Taraxasterol & quercetin glycosides',
        description: 'Modulates pro-inflammatory cytokines and eases Vata-aggravated joint stiffness.',
      },
      {
        name: 'Ashwagandha',
        botanicalName: 'Withania somnifera',
        quantity: '50 mg',
        bioactive: 'Withanolides',
        description: 'Adaptogenic root extract studied for cellular stress resilience and musculoskeletal recovery.',
      },
      {
        name: 'Pipali',
        botanicalName: 'Piper longum',
        quantity: '50 mg',
        bioactive: 'Piperlongumine & piperine',
        description: 'Supports metabolic detoxification and synergistic absorption of herbal actives.',
      },
      {
        name: 'Sunthi',
        botanicalName: 'Zingiber officinale',
        quantity: '40 mg',
        bioactive: '6-Gingerol & zingiberene',
        description: 'Aids digestive fire (Agni) and complements Rasna in calming joint discomfort.',
      },
    ],
    dosageHeading: 'Product Information & Suggested Use',
    dosage: 'Take 1 tablet twice daily after meals with lukewarm water, or as directed by the physician.',
    storage: 'Store at room temperature.',
    precautions: [
      'Pregnant or lactating women, children and individuals with known medical conditions should consult a healthcare professional before use.',
      'Keep the product out of reach of children.',
    ],
    seoTitle: 'OrthoZing Uri-Calm | Ayurvedic Uric Acid & Gout-Related Joint Care (₹285)',
    seoDescription:
      'Support healthy uric acid balance and ease peripheral joint swelling with OrthoZing Uri-Calm—8 herbal extracts including Surnajan, Punarnava & Rasna.',
    seoKeywords: [
      'Uric acid care supplement',
      'Ayurvedic uric acid products',
      'Gout-related joint health',
      'OrthoZing Uri-Calm',
    ],
  },
  {
    id: 'flexi-rub',
    slug: 'flexi-rub',
    name: 'OrthoZing Flexi-Rub',
    shortName: 'Flexi-Rub',
    tagline: 'Ayurvedic Massage Oil for Joint Comfort & Muscle Relaxation (60 ml)',
    oneLineDescription: 'Fast-absorbing 13-botanical Ayurvedic massage oil for everyday muscle and joint relaxation.',
    category: 'Topical Ayurvedic Massage Oil',
    concernLabel: 'Muscle & Joint Discomfort',
    concernHeadline: 'Muscle & Joint Discomfort',
    price: 199,
    packInfo: '60 ml Bottle',
    format: 'Massage Oil',
    image: BRAND_IMAGES.flexiRub,
    stock: 150,
    eligibleForAutoOffer: true,
    isActive: true,
    problemHeadline: 'ONE OIL. EVERYDAY JOINT & MUSCLE COMFORT.',
    problemIntro:
      'From neck and shoulder tension after desk hours to elbow, lower-back, knee, and post-exercise muscle soreness, targeted topical massage brings soothing warmth and relaxation.',
    problemScenarios: [
      {
        title: 'Neck discomfort',
        detail: 'Tight cervical muscles and upper-neck stiffness after prolonged screen time.',
      },
      {
        title: 'Shoulder stiffness',
        detail: 'Knotted trapezius and deltoid areas seeking gentle warming massage.',
      },
      {
        title: 'Back pain and lower-back discomfort',
        detail: 'Lumbar tension and everyday lower-back fatigue from standing, driving, or lifting.',
      },
      {
        title: 'Knee discomfort',
        detail: 'Localised stiffness around the knee joint eased with smooth external massage.',
      },
      {
        title: 'Muscle soreness',
        detail: 'Tired calves, thighs, or upper-body muscle groups following physical exertion.',
      },
      {
        title: 'Joint stiffness',
        detail: 'Morning or weather-related tightness around weight-bearing and upper-limb joints.',
      },
      {
        title: 'Elbow discomfort',
        detail: 'Repetitive forearm and elbow tightness from daily work, sport, or household tasks.',
      },
      {
        title: 'Muscle tension after exercise',
        detail: 'Post-workout tightness in active muscles needing relaxing aromatic rub-in care.',
      },
      {
        title: 'Everyday muscular discomfort',
        detail: 'General body fatigue relieved by a 5–10 minute Sesame and Ginger oil massage.',
      },
    ],
    anatomyType: 'muscle',
    anatomyCaption:
      'Human body illustration highlighting common external massage areas—neck, shoulders, elbows, back, lower back, and knees.',
    productIntroHeadline: 'MEET ORTHOZING FLEXI-RUB',
    productIntroBody:
      'Ayurvedic Massage Oil for Joint Comfort & Muscle Relaxation. Crafted in a nourishing Sesame (Tila) and Castor oil base processed with CO2-extracted Ginger oil, Flexi-Rub delivers soothing warmth and crisp aromatic relief without sticky residue.',
    productIntroHighlights: [
      '13 complementary Ayurvedic essential oils and carrier oils in one 60 ml bottle',
      'Processed in CO2-extracted Ginger Oil for clean potency',
      'Glides smoothly for 5–10 minute therapeutic massage absorption',
    ],
    ingredientsHeading: 'COMPLETE 13-BOTANICAL OIL COMPOSITION',
    ingredientsSubheading: 'Exact w/v percentages, botanical sources, and topical massage functions.',
    ingredients: [
      {
        name: 'Tila Oil',
        botanicalName: 'Sesamum indicum',
        quantity: '35% w/v',
        description: 'Classical Ayurvedic Vata-pacifying sesame base that penetrates deeply and nourishes skin during massage.',
      },
      {
        name: 'Castor Oil',
        botanicalName: 'Ricinus communis',
        quantity: '16% w/v',
        description: 'Rich ricinoleic acid carrier oil providing viscous glide and sustained topical warmth.',
      },
      {
        name: 'Nilgiri Oil',
        botanicalName: 'Eucalyptus globulus',
        quantity: '14% w/v',
        description: 'High-cineole eucalyptus oil delivering brisk aromatic cooling followed by soothing warmth.',
      },
      {
        name: 'Kapoor',
        botanicalName: 'Cinnamomum camphora',
        quantity: '8% w/v',
        description: 'Natural camphor providing immediate counter-irritant sensory comfort to tight muscle areas.',
      },
      {
        name: 'Saral Oil',
        botanicalName: 'Pinus roxburghii',
        quantity: '7% w/v',
        description: 'Chir pine turpentine oil traditionally used in rubbing oils to promote local micro-circulation.',
      },
      {
        name: 'Spearmint Oil',
        botanicalName: 'Mentha spicata',
        quantity: '6% w/v',
        description: 'Gentle carvone-rich mint oil for calming muscle tension and fresh herbal aroma.',
      },
      {
        name: 'Chaha Oil',
        botanicalName: 'Cymbopogon citratus',
        quantity: '5% w/v',
        description: 'Lemongrass essential oil supporting skin toning and relaxing post-exercise fatigue.',
      },
      {
        name: 'Pudina Oil',
        botanicalName: 'Mentha piperita',
        quantity: '2% w/v',
        description: 'Menthol-rich peppermint oil creating a clean cooling sensation over sore muscles.',
      },
      {
        name: 'Rohisha Oil',
        botanicalName: 'Cymbopogon martini',
        quantity: '2% w/v',
        description: 'Palmarosa oil aiding skin conditioning and aromatic relaxation during massage.',
      },
      {
        name: 'Ginger Oil (CO2 Extraction)',
        botanicalName: 'Zingiber officinale',
        quantity: '2% w/v',
        description: 'Supercritical CO2 ginger extract imparting deep, comforting warmth to stiff joints.',
      },
      {
        name: 'Ajowain Oil',
        botanicalName: 'Trachyspermum ammi',
        quantity: '1% w/v',
        description: 'Thymol-containing essential oil supporting warming massage comfort.',
      },
      {
        name: 'Gandhapura Oil',
        botanicalName: 'Gaultheria fragrantissima',
        quantity: '1% w/v',
        description: 'Natural wintergreen oil source of methyl salicylate for targeted topical soothing.',
      },
      {
        name: 'Dalchini Oil',
        botanicalName: 'Cinnamomum verum',
        quantity: '1% w/v',
        description: 'Cinnamon bark oil delivering gentle peripheral warmth during rub-in.',
      },
    ],
    dosageHeading: 'How to Use & Safety Information',
    dosage: 'Apply oil and gently massage with smooth strokes for 5–10 minutes to penetrate skin.',
    storage: 'Store in a cool, dark & dry place.',
    precautions: [
      'FOR EXTERNAL USE ONLY.',
      'Keep the medicine out of reach of children.',
      'Do not apply on open wounds, broken skin, or near eyes and mucous membranes.',
    ],
    seoTitle: 'OrthoZing Flexi-Rub | Ayurvedic Joint & Muscle Massage Oil 60 ml (₹199)',
    seoDescription:
      'Relieve everyday muscle tension and joint stiffness with OrthoZing Flexi-Rub—a 13-botanical Ayurvedic massage oil with Kapoor, Nilgiri, Tila & Ginger CO2 extract.',
    seoKeywords: [
      'Ayurvedic massage oil',
      'Herbal body massage oil',
      'Joint and muscle massage oil',
      'OrthoZing Flexi-Rub',
    ],
  },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  autoOfferEnabled: true,
  autoOfferMinUnits: 2,
  autoOfferDiscount: 100,
  autoOfferStackable: false,
  deliveryFee: 40,
  freeDeliveryThreshold: 500,
  codEnabled: true,
  supportPhone: '+91 98110 42780',
  supportWhatsApp: '919811042780',
  supportEmail: 'care@orthozing.in',
  companyName: 'Brijgee Healthcare & Consumer Products',
  companyAddress: 'Brijgee Healthcare & Consumer Products, New Delhi – 110020, India',
};

export const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'welcome-50',
    code: 'ORTHO50',
    discountType: 'flat',
    discountValue: 50,
    minOrderValue: 700,
    active: false,
    description: 'Extra ₹50 off on orders above ₹700 (optional admin-activated coupon).',
  },
];

export const DEFAULT_SEO_PAGES: PageSeoConfig[] = [
  {
    path: '/',
    label: 'Home',
    title: 'OrthoZing – Ayurvedic Joint & Muscle Care | Brijgee Healthcare',
    description:
      'Discover Ayurvedic joint care products, cartilage supplements, uric acid support, and muscle massage oil from OrthoZing. Buy any 2 & save ₹100.',
    keywords: [
      'Ayurvedic joint care products',
      'Ayurvedic joint health supplements',
      'OrthoZing',
      'Ayurvedic muscle care',
    ],
  },
  {
    path: '/shop',
    label: 'Shop All Products',
    title: 'Shop All OrthoZing Ayurvedic Joint & Muscle Care Products',
    description:
      'Compare Knee & Joint Care, Carti-Shield, Uri-Calm, and Flexi-Rub. Transparent ingredients, automatic ₹100 savings on any 2 units, and free delivery above ₹500.',
    keywords: ['Ayurvedic joint care products', 'OrthoZing shop', 'Ayurvedic muscle care'],
  },
  {
    path: '/about',
    label: 'About OrthoZing',
    title: 'About OrthoZing & Brijgee Healthcare – Transparent Ayurvedic Care',
    description:
      'Learn how OrthoZing by Brijgee Healthcare combines classical Ayurvedic botanicals with transparent labelling and convenient daily formats.',
    keywords: ['OrthoZing', 'Brijgee Healthcare', 'Ayurvedic joint health supplements'],
  },
  {
    path: '/contact',
    label: 'Contact Us',
    title: 'Contact OrthoZing Customer Care | Brijgee Healthcare',
    description:
      'Reach OrthoZing support for product guidance, order assistance, or bulk healthcare inquiries via phone, WhatsApp, or message.',
    keywords: ['OrthoZing customer care', 'Brijgee Healthcare contact'],
  },
  {
    path: '/faqs',
    label: 'FAQs',
    title: 'Frequently Asked Questions | OrthoZing Ayurvedic Care',
    description:
      'Answers about selecting OrthoZing products, transparent ingredient dosages, daily usage, delivery charges, UPI/COD payments, and returns.',
    keywords: ['OrthoZing FAQs', 'Ayurvedic joint supplement usage'],
  },
  {
    path: '/track-order',
    label: 'Track Your Order',
    title: 'Track Your Order | OrthoZing',
    description: 'Check live packing, dispatch, and delivery updates for your OrthoZing order.',
    keywords: ['Track OrthoZing order'],
  },
  {
    path: '/policies/shipping',
    label: 'Shipping & Delivery Policy',
    title: 'Shipping & Delivery Policy | OrthoZing',
    description: 'Pan-India dispatch timelines, ₹40 standard shipping, and free delivery on orders of ₹500 or above.',
    keywords: ['OrthoZing shipping policy'],
  },
  {
    path: '/policies/returns',
    label: 'Return & Refund Policy',
    title: 'Return & Refund Policy | OrthoZing',
    description: 'Clear return eligibility for damaged or sealed OrthoZing products and refund timelines.',
    keywords: ['OrthoZing return policy'],
  },
  {
    path: '/policies/privacy',
    label: 'Privacy Policy',
    title: 'Privacy Policy | OrthoZing & Brijgee Healthcare',
    description: 'How OrthoZing collects, protects, and uses customer delivery and order information.',
    keywords: ['OrthoZing privacy policy'],
  },
  {
    path: '/policies/terms',
    label: 'Terms & Conditions',
    title: 'Terms & Conditions | OrthoZing',
    description: 'Terms governing purchases, pricing, automatic offers, and Ayurvedic wellness disclaimers on OrthoZing.',
    keywords: ['OrthoZing terms'],
  },
];

export const HOME_FAQS = [
  {
    category: 'Product Selection',
    question: 'Which OrthoZing product should I choose for my concern?',
    answer:
      'Choose Knee & Joint Care for everyday knee stiffness, stair discomfort, or back/neck stiffness; Carti-Shield if you hear clicking/grinding or want extra cartilage and sports joint nutrition; Uri-Calm for uric acid and big-toe/ankle discomfort; and Flexi-Rub massage oil for topical muscle tension and soreness.',
  },
  {
    category: 'Ingredients',
    question: 'Are all ingredient quantities disclosed on OrthoZing products?',
    answer:
      'Yes. Every tablet, capsule, and w/v oil percentage is fully listed on each product page and pack label without proprietary hidden blends.',
  },
  {
    category: 'Usage',
    question: 'Can I pair an oral formulation with Flexi-Rub massage oil?',
    answer:
      'Yes. Because Flexi-Rub is strictly for external topical massage, many customers pair it with Knee & Joint Care, Carti-Shield, or Uri-Calm. Doing so also qualifies automatically for the ₹100 Buy-Any-2 offer.',
  },
  {
    category: 'Delivery',
    question: 'How do delivery charges and the ₹100 discount work?',
    answer:
      'Adding any 2 or more OrthoZing product units automatically deducts ₹100 at checkout—no coupon code needed. Orders with a post-discount merchandise total of ₹500 or above ship free; orders below ₹500 carry a flat ₹40 delivery charge.',
  },
  {
    category: 'Payments',
    question: 'What payment methods are accepted?',
    answer:
      'You can pay via UPI, Credit/Debit Cards, Net Banking, or Cash on Delivery (when enabled) using fast guest checkout without creating an account.',
  },
  {
    category: 'Returns',
    question: 'What is the return policy if a parcel arrives damaged?',
    answer:
      'If your parcel arrives damaged, tampered with, or with an incorrect item, contact our support team within 7 days of delivery with your Order ID and package photo for a prompt replacement or refund.',
  },
];

export interface BodyAreaConcern {
  id: string;
  label: string;
  regionSubtitle: string;
  concerns: string[];
  guidanceSummary: string;
  primaryProductSlug: 'flexi-rub' | 'knee-joint-care';
  secondaryProductSlug: 'flexi-rub' | 'knee-joint-care';
}

export const BODY_AREA_CONCERNS: BodyAreaConcern[] = [
  {
    id: 'neck',
    label: 'Neck & Cervical Spine',
    regionSubtitle: 'Desk posture, sleep stiffness & cervical tension',
    concerns: ['Neck discomfort', 'Shoulder stiffness', 'Joint stiffness after inactivity'],
    guidanceSummary:
      'Use Flexi-Rub externally along tight neck and upper-shoulder muscles, and consider Knee & Joint Care as an oral daily formulation for spinal joint comfort.',
    primaryProductSlug: 'flexi-rub',
    secondaryProductSlug: 'knee-joint-care',
  },
  {
    id: 'shoulders-elbows',
    label: 'Shoulders & Elbows',
    regionSubtitle: 'Repetitive lifting, reach & arm stiffness',
    concerns: ['Shoulder stiffness', 'Elbow discomfort', 'Joint stiffness'],
    guidanceSummary:
      'Gentle 5–10 minute massage with Flexi-Rub supports localised shoulder and elbow muscle relaxation, while Knee & Joint Care provides internal botanical joint nutrition.',
    primaryProductSlug: 'flexi-rub',
    secondaryProductSlug: 'knee-joint-care',
  },
  {
    id: 'back-spine',
    label: 'Back & Lower Back',
    regionSubtitle: 'Lumbar tension, prolonged sitting & posture load',
    concerns: ['Back pain and lower-back discomfort', 'Everyday muscular discomfort', 'Joint stiffness after inactivity'],
    guidanceSummary:
      'Combine targeted lower-back external massage (Flexi-Rub) with internal 7-herb Ayurvedic joint support (Knee & Joint Care) for comprehensive daily comfort.',
    primaryProductSlug: 'flexi-rub',
    secondaryProductSlug: 'knee-joint-care',
  },
  {
    id: 'knees-hips',
    label: 'Knees, Hips & Stairs',
    regionSubtitle: 'Weight-bearing mobility & floor seating',
    concerns: [
      'Knee pain and stiffness',
      'Difficulty climbing stairs',
      'Difficulty sitting cross-legged',
      'Age-related joint discomfort',
    ],
    guidanceSummary:
      'Knee & Joint Care supports everyday knee and hip mobility from within as a daily oral tablet, paired externally with soothing Flexi-Rub oil around the knee.',
    primaryProductSlug: 'knee-joint-care',
    secondaryProductSlug: 'flexi-rub',
  },
  {
    id: 'muscles-exercise',
    label: 'Muscles & Exercise Recovery',
    regionSubtitle: 'Post-workout soreness & physical fatigue',
    concerns: ['Muscle soreness', 'Muscle tension after exercise', 'Everyday muscular discomfort'],
    guidanceSummary:
      'Flexi-Rub delivers soothing Sesame, Castor, Nilgiri, Kapoor, and CO2-extracted Ginger warmth to tired calves, thighs, arms, and back muscles after exertion.',
    primaryProductSlug: 'flexi-rub',
    secondaryProductSlug: 'knee-joint-care',
  },
  {
    id: 'bone-recovery',
    label: 'Inactivity, Bone & Recovery',
    regionSubtitle: 'Whole-joint resilience & wellness discussions',
    concerns: [
      'Joint stiffness after inactivity',
      'Bone-health concerns',
      'Musculoskeletal recovery discussions',
      'Age-related joint discomfort',
    ],
    guidanceSummary:
      'Formulated with Hadjod (Cissus quadrangularis), Sallaki, and Guggul, Knee & Joint Care serves as an oral Ayurvedic joint-care companion alongside healthy medical guidance.',
    primaryProductSlug: 'knee-joint-care',
    secondaryProductSlug: 'flexi-rub',
  },
];


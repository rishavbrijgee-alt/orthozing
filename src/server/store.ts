import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_COUPONS,
  DEFAULT_PRODUCTS,
  DEFAULT_SEO_PAGES,
  DEFAULT_SETTINGS,
} from '../shared/catalog';
import type {
  ContactSubmission,
  Coupon,
  OrderRecord,
  PageSeoConfig,
  Product,
  StoreSettings,
} from '../shared/types';

export interface AdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

export interface StoreDatabase {
  products: Product[];
  settings: StoreSettings;
  coupons: Coupon[];
  seoPages: PageSeoConfig[];
  orders: OrderRecord[];
  contacts: ContactSubmission[];
  adminCredential: AdminCredential | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'orthozing-store.json');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');

function createDefaultDatabase(): StoreDatabase {
  return {
    products: structuredClone(DEFAULT_PRODUCTS),
    settings: structuredClone(DEFAULT_SETTINGS),
    coupons: structuredClone(DEFAULT_COUPONS),
    seoPages: structuredClone(DEFAULT_SEO_PAGES),
    orders: [],
    contacts: [],
    adminCredential: null,
  };
}

let cachedDb: StoreDatabase | null = null;
let writeChain: Promise<void> = Promise.resolve();

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function getStore(): StoreDatabase {
  if (cachedDb) return cachedDb;
  ensureDirs();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreDatabase>;
      const fallback = createDefaultDatabase();
      const rawProducts =
        Array.isArray(parsed.products) && parsed.products.length > 0
          ? parsed.products
          : fallback.products;
      const defaultById = new Map(DEFAULT_PRODUCTS.map((p) => [p.id, p]));
      const legacyCaptions = new Set([
        'Knee joint structure illustrating the femur, patella, tibia, and synovial space where stiffness and load-bearing friction commonly occur.',
        'Anatomical knee joint reference illustrating thinned cartilage, articular surface wear, and bone ends rubbing together during everyday movement.',
        'Anatomical cross-section of articular cartilage, medial and lateral meniscus discs, and synovial joint capsule cushioning.',
        'Topical botanical absorption zones across neck, shoulder, lumbar fascia, and knee musculature during therapeutic massage.',
      ]);
      const migratedProducts = rawProducts.map((p) => {
        let next = p;
        const def = defaultById.get(next.id);
        if (!def) return next;
        if (next.image && next.image.startsWith('/src/assets/images/product_')) {
          next = { ...next, image: def.image };
        }
        if (legacyCaptions.has(next.anatomyCaption)) {
          next = { ...next, anatomyCaption: def.anatomyCaption };
        }
        if (
          (next.id === 'knee-joint-care' || next.id === 'flexi-rub') &&
          Array.isArray(next.problemScenarios) &&
          next.problemScenarios.length < def.problemScenarios.length
        ) {
          next = {
            ...next,
            problemHeadline: def.problemHeadline,
            problemIntro: def.problemIntro,
            problemScenarios: structuredClone(def.problemScenarios),
          };
        }
        return next;
      });
      cachedDb = {
        products: migratedProducts,
        settings: { ...fallback.settings, ...(parsed.settings ?? {}) },
        coupons: Array.isArray(parsed.coupons) ? parsed.coupons : fallback.coupons,
        seoPages: Array.isArray(parsed.seoPages) && parsed.seoPages.length > 0 ? parsed.seoPages : fallback.seoPages,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
        adminCredential: parsed.adminCredential ?? null,
      };
      return cachedDb;
    } catch {
      cachedDb = createDefaultDatabase();
      persistStoreSync(cachedDb);
      return cachedDb;
    }
  }
  cachedDb = createDefaultDatabase();
  persistStoreSync(cachedDb);
  return cachedDb;
}

function persistStoreSync(db: StoreDatabase): void {
  ensureDirs();
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function mutateStore<T>(mutator: (db: StoreDatabase) => T): Promise<T> {
  const run = writeChain.then(() => {
    const db = getStore();
    const result = mutator(db);
    persistStoreSync(db);
    return result;
  });
  writeChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

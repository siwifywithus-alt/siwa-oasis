import { execute } from '@/lib/db';

let tablesEnsured = false;

export type StorePaymentMethodId =
  | 'vodafone_cash'
  | 'instapay'
  | 'orange_cash'
  | 'etisalat_cash'
  | 'bank_transfer'
  | 'cod';

export interface StorePaymentSettings {
  vodafone_cash?: { enabled: boolean; number?: string };
  instapay?: { enabled: boolean; handle?: string };
  orange_cash?: { enabled: boolean; number?: string };
  etisalat_cash?: { enabled: boolean; number?: string };
  bank_transfer?: { enabled: boolean; details?: string };
  cod?: { enabled: boolean };
}

export interface StoreConfig {
  store_enabled?: boolean;
  store_title?: string;
  store_title_ar?: string;
  store_currency?: string;
  store_shipping_fee?: number;
  store_payments?: StorePaymentSettings;
}

export async function ensureStoreTables() {
  if (tablesEnsured) return;
  await execute(`
    CREATE TABLE IF NOT EXISTS minisite_products (
      id VARCHAR(64) PRIMARY KEY,
      business_id VARCHAR(64) NOT NULL,
      title VARCHAR(255) NOT NULL,
      title_ar VARCHAR(255) NULL,
      description TEXT NULL,
      category VARCHAR(120) NULL,
      price DECIMAL(12,2) NOT NULL DEFAULT 0,
      compare_at_price DECIMAL(12,2) NULL,
      currency VARCHAR(12) NOT NULL DEFAULT 'EGP',
      image_url TEXT NULL,
      stock_qty INT NOT NULL DEFAULT 100,
      variants_json TEXT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_mp_biz (business_id, is_active)
    )
  `);

  await execute(`
    CREATE TABLE IF NOT EXISTS minisite_orders (
      id VARCHAR(64) PRIMARY KEY,
      order_code VARCHAR(32) NOT NULL,
      business_id VARCHAR(64) NOT NULL,
      customer_name VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(64) NOT NULL,
      customer_address TEXT NULL,
      items_json LONGTEXT NOT NULL,
      subtotal DECIMAL(12,2) NOT NULL DEFAULT 0,
      shipping_fee DECIMAL(12,2) NOT NULL DEFAULT 0,
      total DECIMAL(12,2) NOT NULL DEFAULT 0,
      currency VARCHAR(12) NOT NULL DEFAULT 'EGP',
      payment_method VARCHAR(40) NOT NULL DEFAULT 'cod',
      payment_reference VARCHAR(255) NULL,
      payment_status VARCHAR(32) NOT NULL DEFAULT 'pending',
      order_status VARCHAR(32) NOT NULL DEFAULT 'new',
      notes TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_mo_biz (business_id, created_at)
    )
  `);

  tablesEnsured = true;
}

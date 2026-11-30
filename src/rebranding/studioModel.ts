import type { Product, ProductId } from './productContent';
import type { ProjectOption } from './projectBrief';
import type { Locale } from './international';
import { localizedPath } from './routes';

export type SupplyMode = 'POD_CANDIDATE' | 'SUPPLIER_QUOTE' | 'DESIGN_ONLY';
export type ProductVariant = { id: string; productId: ProductId; options: Readonly<Record<string, string>> };
export type ArtworkReference = { previewUrl: string; width: number; height: number };
export type Customization = { x: number; y: number; scale: number };
export type OrderDraft = { productId: ProductId; variantId?: string; quantity?: number; customization?: Customization; notes: string };
export type SupplierProductMapping = { productId: ProductId; variantId?: string; supplierId: string; externalProductId: string; externalVariantId?: string };
export type PricingBreakdown = { currency: string; base: number; customization: number; shipping: number; taxes: number; paymentFees: number; markup: number };
export type SupplierQuote = { mapping: SupplierProductMapping; quantity: number; pricing: PricingBreakdown };

const productInterests: Record<Product['category'], ProjectOption> = {
  nfc: 'nfc', apparel: 'apparel', stationery: 'stationery', external: 'vehicle', signage: 'signage', gifts: 'gifts',
};

export function productInterest(product: Product): ProjectOption {
  return product.category === 'external' && product.id !== 'vanDesign' ? 'other-physical' : productInterests[product.category];
}

export function supplyMode(product: Product): SupplyMode {
  if (product.fulfillmentType === 'design-only') return 'DESIGN_ONLY';
  return product.fulfillmentType === 'print-on-demand' ? 'POD_CANDIDATE' : 'SUPPLIER_QUOTE';
}

export function studioHref(locale: Locale, slug: string) {
  return localizedPath('studio', locale)! + '?produto=' + encodeURIComponent(slug);
}

export async function readArtwork(file: File): Promise<ArtworkReference> {
  const formats = {
    'image/png': { extension: /\.png$/i, signature: (b: Uint8Array) => [137,80,78,71,13,10,26,10].every((byte, i) => b[i] === byte) },
    'image/jpeg': { extension: /\.jpe?g$/i, signature: (b: Uint8Array) => b[0] === 255 && b[1] === 216 && b[2] === 255 },
    'image/webp': { extension: /\.webp$/i, signature: (b: Uint8Array) => String.fromCharCode(...b.slice(0,4), ...b.slice(8,12)) === 'RIFFWEBP' },
  };
  const format = formats[file.type as keyof typeof formats];
  if (!format || !format.extension.test(file.name) || file.size > 10 * 1024 * 1024 || file.size < 12 ||
      !format.signature(new Uint8Array(await file.slice(0,12).arrayBuffer()))) throw new Error('Invalid artwork');
  const bitmap = await createImageBitmap(file);
  try {
    const { width, height } = bitmap;
    if (!width || !height || width * height > 32_000_000) throw new Error('Invalid dimensions');
    const scale = Math.min(1, 1024 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image preview unavailable');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return { previewUrl: canvas.toDataURL('image/png'), width, height };
  } finally {
    bitmap.close();
  }
}

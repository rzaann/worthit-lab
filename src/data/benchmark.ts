import type { CategoryBenchmark, ItemCategory } from '../types/worthit'

const b = (category: ItemCategory, label: string, suggestedLifespanMonths: number, goodCostPerUseMax: number, fairCostPerUseMax: number, exampleItem: string): CategoryBenchmark =>
  ({ category, label, suggestedLifespanMonths, goodCostPerUseMax, fairCostPerUseMax, exampleItem })

/** Angka perkiraan awal, bukan hasil survei. Silakan disepakati ulang sebelum rilis. */
export const BENCHMARK: Record<ItemCategory, CategoryBenchmark> = {
  gadget: b('gadget', 'Gadget', 36, 5000, 15000, 'HP, laptop, TWS'),
  fashion: b('fashion', 'Fashion', 18, 10000, 25000, 'sepatu, jaket, tas'),
  food_drink: b('food_drink', 'Makan dan minum', 1, 15000, 30000, 'kopi, jajan harian'),
  health_fitness: b('health_fitness', 'Kesehatan dan olahraga', 12, 25000, 50000, 'gym, alat olahraga'),
  entertainment: b('entertainment', 'Hiburan', 12, 5000, 15000, 'streaming, game'),
  productivity: b('productivity', 'Produktivitas', 24, 3000, 10000, 'aplikasi, meja kerja'),
  transport: b('transport', 'Transportasi', 60, 10000, 25000, 'motor, helm, servis'),
  hobby: b('hobby', 'Hobi', 24, 20000, 50000, 'kamera, alat musik'),
  home: b('home', 'Rumah', 60, 2000, 8000, 'kipas, rice cooker'),
  other: b('other', 'Lainnya', 24, 10000, 30000, 'barang lain'),
}

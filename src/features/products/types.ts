import { z } from 'zod'

export const productStatus = ['active', 'draft'] as const
export type ProductStatus = (typeof productStatus)[number]

export interface Product {
  id: string
  name: string
  sku: string
  price: number
  stock: number
  category: string
  status: ProductStatus
  tags?: string[]
  createdAt: string
}

export const productSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  sku: z.string().trim().min(2, 'SKU is required.'),
  price: z.number().min(0, 'Price cannot be negative.'),
  stock: z.number().int('Stock must be a whole number.').min(0, 'Stock cannot be negative.'),
  category: z.string().trim().min(1, 'Category is required.'),
  status: z.enum(productStatus),
  tags: z.array(z.string().trim().min(1)).max(8, 'At most 8 tags.').optional(),
})

export type ProductFormValues = z.infer<typeof productSchema>
export type ProductInput = Omit<Product, 'id' | 'createdAt'>

export function toFormValues(product: Product): ProductFormValues {
  return { name: product.name, sku: product.sku, price: product.price, stock: product.stock, category: product.category, status: product.status, tags: product.tags ?? [] }
}

import { prisma } from '@/lib/db';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

export default async function ShopPage() {
  const products = await prisma.inventoryItem.findMany({
    where: { active: true, stockQty: { gt: 0 } },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <Link href="/" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to home
        </Link>
      </div>

      <h1 className="mb-8 text-4xl font-bold">Shop Products</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Card key={product.id}>
            <CardHeader>
              <CardTitle>{product.name}</CardTitle>
              <CardDescription>{product.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-2xl font-bold">{formatCurrency(product.priceCents)}</p>
                <p className="text-sm text-muted-foreground">
                  {product.stockQty} in stock
                </p>
                <Button className="w-full">Add to Cart</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {products.length === 0 && (
        <div className="py-12 text-center text-muted-foreground">
          No products available at the moment
        </div>
      )}
    </div>
  );
}

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { AlertCircle } from 'lucide-react';

export default async function InventoryPage() {
  const session = await auth();

  if (!session?.user || (session.user.role !== 'ADMIN' && session.user.role !== 'STAFF')) {
    redirect('/');
  }

  const inventory = await prisma.inventoryItem.findMany({
    where: { active: true },
    orderBy: { name: 'asc' },
  });

  const lowStockItems = inventory.filter((item) => item.stockQty <= item.lowStockThreshold);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-4xl font-bold">Inventory Management</h1>
        <Button>Add New Item</Button>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <Card className="mb-8 border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Low Stock Alert
            </CardTitle>
            <CardDescription>
              {lowStockItems.length} item(s) need to be restocked
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-inside list-disc">
              {lowStockItems.map((item) => (
                <li key={item.id}>
                  {item.name} - Only {item.stockQty} left
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Items</CardTitle>
          <CardDescription>Manage your salon&apos;s product inventory</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Cost</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Margin</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inventory.map((item) => {
                const margin = item.priceCents - item.costCents;
                const marginPercent = ((margin / item.priceCents) * 100).toFixed(1);

                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.sku}</TableCell>
                    <TableCell
                      className={item.stockQty <= item.lowStockThreshold ? 'text-destructive' : ''}
                    >
                      {item.stockQty}
                    </TableCell>
                    <TableCell>{formatCurrency(item.costCents)}</TableCell>
                    <TableCell>{formatCurrency(item.priceCents)}</TableCell>
                    <TableCell>{marginPercent}%</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                        <Button variant="outline" size="sm">
                          Adjust
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

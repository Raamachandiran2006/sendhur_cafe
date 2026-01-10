import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AdminMenuPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6">Manage Menu</h1>
      <Card>
        <CardHeader>
          <CardTitle>Menu Items</CardTitle>
          <CardDescription>
            Here you can add, edit, or remove menu items. This feature is coming soon!
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Menu management functionality will be implemented here.</p>
        </CardContent>
      </Card>
    </div>
  );
}

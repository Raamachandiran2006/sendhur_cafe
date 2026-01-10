'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { db } from '@/lib/firebase';
import { collection, addDoc, onSnapshot } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { MenuItemType, CategoryType } from '@/lib/types';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Plus, MoreHorizontal } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  price: z.coerce.number().min(0, 'Price must be a positive number.'),
  category: z.string().min(1, 'Please select a category.'),
  // The image will be handled as a FileList, but for validation we check the length.
  // This will be processed before being sent to Firestore.
  image: z.any().refine((files) => files?.length == 1, 'Image is required.'),
});

type MenuItemFormValues = z.infer<typeof formSchema>;

export default function AdminMenuPage() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [isAddCategoryDialogOpen, setIsAddCategoryDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [newCategoryOrder, setNewCategoryOrder] = useState<number | ''>('');

  const form = useForm<MenuItemFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      price: 0,
      category: '',
    },
  });
  
  const addCategoryForm = useForm({
    defaultValues: {
      categoryName: '',
      categoryOrder: '',
    }
  });


  useEffect(() => {
    const q = collection(db, 'menuItems');
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const items: MenuItemType[] = [];
        const uniqueCategories = new Map<string, CategoryType>();
        
        querySnapshot.forEach((doc) => {
          const item = { id: doc.id, ...(doc.data() as Omit<MenuItemType, 'id'>) };
          items.push(item);
          if (item.category && !uniqueCategories.has(item.category)) {
            // This is a simplified approach. Ideally, categories would be a separate collection.
            uniqueCategories.set(item.category, { name: item.category, order: (uniqueCategories.size + 1) * 10 });
          }
        });
        setMenuItems(items);
        
        // If there are categories in state, merge with new ones, otherwise set them
        setCategories(prevCategories => {
            const existingCategories = new Map<string, CategoryType>(prevCategories.map(c => [c.name, c]));
            uniqueCategories.forEach((cat, name) => {
                if (!existingCategories.has(name)) {
                    existingCategories.set(name, cat);
                }
            });
            return Array.from(existingCategories.values()).sort((a, b) => a.order - b.order);
        });

        setLoading(false);
      },
      (error) => {
        console.error('Error fetching menu items: ', error);
        setLoading(false);
        toast({
          variant: 'destructive',
          title: 'Error fetching menu',
          description: 'Could not load menu items from the database.',
        });
      }
    );

    return () => unsubscribe();
  }, [toast]);


  const onSubmit = async (values: MenuItemFormValues) => {
    setIsSubmitting(true);
    try {
      // NOTE: Image upload logic is not implemented yet.
      // We are just storing a placeholder URL for now.
      const newMenuItem = {
        name: values.name,
        price: values.price,
        category: values.category,
        imageUrl: 'https://placehold.co/400x400/FF7043/FFFFFF?text=Image',
      };
      await addDoc(collection(db, 'menuItems'), newMenuItem);
      toast({
        title: 'Item Added!',
        description: `${values.name} has been added to the menu.`,
      });
      form.reset();
      setIsDialogOpen(false);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description:
          error instanceof Error
            ? error.message
            : 'There was a problem with your request.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCategory = () => {
    if (newCategory && newCategoryOrder !== '' && !categories.some(c => c.name === newCategory)) {
        const newCat: CategoryType = { name: newCategory, order: Number(newCategoryOrder) };
        const updatedCategories = [...categories, newCat].sort((a,b) => a.order - b.order);
        setCategories(updatedCategories);
        form.setValue('category', newCategory);
        toast({
            title: 'Category Added',
            description: `"${newCategory}" has been added.`,
        });
    }
    setNewCategory('');
    setNewCategoryOrder('');
    setIsAddCategoryDialogOpen(false);
  };

  const imageRef = form.register("image");

  return (
    <div className="container mx-auto py-8 relative">
      <h1 className="text-3xl font-bold mb-6">Manage Menu</h1>
      <Card>
          <CardHeader>
              <CardTitle>Current Menu</CardTitle>
              <CardDescription>A list of all items on your menu.</CardDescription>
          </CardHeader>
          <CardContent>
              <Table>
                  <TableHeader>
                      <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Price</TableHead>
                          <TableHead><span className="sr-only">Actions</span></TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {loading ? (
                          <TableRow>
                              <TableCell colSpan={4} className="text-center">Loading...</TableCell>
                          </TableRow>
                      ) : menuItems.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={4} className="text-center">No items in the menu yet.</TableCell>
                          </TableRow>
                      ) : menuItems.map((item) => (
                          <TableRow key={item.id}>
                              <TableCell className="font-medium">{item.name}</TableCell>
                              <TableCell>{item.category}</TableCell>
                              <TableCell className="text-right">₹{item.price.toFixed(2)}</TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon">
                                            <MoreHorizontal className="h-4 w-4" />
                                            <span className="sr-only">Menu</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem>
                                            Edit
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                          </TableRow>
                      ))}
                  </TableBody>
              </Table>
          </CardContent>
      </Card>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button className="fixed bottom-8 right-8 h-16 w-16 rounded-full shadow-lg" size="icon">
            <Plus className="h-8 w-8" />
            <span className="sr-only">Add New Item</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Item</DialogTitle>
            <DialogDescription>
              Fill out the form to add a new item to your menu.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <div className="flex items-center gap-2">
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button type="button" variant="outline" size="icon" onClick={() => setIsAddCategoryDialogOpen(true)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image</FormLabel>
                    <FormControl>
                       <Input type="file" accept="image/*" {...imageRef} />
                    </FormControl>
                     <FormDescription>
                      Upload an image for the menu item (e.g., 400x400px).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Add Item
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddCategoryDialogOpen} onOpenChange={setIsAddCategoryDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>
              Enter the name and display order for the new category.
            </DialogDescription>
          </DialogHeader>
          <Form {...addCategoryForm}>
            <form onSubmit={(e) => { e.preventDefault(); handleAddCategory(); }} className="space-y-4">
              <FormItem>
                  <FormLabel>Category Name</FormLabel>
                  <FormControl>
                    <Input
                    placeholder="e.g., Snacks"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    />
                  </FormControl>
              </FormItem>
              <FormItem>
                  <FormLabel>Order Number</FormLabel>
                  <FormControl>
                    <Input
                    type="number"
                    placeholder="e.g., 4"
                    value={newCategoryOrder}
                    onChange={(e) => setNewCategoryOrder(e.target.value === '' ? '' : Number(e.target.value))}
                    />
                  </FormControl>
              </FormItem>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddCategoryDialogOpen(false)}>Cancel</Button>
                <Button type="submit">Add Category</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

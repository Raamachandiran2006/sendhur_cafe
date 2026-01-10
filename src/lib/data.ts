import type { MenuItemType } from './types';

// This data is now fetched from Firestore. This file can be removed if not used elsewhere.
export const menuData: MenuItemType[] = [
  {
    id: 'oj',
    name: 'Orange Juice',
    price: 5.0,
    category: 'Juices',
    imageId: 'orange-juice',
  },
  {
    id: 'aj',
    name: 'Apple Juice',
    price: 4.5,
    category: 'Juices',
    imageId: 'apple-juice',
  },
  {
    id: 'cj',
    name: 'Carrot Juice',
    price: 5.5,
    category: 'Juices',
    imageId: 'carrot-juice',
  },
  {
    id: 'mm',
    name: 'Mango Milkshake',
    price: 6.0,
    category: 'Milkshakes',
    imageId: 'mango-milkshake',
  },
  {
    id: 'cm',
    name: 'Chocolate Milkshake',
    price: 6.5,
    category: 'Milkshakes',
    imageId: 'chocolate-milkshake',
  },
  {
    id: 'sm',
    name: 'Strawberry Milkshake',
    price: 6.0,
    category: 'Milkshakes',
    imageId: 'strawberry-milkshake',
  },
  {
    id: 'bc',
    name: 'Breakfast Combo',
    price: 10.0,
    category: 'Combos',
    imageId: 'breakfast-combo',
  },
  {
    id: 'dc',
    name: 'Detox Combo',
    price: 12.0,
    category: 'Combos',
    imageId: 'detox-combo',
  },
];

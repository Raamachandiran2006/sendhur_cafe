export interface MenuItemType {
  id: string;
  name: string;
  price: number;
  category: 'Juices' | 'Milkshakes' | 'Combos';
  imageId: string;
}

export interface CartItemType {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageId: string;
}

export interface OrderType {
  createdAt: any;
  status: 'PLACED' | 'CONFIRMED' | 'DELIVERED' | 'CANCELLED';
  items: {
    id: string;
    name: string;
    quantity: number;
  }[];
  customer: {
    name: string;
    phone: string;
    address: string;
    landmark?: string;
  };
  totalAmount: number;
}

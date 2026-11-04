export interface CollectionProduct {
  id: string;
  imageSrc: string;
  imageAlt: string;
  name: string;
  amount: number;
  price: string;
  rating: number;
  reviewCount: number;
  category?: string;
}

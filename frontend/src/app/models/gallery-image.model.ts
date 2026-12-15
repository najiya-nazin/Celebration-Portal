import { GalleryCategorys } from "./gallery-category.model";

export interface GalleryImage {

  id: number;

  category: number;

  category_name: string;

  title: string;

  description: string;

  image: string;

  is_featured: boolean;

  uploaded_at: string;

  updated_at: string;

}

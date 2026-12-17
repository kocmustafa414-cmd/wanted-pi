export const categories = [
  { slug:'satilik-arsa', tr:'Satılık Arsa', en:'Land for sale', icon:'land' },
  { slug:'satilik-daire', tr:'Satılık Daire', en:'Apartments for sale', icon:'building' },
  { slug:'kiralik-daire', tr:'Kiralık Daire', en:'Apartments for rent', icon:'home' },
  { slug:'arac-alim-satim', tr:'Araç Alım Satım', en:'Vehicles', icon:'car' },
  { slug:'teknoloji-elektronik', tr:'Teknoloji ve Elektronik', en:'Tech & electronics', icon:'tech' },
  { slug:'tum-ilanlar', tr:'Tüm İlanlar', en:'All listings', icon:'all' },
] as const
export type Category = typeof categories[number]
export type Listing = {
  id: string
  title: string
  category: Exclude<Category['slug'],'tum-ilanlar'>
  country: string
  city: string
}
export function selectListings(items: Listing[], slug: Category['slug'], country='', city='') {
  return items.filter(i=>(slug==='tum-ilanlar'||i.category===slug)&&
    (!country||country===i.country)&&(!city||city===i.city))
}

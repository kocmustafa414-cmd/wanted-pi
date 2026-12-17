import { notFound } from 'next/navigation'
import Market from '../../../components/market'
import { categories } from '../../../lib/listings'
export const dynamicParams=false
export function generateStaticParams(){return categories.map(c=>({slug:c.slug}))}
type Props={params:Promise<{slug:string}>}
export async function generateMetadata({params}:Props) {
  const {slug}=await params
  return {title:(categories.find(c=>c.slug===slug)?.tr || 'İlanlar')+' · Wanted.pi'}
}
export default async function Page({params}:Props) {
  const {slug}=await params
  const c=categories.find(entry=>entry.slug===slug)
  if(!c) notFound()
  return <main className="min-h-screen px-4 py-4 bg-[radial-gradient(circle_at_top,#EAF8F0_0,#F8FAFC_42%,#EEF2F6_100%)]">
    <Market key={c.slug} slug={c.slug}/>
  </main>
}

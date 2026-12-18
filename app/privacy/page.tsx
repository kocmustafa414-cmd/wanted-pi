import {Policy, type Query} from '../../components/policy'
export const metadata = {title:'Wanted.pi | Gizlilik Politikası · Privacy Policy'}
export default async function Page({searchParams}:{searchParams:Query}){
  return <Policy kind="privacy" en={(await searchParams).lang==='en'}/>
}

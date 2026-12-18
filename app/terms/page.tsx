import {Policy, type Query} from '../../components/policy'
export const metadata = {title:'Wanted.pi | Kullanım Koşulları · Terms of Service'}
export default async function Page({searchParams}:{searchParams:Query}){
  return <Policy kind="terms" en={(await searchParams).lang==='en'}/>
}

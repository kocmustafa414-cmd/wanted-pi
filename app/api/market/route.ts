import {profileRequest,verifiedBinding} from '../../../lib/mainnet-profile'
export const runtime='nodejs'
export function POST(req:Request){return profileRequest(req,verifiedBinding,process.env,fetch,true)}

import { handlePayment } from '@/lib/testnet-payment'

export function POST(req: Request) {
  return handlePayment(req, 'complete')
}

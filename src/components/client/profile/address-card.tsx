import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin } from "lucide-react"

interface ProfileAddress {
  addressId: number
  province: string
  district: string
  ward?: string
  addressLine?: string
  isDefault: boolean
}

interface AddressCardProps {
  defaultAddress: ProfileAddress | null
}

export function AddressCard({ defaultAddress }: AddressCardProps) {
  return (
    <Card className="border border-zinc-800 bg-zinc-950 py-4 text-zinc-100 ring-0">
      <CardHeader>
        <CardTitle className="text-base text-zinc-50">Địa chỉ mặc định</CardTitle>
        <CardDescription className="text-zinc-500">Ánh xạ từ Address</CardDescription>
      </CardHeader>
      <CardContent>
        {defaultAddress ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
            <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-zinc-100">
              <MapPin className="size-4 text-zinc-400" />
              {defaultAddress.province}
            </p>
            <p className="text-xs text-zinc-400">
              {defaultAddress.addressLine ? `${defaultAddress.addressLine}, ` : ""}
              {defaultAddress.ward ? `${defaultAddress.ward}, ` : ""}
              {defaultAddress.district}
            </p>
          </div>
        ) : (
          <p className="text-sm text-zinc-500">Chưa có địa chỉ mặc định.</p>
        )}
      </CardContent>
    </Card>
  )
}

import { Building2, ChevronDown, Home, MapPin, Plus, ShieldCheck, Tags, Wallet } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import categoryAPI, { type CategoryTree } from "@/api/category/categoryAPI"
import brandAPI, { type Brand } from "@/api/branch/brandAPI"
import { getProvincesApi, getWardsApi, type Province, type Ward } from "@/api/address/addressAPI"
import { Input } from "../../ui/input"
import { cn } from "../../../lib/utils"
import { toast } from "sonner"
import { type FilterState } from "@/pages/home-page"

interface BrandGroup {
  categoryId: number
  categoryName: string
  brands: Brand[]
}

type SetStateAction<T> = React.SetStateAction<T>

interface HomeFilterSidebarProps {
  filterState: FilterState
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>
}


export function HomeFilterSidebar({ filterState, setFilterState }: HomeFilterSidebarProps) {
  const [categories, setCategories] = useState<CategoryTree[]>([])
  const [brands, setBrands] = useState<BrandGroup[]>([])
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set())
  const [expandedBrandIds, setExpandedBrandIds] = useState<Set<number>>(new Set())

  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingBrands, setLoadingBrands] = useState(true)

  const [provinces, setProvinces] = useState<Province[]>([])
  const [wards, setWards] = useState<Ward[]>([])
  const [loadingWards, setLoadingWards] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, brandData, provinceData] = await Promise.all([
          categoryAPI.getAllTree(undefined, 1, 1000),
          brandAPI.getAllData(),
          getProvincesApi(),
        ])

        if (catRes.status.code === "200" && catRes.data) {
          setCategories(catRes.data)
        }
        setLoadingCategories(false)

        if (brandData && brandData.length > 0) {
          const grouped = brandData.reduce<BrandGroup[]>((acc, brand) => {
            const existing = acc.find((g) => g.categoryId === brand.categoryId)
            if (existing) {
              existing.brands.push(brand)
            } else {
              acc.push({ categoryId: brand.categoryId, categoryName: brand.categoryName, brands: [brand] })
            }
            return acc
          }, [])
          setBrands(grouped)
        }
        setLoadingBrands(false)

        if (provinceData) {
          setProvinces(provinceData)
        }
      } catch (err) {
        console.error("Failed to fetch data:", err)
        setLoadingCategories(false)
        setLoadingBrands(false)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    if (!filterState.provinceCode) {
      setWards([])
      return
    }
    const loadWards = async () => {
      setLoadingWards(true)
      try {
        const data = await getWardsApi(filterState.provinceCode)
        setWards(data)
      } catch {
        console.error("Failed to load wards")
      } finally {
        setLoadingWards(false)
      }
    }
    loadWards()
  }, [filterState.provinceCode])

  const toggleExpand = (id: number, targetSet: Set<number>, setter: (action: SetStateAction<Set<number>>) => void) => {
    setter((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const formatCurrency = (value: string) => {
    const number = value.replace(/\D/g, "")
    return new Intl.NumberFormat("vi-VN").format(Number(number))
  }

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "")
    setFilterState((prev) => ({ ...prev, minPrice: raw }))
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "")
    setFilterState((prev) => ({ ...prev, maxPrice: raw }))
  }

  const handleCategorySelect = (categoryId: number, hasChildren: boolean) => {
    setFilterState((prev) => ({ ...prev, categoryId }))
    if (hasChildren) {
      toggleExpand(categoryId, expandedIds, setExpandedIds)
    }
  }

  const handleBrandToggle = (brandId: number) => {
    setFilterState((prev) => {
      const exists = prev.brandIds.includes(brandId)
      return {
        ...prev,
        brandIds: exists
          ? prev.brandIds.filter((id) => id !== brandId)
          : [...prev.brandIds, brandId],
      }
    })
  }

  const handleConditionToggle = (condition: string) => {
    setFilterState((prev) => {
      const exists = prev.conditions.includes(condition)
      return {
        ...prev,
        conditions: exists
          ? prev.conditions.filter((c) => c !== condition)
          : [...prev.conditions, condition],
      }
    })
  }

  const handleProvinceChange = (name: string) => {
    const province = provinces.find((p) => p.name === name)
    setFilterState((prev) => ({
      ...prev,
      province: name,
      provinceCode: province?.province_code ?? "",
      ward: "",
    }))
  }

  const handleWardChange = (wardName: string) => {
    setFilterState((prev) => ({ ...prev, ward: wardName }))
  }

  const handleClearAll = () => {
    setFilterState({
      categoryId: null,
      brandIds: [],
      conditions: [],
      minPrice: "",
      maxPrice: "",
      province: "",
      provinceCode: "",
      ward: "",
    })
  }

  const conditions = [
    { value: "NEW", label: "Mới" },
    { value: "LIKE_NEW", label: "Like new" },
    { value: "GOOD", label: "Đã sử dụng (tốt)" },
    { value: "FAIR", label: "Đã sử dụng (trung bình)" },
    { value: "POOR", label: "Đã sử dụng (kém)" },
  ]

  return (
    <aside className="hidden w-[350px] shrink-0 xl:block">
      <div className="sticky top-[76px] flex h-[calc(100vh-92px)] flex-col rounded-2xl border border-zinc-200 bg-white/90 p-3 dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="mb-3 flex items-center justify-between border-b border-zinc-200 pb-3 shrink-0 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Bộ lọc</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={handleClearAll}
            className="h-8 rounded-lg border-zinc-300 bg-white text-xs text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Xóa tất cả
          </Button>
        </div>

        <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto pr-1 text-sm">
          {/* Danh mục */}
          <Card size="sm" className="border-zinc-200 bg-zinc-50/70 py-0 dark:border-zinc-800 dark:bg-zinc-950/70">
            <CardContent className="no-scrollbar p-3 h-[280px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <div className="mb-3 flex items-center justify-between text-left text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Tags className="size-4 text-zinc-500 dark:text-zinc-400" />
                  Danh mục
                </span>
              </div>
              {loadingCategories ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Skeleton className="h-6 w-6 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                      <Skeleton className="h-6 flex-1 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                    </div>
                  ))}
                  <div className="space-y-1.5 pl-4">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-6 w-full rounded-md bg-zinc-200 dark:bg-zinc-800" />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 text-xs">
                  {categories.map((cat) => (
                    <div key={cat.categoryId}>
                      <button
                        type="button"
                        onClick={() => handleCategorySelect(cat.categoryId, !!(cat.childrens && cat.childrens.length > 0))}
                        className={[
                          "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left transition",
                          filterState.categoryId === cat.categoryId
                            ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                            : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
                        ].join(" ")}
                      >
                        <span className="flex items-center gap-2">
                          {cat.childrens && cat.childrens.length > 0 && (
                            <ChevronDown
                              className={[
                                "size-3 transition-transform",
                                expandedIds.has(cat.categoryId) ? "rotate-180" : "",
                              ].join(" ")}
                            />
                          )}
                          {cat.name}
                        </span>
                        {cat.iconUrl ? (
                          <img
                            src={cat.iconUrl}
                            alt={cat.name}
                            className="size-5 rounded-md object-cover"
                          />
                        ) : (
                          cat.childrens && cat.childrens.length > 0 && (
                            <ChevronDown className="size-3 text-zinc-500 dark:text-zinc-400" />
                          )
                        )}
                      </button>

                      {expandedIds.has(cat.categoryId) && cat.childrens && cat.childrens.length > 0 && (
                        <div className="pl-4 space-y-1">
                          {cat.childrens.map((child) => (
                            <button
                              key={child.categoryId}
                              type="button"
                              onClick={() => setFilterState((prev) => ({ ...prev, categoryId: child.categoryId }))}
                              className={[
                                "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left transition",
                                filterState.categoryId === child.categoryId
                                  ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
                              ].join(" ")}
                            >
                              <span>{child.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Hãng (Brand) */}
          <Card size="sm" className="border-zinc-200 bg-zinc-50/70 py-0 dark:border-zinc-800 dark:bg-zinc-950/70">
            <CardContent className=" no-scrollbar p-3 h-[280px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <div className="mb-3 flex items-center justify-between text-left text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Building2 className="size-4 text-zinc-500 dark:text-zinc-400" />
                  Hãng (Brand)
                </span>
              </div>
              {loadingBrands ? (
                <div className="space-y-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i}>
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-6 w-full rounded-md bg-zinc-200 dark:bg-zinc-800" />
                      </div>
                      <div className="space-y-1.5 pl-4 pt-1.5">
                        {[...Array(2)].map((_, j) => (
                          <div key={j} className="flex items-center gap-2">
                            <Skeleton className="h-4 w-4 rounded bg-zinc-200 dark:bg-zinc-800" />
                            <Skeleton className="h-5 flex-1 rounded-md bg-zinc-200 dark:bg-zinc-800" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-1.5 text-xs">
                  {brands.map((group) => (
                    <div key={group.categoryId}>
                      <button
                        type="button"
                        onClick={() => toggleExpand(group.categoryId, expandedBrandIds, setExpandedBrandIds)}
                        className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <span className="flex items-center gap-2">
                          <ChevronDown
                            className={[
                              "size-3 transition-transform",
                              expandedBrandIds.has(group.categoryId) ? "rotate-180" : "",
                            ].join(" ")}
                          />
                          {group.categoryName}
                        </span>
                        <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500">
                          {group.brands.length}
                        </span>
                      </button>

                      {expandedBrandIds.has(group.categoryId) && (
                        <div className="pl-4 space-y-1">
                          {group.brands.map((brand) => (
                            <label
                              key={brand.brandId}
                              className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            >
                              <span className="inline-flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={filterState.brandIds.includes(brand.brandId)}
                                  onChange={() => handleBrandToggle(brand.brandId)}
                                  className="size-3.5 accent-orange-500"
                                />
                                {brand.name}
                              </span>
                              {brand.logoUrl ? (
                                <img src={brand.logoUrl} alt={brand.name} className="size-5 rounded-md object-cover" />
                              ) : (
                                <Building2 className="size-4 text-zinc-500 dark:text-zinc-600" />
                              )}
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Khoảng giá */}
          <Card size="sm" className="border-zinc-200 bg-zinc-50/70 py-0 dark:border-zinc-800 dark:bg-zinc-950/70">
            <CardContent className="p-3">
              <button type="button" className="mb-2 flex w-full items-center justify-between text-left text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <Wallet className="size-4 text-zinc-500 dark:text-zinc-400" />
                  Khoảng giá
                </span>
                <ChevronDown className="size-4 text-zinc-500 dark:text-zinc-400" />
              </button>
              <p className="mb-2 text-xs italic text-zinc-500 dark:text-zinc-500">
                Nhập khoảng giá bạn mong muốn
              </p>
              <div className="mb-2 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800" />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={formatCurrency(filterState.minPrice)}
                  onChange={handleMinChange}
                  inputMode="numeric"
                  placeholder="Giá thấp nhất"
                  className="h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:placeholder:text-zinc-600"
                />
                <input
                  value={formatCurrency(filterState.maxPrice)}
                  onChange={handleMaxChange}
                  inputMode="numeric"
                  placeholder="Giá cao nhất"
                  className="h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:placeholder:text-zinc-600"
                />
              </div>
            </CardContent>
          </Card>

          {/* Tình trạng */}
          <Card size="sm" className="border-zinc-200 bg-zinc-50/70 py-0 dark:border-zinc-800 dark:bg-zinc-950/70">
            <CardContent className="p-3">
              <button type="button" className="mb-2 flex w-full items-center justify-between text-left text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <ShieldCheck className="size-4 text-zinc-500 dark:text-zinc-400" />
                  Tình trạng
                </span>
                <ChevronDown className="size-4 text-zinc-500 dark:text-zinc-400" />
              </button>
              <div className="space-y-2 text-xs text-zinc-700 dark:text-zinc-300">
                {conditions.map((condition) => (
                  <label
                    key={condition.value}
                    className="flex items-center justify-between rounded-md px-2 py-1.5 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={filterState.conditions.includes(condition.value)}
                        onChange={() => handleConditionToggle(condition.value)}
                        className="size-3.5 accent-zinc-500 dark:accent-zinc-300"
                      />
                      {condition.label}
                    </span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>


          {/* Địa chỉ */}
          <Card size="sm" className="border-zinc-200 bg-zinc-50/70 py-0 dark:border-zinc-800 dark:bg-zinc-950/70">
            <CardContent className="p-3">
              <button type="button" className="mb-3 flex w-full items-center justify-between text-left text-zinc-900 dark:text-zinc-100">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <MapPin className="size-4 text-zinc-500 dark:text-zinc-400" />
                  Địa chỉ
                </span>
              </button>

              <div className="space-y-2">
                {/* Tỉnh / Thành phố */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-zinc-500">Tỉnh / Thành phố</Label>
                  <Select
                    value={filterState.province}
                    onValueChange={handleProvinceChange}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Chọn tỉnh / thành phố" />
                    </SelectTrigger>
                    <SelectContent>
                      {provinces.map((p) => (
                        <SelectItem key={p.province_code} value={p.name}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Phường / Xã */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-zinc-500">Phường / Xã</Label>
                  <Select
                    value={filterState.ward}
                    onValueChange={handleWardChange}
                    disabled={!filterState.provinceCode || loadingWards}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue
                        placeholder={
                          !filterState.provinceCode
                            ? "Chọn tỉnh trước"
                            : loadingWards
                              ? "Đang tải..."
                              : "Chọn phường / xã"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {wards.map((w) => (
                        <SelectItem key={w.ward_name} value={w.ward_name}>
                          {w.ward_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>


        </div>

        <Button className="mt-4 h-10 w-full gap-1.5 bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-60">
          Áp dụng bộ lọc
        </Button>
      </div>
    </aside>
  )
}

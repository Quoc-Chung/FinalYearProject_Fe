import { useSelector, useDispatch } from "react-redux";
import {
  Camera,
  MapPin,
  Plus,
  Check,
  CheckCircle2,
  Star,
  User as UserIcon,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { User, Address as AddressType } from "@/types/auth";
import type { RootState, AppDispatch } from "@/store/store";
import { updateUser } from "@/store/slices/authSlice";
import {
  getProvincesApi,
  getWardsApi,
  getUserAddressesApi,
  addAddressApi,
} from "@/api/address/addressAPI";
import { updateUserApi } from "@/api/user/userAPI";

type Address = AddressType;

function statusClasses(status: User["status"]) {
  if (status === "ACTIVE")
    return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30";
  if (status === "BANNED")
    return "bg-rose-500/15 text-rose-300 ring-rose-500/30";
  return "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 ring-zinc-500/30";
}


interface AvatarUploadProps {
  avatarPreview: string | null;
  avatarUrl: string | null;
  fullName: string;
  onFileChange: (file: File) => void;
}

interface PersonalInfoSectionProps {
  fullName: string;
  phone: string;
  bio: string;
  email: string;
  onFullNameChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onBioChange: (value: string) => void;
}

export function InfoUserEditHeader() {
  const user = useSelector((state: RootState) => state.auth.user);

  if (!user) {
    return (
      <Card className="border border-zinc-200 bg-linear-to-br from-white to-zinc-50 py-5 text-zinc-900 ring-0 dark:border-zinc-200 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950 dark:text-zinc-900 dark:text-zinc-100">
        <CardContent className="flex items-center justify-center h-32">
          <p className="text-zinc-500">Đang tải...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border border-zinc-200 bg-linear-to-br from-white to-zinc-50 py-5 text-zinc-900 ring-0 dark:border-zinc-200 dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950 dark:text-zinc-900 dark:text-zinc-100">
    <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 items-start gap-4">
        <Avatar className="size-16 border border-zinc-300 dark:border-zinc-700">
          <AvatarImage src={user.avatarUrl || ""} alt={user.fullName} />
          <AvatarFallback>{user.fullName?.slice(0, 2).toUpperCase() || "U"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-zinc-500">Hồ sơ cá nhân</p>
              <h1 className="truncate text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{user.fullName}</h1>
            </div>

          </div>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-600 dark:text-zinc-400">{user.bio || "Chưa có giới thiệu"}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", statusClasses(user.status))}>
              <CheckCircle2 className="size-3.5" />
              {user.status}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-semibold text-blue-300 ring-1 ring-blue-500/30">
              <Star className="size-3.5" />
              {user.trustScore} điểm đánh giá
            </span>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
  );
}

export function AvatarUpload({
  avatarPreview,
  avatarUrl,
  fullName,
  onFileChange,
}: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileChange(file);
  };

  const src = avatarPreview ?? avatarUrl;

  return (
    <div className="relative">
      <Avatar className="size-32 border-2 border-zinc-700">
        {src ? (
          <AvatarImage src={src} alt={fullName} className="object-cover" />
        ) : (
          <AvatarFallback className="bg-emerald-900/40 text-emerald-300 text-3xl font-medium">
            {fullName.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        )}
      </Avatar>
      <Button
        type="button"
        size="icon"
        variant="secondary"
        className="absolute -bottom-1 -right-1 size-8 rounded-full border border-zinc-600 bg-zinc-800 hover:bg-zinc-700"
        onClick={() => inputRef.current?.click()}
      >
        <Camera className="size-4 text-zinc-700 dark:text-zinc-300" />
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  );
}

interface AddressCardProps {
  address: Address;
  selected: boolean;
  onSelect: () => void;
}

export function AddressCard({ address, selected, onSelect }: AddressCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-all",
        selected
          ? "border-emerald-700/60 bg-emerald-950/30"
          : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-700",
      )}
    >
      <div
        className={cn(
          "mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all",
          selected ? "border-emerald-500 bg-emerald-500" : "border-zinc-600",
        )}
      >
        {selected && (
          <Check className="w-2.5 h-2.5 text-zinc-950" strokeWidth={3} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="text-xs font-medium text-zinc-200">
            Địa chỉ {address.addressId}
          </p>
          {address.isDefault && (
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 bg-emerald-900/50 text-emerald-400 border border-emerald-800/50"
            >
              Mặc định
            </Badge>
          )}
        </div>
        <p className="text-xs text-zinc-500 leading-relaxed">
          {address.addressLine}
        </p>
      </div>
    </button>
  );
}

interface NewAddressFormProps {
  onCancel: () => void;
  onAdd: (addr: {
    province: string;
    ward: string;
    addressDetail: string;
    addressLine: string;
  }) => void;
}

export function NewAddressForm({ onCancel, onAdd }: NewAddressFormProps) {
  const [provinceCode, setProvinceCode] = useState("");
  const [provinceName, setProvinceName] = useState("");
  const [wardName, setWardName] = useState("");
  const [detail, setDetail] = useState("");
  const [provinces, setProvinces] = useState<{ province_code: string; name: string }[]>([]);
  const [wards, setWards] = useState<{ ward_name: string }[]>([]);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingWards, setLoadingWards] = useState(false);

  useEffect(() => {
    const loadProvinces = async () => {
      setLoadingProvinces(true);
      try {
        const data = await getProvincesApi();
        setProvinces(data);
      } catch {
        toast.error("Không thể tải danh sách tỉnh/thành phố");
      } finally {
        setLoadingProvinces(false);
      }
    };
    loadProvinces();
  }, []);

  useEffect(() => {
    if (!provinceCode) {
      setWards([]);
      return;
    }
    const loadWards = async () => {
      setLoadingWards(true);
      setWardName("");
      try {
        const data = await getWardsApi(provinceCode);
        setWards(data);
      } catch {
        toast.error("Không thể tải danh sách phường/xã");
      } finally {
        setLoadingWards(false);
      }
    };
    loadWards();
  }, [provinceCode]);

  const handleAdd = () => {
    if (!provinceName || !wardName || !detail) {
      toast.error("Vui lòng điền đầy đủ thông tin địa chỉ", {
        position: "top-right",
      });
      return;
    }
    onAdd({
      province: provinceName,
      ward: wardName,
      addressDetail: detail,
      addressLine: `${provinceName} - ${wardName} - ${detail}`,
    });
  };

  return (
    <div className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-900/50 space-y-3">
      <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Địa chỉ mới</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5 w-full">
          <Label className="text-xs text-zinc-500">Tỉnh / Thành phố</Label>
          <Select value={provinceCode} onValueChange={(code) => {
            const p = provinces.find((x) => x.province_code === code);
            setProvinceCode(code);
            setProvinceName(p?.name ?? "");
          }}>
            <SelectTrigger className="h-9 text-xs border-zinc-700 bg-zinc-50 dark:bg-zinc-950 w-full">
              <SelectValue placeholder={loadingProvinces ? "Đang tải..." : "Chọn tỉnh/thành phố"} />
            </SelectTrigger>
            <SelectContent>
              {provinces.map((p) => (
                <SelectItem key={p.province_code} value={p.province_code}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 w-full">
          <Label className="text-xs text-zinc-500">Phường / Xã</Label>
          <Select
            value={wardName}
            onValueChange={setWardName}
            disabled={!provinceCode || loadingWards}
          >
            <SelectTrigger className="h-9 text-xs border-zinc-700 bg-zinc-50 dark:bg-zinc-950 w-full">
              <SelectValue placeholder={
                !provinceCode ? "Chọn tỉnh trước" :
                loadingWards ? "Đang tải..." : "Chọn phường/xã"
              } />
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
        <div className="sm:col-span-2 space-y-1.5">
          <Label className="text-xs text-zinc-500">Địa chỉ chi tiết</Label>
          <Input
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="Số nhà, tên đường..."
            className="h-9 text-xs border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
          />
        </div>
      </div>
      <div className="flex gap-2 justify-end pt-1">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Huỷ
        </Button>
        <Button type="button" size="sm" onClick={handleAdd}>
          Thêm
        </Button>
      </div>
    </div>
  );
}

export function PersonalInfoSection({
  fullName,
  phone,
  bio,
  email,
  onFullNameChange,
  onPhoneChange,
  onBioChange,
}: PersonalInfoSectionProps) {
  return (
    <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserIcon className="w-4 h-4 text-zinc-500" />
          Thông tin cá nhân
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Họ và tên</Label>
          <Input
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            placeholder="Nhập họ và tên..."
            className="h-10 border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Số điện thoại
            </Label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => onPhoneChange(e.target.value)}
              placeholder="Nhập số điện thoại..."
              className="h-10 border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Email</Label>
            <Input
              type="email"
              value={email}
              disabled
              className="h-10 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Giới thiệu bản thân
            </Label>
            <span className="text-[11px] text-zinc-600">{bio.length}/200</span>
          </div>
          <Textarea
            value={bio}
            onChange={(e) => onBioChange(e.target.value)}
            maxLength={200}
            placeholder="Viết vài dòng giới thiệu về bạn..."
            rows={3}
            className="resize-none border-zinc-700 bg-zinc-50 dark:bg-zinc-950 leading-relaxed"
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface ProfileFormSectionProps extends PersonalInfoSectionProps, AvatarUploadProps {}

export function ProfileFormSection({
  fullName,
  phone,
  bio,
  email,
  avatarPreview,
  avatarUrl,
  onFullNameChange,
  onPhoneChange,
  onBioChange,
  onFileChange,
}: ProfileFormSectionProps) {
  return (
    <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserIcon className="w-4 h-4 text-zinc-500" />
          Thông tin cá nhân
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-start">
          <div className="shrink-0 flex flex-col items-center sm:items-start">
            <AvatarUpload
              avatarPreview={avatarPreview}
              avatarUrl={avatarUrl}
              fullName={fullName}
              onFileChange={onFileChange}
            />
          </div>
          <div className="flex-1 space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Họ và tên</Label>
              <Input
                value={fullName}
                onChange={(e) => onFullNameChange(e.target.value)}
                placeholder="Nhập họ và tên..."
                className="h-10 border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Số điện thoại
                </Label>
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => onPhoneChange(e.target.value)}
                  placeholder="Nhập số điện thoại..."
                  className="h-10 border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Email</Label>
                <Input
                  type="email"
                  value={email}
                  disabled
                  className="h-10 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-600"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Giới thiệu bản thân
                </Label>
                <span className="text-[11px] text-zinc-600">{bio.length}/200</span>
              </div>
              <Textarea
                value={bio}
                onChange={(e) => onBioChange(e.target.value)}
                maxLength={200}
                placeholder="Viết vài dòng giới thiệu về bạn..."
                rows={3}
                className="resize-none border-zinc-700 bg-zinc-50 dark:bg-zinc-950 leading-relaxed"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface AddressSectionProps {
  addresses: Address[];
  selectedAddressId: number;
  showNewAddrForm: boolean;
  isLoading?: boolean;
  onSelectAddress: (id: number) => void;
  onToggleNewAddrForm: () => void;
  onAddAddress: (addr: {
    province: string;
    ward: string;
    addressDetail: string;
  }) => void;
  onCancelNewAddr: () => void;
}

export function AddressSection({
  addresses,
  selectedAddressId,
  showNewAddrForm,
  isLoading,
  onSelectAddress,
  onToggleNewAddrForm,
  onAddAddress,
  onCancelNewAddr,
}: AddressSectionProps) {
  return (
    <Card className="border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 mt-4 mb-4">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MapPin className="w-4 h-4 text-zinc-500" />
          Địa chỉ
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          {isLoading ? (
            <>
              <AddressSkeleton />
              <AddressSkeleton />
            </>
          ) : (addresses?.length ?? 0) > 0 ? (
            addresses.map((addr) => (
              <AddressCard
                key={addr.addressId}
                address={addr}
                selected={selectedAddressId === addr.addressId}
                onSelect={() => onSelectAddress(addr.addressId)}
              />
            ))
          ) : (
            <p className="text-sm text-zinc-500 py-4 text-center">
              Chưa có địa chỉ nào
            </p>
          )}
        </div>

        {!showNewAddrForm ? (
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start border-dashed border-zinc-700 text-zinc-500 hover:text-zinc-600 dark:text-zinc-400"
            onClick={onToggleNewAddrForm}
          >
            <Plus className="w-3.5 h-3.5 mr-2" />
            Thêm địa chỉ mới
          </Button>
        ) : (
          <NewAddressForm onCancel={onCancelNewAddr} onAdd={onAddAddress} />
        )}
      </CardContent>
    </Card>
  );
}

function AddressSkeleton() {
  return (
    <div className="w-full text-left flex items-start gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/30">
      <Skeleton className="w-4 h-4 rounded-full mt-0.5" />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-12" />
        </div>
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

export function useEditProfile() {
  const dispatch = useDispatch<AppDispatch>();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const user = useSelector((state: RootState) => state.auth.user);
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number>(0);
  const [showNewAddrForm, setShowNewAddrForm] = useState(false);

  const isLoggedIn = !!user;

  const noopHandlers = {
    onFullNameChange: () => {},
    onPhoneChange: () => {},
    onBioChange: () => {},
    onAvatarChange: () => {},
    onSelectAddress: () => {},
    onToggleNewAddrForm: () => {},
    onAddAddress: () => {},
    onCancelNewAddr: () => {},
    onSave: () => {},
    onCancel: () => {},
  };

  useEffect(() => {
    if (!user) return;

    const fetchAddresses = async () => {
      setIsLoadingAddresses(true);
      try {
        const response = await getUserAddressesApi(user.userId);


     const userAddresses = response.data ?? [];
        setAddresses(userAddresses);
        const defaultAddr = userAddresses.find((a) => a.isDefault);
        setSelectedAddressId(
          defaultAddr?.addressId ?? userAddresses[0]?.addressId ?? 0
        );
      } catch (error) {
        console.error("Lỗi khi tải địa chỉ:", error);
        toast.error("Không thể tải danh sách địa chỉ", {
          position: "top-right",
        });
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    fetchAddresses();
  }, [user?.userId]);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setPhone(user.phone ?? "");
      setBio(user.bio ?? "");
    }
  }, [user]);

  const handleAvatarChange = (file: File) => {
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setAvatarPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };



  const handleAddAddress = async (addr: {
    province: string;
    ward: string;
    addressDetail: string;
  }) => {
    if (!user) return;
    
    setIsLoadingAddresses(true);
    try {
      await addAddressApi({
        province: addr.province,
        ward: addr.ward,
        addressDetail: addr.addressDetail,
      });
      toast.success("Đã thêm địa chỉ mới", { position: "top-right" });
  
      const response = await getUserAddressesApi(user.userId);
      const userAddresses = response.data ?? []; 
      setAddresses(userAddresses);
      const defaultAddr = userAddresses.find((a) => a.isDefault);
      setSelectedAddressId(
        defaultAddr?.addressId ?? userAddresses[0]?.addressId ?? 0
      );
      
      setShowNewAddrForm(false);
    } catch (error) {
      console.error("Lỗi khi thêm địa chỉ:", error);
      toast.error("Không thể thêm địa chỉ. Vui lòng thử lại.", {
        position: "top-right",
      });
    } finally {
      setIsLoadingAddresses(false);
    }
  };


  const handleSave = async () => {
    setIsLoading(true);
    try {
      const response = await updateUserApi({
        fullName,
        phone,
        bio,
        addressId: selectedAddressId || undefined,
        avatar: avatarFile || undefined,
      });

      const updatedUser = response.data[0];
      dispatch(updateUser(updatedUser));

      toast.success("Cập nhật thông tin thành công!", {
        position: "top-right",
      });
    } catch (error) {
      console.error("Lỗi khi cập nhật:", error);
      toast.error("Cập nhật thất bại. Vui lòng thử lại.", {
        position: "top-right",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone ?? "");
    setBio(user.bio ?? "");
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  if (!isLoggedIn) {
    return {
      isLoading: false,
      isLoadingAddresses: false,
      fullName: "",
      phone: "",
      bio: "",
      email: "",
      avatarPreview: null,
      avatarUrl: null,
      addresses: [],
      selectedAddressId: 0,
      showNewAddrForm: false,
      ...noopHandlers,
    };
  }

  return {
    isLoading,
    isLoadingAddresses,
    fullName,
    phone,
    bio,
    email: user.email,
    avatarPreview,
    avatarUrl: user.avatarUrl,
    addresses,
    selectedAddressId,
    showNewAddrForm,
    onFullNameChange: setFullName,
    onPhoneChange: setPhone,
    onBioChange: setBio,
    onAvatarChange: handleAvatarChange,
    onSelectAddress: setSelectedAddressId,
    onToggleNewAddrForm: () => setShowNewAddrForm(true),
    onAddAddress: handleAddAddress,
    onCancelNewAddr: () => setShowNewAddrForm(false),
    onSave: handleSave,
    onCancel: handleCancel,
  };
}

export function EditProfile() {
  return useEditProfile();
}

export { type Address };

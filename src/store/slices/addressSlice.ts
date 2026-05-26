import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import { getUserAddressesApi } from "@/api/address/addressAPI";
import type { Address } from "@/types/auth";

interface AddressState {
  addresses: Address[];
  defaultAddress: Address | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: AddressState = {
  addresses: [],
  defaultAddress: null,
  isLoading: false,
  error: null,
};

export const fetchUserAddresses = createAsyncThunk(
  "address/fetchUserAddresses",
  async (userId: number, { rejectWithValue }) => {
    try {
      const response = await getUserAddressesApi(userId);
      // API returns { status, data: [...addresses...] }
      const addresses = Array.isArray(response.data) ? response.data : [];
      return addresses;
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      return rejectWithValue(err?.response?.data?.message ?? "Không thể tải danh sách địa chỉ.");
    }
  }
);

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {
    setDefaultAddress: (state, action: PayloadAction<Address | null>) => {
      state.defaultAddress = action.payload;
    },
    clearAddresses: (state) => {
      state.addresses = [];
      state.defaultAddress = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses = action.payload;
        state.defaultAddress = action.payload.find((addr) => addr.isDefault) || action.payload[0] || null;
      })
      .addCase(fetchUserAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setDefaultAddress, clearAddresses } = addressSlice.actions;
export default addressSlice.reducer;

import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import categoryAPI, { type Category } from "@/api/category/categoryAPI";

interface CategoryState {
  categories: Category[];
  loading: boolean;
  error: string | null;
}

const initialState: CategoryState = {
  categories: [],
  loading: false,
  error: null,
};

export const fetchCategories = createAsyncThunk(
  "category/fetchRoot",
  async () => {
    const res = await categoryAPI.getRootCategories();
    if (res.status.code === "200" && res.data) {
      return res.data;
    }
    throw new Error("Failed to fetch categories");
  },
);

const categorySlice = createSlice({
  name: "category",
  initialState,
  reducers: {
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.categories = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Lỗi khi tải danh mục";
      });
  },
});

export const { setCategories } = categorySlice.actions;
export default categorySlice.reducer;

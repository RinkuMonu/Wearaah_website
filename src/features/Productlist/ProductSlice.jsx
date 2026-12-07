import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../components/service/axios";

// ✅ GET PRODUCT LIST
export const fetchProducts = createAsyncThunk(
  "product/fetchProducts",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get("/product/web", { params });
      const key = JSON.stringify(params);
      return {
        key,
        data: response.data.products,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
  {
    condition: (params, { getState }) => {
      const key = JSON.stringify(params);
      const status = getState()?.products?.status?.[key];
      return status !== "loading";
    },
  },
);

// (Optional) ✅ GET SINGLE PRODUCT
export const fetchProductById = createAsyncThunk(
  "product/fetchProductById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/product/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

const initialState = {
  products: {},
  selectedProduct: null,
  status: {},
  error: null,
};

const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder

      // 🔹 FETCH ALL PRODUCTS
      .addCase(fetchProducts.pending, (state, action) => {
        const key = JSON.stringify(action.meta.arg);
        state.status[key] = "loading";
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        const { key, data } = action.payload;

        state.products[key] = data;
        state.status[key] = "succeeded";
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        const key = JSON.stringify(action.meta.arg);
        state.status[key] = "failed";
        state.error = action.payload || action.error.message;
      })

      // 🔹 FETCH SINGLE PRODUCT
      .addCase(fetchProductById.pending, (state) => {
        state.selectedProductStatus = "loading";
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.selectedProductStatus = "succeeded";
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.selectedProductStatus = "failed";
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearSelectedProduct } = productSlice.actions;

export default productSlice.reducer;

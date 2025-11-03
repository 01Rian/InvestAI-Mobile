import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  createPosition,
  CreatePositionData,
  getPosition,
  GetPositionResponse,
  getPositions,
  Position,
} from "../../api/portfolios";

interface PositionState {
  positions: Position[];
  selectedPosition: GetPositionResponse | null;
  loading: boolean;
  error: string | null;
}

const initialState: PositionState = {
  positions: [],
  selectedPosition: null,
  loading: false,
  error: null,
};

export const fetchPositions = createAsyncThunk(
  "position/fetchPositions",
  async (portfolioId: number, { rejectWithValue }) => {
    try {
      const data = await getPositions(portfolioId);
      return data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || "Erro ao buscar posições");
    }
  }
);

export const fetchPosition = createAsyncThunk(
  "position/fetchPosition",
  async ({ portfolioId, symbol }: { portfolioId: number; symbol: string }, { rejectWithValue }) => {
    try {
      const data = await getPosition(portfolioId, symbol);
      return data;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || "Erro ao buscar posição");
    }
  }
);

export const createPositionThunk = createAsyncThunk(
  "position/createPosition",
  async ({ portfolioId, data }: { portfolioId: number; data: CreatePositionData }, { rejectWithValue }) => {
    try {
      const response = await createPosition(portfolioId, data);
      return response.position;
    } catch (error: any) {
      return rejectWithValue(error?.response?.data?.message || error?.message || "Erro ao criar posição");
    }
  }
);

const positionSlice = createSlice({
  name: "position",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchPositions.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchPositions.fulfilled, (state, action) => {
      state.loading = false;
      state.positions = action.payload;
    });
    builder.addCase(fetchPositions.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(fetchPosition.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchPosition.fulfilled, (state, action) => {
      state.loading = false;
      state.selectedPosition = action.payload;
    });
    builder.addCase(fetchPosition.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    builder.addCase(createPositionThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(createPositionThunk.fulfilled, (state, action) => {
      state.loading = false;
      const existing = state.positions.findIndex((p: Position) => p.symbol === action.payload.symbol);
      if (existing >= 0) {
        state.positions[existing] = action.payload;
      } else {
        state.positions.push(action.payload);
      }
    });
    builder.addCase(createPositionThunk.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  },
});

export const { clearError } = positionSlice.actions;
export default positionSlice.reducer;

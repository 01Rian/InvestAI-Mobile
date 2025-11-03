import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  createPortfolio,
  CreatePortfolioData,
  deletePortfolio,
  getPortfolioById,
  getPortfolios,
  Portfolio,
  updatePortfolio,
  UpdatePortfolioData,
} from "../../api/portfolios";
import { computePortfolioTotals } from "../../utils/portfolio";

interface PortfolioState {
  portfolios: Portfolio[];
  selectedPortfolio: Portfolio | null;
  loading: boolean;
  error: string | null;
  totalPortfolioValue: number;
  totalPortfolioProfit: number;
  totalPortfolioProfitPct: number;
}

const initialState: PortfolioState = {
  portfolios: [],
  selectedPortfolio: null,
  loading: false,
  error: null,
  totalPortfolioValue: 0,
  totalPortfolioProfit: 0,
  totalPortfolioProfitPct: 0,
};

export const fetchPortfolios = createAsyncThunk("portfolio/fetchPortfolios", async (_, { rejectWithValue }) => {
  try {
    const portfolios = await getPortfolios();

    const portfoliosWithPositions = await Promise.all(
      portfolios.map(async (portfolio) => {
        try {
          const portfolioWithPositions = await getPortfolioById(portfolio.id);
          return portfolioWithPositions;
        } catch (error) {
          console.warn(`Failed to fetch positions for portfolio ${portfolio.id}:`, error);
          return { ...portfolio, positions: [] };
        }
      })
    );

    return portfoliosWithPositions;
  } catch (error: any) {
    return rejectWithValue(error.response?.data?.message || "Erro ao buscar portfólios");
  }
});

export const fetchPortfolioById = createAsyncThunk(
  "portfolio/fetchPortfolioById",
  async (id: number, { rejectWithValue }) => {
    try {
      const data = await getPortfolioById(id);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao buscar portfólio");
    }
  }
);

export const addPortfolio = createAsyncThunk(
  "portfolio/addPortfolio",
  async (portfolioData: CreatePortfolioData, { rejectWithValue }) => {
    try {
      const data = await createPortfolio(portfolioData);
      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao criar portfólio");
    }
  }
);

export const editPortfolio = createAsyncThunk(
  "portfolio/editPortfolio",
  async ({ id, data }: { id: number; data: UpdatePortfolioData }, { rejectWithValue }) => {
    try {
      const updated = await updatePortfolio(id, data);
      return updated;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao atualizar portfólio");
    }
  }
);

export const removePortfolio = createAsyncThunk(
  "portfolio/removePortfolio",
  async (id: number, { rejectWithValue }) => {
    try {
      await deletePortfolio(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || "Erro ao deletar portfólio");
    }
  }
);

const portfolioSlice = createSlice({
  name: "portfolio",
  initialState,
  reducers: {
    selectPortfolio: (state, action: PayloadAction<Portfolio | null>) => {
      state.selectedPortfolio = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch Portfolios
    builder
      .addCase(fetchPortfolios.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPortfolios.fulfilled, (state, action) => {
        state.loading = false;
        state.portfolios = action.payload;
        const totals = computePortfolioTotals(action.payload);
        state.totalPortfolioValue = totals.totalValue;
        state.totalPortfolioProfit = totals.totalProfit;
        state.totalPortfolioProfitPct = totals.totalProfitPct;
      })
      .addCase(fetchPortfolios.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Erro desconhecido";
      });

    // Fetch Portfolio By ID
    builder
      .addCase(fetchPortfolioById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPortfolioById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPortfolio = action.payload;
        const index = state.portfolios.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.portfolios[index] = action.payload;
        }
        const totals = computePortfolioTotals(state.portfolios);
        state.totalPortfolioValue = totals.totalValue;
        state.totalPortfolioProfit = totals.totalProfit;
        state.totalPortfolioProfitPct = totals.totalProfitPct;
      })
      .addCase(fetchPortfolioById.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Erro desconhecido";
      });

    // Add Portfolio
    builder
      .addCase(addPortfolio.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addPortfolio.fulfilled, (state, action) => {
        state.loading = false;
        state.portfolios.push(action.payload);
        state.selectedPortfolio = action.payload;
        const totals = computePortfolioTotals(state.portfolios);
        state.totalPortfolioValue = totals.totalValue;
        state.totalPortfolioProfit = totals.totalProfit;
        state.totalPortfolioProfitPct = totals.totalProfitPct;
      })
      .addCase(addPortfolio.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Erro desconhecido";
      });

    // Edit Portfolio
    builder
      .addCase(editPortfolio.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(editPortfolio.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.portfolios.findIndex((p) => p.id === action.payload.id);
        if (index !== -1) {
          state.portfolios[index] = action.payload;
        }
        state.selectedPortfolio = action.payload;
        const totals = computePortfolioTotals(state.portfolios);
        state.totalPortfolioValue = totals.totalValue;
        state.totalPortfolioProfit = totals.totalProfit;
        state.totalPortfolioProfitPct = totals.totalProfitPct;
      })
      .addCase(editPortfolio.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Erro desconhecido";
      });

    // Remove Portfolio
    builder
      .addCase(removePortfolio.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removePortfolio.fulfilled, (state, action) => {
        state.loading = false;
        state.portfolios = state.portfolios.filter((p) => p.id !== action.payload);
        if (state.selectedPortfolio?.id === action.payload) {
          state.selectedPortfolio = null;
        }
        const totals = computePortfolioTotals(state.portfolios);
        state.totalPortfolioValue = totals.totalValue;
        state.totalPortfolioProfit = totals.totalProfit;
        state.totalPortfolioProfitPct = totals.totalProfitPct;
      })
      .addCase(removePortfolio.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Erro desconhecido";
      });
  },
});

export const { selectPortfolio, clearError } = portfolioSlice.actions;
export default portfolioSlice.reducer;

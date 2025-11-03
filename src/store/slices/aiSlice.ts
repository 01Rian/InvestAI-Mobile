import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface AnalysisEntry {
  summary: string;
  timestamp: string; // ISO
}

interface AiState {
  analyses: Record<number, AnalysisEntry | undefined>;
}

const initialState: AiState = {
  analyses: {},
};

const aiSlice = createSlice({
  name: "ai",
  initialState,
  reducers: {
    saveAnalysis: (state, action: PayloadAction<{ portfolioId: number; summary: string }>) => {
      const { portfolioId, summary } = action.payload;
      state.analyses[portfolioId] = { summary, timestamp: new Date().toISOString() };
    },
    clearAnalysis: (state, action: PayloadAction<{ portfolioId: number }>) => {
      const { portfolioId } = action.payload;
      delete state.analyses[portfolioId];
    },
  },
});

export const { saveAnalysis, clearAnalysis } = aiSlice.actions;
export default aiSlice.reducer;

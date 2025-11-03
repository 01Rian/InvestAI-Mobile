import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CreatePortfolioData, Portfolio, UpdatePortfolioData } from "../api/portfolios";
import { AppDispatch, RootState } from "../store";
import {
  addPortfolio,
  clearError,
  editPortfolio,
  fetchPortfolioById,
  fetchPortfolios,
  removePortfolio,
  selectPortfolio,
} from "../store/slices/portfolioSlice";

export const usePortfolios = () => {
  const dispatch = useDispatch<AppDispatch>();

  const portfolios = useSelector((state: RootState) => state.portfolio.portfolios);
  const selectedPortfolio = useSelector((state: RootState) => state.portfolio.selectedPortfolio);
  const loading = useSelector((state: RootState) => state.portfolio.loading);
  const error = useSelector((state: RootState) => state.portfolio.error);

  const getPortfolios = useCallback(async () => {
    return dispatch(fetchPortfolios()).unwrap();
  }, [dispatch]);

  const getPortfolioById = useCallback(
    async (id: number) => {
      return dispatch(fetchPortfolioById(id)).unwrap();
    },
    [dispatch]
  );

  const createPortfolio = useCallback(
    async (data: CreatePortfolioData) => {
      return dispatch(addPortfolio(data)).unwrap();
    },
    [dispatch]
  );

  const updatePortfolio = useCallback(
    async (id: number, data: UpdatePortfolioData) => {
      return dispatch(editPortfolio({ id, data })).unwrap();
    },
    [dispatch]
  );

  const deletePortfolio = useCallback(
    async (id: number) => {
      return dispatch(removePortfolio(id)).unwrap();
    },
    [dispatch]
  );

  const setSelectedPortfolio = useCallback(
    (portfolio: Portfolio | null) => {
      dispatch(selectPortfolio(portfolio));
    },
    [dispatch]
  );

  const clearPortfolioError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    // State
    portfolios,
    selectedPortfolio,
    loading,
    error,
    // Actions
    getPortfolios,
    getPortfolioById,
    createPortfolio,
    updatePortfolio,
    deletePortfolio,
    setSelectedPortfolio,
    clearPortfolioError,
  };
};

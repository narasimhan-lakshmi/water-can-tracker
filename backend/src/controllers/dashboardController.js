import * as dashboardService from '../services/dashboardService.js';

export async function getSummary(req, res, next) {
  try {
    const summary = await dashboardService.getDashboardSummary();
    return res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
}

export async function getMonthlyConsumption(req, res, next) {
  try {
    const data = await dashboardService.getMonthlyConsumption();
    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function getMonthlyExpenses(req, res, next) {
  try {
    const data = await dashboardService.getMonthlyExpenses();
    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function getVendorDistribution(req, res, next) {
  try {
    const data = await dashboardService.getVendorDistribution();
    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

export async function getRecentDeliveries(req, res, next) {
  try {
    const data = await dashboardService.getRecentDeliveries();
    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
}

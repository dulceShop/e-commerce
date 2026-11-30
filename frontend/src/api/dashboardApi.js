import dashboardData from "../data/dashboard.json";
import { delay } from "./mockApi";

export function getSellerDashboard() {
  return delay(dashboardData.seller);
}

export function getAdminDashboard() {
  return delay(dashboardData.admin);
}
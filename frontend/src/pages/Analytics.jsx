import { useEffect, useState } from "react";
import API from "../api";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
} from "chart.js";

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale
);

export default function Analytics() {
  const [topProducts, setTopProducts] = useState([]);
  const [revenueByCat, setRevenueByCat] = useState([]);

  useEffect(() => {
    API.get("/analytics/top-products").then(res => setTopProducts(res.data));
    API.get("/analytics/revenue-by-category").then(res => setRevenueByCat(res.data));
  }, []);

  return (
    <div style={{ maxWidth: "900px", margin: "20px auto", padding: "20px" }}>
      <h1 style={{ textAlign: "center" }}>📊 Analytics Dashboard</h1>

      <div style={{ marginBottom: "40px" }}>
        <h2>Top Products</h2>
        <Bar
          data={{
            labels: topProducts.map(p => p._id),
            datasets: [
              {
                label: "Units Sold",
                data: topProducts.map(p => p.totalSold),
                backgroundColor: "rgba(54, 162, 235, 0.6)",
              },
            ],
          }}
          options={{
            responsive: true,
            plugins: {
              legend: { display: true, position: "top" },
            },
          }}
        />
      </div>

      <div>
        <h2>Revenue by Category</h2>
        <Pie
          data={{
            labels: revenueByCat.map(r => r._id),
            datasets: [
              {
                label: "Revenue",
                data: revenueByCat.map(r => r.totalRevenue),
                backgroundColor: ["#ff6384", "#36a2eb", "#ffce56", "#4caf50"],
              },
            ],
          }}
          options={{ responsive: true, plugins: { legend: { position: "bottom" } } }}
        />
      </div>
    </div>
  );
}
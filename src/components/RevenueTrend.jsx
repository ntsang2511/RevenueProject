"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function RevenueTrend() {
  const [comparePrevious, setComparePrevious] = useState(false);
  const [isCheckedRevenue, setIsCheckedRevenue] = useState(true);
  const [isCheckedEatClub, setIsCheckedEatClub] = useState(true);
  const [isCheckedLabour, setIsCheckedLabour] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get("http://localhost:4000/dailyData");
        setData({ dailyData: response.data });
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, []);
  const calculateTotals = (dataArray, field = "current") => {
    if (!dataArray) return { totalRevenue: 0, averagePerDay: 0, totalCovers: 0 };
    const total = dataArray.reduce((acc, day) => {
      const revenueTotal = day[field].posRevenue + day[field].eatclubRevenue;
      return acc + revenueTotal;
    }, 0);
    const average = total / dataArray.length;
    const covers = dataArray.reduce((acc, day) => acc + day[field].cover, 0); // Tổng cover
    return { totalRevenue: total, averagePerDay: average, totalCovers: covers };
  };

  // Thêm dữ liệu previous nếu comparePrevious là true
  const processedData = data
    ? {
        ...data,
        totals: calculateTotals(data.dailyData, "current"),
        ...(comparePrevious && {
          previousTotals: calculateTotals(data.dailyData, "previous"),
        }),
      }
    : null;

  // Tính toán growth nếu comparePrevious là true
  if (comparePrevious && processedData) {
    const { previousTotals } = processedData;
    const currentTotalRevenue = processedData.totals.totalRevenue;
    const currentAveragePerDay = processedData.totals.averagePerDay;
    const currentTotalCovers = processedData.totals.totalCovers;

    processedData.totals = {
      totalRevenue: {
        current: currentTotalRevenue,
        previous: previousTotals.totalRevenue,
        growth: (
          ((currentTotalRevenue - previousTotals.totalRevenue) /
            previousTotals.totalRevenue) *
          100
        ).toFixed(1),
      },
      averagePerDay: {
        current: currentAveragePerDay,
        previous: previousTotals.averagePerDay,
        growth: (
          ((currentAveragePerDay - previousTotals.averagePerDay) /
            previousTotals.averagePerDay) *
          100
        ).toFixed(1),
      },
      totalCovers: {
        current: currentTotalCovers,
        previous: previousTotals.totalCovers,
        growth: (
          ((currentTotalCovers - previousTotals.totalCovers) /
            previousTotals.totalCovers) *
          100
        ).toFixed(1),
      },
    };
  }

  const { totals, dailyData } = processedData || {};

  // Format biểu đồ data cho Recharts
  const chartData = dailyData
    ? dailyData.map((day) => ({
        day: day.day,
        posRevenueCurrent: day.current.posRevenue,
        eatclubRevenueCurrent: day.current.eatclubRevenue,
        labourCostsCurrent: day.current.labourCosts,
        posRevenuePrevious: day.previous.posRevenue,
        eatclubRevenuePrevious: day.previous.eatclubRevenue,
        labourCostsPrevious: day.previous.labourCosts,
      }))
    : [];

  const formatYAxis = (value) => {
    return `${value / 1000}k`;
  };

  // Loading và no data
  if (!data) return <div>Loading...</div>;

  return (
    <div
      style={{
        padding: "20px",
        backgroundColor: "#fff",
        paddingBottom: "50px",
        borderRadius: "15px",
        border: "1px solid #ccc",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
        }}
      >
        <h2>
          This Week's Revenue Trend{" "}
          {comparePrevious ? "vs Previous Period" : ""}
        </h2>
        <div>
          <input
            checked={isCheckedRevenue}
            onChange={() => setIsCheckedRevenue(!isCheckedRevenue)}
            type="checkbox"
            style={{ accentColor: "black", transform: "scale(1.2)" }}
          />{" "}
          - POS Revenue
        </div>
        <div>
          <input
            checked={isCheckedEatClub}
            onChange={() => setIsCheckedEatClub(!isCheckedEatClub)}
            type="checkbox"
            style={{ accentColor: "black", transform: "scale(1.2)" }}
          />{" "}
          - Eatclub Revenue
        </div>
        <div>
          <input
            checked={isCheckedLabour}
            onChange={() => setIsCheckedLabour(!isCheckedLabour)}
            type="checkbox"
            style={{ accentColor: "black", transform: "scale(1.2)" }}
          />{" "}
          - Labour Costs
        </div>
        <button
          onClick={() => setComparePrevious(!comparePrevious)}
          style={{
            display: "flex",
            alignItems: "center",
            background: comparePrevious ? "#000" : "#F0D85A",
            color: comparePrevious ? "#fff" : "#000",
            fontWeight: "bold",
            padding: "8px 12px",
            borderRadius: "50px",
          }}
        >
          <i
            className="bi bi-bar-chart-line"
            style={{ fontSize: "16px", paddingRight: "5px" }}
          ></i>
          {comparePrevious ? "Hide Comparison" : "Compare to Previous"}
        </button>
        <button
          onClick={() => setComparePrevious(!comparePrevious)}
          style={{
            background: "#f4f4f4ff",
            padding: "8px 12px",
            fontWeight: "bold",
            borderRadius: "50px",
          }}
        >
          <i
            className="bi bi-download"
            style={{ fontSize: "16px", paddingRight: "5px" }}
          ></i>{" "}
          Export PNG
        </button>
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-around",
          margin: "20px 0",
          width: "100%",
        }}
      >
        <div style={{ width: "33%", fontWeight: "500" }}>
          <div
            style={{
              background: "#f4f4f4ff",
              padding: "12px 40px",
              borderRadius: "12px",
              textAlign: "left",
            }}
          >
            <span style={{ color: "#433a3abe" }}>Total Revenue</span>
            <br />
            <strong style={{ fontSize: "20px" }}>
              $
              {(
                totals.totalRevenue.current || totals.totalRevenue
              ).toLocaleString()}{" "}
            </strong>
            {comparePrevious ? (
              <span style={{ color: "#433a3abe" }}>
                vs ${totals.totalRevenue.previous.toLocaleString()}{" "}
                <span style={{ color: "#42BA96", fontWeight: "bold" }}>
                  (+
                  {totals.totalRevenue.growth}%)
                </span>
              </span>
            ) : (
              ""
            )}
          </div>
        </div>
        <div style={{ width: "33%", fontWeight: "500" }}>
          <div
            style={{
              background: "#f4f4f4ff",
              padding: "12px 40px",
              borderRadius: "12px",
              textAlign: "left",
            }}
          >
            <span style={{ color: "#433a3abe" }}>Average per Day</span>
            <br />{" "}
            <strong style={{ fontSize: "20px" }}>
              $
              {(
                totals.averagePerDay.current || totals.averagePerDay
              ).toLocaleString()}{" "}
            </strong>
            {comparePrevious ? (
              <span style={{ color: "#433a3abe" }}>
                vs ${Math.floor(totals.averagePerDay.previous).toLocaleString()}{" "}
                <span style={{ color: "#42BA96", fontWeight: "bold" }}>
                  (+
                  {totals.averagePerDay.growth}%)
                </span>
              </span>
            ) : (
              ""
            )}
          </div>
        </div>
        <div style={{ width: "33%", fontWeight: "500" }}>
          <div
            style={{
              background: "#f4f4f4ff",
              padding: "12px 40px",
              borderRadius: "12px",
              textAlign: "left",
            }}
          >
            <span style={{ color: "#433a3abe" }}>Total Covers</span>
            <br />
            <strong style={{ fontSize: "20px" }}>
              {(
                totals.totalCovers.current || totals.totalCovers
              ).toLocaleString()}{" "}
            </strong>
            {comparePrevious ? (
              <span style={{ color: "#433a3abe" }}>
                vs {totals.totalCovers.previous.toLocaleString()}{" "}
                <span style={{ color: "#42BA96", fontWeight: "bold" }}>
                  (+{totals.totalCovers.growth}%)
                </span>
              </span>
            ) : (
              ""
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          width: "100%",
          height: "400px",
          marginTop: "80px",
        }}
      >
        <i
          className="bi bi-graph-up-arrow"
          style={{
            position: "absolute",
            padding: "10px 15px",
            backgroundColor: "#e6fff7ff",
            border: "2px solid #bbffebff",
            borderRadius: "100%",
            top: "-4%",
            left: "78%", 
            transform: "translate(-50%, -50%)",
            fontSize: "15px",
            color: "#00ff00",
            zIndex: 10,
          }}
        ></i>
        <i
          className="bi bi-graph-down-arrow"
          style={{
            position: "absolute",
            padding: "10px 15px",
            backgroundColor: "#FDEEF1",
            borderRadius: "100%",
            border: "2px solid #ffcbd6ff",
            top: "20%",
            left: "65%", 
            transform: "translate(-50%, -50%)",
            fontSize: "15px",
            color: "#ff0000",
            zIndex: 10,
          }}
        ></i>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis tickFormatter={formatYAxis} domain={[0, 3000]} />
            <Tooltip />
            <Legend />
            <Bar
              dataKey="posRevenueCurrent"
              stackId="a"
              fill="#000000"
              name="POS Revenue (Current)"
            />
            <Bar
              dataKey="eatclubRevenueCurrent"
              stackId="a"
              fill="#6a5acd"
              name="Eatclub Revenue (Current)"
            />
            <Bar
              dataKey="labourCostsCurrent"
              stackId="b"
              fill="#ff8c00"
              name="Labour Costs (Current)"
            />
            {comparePrevious && (
              <>
                <Bar
                  dataKey="posRevenuePrevious"
                  stackId="c"
                  fill="#0000007b"
                  name="POS Revenue (Previous)"
                />
                <Bar
                  dataKey="eatclubRevenuePrevious"
                  stackId="c"
                  fill="#695acd78"
                  name="Eatclub Revenue (Previous)"
                />
                <Bar
                  dataKey="labourCostsPrevious"
                  stackId="d"
                  fill="#ff8c0085"
                  name="Labour Costs (Previous)"
                />
              </>
            )}
          </BarChart>
          <div
            style={{
              height: "0",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              marginTop: "10px",
            }}
          >
            <div style={{ marginRight: "20px" }}>
              <i className="bi bi-graph-up-arrow" style={{ color: "#00ff00" }} />
              Positive Event Impact
            </div>
            <div>
              <i className="bi bi-graph-down-arrow" style={{ color: "#ff0000" }} />
              Negative Event Impact
            </div>
          </div>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
import RevenueTrend from "../components/RevenueTrend.jsx";
import "bootstrap-icons/font/bootstrap-icons.css";
export default function Home() {
  return (
    <div
      style={{
        padding: "20px",
        textAlign: "center",
        backgroundColor: "#F8F7F3",
      }}
    >
      <p>
        Current date and time:{" "}
        {new Date().toLocaleString("en-US", { timeZone: "Asia/Ho_Chi_Minh" })}
      </p>
      <RevenueTrend />
    </div>
  );
}

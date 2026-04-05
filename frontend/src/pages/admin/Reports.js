// frontend/src/pages/admin/Reports.js
import React, { useState, useEffect } from "react";
import {
  DocumentTextIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  ChartBarIcon,
  UserGroupIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import api from "../../services/api";
import toast from "react-hot-toast";

export default function AdminReports() {
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setMonth(new Date().getMonth() - 1))
      .toISOString()
      .split("T")[0],
    end: new Date().toISOString().split("T")[0],
  });
  const [reportType, setReportType] = useState("enrollment");
  const [reportData, setReportData] = useState({
    enrollmentTrend: [],
    revenueData: [],
    courseStats: [],
    userStats: {},
    topCourses: [],
    paymentMethods: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReportData();
  }, [dateRange, reportType]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const response = await api.get("/", {
        params: {
          endpoint: "admin-reports",
          start: dateRange.start,
          end: dateRange.end,
          type: reportType,
        },
      });

      if (response.data?.status === "success") {
        setReportData(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("ไม่สามารถโหลดข้อมูลรายงานได้");
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async (format) => {
    try {
      const response = await api.get("/", {
        params: {
          endpoint: "admin-reports-export",
          start: dateRange.start,
          end: dateRange.end,
          type: reportType,
          format: format,
        },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `report_${dateRange.start}_to_${dateRange.end}.${format}`,
      );
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success("ส่งออกรายงานสำเร็จ");
    } catch (error) {
      toast.error("ไม่สามารถส่งออกรายงานได้");
    }
  };

  const COLORS = ["#FFB300", "#FFC107", "#FFD54F", "#FFE082"];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-200 border-t-amber-600 mx-auto mb-4"></div>
        <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">รายงานและสถิติ</h1>

        <div className="flex flex-wrap gap-3">
          {/* Date Range */}
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-gray-400" />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) =>
                setDateRange({ ...dateRange, start: e.target.value })
              }
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
            <span>-</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) =>
                setDateRange({ ...dateRange, end: e.target.value })
              }
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          {/* Report Type */}
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="enrollment">รายงานการลงทะเบียน</option>
            <option value="revenue">รายงานรายได้</option>
            <option value="course">รายงานหลักสูตร</option>
            <option value="user">รายงานผู้ใช้</option>
          </select>

          {/* Export Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => exportReport("pdf")}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm flex items-center"
            >
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              PDF
            </button>
            <button
              onClick={() => exportReport("excel")}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm flex items-center"
            >
              <DocumentTextIcon className="h-4 w-4 mr-2" />
              Excel
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-blue-100 p-2 rounded-lg">
              <UserGroupIcon className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-gray-500 text-sm">ผู้ใช้ใหม่</p>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {reportData.userStats.newUsers || 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-green-100 p-2 rounded-lg">
              <AcademicCapIcon className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-gray-500 text-sm">การลงทะเบียน</p>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {reportData.userStats.totalEnrollments || 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-purple-100 p-2 rounded-lg">
              <CurrencyDollarIcon className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-gray-500 text-sm">รายได้</p>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            ฿{(reportData.userStats.totalRevenue || 0).toLocaleString()}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-orange-100 p-2 rounded-lg">
              <ChartBarIcon className="h-5 w-5 text-orange-600" />
            </div>
            <p className="text-gray-500 text-sm">หลักสูตรที่เปิด</p>
          </div>
          <p className="text-2xl font-bold text-gray-800">
            {reportData.userStats.activeCourses || 0}
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Enrollment Trend */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            แนวโน้มการลงทะเบียน
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={reportData.enrollmentTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#FFB300"
                strokeWidth={2}
                name="การลงทะเบียน"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">รายได้รายวัน</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportData.revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="amount" fill="#FFB300" name="รายได้ (บาท)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Courses */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-transparent">
          <h2 className="text-lg font-bold text-gray-800">หลักสูตรยอดนิยม</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">
                  อันดับ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">
                  หลักสูตร
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">
                  ประเภท
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">
                  ผู้ลงทะเบียน
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">
                  เรียนจบ
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">
                  รายได้
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.topCourses.map((course, idx) => (
                <tr key={course.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500">
                    #{idx + 1}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800">
                    {course.title_th}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {course.course_type === "knowledge" && "เพิ่มพูนความรู้"}
                    {course.course_type === "competency" && "รับรองสมรรถนะ"}
                    {course.course_type === "credit_bank" && "คลังหน่วยกิต"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    {course.enrollments}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    {course.completions}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    ฿{course.revenue?.toLocaleString() || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            ช่องทางการชำระเงิน
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={reportData.paymentMethods}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                dataKey="value"
              >
                {reportData.paymentMethods.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Course Distribution */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            สัดส่วนหลักสูตรตามประเภท
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={reportData.courseStats}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                dataKey="value"
              >
                {reportData.courseStats.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

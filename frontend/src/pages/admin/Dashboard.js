// frontend/src/pages/admin/Dashboard.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  UsersIcon,
  AcademicCapIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  UserGroupIcon,
  BookOpenIcon,
  TrophyIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ChevronRightIcon,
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

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalEnrollments: 0,
    totalRevenue: 0,
    activeUsers: 0,
    completedCourses: 0,
    pendingEnrollments: 0,
    publishedCourses: 0,
  });
  const [chartData, setChartData] = useState({
    enrollmentTrend: [],
    popularCourses: [],
    userGrowth: [],
    courseDistribution: [],
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDashboardData();
  }, []);

  const fetchAdminDashboardData = async () => {
    try {
      setLoading(true);
      const response = await api.get("/", {
        params: { endpoint: "admin-dashboard" },
      });

      if (response.data?.status === "success") {
        setStats(response.data.stats);
        setChartData(response.data.charts);
        setRecentActivities(response.data.recentActivities);
        setRecentUsers(response.data.recentUsers);
      }
    } catch (error) {
      console.error("Error fetching admin dashboard:", error);
      toast.error("ไม่สามารถโหลดข้อมูลแดชบอร์ดได้");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "ผู้ใช้ทั้งหมด",
      value: stats.totalUsers,
      icon: UsersIcon,
      color: "blue",
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "หลักสูตรทั้งหมด",
      value: stats.totalCourses,
      icon: BookOpenIcon,
      color: "green",
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      title: "การลงทะเบียน",
      value: stats.totalEnrollments,
      icon: UserGroupIcon,
      color: "purple",
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      title: "รายได้",
      value: `฿${stats.totalRevenue.toLocaleString()}`,
      icon: CurrencyDollarIcon,
      color: "yellow",
      bgColor: "bg-yellow-50",
      iconColor: "text-yellow-600",
    },
  ];

  const COLORS = ["#FFB300", "#FFC107", "#FFD54F", "#FFE082", "#FFF9C4"];

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-200 border-t-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">
          แดชบอร์ดผู้ดูแลระบบ
        </h1>
        <p className="text-sm text-gray-500">
          อัปเดตล่าสุด: {new Date().toLocaleDateString("th-TH")}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-xl`}>
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs">ผู้ใช้ที่ใช้งาน</p>
          <p className="text-xl font-bold text-gray-800">{stats.activeUsers}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs">หลักสูตรที่เผยแพร่</p>
          <p className="text-xl font-bold text-gray-800">
            {stats.publishedCourses}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs">หลักสูตรที่เรียนจบ</p>
          <p className="text-xl font-bold text-gray-800">
            {stats.completedCourses}
          </p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <p className="text-gray-500 text-xs">รอการอนุมัติ</p>
          <p className="text-xl font-bold text-gray-800">
            {stats.pendingEnrollments}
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
            <LineChart data={chartData.enrollmentTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="enrollments"
                stroke="#FFB300"
                strokeWidth={2}
                name="การลงทะเบียน"
              />
              <Line
                type="monotone"
                dataKey="completions"
                stroke="#4CAF50"
                strokeWidth={2}
                name="เรียนจบ"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Popular Courses */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            หลักสูตรยอดนิยม
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    อันดับ
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">
                    หลักสูตร
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">
                    ผู้เรียน
                  </th>
                </tr>
              </thead>
              <tbody>
                {chartData.popularCourses.map((course, idx) => (
                  <tr key={course.id} className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-500">
                      #{idx + 1}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-800">
                      {course.title_th}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 text-right">
                      {course.enrolled_count} คน
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Growth */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            การเติบโตของผู้ใช้
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.userGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="users" fill="#FFB300" name="ผู้ใช้ใหม่" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Course Distribution */}
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            สัดส่วนหลักสูตรตามประเภท
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData.courseDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.courseDistribution.map((entry, index) => (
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

      {/* Recent Activities and Users */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-transparent">
            <h2 className="text-lg font-bold text-gray-800">กิจกรรมล่าสุด</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {recentActivities.map((activity, idx) => (
              <div key={idx} className="p-4 hover:bg-gray-50 transition">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                    <ActivityIcon type={activity.type} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      {activity.description}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.time}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-transparent">
            <h2 className="text-lg font-bold text-gray-800">ผู้ใช้ล่าสุด</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {recentUsers.map((user) => (
              <div key={user.id} className="p-4 hover:bg-gray-50 transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <UsersIcon className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">
                      {user.created_at_formatted}
                    </p>
                    <span className="text-xs text-gray-400">
                      {user.role === "learner"
                        ? "ผู้เรียน"
                        : user.role === "staff"
                          ? "เจ้าหน้าที่"
                          : user.role === "super_admin"
                            ? "ผู้ดูแลระบบ"
                            : "ผู้เยี่ยมชม"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/admin/users"
          className="bg-amber-50 hover:bg-amber-100 text-amber-700 p-4 rounded-xl text-center transition"
        >
          <UsersIcon className="h-8 w-8 mx-auto mb-2" />
          <span className="text-sm font-medium">จัดการผู้ใช้</span>
        </Link>
        <Link
          to="/admin/courses"
          className="bg-green-50 hover:bg-green-100 text-green-700 p-4 rounded-xl text-center transition"
        >
          <BookOpenIcon className="h-8 w-8 mx-auto mb-2" />
          <span className="text-sm font-medium">จัดการหลักสูตร</span>
        </Link>
        <Link
          to="/admin/reports"
          className="bg-purple-50 hover:bg-purple-100 text-purple-700 p-4 rounded-xl text-center transition"
        >
          <DocumentTextIcon className="h-8 w-8 mx-auto mb-2" />
          <span className="text-sm font-medium">รายงาน</span>
        </Link>
        <Link
          to="/admin/settings"
          className="bg-gray-50 hover:bg-gray-100 text-gray-700 p-4 rounded-xl text-center transition"
        >
          <ChartBarIcon className="h-8 w-8 mx-auto mb-2" />
          <span className="text-sm font-medium">ตั้งค่าระบบ</span>
        </Link>
      </div>
    </div>
  );
}

// Activity Icon Component
const ActivityIcon = ({ type }) => {
  const icons = {
    user_register: <UserGroupIcon className="h-4 w-4 text-blue-500" />,
    course_enroll: <BookOpenIcon className="h-4 w-4 text-green-500" />,
    course_complete: <TrophyIcon className="h-4 w-4 text-purple-500" />,
    payment: <CurrencyDollarIcon className="h-4 w-4 text-yellow-500" />,
    certificate: <DocumentTextIcon className="h-4 w-4 text-orange-500" />,
  };
  return icons[type] || <ClockIcon className="h-4 w-4 text-gray-500" />;
};

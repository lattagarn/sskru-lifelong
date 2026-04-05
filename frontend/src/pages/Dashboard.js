// frontend/src/pages/Dashboard.js
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AcademicCapIcon,
  ClockIcon,
  ChartBarIcon,
  BookOpenIcon,
  ArrowRightIcon,
  DocumentTextIcon,
  TrophyIcon,
  CalendarIcon,
  ExclamationCircleIcon,
  SparklesIcon,
  UserCircleIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Dashboard() {
  const { user } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState({
    stats: {
      enrolledCourses: 0,
      completedCourses: 0,
      totalHours: 0,
      certificates: 0,
      credits: 0,
    },
    recentCourses: [],
    recentCertificates: [],
    upcomingDeadlines: [],
  });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setApiError(false);

      const response = await api.get("/", {
        params: { endpoint: "user-dashboard" },
      });

      if (response.data?.status === "success") {
        setDashboardData({
          stats: response.data.stats || dashboardData.stats,
          recentCourses: response.data.recentCourses || [],
          recentCertificates: response.data.recentCertificates || [],
          upcomingDeadlines: response.data.upcomingDeadlines || [],
        });
      } else {
        throw new Error(response.data?.message || "Failed to load dashboard");
      }
    } catch (error) {
      console.error("Dashboard error:", error);
      setApiError(true);
      toast.error("ไม่สามารถโหลดข้อมูลแดชบอร์ดได้");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const statCards = [
    {
      id: "enrolled",
      label: "กำลังเรียน",
      value: dashboardData.stats.enrolledCourses,
      icon: BookOpenIcon,
      color: "blue",
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      id: "completed",
      label: "เรียนจบแล้ว",
      value: dashboardData.stats.completedCourses,
      icon: TrophyIcon,
      color: "green",
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
    },
    {
      id: "hours",
      label: "ชั่วโมงเรียน",
      value: dashboardData.stats.totalHours,
      icon: ClockIcon,
      color: "orange",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
    },
    {
      id: "credits",
      label: "หน่วยกิตสะสม",
      value: dashboardData.stats.credits,
      icon: AcademicCapIcon,
      color: "purple",
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-amber-200 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-amber-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">
            กำลังโหลดข้อมูลแดชบอร์ด...
          </p>
        </div>
      </div>
    );
  }

  if (apiError) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-red-50 to-red-100 rounded-3xl p-12 text-center shadow-xl border border-red-200"
        >
          <div className="w-24 h-24 bg-red-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <ExclamationCircleIcon className="h-12 w-12 text-red-600" />
          </div>
          <h2 className="text-3xl font-bold text-red-800 mb-3">
            เกิดข้อผิดพลาด
          </h2>
          <p className="text-red-600 text-lg mb-8">
            ไม่สามารถโหลดข้อมูลแดชบอร์ดได้ในขณะนี้
          </p>
          <button
            onClick={fetchDashboardData}
            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg"
          >
            ลองใหม่อีกครั้ง
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500 rounded-full filter blur-3xl opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500 rounded-full filter blur-3xl opacity-20"></div>

        <div className="relative flex items-center gap-4">
          <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center shadow-xl">
            <UserCircleIcon className="h-12 w-12 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              สวัสดี, {user?.first_name || "ผู้เรียน"}
            </h1>
            <p className="text-amber-100 text-lg">
              ยินดีต้อนรับสู่ระบบการเรียนรู้ตลอดชีวิต มหาวิทยาลัยราชภัฏศรีสะเกษ
            </p>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">
                  {stat.label}
                </p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {stat.value.toLocaleString()}
                </p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-xl`}>
                <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
              </div>
            </div>
            <div className="mt-4 w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
              <div
                className={`bg-${stat.color}-500 h-full rounded-full`}
                style={{ width: `${Math.min(stat.value * 10, 100)}%` }}
              ></div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column - Recent Courses */}
        <div className="lg:col-span-2 space-y-8">
          {/* Recent Courses */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-transparent">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <BookOpenIcon className="h-5 w-5 text-amber-600" />
                  <h2 className="text-xl font-bold text-gray-800">
                    หลักสูตรที่ลงทะเบียนล่าสุด
                  </h2>
                </div>
                <Link
                  to="/courses"
                  className="group flex items-center gap-1 text-amber-600 hover:text-amber-700 font-medium text-sm"
                >
                  ดูทั้งหมด
                  <ChevronRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            {dashboardData.recentCourses.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {dashboardData.recentCourses.map((course, index) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="p-6 hover:bg-amber-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0">
                        {course.thumbnail ? (
                          <img
                            src={`/assets/course/${course.thumbnail}`}
                            alt={course.title_th}
                            className="w-16 h-16 rounded-xl object-cover shadow-md"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src =
                                "https://via.placeholder.com/64?text=SSKRU";
                            }}
                          />
                        ) : (
                          <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-md">
                            <AcademicCapIcon className="h-8 w-8 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <Link to={`/courses/${course.id}`}>
                          <h3 className="font-semibold text-gray-800 hover:text-amber-600 transition-colors">
                            {course.title_th}
                          </h3>
                        </Link>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="flex items-center text-sm text-gray-500">
                            <ClockIcon className="h-4 w-4 mr-1 text-amber-500" />
                            {course.duration_hours || 0} ชั่วโมง
                          </span>
                          <span className="flex items-center text-sm text-gray-500">
                            <ChartBarIcon className="h-4 w-4 mr-1 text-amber-500" />
                            ความคืบหน้า {course.progress_percent || 0}%
                          </span>
                        </div>
                        <div className="mt-2 w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-500 h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${course.progress_percent || 0}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                      <Link
                        to={`/courses/${course.id}`}
                        className="flex-shrink-0 bg-amber-100 hover:bg-amber-200 text-amber-600 p-2 rounded-xl transition-colors"
                      >
                        <ArrowRightIcon className="h-5 w-5" />
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpenIcon className="h-10 w-10 text-gray-400" />
                </div>
                <p className="text-gray-500 mb-4">
                  ยังไม่มีหลักสูตรที่ลงทะเบียน
                </p>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg"
                >
                  เริ่มเรียนเลย
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.div>

          {/* Upcoming Deadlines */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-transparent">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5 text-amber-600" />
                <h2 className="text-xl font-bold text-gray-800">
                  กำหนดการสำคัญ
                </h2>
              </div>
            </div>

            {dashboardData.upcomingDeadlines.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {dashboardData.upcomingDeadlines.map((deadline) => (
                  <div
                    key={deadline.id}
                    className="p-6 hover:bg-amber-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                          <CalendarIcon className="h-6 w-6 text-amber-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">
                          {deadline.title_th}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {deadline.course_title}
                        </p>
                      </div>
                      <div className="flex-shrink-0">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-700">
                          อีก {deadline.days_left} วัน
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CalendarIcon className="h-10 w-10 text-gray-400" />
                </div>
                <p className="text-gray-500">ไม่มีกำหนดการสำคัญ</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Right Column - Certificates & Credit Bank */}
        <div className="space-y-8">
          {/* Recent Certificates */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-amber-50 to-transparent">
              <div className="flex items-center gap-2">
                <DocumentTextIcon className="h-5 w-5 text-amber-600" />
                <h2 className="text-xl font-bold text-gray-800">
                  ใบประกาศล่าสุด
                </h2>
              </div>
            </div>

            {dashboardData.recentCertificates.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {dashboardData.recentCertificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-6 hover:bg-amber-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                          <DocumentTextIcon className="h-6 w-6 text-amber-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <Link to={`/certificates/${cert.id}`}>
                          <p className="font-semibold text-gray-800 hover:text-amber-600 transition-colors">
                            {cert.course_title}
                          </p>
                        </Link>
                        <p className="text-sm text-gray-500 mt-1">
                          ออกเมื่อ {formatDate(cert.issue_date)}
                        </p>
                      </div>
                      <Link
                        to={`/certificates/${cert.id}`}
                        className="flex-shrink-0 text-amber-600 hover:text-amber-700"
                      >
                        <ArrowRightIcon className="h-5 w-5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <DocumentTextIcon className="h-10 w-10 text-gray-400" />
                </div>
                <p className="text-gray-500 mb-4">ยังไม่มีใบประกาศ</p>
              </div>
            )}

            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <Link
                to="/user/my-certificates"
                className="block text-center text-amber-600 hover:text-amber-700 font-medium"
              >
                ดูใบประกาศทั้งหมด →
              </Link>
            </div>
          </motion.div>

          {/* Credit Bank Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-600 via-purple-600 to-purple-700 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-400 rounded-full filter blur-3xl opacity-30"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-800 rounded-full filter blur-3xl opacity-30"></div>

            <div className="relative">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <AcademicCapIcon className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold">คลังหน่วยกิต</h2>
              </div>

              <div className="mb-6">
                <div className="text-4xl font-bold mb-2">
                  {dashboardData.stats.credits}
                </div>
                <p className="text-purple-100 text-sm">
                  หน่วยกิตสะสมเพื่อเทียบโอนสู่ระบบการศึกษา
                </p>
              </div>

              <div className="w-full bg-white/20 h-2 rounded-full mb-6">
                <div
                  className="bg-white h-2 rounded-full"
                  style={{
                    width: `${Math.min(dashboardData.stats.credits * 5, 100)}%`,
                  }}
                ></div>
              </div>

              <Link
                to="/user/credit-bank"
                className="block w-full bg-white text-purple-600 hover:bg-purple-50 text-center px-4 py-3 rounded-xl font-medium transition-all transform hover:scale-105 shadow-lg"
              >
                จัดการคลังหน่วยกิต
              </Link>
            </div>
          </motion.div>

          {/* Quick Tips */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400 rounded-full filter blur-3xl opacity-30"></div>

            <div className="relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
                  <SparklesIcon className="h-6 w-6" />
                </div>
                <h3 className="font-semibold">เคล็ดลับการเรียนรู้</h3>
              </div>

              <p className="text-amber-50 text-sm leading-relaxed">
                ตั้งเป้าหมายการเรียนรู้ประจำวัน เพียงวันละ 30 นาที
                ก็สามารถพัฒนาทักษะใหม่ๆ ได้อย่างต่อเนื่อง
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

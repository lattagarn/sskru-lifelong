// frontend/src/pages/MyCourses.js
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AcademicCapIcon,
  ClockIcon,
  ChartBarIcon,
  PlayCircleIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowRightIcon,
  BookOpenIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";

export default function MyCourses() {
  const { user } = useContext(AuthContext);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get("/", {
        params: { endpoint: "my-courses" },
      });

      if (response.data?.status === "success") {
        setCourses(response.data.data);
        console.log("📡 Courses data:", response.data.data);
      }
    } catch (error) {
      console.error("Error fetching my courses:", error);
      toast.error("ไม่สามารถโหลดข้อมูลหลักสูตรได้");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-700";
      case "in_progress":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "approved":
        return "กำลังจะเริ่ม";
      case "in_progress":
        return "กำลังเรียน";
      case "completed":
        return "เรียนจบแล้ว";
      default:
        return status;
    }
  };

  // ฟังก์ชันตรวจสอบสถานะสำหรับการกรอง
  const getFilterStatus = (course) => {
    const progress = course.progress_percent || 0;
    const backendStatus = course.status;

    // ใช้ logic เดียวกับ backend
    if (backendStatus === "approved" && progress > 0 && progress < 100) {
      return "in_progress";
    } else if (backendStatus === "approved" && progress === 0) {
      return "approved";
    } else if (progress >= 100 || backendStatus === "completed") {
      return "completed";
    }
    return backendStatus;
  };

  const filteredCourses = courses.filter((course) => {
    const filterStatus = getFilterStatus(course);

    const matchesFilter =
      filter === "all" ||
      (filter === "in-progress" && filterStatus === "in_progress") ||
      (filter === "completed" && filterStatus === "completed") ||
      (filter === "approved" && filterStatus === "approved");

    const matchesSearch =
      (course.title_th?.toLowerCase() || "").includes(
        searchTerm.toLowerCase(),
      ) ||
      (course.code?.toLowerCase() || "").includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Debug: แสดงข้อมูลเมื่อ filter เปลี่ยน
  useEffect(() => {
    console.log("Current filter:", filter);
    console.log("Filtered courses count:", filteredCourses.length);
    console.log(
      "All courses:",
      courses.map((c) => ({
        id: c.id,
        title: c.title_th,
        backendStatus: c.status,
        progress: c.progress_percent,
        filterStatus: getFilterStatus(c),
      })),
    );
  }, [filter, courses]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-amber-200 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-amber-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">
            กำลังโหลดข้อมูลหลักสูตร...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-amber-600 to-amber-800 text-white rounded-3xl p-8 shadow-2xl"
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-4">หลักสูตรของฉัน</h1>
        <p className="text-amber-100 text-lg">
          ติดตามความคืบหน้าการเรียนรู้ของคุณ
        </p>
      </motion.div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาหลักสูตร..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === "all"
                  ? "bg-amber-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              ทั้งหมด
            </button>
            <button
              onClick={() => setFilter("approved")}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === "approved"
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              กำลังจะเริ่ม
            </button>
            <button
              onClick={() => setFilter("in-progress")}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === "in-progress"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              กำลังเรียน
            </button>
            <button
              onClick={() => setFilter("completed")}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === "completed"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              เรียนจบแล้ว
            </button>
          </div>
        </div>

        {/* แสดงจำนวนผลลัพธ์ */}
        <div className="mt-4 text-sm text-gray-500">
          พบ {filteredCourses.length} รายการ
        </div>
      </motion.div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course, index) => {
            const filterStatus = getFilterStatus(course);
            return (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all group"
              >
                <Link to={`/learning/${course.id}`}>
                  <div className="h-48 bg-gradient-to-br from-amber-400 to-amber-600 relative">
                    {course.thumbnail ? (
                      <img
                        src={`/assets/course/${course.thumbnail}`}
                        alt={course.title_th}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src =
                            "https://via.placeholder.com/400x200?text=SSKRU";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <AcademicCapIcon className="h-20 w-20 text-white opacity-50" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(filterStatus)}`}
                      >
                        {getStatusText(filterStatus)}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-amber-600 transition">
                      {course.title_th}
                    </h3>

                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                      <span className="flex items-center">
                        <ClockIcon className="h-4 w-4 mr-1 text-amber-500" />
                        {course.duration_hours || 0} ชั่วโมง
                      </span>
                      <span className="flex items-center">
                        <BookOpenIcon className="h-4 w-4 mr-1 text-amber-500" />
                        {course.credit || 0} หน่วยกิต
                      </span>
                    </div>

                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-500">ความคืบหน้า</span>
                        <span className="font-medium text-amber-600">
                          {course.progress_percent || 0}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-amber-500 h-full rounded-full transition-all"
                          style={{ width: `${course.progress_percent || 0}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        ลงทะเบียน:{" "}
                        {new Date(course.enrollment_date).toLocaleDateString(
                          "th-TH",
                          { day: "numeric", month: "short", year: "numeric" },
                        )}
                      </span>
                      <span className="text-amber-600 group-hover:translate-x-1 transition-transform inline-flex items-center">
                        เรียนต่อ
                        <ArrowRightIcon className="h-4 w-4 ml-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100"
        >
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpenIcon className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {searchTerm ? "ไม่พบหลักสูตรที่ค้นหา" : "ยังไม่มีหลักสูตร"}
          </h3>
          <p className="text-gray-500 mb-6">
            {searchTerm
              ? "ลองเปลี่ยนคำค้นหาหรือตัวกรองที่เลือก"
              : "คุณยังไม่ได้ลงทะเบียนเรียนหลักสูตรใด"}
          </p>
          {!searchTerm && (
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-xl font-medium transition-all"
            >
              ดูหลักสูตรทั้งหมด
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          )}
        </motion.div>
      )}
    </div>
  );
}

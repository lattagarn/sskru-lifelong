// frontend/src/pages/Courses.js

import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  MagnifyingGlassIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";
import CourseCard from "../components/CourseCard";

export default function Courses() {
  const location = useLocation();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [filter, setFilter] = useState({
    type: new URLSearchParams(location.search).get("type") || "",
    level: "",
    price: "",
  });

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log("📡 Fetching all courses...");

      const response = await api.get("/", {
        params: {
          endpoint: "all-courses",
        },
      });

      console.log("📡 Courses response:", response.data);

      if (response.data?.status === "success") {
        if (response.data.data && response.data.data.length > 0) {
          setCourses(response.data.data);
        } else {
          setCourses([]);
        }
      } else {
        setError("รูปแบบข้อมูลไม่ถูกต้อง");
        toast.error("รูปแบบข้อมูลไม่ถูกต้อง");
      }
    } catch (error) {
      console.error("❌ Error fetching courses:", error);
      setError(error.message);
      toast.error("ไม่สามารถโหลดข้อมูลหลักสูตรได้ กรุณาลองใหม่อีกครั้ง");
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const getCourseTypeText = (type) => {
    const types = {
      knowledge: "เพิ่มพูนความรู้",
      competency: "รับรองสมรรถนะ",
      credit_bank: "สะสมหน่วยกิต",
      competency_credit_bank: "รับรองสมรรถนะ / สะสมหน่วยกิต",
    };
    return types[type] || type;
  };

  const getCourseTypeColor = (type) => {
    const colors = {
      knowledge: "bg-blue-100 text-blue-700",
      competency: "bg-green-100 text-green-700",
      credit_bank: "bg-purple-100 text-purple-700",
    };
    return colors[type] || "bg-gray-100 text-gray-700";
  };

  const getLevelText = (level) => {
    const levels = {
      beginner: "เริ่มต้น",
      intermediate: "กลาง",
      advanced: "สูง",
    };
    return levels[level] || level;
  };

  const getLevelColor = (level) => {
    const colors = {
      beginner: "bg-green-100 text-green-700",
      intermediate: "bg-yellow-100 text-yellow-700",
      advanced: "bg-red-100 text-red-700",
    };
    return colors[level] || "bg-gray-100 text-gray-700";
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title_th?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.code?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = !filter.type || course.course_type === filter.type;
    const matchesLevel = !filter.level || course.level === filter.level;
    const matchesPrice =
      !filter.price ||
      (filter.price === "free" && course.price == 0) ||
      (filter.price === "paid" && course.price > 0);

    return matchesSearch && matchesType && matchesLevel && matchesPrice;
  });

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center bg-white p-8 rounded-xl shadow-md max-w-md">
          <AcademicCapIcon className="h-20 w-20 text-red-400 mx-auto mb-4" />

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            เกิดข้อผิดพลาด
          </h2>

          <p className="text-gray-500 mb-4">
            ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้
          </p>

          <p className="text-sm text-red-500 mb-6">Error: {error}</p>

          <button
            onClick={fetchCourses}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}

      <div className="bg-gray-900 text-white rounded-2xl p-8">
        <h1 className="text-3xl font-bold mb-4">หลักสูตรทั้งหมด</h1>

        <p className="text-amber-100 text-lg">
          เลือกเรียนหลักสูตรที่ตรงกับความสนใจและเป้าหมายของคุณ
        </p>
      </div>

      {/* Search + Filter */}

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}

          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              placeholder="ค้นหาหลักสูตร..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          {/* Filters */}

          <div className="flex flex-wrap gap-2">
            <select
              value={filter.type}
              onChange={(e) => setFilter({ ...filter, type: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white min-w-[150px]"
            >
              <option value="">ทุกประเภท</option>
              <option value="knowledge">เพิ่มพูนความรู้</option>
              <option value="competency">รับรองสมรรถนะ</option>
              <option value="credit_bank">สะสมหน่วยกิต</option>
              <option value="competency_credit_bank">
                รับรองสมรรถนะ / สะสมหน่วยกิต
              </option>
            </select>

            <select
              value={filter.level}
              onChange={(e) => setFilter({ ...filter, level: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white min-w-[120px]"
            >
              <option value="">ทุกระดับ</option>
              <option value="beginner">เริ่มต้น</option>
              <option value="intermediate">กลาง</option>
              <option value="advanced">สูง</option>
            </select>

            <select
              value={filter.price}
              onChange={(e) => setFilter({ ...filter, price: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white min-w-[120px]"
            >
              <option value="">ทุกราคา</option>
              <option value="free">ฟรี</option>
              <option value="paid">มีค่าใช้จ่าย</option>
            </select>
          </div>
        </div>

        {/* Stats */}

        <div className="mt-4 text-sm text-gray-500">
          พบทั้งหมด {filteredCourses.length} หลักสูตร
        </div>
      </div>

      {/* Course Grid */}

      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              getCourseTypeText={getCourseTypeText}
              getCourseTypeColor={getCourseTypeColor}
              getLevelText={getLevelText}
              getLevelColor={getLevelColor}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md p-16 text-center">
          <AcademicCapIcon className="h-24 w-24 text-gray-300 mx-auto mb-4" />

          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            ไม่พบหลักสูตรที่ค้นหา
          </h3>

          <p className="text-gray-500 mb-6">
            ลองเปลี่ยนคำค้นหาหรือตัวกรองที่เลือก
          </p>

          <button
            onClick={() => {
              setSearchTerm("");
              setFilter({ type: "", level: "", price: "" });
            }}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            ล้างตัวกรองทั้งหมด
          </button>
        </div>
      )}
    </div>
  );
}

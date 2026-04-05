// frontend/src/pages/admin/Courses.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  AcademicCapIcon,
  ClockIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import api from "../../services/api";
import toast from "react-hot-toast";

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState({
    type: "",
    status: "",
    level: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    fetchCourses();
  }, [pagination.page, filter]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await api.get("/", {
        params: {
          endpoint: "admin-courses",
          page: pagination.page,
          limit: pagination.limit,
          search: searchTerm,
          ...filter,
        },
      });

      if (response.data?.status === "success") {
        setCourses(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("ไม่สามารถโหลดข้อมูลหลักสูตรได้");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCourse = async (id, title) => {
    if (window.confirm(`คุณแน่ใจที่จะลบหลักสูตร "${title}"?`)) {
      try {
        const response = await api.delete("/", {
          data: {
            endpoint: "admin-courses",
            id: id,
          },
        });

        if (response.data?.status === "success") {
          toast.success("ลบหลักสูตรสำเร็จ");
          fetchCourses();
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "ลบหลักสูตรล้มเหลว");
      }
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      const response = await api.put("/", {
        endpoint: "admin-courses",
        id: id,
        status: status,
      });

      if (response.data?.status === "success") {
        toast.success("อัปเดตสถานะสำเร็จ");
        fetchCourses();
      }
    } catch (error) {
      toast.error("อัปเดตสถานะล้มเหลว");
    }
  };

  const getCourseTypeText = (type) => {
    const types = {
      knowledge: "เพิ่มพูนความรู้",
      competency: "รับรองสมรรถนะ",
      credit_bank: "คลังหน่วยกิต",
      competency_credit_bank: "รับรองสมรรถนะ/สะสมหน่วยกิต",
    };
    return types[type] || type;
  };

  const getCourseTypeColor = (type) => {
    const colors = {
      knowledge: "bg-blue-100 text-blue-700",
      competency: "bg-green-100 text-green-700",
      credit_bank: "bg-purple-100 text-purple-700",
      competency_credit_bank: "bg-orange-100 text-orange-700",
    };
    return colors[type] || "bg-gray-100 text-gray-700";
  };

  const getStatusBadge = (status) => {
    const statuses = {
      draft: { text: "ร่าง", color: "bg-gray-100 text-gray-700" },
      published: { text: "เผยแพร่", color: "bg-green-100 text-green-700" },
      in_progress: {
        text: "กำลังดำเนินการ",
        color: "bg-blue-100 text-blue-700",
      },
      completed: { text: "เสร็จสิ้น", color: "bg-purple-100 text-purple-700" },
      cancelled: { text: "ยกเลิก", color: "bg-red-100 text-red-700" },
    };
    const s = statuses[status] || {
      text: status,
      color: "bg-gray-100 text-gray-700",
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.color}`}>
        {s.text}
      </span>
    );
  };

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">จัดการหลักสูตร</h1>
        <Link
          to="/admin/courses/new"
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          เพิ่มหลักสูตร
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาหลักสูตร..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && fetchCourses()}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <select
            value={filter.type}
            onChange={(e) => setFilter({ ...filter, type: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">ทุกประเภท</option>
            <option value="knowledge">เพิ่มพูนความรู้</option>
            <option value="competency">รับรองสมรรถนะ</option>
            <option value="credit_bank">คลังหน่วยกิต</option>
            <option value="competency_credit_bank">
              รับรองสมรรถนะ/สะสมหน่วยกิต
            </option>
          </select>

          <select
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">ทุกสถานะ</option>
            <option value="draft">ร่าง</option>
            <option value="published">เผยแพร่</option>
            <option value="in_progress">กำลังดำเนินการ</option>
            <option value="completed">เสร็จสิ้น</option>
            <option value="cancelled">ยกเลิก</option>
          </select>

          <select
            value={filter.level}
            onChange={(e) => setFilter({ ...filter, level: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
          >
            <option value="">ทุกระดับ</option>
            <option value="beginner">เริ่มต้น</option>
            <option value="intermediate">กลาง</option>
            <option value="advanced">สูง</option>
          </select>

          <button
            onClick={() => {
              setSearchTerm("");
              setFilter({ type: "", status: "", level: "" });
              setPagination({ ...pagination, page: 1 });
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            ล้างตัวกรอง
          </button>
        </div>
      </div>

      {/* Courses Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  รหัส
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ชื่อหลักสูตร
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ประเภท
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ระดับ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ราคา
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ผู้เรียน
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  สถานะ
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {course.code}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-800">
                    <div>
                      <p className="font-medium">{course.title_th}</p>
                      <p className="text-xs text-gray-500 line-clamp-1">
                        {course.description}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getCourseTypeColor(course.course_type)}`}
                    >
                      {getCourseTypeText(course.course_type)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {course.level === "beginner" && "เริ่มต้น"}
                    {course.level === "intermediate" && "กลาง"}
                    {course.level === "advanced" && "สูง"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {course.price > 0
                      ? `฿${course.price.toLocaleString()}`
                      : "ฟรี"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {course.enrolled_count || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={course.status}
                      onChange={(e) =>
                        handleStatusChange(course.id, e.target.value)
                      }
                      className="text-sm border rounded px-2 py-1"
                    >
                      <option value="draft">ร่าง</option>
                      <option value="published">เผยแพร่</option>
                      <option value="in_progress">กำลังดำเนินการ</option>
                      <option value="completed">เสร็จสิ้น</option>
                      <option value="cancelled">ยกเลิก</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Link
                        to={`/courses/${course.id}`}
                        className="text-blue-600 hover:text-blue-900"
                        title="ดู"
                      >
                        <EyeIcon className="h-5 w-5" />
                      </Link>
                      <Link
                        to={`/admin/courses/${course.id}/edit`}
                        className="text-yellow-600 hover:text-yellow-900"
                        title="แก้ไข"
                      >
                        <PencilIcon className="h-5 w-5" />
                      </Link>
                      <button
                        onClick={() =>
                          handleDeleteCourse(course.id, course.title_th)
                        }
                        className="text-red-600 hover:text-red-900"
                        title="ลบ"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() =>
                  setPagination({ ...pagination, page: pagination.page - 1 })
                }
                disabled={pagination.page === 1}
                className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                ก่อนหน้า
              </button>
              <button
                onClick={() =>
                  setPagination({ ...pagination, page: pagination.page + 1 })
                }
                disabled={pagination.page === pagination.pages}
                className="ml-3 px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                ถัดไป
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  แสดง {(pagination.page - 1) * pagination.limit + 1} ถึง{" "}
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total,
                  )}{" "}
                  จาก {pagination.total} รายการ
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  {[...Array(Math.min(pagination.pages, 5))].map((_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() =>
                          setPagination({ ...pagination, page: pageNum })
                        }
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pagination.page === pageNum
                            ? "z-10 bg-amber-50 border-amber-500 text-amber-600"
                            : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

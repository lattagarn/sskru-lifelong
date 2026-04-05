// frontend/src/pages/admin/Users.js
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  UserCircleIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  CheckCircleIcon,
  XCircleIcon,
  AcademicCapIcon,
  ClockIcon,
  TrophyIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import api from "../../services/api";
import toast from "react-hot-toast";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    status: "",
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    role: "",
    status: "",
    password: "",
  });

  useEffect(() => {
    fetchUsers();
  }, [pagination.page, filters]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/", {
        params: {
          endpoint: "admin-users",
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        },
      });

      if (response.data?.status === "success") {
        setUsers(response.data.data);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
    } finally {
      setLoading(false);
    }
  };

  const handleViewUser = async (userId) => {
    try {
      const response = await api.get("/", {
        params: {
          endpoint: "admin-users",
          user_id: userId,
        },
      });

      if (response.data?.status === "success") {
        setSelectedUser(response.data.data);
        setShowModal(true);
        setEditMode(false);
      }
    } catch (error) {
      toast.error("ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
    }
  };

  const handleEditUser = (user) => {
    setEditData({
      id: user.id,
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      phone: user.phone || "",
      role: user.role,
      status: user.status,
      password: "",
    });
    setEditMode(true);
    setShowModal(true);
  };

  const handleUpdateUser = async () => {
    try {
      const response = await api.put("/", {
        endpoint: "admin-users",
        ...editData,
      });

      if (response.data?.status === "success") {
        toast.success("อัปเดตข้อมูลผู้ใช้สำเร็จ");
        setShowModal(false);
        fetchUsers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "อัปเดตข้อมูลล้มเหลว");
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (window.confirm(`คุณแน่ใจที่จะลบผู้ใช้ "${userName}"?`)) {
      try {
        const response = await api.delete("/", {
          data: {
            endpoint: "admin-users",
            id: userId,
          },
        });

        if (response.data?.status === "success") {
          toast.success("ลบผู้ใช้สำเร็จ");
          fetchUsers();
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "ลบผู้ใช้ล้มเหลว");
      }
    }
  };

  const getRoleBadge = (role) => {
    const styles = {
      super_admin: "bg-red-100 text-red-700",
      staff: "bg-blue-100 text-blue-700",
      learner: "bg-green-100 text-green-700",
      guest: "bg-gray-100 text-gray-700",
    };
    const labels = {
      super_admin: "ผู้ดูแลระบบ",
      staff: "เจ้าหน้าที่",
      learner: "ผู้เรียน",
      guest: "ผู้เยี่ยมชม",
    };
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${styles[role] || styles.guest}`}
      >
        {labels[role] || role}
      </span>
    );
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: "bg-green-100 text-green-700",
      inactive: "bg-gray-100 text-gray-700",
      suspended: "bg-red-100 text-red-700",
    };
    const labels = {
      active: "ใช้งาน",
      inactive: "ไม่ใช้งาน",
      suspended: "ระงับ",
    };
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || styles.inactive}`}
      >
        {labels[status] || status}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (loading && users.length === 0) {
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800">จัดการผู้ใช้</h1>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาผู้ใช้ (ชื่อ, อีเมล, ชื่อผู้ใช้)..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          >
            <option value="">ทุกบทบาท</option>
            <option value="super_admin">ผู้ดูแลระบบ</option>
            <option value="staff">เจ้าหน้าที่</option>
            <option value="learner">ผู้เรียน</option>
            <option value="guest">ผู้เยี่ยมชม</option>
          </select>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          >
            <option value="">ทุกสถานะ</option>
            <option value="active">ใช้งาน</option>
            <option value="inactive">ไม่ใช้งาน</option>
            <option value="suspended">ระงับ</option>
          </select>

          <button
            onClick={() => setFilters({ search: "", role: "", status: "" })}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            ล้างตัวกรอง
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ผู้ใช้
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ข้อมูลติดต่อ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  บทบาท
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  สถิติ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  สถานะ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  วันที่สมัคร
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  จัดการ
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <UserCircleIcon className="h-10 w-10 text-gray-400" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {user.first_name} {user.last_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          @{user.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{user.email}</div>
                    <div className="text-sm text-gray-500">
                      {user.phone || "-"}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getRoleBadge(user.role)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      ลงทะเบียน: {user.total_enrollments || 0} หลักสูตร
                    </div>
                    <div className="text-sm text-gray-500">
                      เรียนจบ: {user.completed_courses || 0} หลักสูตร
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(user.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(user.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleViewUser(user.id)}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                      title="ดูรายละเอียด"
                    >
                      <EyeIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleEditUser(user)}
                      className="text-yellow-600 hover:text-yellow-900 mr-3"
                      title="แก้ไข"
                    >
                      <PencilIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() =>
                        handleDeleteUser(
                          user.id,
                          `${user.first_name} ${user.last_name}`,
                        )
                      }
                      className="text-red-600 hover:text-red-900"
                      title="ลบ"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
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
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                ก่อนหน้า
              </button>
              <button
                onClick={() =>
                  setPagination({ ...pagination, page: pagination.page + 1 })
                }
                disabled={pagination.page === pagination.pages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                ถัดไป
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  แสดง{" "}
                  <span className="font-medium">
                    {(pagination.page - 1) * pagination.limit + 1}
                  </span>{" "}
                  ถึง{" "}
                  <span className="font-medium">
                    {Math.min(
                      pagination.page * pagination.limit,
                      pagination.total,
                    )}
                  </span>{" "}
                  จาก <span className="font-medium">{pagination.total}</span>{" "}
                  รายการ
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

      {/* User Detail Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">
                {editMode ? "แก้ไขข้อมูลผู้ใช้" : "รายละเอียดผู้ใช้"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedUser(null);
                  setEditMode(false);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              {editMode ? (
                // Edit Form
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        ชื่อ
                      </label>
                      <input
                        type="text"
                        value={editData.first_name}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            first_name: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        นามสกุล
                      </label>
                      <input
                        type="text"
                        value={editData.last_name}
                        onChange={(e) =>
                          setEditData({
                            ...editData,
                            last_name: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      เบอร์โทรศัพท์
                    </label>
                    <input
                      type="tel"
                      value={editData.phone}
                      onChange={(e) =>
                        setEditData({ ...editData, phone: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        บทบาท
                      </label>
                      <select
                        value={editData.role}
                        onChange={(e) =>
                          setEditData({ ...editData, role: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="learner">ผู้เรียน</option>
                        <option value="staff">เจ้าหน้าที่</option>
                        <option value="super_admin">ผู้ดูแลระบบ</option>
                        <option value="guest">ผู้เยี่ยมชม</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        สถานะ
                      </label>
                      <select
                        value={editData.status}
                        onChange={(e) =>
                          setEditData({ ...editData, status: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="active">ใช้งาน</option>
                        <option value="inactive">ไม่ใช้งาน</option>
                        <option value="suspended">ระงับ</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)
                    </label>
                    <input
                      type="password"
                      value={editData.password}
                      onChange={(e) =>
                        setEditData({ ...editData, password: e.target.value })
                      }
                      placeholder="••••••••"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>
              ) : (
                // View Mode
                <>
                  {/* User Info */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center">
                      <UserCircleIcon className="h-12 w-12 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {selectedUser.first_name} {selectedUser.last_name}
                      </h3>
                      <p className="text-gray-500">@{selectedUser.username}</p>
                      <div className="flex gap-2 mt-1">
                        {getRoleBadge(selectedUser.role)}
                        {getStatusBadge(selectedUser.status)}
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="grid md:grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-500">อีเมล</p>
                      <p className="text-gray-800">{selectedUser.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">เบอร์โทรศัพท์</p>
                      <p className="text-gray-800">
                        {selectedUser.phone || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">วันที่สมัคร</p>
                      <p className="text-gray-800">
                        {formatDate(selectedUser.created_at)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">เข้าใช้ล่าสุด</p>
                      <p className="text-gray-800">
                        {formatDate(selectedUser.last_login)}
                      </p>
                    </div>
                  </div>

                  {/* Statistics */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <AcademicCapIcon className="h-8 w-8 text-blue-500 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-gray-800">
                        {selectedUser.stats?.total_enrollments || 0}
                      </p>
                      <p className="text-xs text-gray-500">
                        หลักสูตรที่ลงทะเบียน
                      </p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <TrophyIcon className="h-8 w-8 text-green-500 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-gray-800">
                        {selectedUser.stats?.completed_courses || 0}
                      </p>
                      <p className="text-xs text-gray-500">เรียนจบแล้ว</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <AcademicCapIcon className="h-8 w-8 text-purple-500 mx-auto mb-1" />
                      <p className="text-2xl font-bold text-gray-800">
                        {selectedUser.stats?.total_credits || 0}
                      </p>
                      <p className="text-xs text-gray-500">หน่วยกิตสะสม</p>
                    </div>
                  </div>

                  {/* Enrollments */}
                  {selectedUser.enrollments &&
                    selectedUser.enrollments.length > 0 && (
                      <div className="mb-6">
                        <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                          <AcademicCapIcon className="h-5 w-5 text-amber-600" />
                          ประวัติการลงทะเบียนเรียน
                        </h4>
                        <div className="space-y-2">
                          {selectedUser.enrollments.map((enrollment) => (
                            <div
                              key={enrollment.enrollment_id}
                              className="p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium text-gray-800">
                                    {enrollment.title_th}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    รหัส: {enrollment.code}
                                  </p>
                                </div>
                                <span
                                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    enrollment.enrollment_status === "completed"
                                      ? "bg-green-100 text-green-700"
                                      : enrollment.enrollment_status ===
                                          "in_progress"
                                        ? "bg-blue-100 text-blue-700"
                                        : "bg-yellow-100 text-yellow-700"
                                  }`}
                                >
                                  {enrollment.enrollment_status === "completed"
                                    ? "จบแล้ว"
                                    : enrollment.enrollment_status ===
                                        "in_progress"
                                      ? "กำลังเรียน"
                                      : "รอการอนุมัติ"}
                                </span>
                              </div>
                              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                                <span>
                                  ลงทะเบียน:{" "}
                                  {formatDate(enrollment.enrollment_date)}
                                </span>
                                <span>
                                  ความคืบหน้า:{" "}
                                  {enrollment.progress_percent || 0}%
                                </span>
                                <span>หน่วยกิต: {enrollment.credit || 0}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Certificates */}
                  {selectedUser.certificates &&
                    selectedUser.certificates.length > 0 && (
                      <div>
                        <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                          <TrophyIcon className="h-5 w-5 text-amber-600" />
                          ใบประกาศนียบัตร
                        </h4>
                        <div className="space-y-2">
                          {selectedUser.certificates.map((cert) => (
                            <div
                              key={cert.id}
                              className="p-3 bg-gray-50 rounded-lg flex justify-between items-center"
                            >
                              <div>
                                <p className="font-medium text-gray-800">
                                  {cert.course_title}
                                </p>
                                <p className="text-sm text-gray-500">
                                  รหัส: {cert.certificate_number}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-gray-500">
                                  ออกเมื่อ {formatDate(cert.issue_date)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </>
              )}
            </div>

            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedUser(null);
                  setEditMode(false);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                {editMode ? "ยกเลิก" : "ปิด"}
              </button>
              {editMode && (
                <button
                  onClick={handleUpdateUser}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg"
                >
                  บันทึก
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

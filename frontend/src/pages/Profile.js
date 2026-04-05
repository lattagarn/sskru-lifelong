// frontend/src/pages/Profile.js

import React, { useState, useContext, useEffect } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import {
  UserCircleIcon,
  PencilIcon,
  CameraIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  ShieldCheckIcon,
  IdentificationIcon,
  MapPinIcon,
  CheckBadgeIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Profile() {
  const API_BASE = "https://www.lifelong.sskru.ac.th/backend";
  const { user, updateProfile, refreshUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [fullUserData, setFullUserData] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      phone: "",
      email: "",
      first_name_en: "",
      last_name_en: "",
      citizen_id: "",
      birthdate: "",
      gender: "",
      address: "",
    },
  });

  // ดึงข้อมูลผู้ใช้แบบเต็มจาก API
  const fetchFullUserData = async () => {
    try {
      setLoadingData(true);
      console.log("📡 Fetching user profile...");
      console.log("🔑 Token:", localStorage.getItem("token"));

      const response = await api.get("/", {
        params: {
          endpoint: "user-profile",
        },
      });

      console.log("📡 API Response:", response);
      console.log("📡 Response data:", response.data);

      if (response.data?.status === "success") {
        const data = response.data.data;
        console.log("✅ User data received:", data);
        console.log("📋 Available fields:", Object.keys(data));

        // ตรวจสอบแต่ละฟิลด์
        console.log("🔍 first_name_en:", data.first_name_en);
        console.log("🔍 last_name_en:", data.last_name_en);
        console.log("🔍 citizen_id:", data.citizen_id);
        console.log("🔍 birthdate:", data.birthdate);
        console.log("🔍 gender:", data.gender);
        console.log("🔍 address:", data.address);

        setFullUserData(data);

        // อัปเดตฟอร์ม
        reset({
          first_name: data.first_name || "",
          last_name: data.last_name || "",
          phone: data.phone || "",
          email: data.email || "",
          first_name_en: data.first_name_en || "",
          last_name_en: data.last_name_en || "",
          citizen_id: data.citizen_id || "",
          birthdate: data.birthdate || "",
          gender: data.gender || "",
          address: data.address || "",
        });

        // อัปเดตรูปภาพ
        if (data.profile_image) {
          setPreviewImage(`${API_BASE}/${data.profile_image}`);
        } else {
          setPreviewImage(null);
        }
      } else {
        console.error("❌ API returned error:", response.data);
        toast.error("ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
      }
    } catch (error) {
      console.error("❌ Error fetching user data:", error);
      console.error("❌ Error response:", error.response);
      console.error("❌ Error data:", error.response?.data);
      toast.error("ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
    } finally {
      setLoadingData(false);
    }
  };

  // โหลดข้อมูลเมื่อ component mount
  useEffect(() => {
    fetchFullUserData();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("รูปภาพต้องมีขนาดไม่เกิน 2MB");
        return;
      }
      setProfileImage(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // เตรียมข้อมูลที่จะส่ง (เฉพาะที่มีการเปลี่ยนแปลง)
      const updatedData = {};

      if (data.first_name !== fullUserData?.first_name)
        updatedData.first_name = data.first_name;
      if (data.last_name !== fullUserData?.last_name)
        updatedData.last_name = data.last_name;
      if (data.first_name_en !== fullUserData?.first_name_en)
        updatedData.first_name_en = data.first_name_en;
      if (data.last_name_en !== fullUserData?.last_name_en)
        updatedData.last_name_en = data.last_name_en;
      if (data.phone !== fullUserData?.phone) updatedData.phone = data.phone;
      if (data.citizen_id !== fullUserData?.citizen_id)
        updatedData.citizen_id = data.citizen_id;
      if (data.birthdate !== fullUserData?.birthdate)
        updatedData.birthdate = data.birthdate;
      if (data.gender !== fullUserData?.gender)
        updatedData.gender = data.gender;
      if (data.address !== fullUserData?.address)
        updatedData.address = data.address;

      console.log("📝 Updated data:", updatedData);

      // ถ้ามีข้อมูลที่เปลี่ยนแปลง
      if (Object.keys(updatedData).length > 0) {
        const response = await api.post("/", {
          endpoint: "update-profile",
          ...updatedData,
        });

        console.log("📡 Update response:", response.data);

        if (response.data?.status === "success") {
          toast.success("อัปเดตข้อมูลสำเร็จ");
        } else {
          throw new Error(response.data?.message || "อัปเดตข้อมูลล้มเหลว");
        }
      } else {
        console.log("📝 No data changes");
      }

      // อัปโหลดรูปภาพถ้ามีการเปลี่ยนแปลง
      if (profileImage) {
        console.log("📸 Uploading profile image...");

        const formData = new FormData();
        formData.append("profile_image", profileImage);

        const uploadResponse = await fetch(
          "https://www.lifelong.sskru.ac.th/backend/api/update-profile-image.php",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
            body: formData,
          },
        );

        if (!uploadResponse.ok) {
          const errorData = await uploadResponse.json();
          throw new Error(errorData.message || "อัปโหลดรูปภาพล้มเหลว");
        }

        const uploadResult = await uploadResponse.json();
        console.log("📸 Upload success:", uploadResult);

        // อัปเดตรูปภาพใน state ทันที
        if (uploadResult.image_url) {
          setPreviewImage(
            `https://www.lifelong.sskru.ac.th/backend/${uploadResult.image_url}`,
          );
        }

        toast.success("อัปโหลดรูปภาพสำเร็จ");
      }

      // รีเฟรชข้อมูล
      await fetchFullUserData();
      if (refreshUser) await refreshUser();

      setIsEditing(false);
    } catch (error) {
      console.error("❌ Error updating profile:", error);
      toast.error(error.message || "อัปเดตโปรไฟล์ล้มเหลว");
    } finally {
      setLoading(false);
    }
  };

  const getGenderText = (gender) => {
    const genders = {
      male: "ชาย",
      female: "หญิง",
      other: "อื่นๆ",
    };
    return genders[gender] || "-";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (e) {
      return dateString;
    }
  };

  // ใช้ fullUserData ถ้ามี ถ้าไม่มีใช้ user จาก context
  const displayData = fullUserData || user || {};

  // ในส่วน return

  if (loadingData) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-amber-200 border-t-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-500">กำลังโหลดข้อมูล...</p>
          <button
            onClick={fetchFullUserData}
            className="mt-4 bg-amber-500 text-white px-4 py-2 rounded-lg"
          >
            ลองใหม่
          </button>
        </div>
      </div>
    );
  }

  if (!fullUserData && !loadingData) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center bg-white p-8 rounded-xl shadow-md">
          <UserCircleIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            ไม่สามารถโหลดข้อมูล
          </h2>
          <p className="text-gray-500 mb-6">กรุณาลองใหม่อีกครั้ง</p>
          <button
            onClick={fetchFullUserData}
            className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            ลองใหม่
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header with back button */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-amber-600 transition"
        >
          <ArrowLeftIcon className="h-5 w-5 mr-2" />
          กลับ
        </button>
        <h1 className="text-2xl font-bold text-gray-800">โปรไฟล์ของฉัน</h1>
        <div className="w-20"></div> {/* Spacer */}
      </div>

      {/* Profile Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-md p-8 border border-amber-100 mb-6"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Profile Image */}
          <div className="relative group">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-amber-200 bg-amber-50">
              {previewImage ? (
                <img
                  src={previewImage || "/default-avatar.png"}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = "/default-avatar.png";
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <UserCircleIcon className="w-20 h-20 text-amber-300" />
                </div>
              )}
            </div>
            {isEditing && (
              <label className="absolute bottom-0 right-0 bg-amber-600 rounded-full p-2 cursor-pointer hover:bg-amber-700 transition shadow-lg">
                <CameraIcon className="h-4 w-4 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* User Info */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-800">
              {displayData.first_name} {displayData.last_name}
            </h2>
            <p className="text-gray-500">@{displayData.username}</p>

            <div className="flex items-center mt-2 space-x-2">
              <ShieldCheckIcon className="h-5 w-5 text-green-500" />
              <span className="text-sm text-gray-600">
                {displayData.role === "super_admin" && "ผู้ดูแลระบบ"}
                {displayData.role === "staff" && "เจ้าหน้าที่"}
                {displayData.role === "learner" && "ผู้เรียน"}
              </span>
              <CheckBadgeIcon className="h-5 w-5 text-blue-500 ml-2" />
              <span className="text-sm text-gray-600">
                สถานะ: {displayData.status === "active" ? "ปกติ" : "ถูกระงับ"}
              </span>
            </div>
          </div>

          {/* Edit Button */}
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg flex items-center transition shadow-md"
            >
              <PencilIcon className="h-5 w-5 mr-2" />
              แก้ไขโปรไฟล์
            </button>
          )}
        </div>
      </motion.div>

      {/* Profile Details */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-md p-8 border border-amber-100"
      >
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <UserCircleIcon className="h-6 w-6 text-amber-600 mr-2" />
          ข้อมูลส่วนตัว
        </h2>

        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* ภาษาไทย */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ภาษาไทย
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ชื่อ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("first_name", { required: "กรุณากรอกชื่อ" })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  {errors.first_name && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.first_name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    นามสกุล <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    {...register("last_name", { required: "กรุณากรอกนามสกุล" })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  {errors.last_name && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.last_name.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ภาษาอังกฤษ */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ภาษาอังกฤษ
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    {...register("first_name_en")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    {...register("last_name_en")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* ข้อมูลติดต่อ */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ข้อมูลติดต่อ
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    อีเมล
                  </label>
                  <div className="relative">
                    <EnvelopeIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="email"
                      {...register("email")}
                      disabled
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เบอร์โทรศัพท์
                  </label>
                  <div className="relative">
                    <PhoneIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      {...register("phone", {
                        pattern: {
                          value: /^[0-9]{10}$/,
                          message: "เบอร์โทรศัพท์ต้องเป็นตัวเลข 10 หลัก",
                        },
                      })}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ข้อมูลส่วนตัวเพิ่มเติม */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ข้อมูลส่วนตัว
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เลขบัตรประชาชน
                  </label>
                  <div className="relative">
                    <IdentificationIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      {...register("citizen_id")}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    วันเกิด
                  </label>
                  <div className="relative">
                    <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="date"
                      {...register("birthdate")}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    เพศ
                  </label>
                  <select
                    {...register("gender")}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="">เลือกเพศ</option>
                    <option value="male">ชาย</option>
                    <option value="female">หญิง</option>
                    <option value="other">อื่นๆ</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ที่อยู่
                  </label>
                  <div className="relative">
                    <MapPinIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <textarea
                      {...register("address")}
                      rows="3"
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Buttons */}
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  reset();
                  if (fullUserData?.profile_image) {
                    setPreviewImage(
                      `https://www.lifelong.sskru.ac.th/${fullUserData.profile_image}`,
                    );
                  } else {
                    setPreviewImage(null);
                  }
                  setProfileImage(null);
                }}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg disabled:opacity-50 transition flex items-center"
              >
                {loading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    กำลังบันทึก...
                  </>
                ) : (
                  "บันทึกข้อมูล"
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            {/* ภาษาไทย */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ภาษาไทย
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">ชื่อ</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.first_name || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">นามสกุล</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.last_name || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* ภาษาอังกฤษ */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ภาษาอังกฤษ
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">First Name</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.first_name_en || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Last Name</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.last_name_en || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* ข้อมูลติดต่อ */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ข้อมูลติดต่อ
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">อีเมล</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.email || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">เบอร์โทรศัพท์</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.phone || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* ข้อมูลส่วนตัวเพิ่มเติม */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ข้อมูลส่วนตัว
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">เลขบัตรประชาชน</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.citizen_id || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">วันเกิด</p>
                  <p className="text-gray-800 font-medium">
                    {formatDate(displayData.birthdate)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">เพศ</p>
                  <p className="text-gray-800 font-medium">
                    {getGenderText(displayData.gender)}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-sm text-gray-500">ที่อยู่</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.address || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* ข้อมูลระบบ */}
            <div>
              <h3 className="text-lg font-medium text-gray-700 mb-4">
                ข้อมูลระบบ
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">ชื่อผู้ใช้</p>
                  <p className="text-gray-800 font-medium">
                    @{displayData.username}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">บทบาท</p>
                  <p className="text-gray-800 font-medium">
                    {displayData.role === "super_admin" && "ผู้ดูแลระบบ"}
                    {displayData.role === "staff" && "เจ้าหน้าที่"}
                    {displayData.role === "learner" && "ผู้เรียน"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">วันที่สมัคร</p>
                  <p className="text-gray-800 font-medium">
                    {formatDate(displayData.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">เข้าใช้ล่าสุด</p>
                  <p className="text-gray-800 font-medium">
                    {formatDate(displayData.last_login)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Security Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-md p-8 border border-amber-100 mt-6"
      >
        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <ShieldCheckIcon className="h-6 w-6 text-amber-600 mr-2" />
          ความปลอดภัยของบัญชี
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center">
              <ShieldCheckIcon className="h-6 w-6 text-green-500 mr-3" />
              <div>
                <p className="font-medium text-gray-800">รหัสผ่าน</p>
                <p className="text-sm text-gray-500">••••••••</p>
              </div>
            </div>
            <Link
              to="/user/change-password"
              className="text-amber-600 hover:text-amber-700 text-sm font-medium"
            >
              เปลี่ยนรหัสผ่าน
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

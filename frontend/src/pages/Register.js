// frontend/src/pages/Register.js
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  EyeIcon,
  EyeSlashIcon,
  AcademicCapIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Register() {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm();

  const [loading, setLoading] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showPDPA, setShowPDPA] = useState(false);

  const consentChecked = watch("consent", false);

  // =============================
  // ตรวจเลขบัตรประชาชน
  // =============================
  const validateThaiID = (id) => {
    if (!/^\d{13}$/.test(id)) return false;
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += parseInt(id[i]) * (13 - i);
    }
    const checkDigit = (11 - (sum % 11)) % 10;
    return checkDigit === parseInt(id[12]);
  };

  const formatThaiID = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 13);

    const parts = [
      digits.slice(0, 1),
      digits.slice(1, 5),
      digits.slice(5, 10),
      digits.slice(10, 12),
      digits.slice(12, 13),
    ];

    return parts.filter(Boolean).join("-");
  };
  // =============================
  // ตรวจ Email แบบ Real-time
  // =============================
  const checkEmail = async (email) => {
    if (!email) return;

    setCheckingEmail(true);

    try {
      const response = await api.get("/", {
        params: {
          endpoint: "check-email",
          email: email,
        },
      });

      if (response.data?.exists) {
        setError("email", {
          type: "manual",
          message: "อีเมลนี้ถูกใช้งานแล้ว",
        });
      } else {
        clearErrors("email");
      }
    } catch (err) {
      console.error(err);
    }

    setCheckingEmail(false);
  };

  // =============================
  // Submit
  // =============================
  const onSubmit = async (data) => {
    const cleanCitizenID = data.citizen_id.replace(/-/g, "");

    // ตรวจสอบเลขบัตรประชาชน
    if (!validateThaiID(cleanCitizenID)) {
      setError("citizen_id", {
        type: "manual",
        message: "เลขบัตรประชาชนไม่ถูกต้อง",
      });
      return;
    }

    setLoading(true);

    try {
      // สร้าง username จากอีเมล (ส่วนก่อน @)
      const username = data.email.split("@")[0];

      // เตรียมข้อมูลสำหรับส่งไป API
      const userData = {
        username: username,
        email: data.email,
        password: data.password,
        first_name: data.firstname_th,
        last_name: data.lastname_th,
        first_name_en: data.firstname_en,
        last_name_en: data.lastname_en,
        phone: data.phone,
        citizen_id: cleanCitizenID,
        birthdate: data.birthdate,
        gender: data.gender,
        role: "learner",
        status: "active",
      };

      const response = await api.post("/", {
        endpoint: "register",
        ...userData,
      });

      if (response.data?.status === "success") {
        toast.success("สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ");
        navigate("/login");
      } else {
        toast.error(response.data?.message || "สมัครสมาชิกล้มเหลว");
      }
    } catch (err) {
      console.error(err);
      toast.error(
        err.response?.data?.message || "เกิดข้อผิดพลาดในการสมัครสมาชิก",
      );
    }

    setLoading(false);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-2xl shadow-xl max-w-3xl w-full border border-amber-100"
      >
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-amber-100 p-3 rounded-full">
              <AcademicCapIcon className="h-12 w-12 text-amber-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">ยินดีต้อนรับ</h2>
          <p className="text-gray-500 mt-2">
            เข้าสู่การเป็นสมาชิก SSKRU Lifelong
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* ================= ชื่อไทย ================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="ชื่อ"
              error={errors.firstname_th}
              {...register("firstname_th", {
                required: "กรุณากรอกชื่อ",
              })}
            />
            <Input
              label="นามสกุล"
              error={errors.lastname_th}
              {...register("lastname_th", {
                required: "กรุณากรอกนามสกุล",
              })}
            />
          </div>

          {/* ================= ชื่ออังกฤษ ================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name"
              error={errors.firstname_en}
              {...register("firstname_en", {
                required: "กรุณากรอกชื่อภาษาอังกฤษ",
              })}
            />
            <Input
              label="Last Name"
              error={errors.lastname_en}
              {...register("lastname_en", {
                required: "กรุณากรอกนามสกุลภาษาอังกฤษ",
              })}
            />
          </div>

          {/* ================= บัตร / วันเกิด / เพศ ================= */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="เลขบัตรประชาชน"
              error={errors.citizen_id}
              {...register("citizen_id", {
                required: "กรุณากรอกเลขบัตรประชาชน",
                validate: (value) =>
                  validateThaiID(value.replace(/-/g, "")) ||
                  "เลขบัตรประชาชนไม่ถูกต้อง",
              })}
              onChange={(e) => {
                e.target.value = formatThaiID(e.target.value);
              }}
            />

            <Input
              type="date"
              label="วัน/เดือน/ปีเกิด"
              error={errors.birthdate}
              {...register("birthdate", {
                required: "กรุณาเลือกวันเกิด",
              })}
            />

            <div>
              <label className="block text-sm mb-2">เพศ</label>
              <select
                {...register("gender", {
                  required: "กรุณาเลือกเพศ",
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
              >
                <option value="">เลือกเพศ</option>
                <option value="male">ชาย</option>
                <option value="female">หญิง</option>
                <option value="other">อื่น ๆ</option>
              </select>
              {errors.gender && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.gender.message}
                </p>
              )}
            </div>
          </div>

          {/* ================= โทร / Email / Password ================= */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="เบอร์โทร"
              error={errors.phone}
              {...register("phone", {
                required: "กรุณากรอกเบอร์โทร",
                pattern: {
                  value: /^[0-9]{10}$/,
                  message: "เบอร์โทรต้องเป็นตัวเลข 10 หลัก",
                },
              })}
            />

            <div>
              <Input
                label="Email"
                type="email"
                error={errors.email}
                {...register("email", {
                  required: "กรุณากรอกอีเมล์",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "รูปแบบอีเมลไม่ถูกต้อง",
                  },
                  onBlur: (e) => checkEmail(e.target.value),
                })}
              />
              {checkingEmail && (
                <p className="text-sm text-gray-500 mt-1">กำลังตรวจสอบ...</p>
              )}
            </div>

            <div>
              <label className="block text-sm mb-2">รหัสผ่าน</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password", {
                    required: "กรุณากรอกรหัสผ่าน",
                    minLength: {
                      value: 6,
                      message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
                    },
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-500" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-500" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          {/* ================= PDPA ================= */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              {...register("consent", { required: true })}
              className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
            />
            <label className="text-sm text-gray-700">
              ยินยอมให้จัดเก็บข้อมูลส่วนบุคคล
              <button
                type="button"
                onClick={() => setShowPDPA(true)}
                className="ml-2 text-amber-600 hover:text-amber-700 underline"
              >
                อ่านรายละเอียด
              </button>
            </label>
          </div>

          {errors.consent && (
            <p className="text-red-600 text-sm">กรุณายินยอมก่อนสมัคร</p>
          )}

          {/* ================= SUBMIT ================= */}
          <button
            type="submit"
            disabled={!consentChecked || loading}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white py-3 rounded-lg font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "กำลังสมัคร..." : "สมัครสมาชิก"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            มีบัญชีอยู่แล้ว?{" "}
            <Link
              to="/login"
              className="text-amber-600 hover:text-amber-700 font-medium"
            >
              เข้าสู่ระบบ
            </Link>
          </p>
        </div>
      </motion.div>

      {/* ================= MODAL PDPA ================= */}
      {showPDPA && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white max-w-lg w-full p-6 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold mb-4">
              นโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              มหาวิทยาลัยจะจัดเก็บ ใช้ และเปิดเผยข้อมูลส่วนบุคคล
              เพื่อวัตถุประสงค์ในการให้บริการทางการศึกษา
              และจะไม่เปิดเผยข้อมูลแก่บุคคลภายนอก
              โดยไม่ได้รับความยินยอมจากเจ้าของข้อมูล
            </p>
            <button
              onClick={() => setShowPDPA(false)}
              className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg transition"
            >
              ปิด
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Reusable Input ================= */
const Input = React.forwardRef(
  ({ label, error, type = "text", ...props }, ref) => (
    <div>
      <label className="block text-sm mb-2 text-gray-700">{label}</label>
      <input
        ref={ref}
        type={type}
        {...props}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
      />
      {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
    </div>
  ),
);

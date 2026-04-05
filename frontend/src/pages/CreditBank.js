// frontend/src/pages/CreditBank.js
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AcademicCapIcon,
  ClockIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowRightIcon,
  CalendarIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";

export default function CreditBank() {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [creditData, setCreditData] = useState({
    total_credits: 0,
    active_credits: 0,
    used_credits: 0,
    expired_credits: 0,
    transactions: [],
    courses: [],
  });

  useEffect(() => {
    fetchCreditData();
  }, []);

  const fetchCreditData = async () => {
    try {
      setLoading(true);
      const response = await api.get("/", {
        params: { endpoint: "credit-bank" },
      });

      if (response.data?.status === "success") {
        setCreditData(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching credit data:", error);
      toast.error("ไม่สามารถโหลดข้อมูลคลังหน่วยกิตได้");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const statCards = [
    {
      label: "หน่วยกิตทั้งหมด",
      value: creditData.total_credits,
      icon: AcademicCapIcon,
      color: "purple",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
    {
      label: "หน่วยกิตที่ใช้ได้",
      value: creditData.active_credits,
      icon: CheckCircleIcon,
      color: "green",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      label: "หน่วยกิตที่ใช้แล้ว",
      value: creditData.used_credits,
      icon: DocumentTextIcon,
      color: "blue",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      label: "หน่วยกิตหมดอายุ",
      value: creditData.expired_credits,
      icon: ExclamationCircleIcon,
      color: "red",
      bgColor: "bg-red-50",
      textColor: "text-red-600",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-purple-200 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-purple-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">
            กำลังโหลดข้อมูลคลังหน่วยกิต...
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
        className="bg-gradient-to-br from-purple-600 to-purple-800 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-400 rounded-full filter blur-3xl opacity-30"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-900 rounded-full filter blur-3xl opacity-30"></div>

        <div className="relative">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">คลังหน่วยกิต</h1>
          <p className="text-purple-100 text-lg max-w-2xl">
            สะสมหน่วยกิตจากการเรียนรู้ตลอดชีวิต เพื่อเทียบโอนสู่ระบบการศึกษา
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-500 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-xl`}>
                <stat.icon className={`h-6 w-6 ${stat.textColor}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Credit Transfer Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
      >
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-transparent">
          <h2 className="text-xl font-bold text-gray-800">
            ประวัติการสะสมหน่วยกิต
          </h2>
        </div>

        {creditData.transactions.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {creditData.transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="p-6 hover:bg-purple-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <AcademicCapIcon className="h-6 w-6 text-purple-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">
                      {transaction.course_title}
                    </h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        {formatDate(transaction.earned_date)}
                      </span>
                      <span className="flex items-center">
                        <ClockIcon className="h-4 w-4 mr-1" />
                        หมดอายุ {formatDate(transaction.expiry_date)}
                      </span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 text-right">
                    <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-700">
                      {transaction.credits_earned} หน่วยกิต
                    </span>
                    <span
                      className={`block mt-2 text-xs ${
                        transaction.status === "active"
                          ? "text-green-600"
                          : transaction.status === "used"
                            ? "text-blue-600"
                            : "text-red-600"
                      }`}
                    >
                      {transaction.status === "active" && "ใช้งานได้"}
                      {transaction.status === "used" && "ใช้แล้ว"}
                      {transaction.status === "expired" && "หมดอายุ"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AcademicCapIcon className="h-10 w-10 text-purple-400" />
            </div>
            <p className="text-gray-500 mb-4">ยังไม่มีประวัติการสะสมหน่วยกิต</p>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-medium transition-all"
            >
              เรียนหลักสูตรสะสมหน่วยกิต
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        )}
      </motion.div>

      {/* Credit Bank Courses */}
      {creditData.courses.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
        >
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-transparent">
            <h2 className="text-xl font-bold text-gray-800">
              หลักสูตรที่สะสมหน่วยกิตแล้ว
            </h2>
          </div>
          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-4">
              {creditData.courses.map((course) => (
                <div
                  key={course.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-purple-50 transition-colors"
                >
                  <div>
                    <h3 className="font-medium text-gray-800">
                      {course.title_th}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">{course.code}</p>
                  </div>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                    {course.credits} หน่วยกิต
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Info Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-6 border border-purple-200"
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-purple-200 rounded-xl flex items-center justify-center">
              <SparklesIcon className="h-6 w-6 text-purple-700" />
            </div>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 mb-2">
              เกี่ยวกับคลังหน่วยกิต
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              หน่วยกิตที่สะสมไว้สามารถนำไปเทียบโอนเป็นส่วนหนึ่งของการศึกษาในระบบได้
              โดยหน่วยกิตมีอายุ 2 ปีนับจากวันที่เรียนจบหลักสูตร
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// frontend/src/pages/MyCertificates.js
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  DocumentTextIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  CheckBadgeIcon,
  AcademicCapIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";

export default function MyCertificates() {
  const { user } = useContext(AuthContext);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const response = await api.get("/", {
        params: { endpoint: "my-certificates" },
      });

      if (response.data?.status === "success") {
        setCertificates(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching certificates:", error);
      toast.error("ไม่สามารถโหลดข้อมูลประกาศนียบัตรได้");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const downloadCertificate = async (id) => {
    try {
      const response = await api.get(`/certificates/${id}/download`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `certificate-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success("ดาวน์โหลดประกาศนียบัตรสำเร็จ");
    } catch (error) {
      toast.error("ไม่สามารถดาวน์โหลดประกาศนียบัตรได้");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-amber-200 rounded-full"></div>
            <div className="w-20 h-20 border-4 border-amber-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          </div>
          <p className="mt-4 text-gray-600 font-medium">
            กำลังโหลดข้อมูลประกาศนียบัตร...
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
        className="bg-gradient-to-br from-green-600 to-green-800 text-white rounded-3xl p-8 shadow-2xl"
      >
        <h1 className="text-3xl md:text-4xl font-bold mb-4">ใบประกาศของฉัน</h1>
        <p className="text-green-100 text-lg">รวบรวมใบประกาศที่คุณได้รับ</p>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
            <DocumentTextIcon className="h-8 w-8 text-green-600" />
          </div>
          <div>
            <p className="text-3xl font-bold text-gray-800">
              {certificates.length}
            </p>
            <p className="text-gray-500">ฉบับ</p>
          </div>
        </div>
      </motion.div>

      {/* Certificates Grid */}
      {certificates.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert, index) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all group"
            >
              <div className="h-48 bg-gradient-to-br from-green-400 to-green-600 relative flex items-center justify-center">
                <DocumentTextIcon className="h-20 w-20 text-white opacity-50" />
                <div className="absolute top-4 right-4">
                  <CheckBadgeIcon className="h-8 w-8 text-white" />
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-2">
                  {cert.course_title}
                </h3>

                <p className="text-sm text-gray-500 mb-2">
                  รหัส: {cert.certificate_number}
                </p>

                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <CalendarIcon className="h-4 w-4 mr-1 text-green-500" />
                  ออกเมื่อ {formatDate(cert.issue_date)}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => downloadCertificate(cert.id)}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4" />
                    ดาวน์โหลด
                  </button>
                  <button className="p-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition">
                    <ShareIcon className="h-5 w-5 text-gray-600" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100"
        >
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DocumentTextIcon className="h-10 w-10 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            ยังไม่มีใบประกาศ
          </h3>
          <p className="text-gray-500 mb-6">
            เรียนหลักสูตรให้สำเร็จเพื่อรับใบประกาศ
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-all"
          >
            ดูหลักสูตรทั้งหมด
          </Link>
        </motion.div>
      )}
    </div>
  );
}

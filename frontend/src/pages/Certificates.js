// frontend/src/pages/Certificates.js
import React, { useState, useEffect, useContext } from "react";
import { AuthContext } from "../contexts/AuthContext";
import {
  DocumentTextIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Certificates() {
  const { user } = useContext(AuthContext);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const response = await api.get("/certificates");
      setCertificates(response.data.data);
    } catch (error) {
      toast.error("ไม่สามารถโหลดข้อมูลใบประกาศได้");
    } finally {
      setLoading(false);
    }
  };

  const downloadCertificate = async (certificateId) => {
    try {
      const response = await api.get(
        `/certificates/${certificateId}/download`,
        {
          responseType: "blob",
        },
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `certificate_${certificateId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success("ดาวน์โหลดใบประกาศสำเร็จ");
    } catch (error) {
      toast.error("ไม่สามารถดาวน์โหลดใบประกาศได้");
    }
  };

  const shareCertificate = async (certificateId) => {
    try {
      const response = await api.get(`/certificates/${certificateId}/share`);
      const shareUrl = response.data.url;

      // Copy to clipboard
      await navigator.clipboard.writeText(shareUrl);
      toast.success("คัดลอกลิงก์สำหรับแชร์แล้ว");
    } catch (error) {
      toast.error("ไม่สามารถสร้างลิงก์แชร์ได้");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-2xl p-8">
        <h1 className="text-3xl font-bold mb-4">ใบประกาศนียบัตร</h1>
        <p className="text-green-100 text-lg">
          ใบรับรองการสำเร็จหลักสูตรจากมหาวิทยาลัยราชภัฏศรีสะเกษ
        </p>
      </div>

      {/* Certificate Grid */}
      {certificates.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200 hover:shadow-xl transition"
            >
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 h-32 relative">
                <div className="absolute -bottom-10 left-6">
                  <div className="bg-white p-2 rounded-lg shadow-lg">
                    <DocumentTextIcon className="h-16 w-16 text-primary-600" />
                  </div>
                </div>
              </div>

              <div className="pt-12 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  {cert.course_name}
                </h3>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <p>รหัสประกาศนียบัตร: {cert.certificate_number}</p>
                  <p>
                    ออกให้เมื่อ:{" "}
                    {new Date(cert.issue_date).toLocaleDateString("th-TH")}
                  </p>
                </div>

                <div className="flex items-center mb-4">
                  <CheckBadgeIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-sm text-gray-600">
                    รับรองโดยมหาวิทยาลัย
                  </span>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => downloadCertificate(cert.id)}
                    className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-2 px-4 rounded-lg text-sm font-medium flex items-center justify-center"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                    ดาวน์โหลด
                  </button>
                  <button
                    onClick={() => shareCertificate(cert.id)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg"
                  >
                    <ShareIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <DocumentTextIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            ยังไม่มีใบประกาศนียบัตร
          </h3>
          <p className="text-gray-500 mb-6">
            ลงทะเบียนเรียนและทำให้สำเร็จเพื่อรับใบประกาศนียบัตร
          </p>
          <a
            href="/courses"
            className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            ดูหลักสูตรทั้งหมด
          </a>
        </div>
      )}

      {/* Verification Info */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h3 className="text-lg font-bold text-blue-800 mb-2">
          การตรวจสอบใบประกาศนียบัตร
        </h3>
        <p className="text-blue-600 text-sm">
          ใบประกาศนียบัตรทุกใบสามารถตรวจสอบความถูกต้องได้ที่
          https://verify.sskru.ac.th หรือสแกน QR Code บนใบประกาศนียบัตร
        </p>
      </div>
    </div>
  );
}

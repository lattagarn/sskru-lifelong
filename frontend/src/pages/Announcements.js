// frontend/src/pages/Announcements.js
import React, { useState, useEffect } from "react";
import { MegaphoneIcon, CalendarIcon } from "@heroicons/react/24/outline";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await api.get("/announcements");
      setAnnouncements(response.data.data);
    } catch (error) {
      toast.error("ไม่สามารถโหลดข้อมูลประกาศได้");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-2xl p-8">
        <h1 className="text-3xl font-bold mb-4">ประกาศและข่าวสาร</h1>
        <p className="text-amber-100 text-lg">
          ติดตามข่าวสารและประกาศสำคัญจากมหาวิทยาลัย
        </p>
      </div>

      {/* Announcements List */}
      {announcements.length > 0 ? (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <div
              key={announcement.id}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition border border-gray-100"
            >
              <div className="flex items-start">
                <div className="bg-amber-100 p-3 rounded-lg mr-4">
                  <MegaphoneIcon className="h-6 w-6 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    {announcement.title_th}
                  </h3>
                  <p className="text-gray-600 mb-4 whitespace-pre-line">
                    {announcement.content}
                  </p>
                  <div className="flex items-center text-sm text-gray-500">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    <span>
                      {new Date(announcement.published_at).toLocaleDateString(
                        "th-TH",
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <MegaphoneIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            ยังไม่มีประกาศ
          </h3>
          <p className="text-gray-500">ติดตามประกาศและข่าวสารได้เร็วๆ นี้</p>
        </div>
      )}
    </div>
  );
}

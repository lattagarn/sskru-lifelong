// frontend/src/components/ExternalCourseCard.js
import React, { useState } from "react";
// เปลี่ยนจาก Link เป็น a (anchor) เพราะเป็นลิงก์ภายนอก
// import { Link } from "react-router-dom";
import {
  AcademicCapIcon,
  ClockIcon,
  UserGroupIcon,
  StarIcon,
  EyeIcon,
  UserIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";

export default function ExternalCourseCard({ course }) {
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  // สร้าง URL ไปยังหน้าองค์ความรู้จริง
  const knowledgeUrl = `https://asc.sskru.ac.th/knowledge/${course.id}`;

  // แสดงดาวตามคะแนน
  const renderRating = () => {
    const rating = course.rating || 0;
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating - fullStars >= 0.5;

    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return (
              <StarIconSolid key={i} className="h-3 w-3 text-yellow-400" />
            );
          } else if (i === fullStars && hasHalfStar) {
            return (
              <div key={i} className="relative">
                <StarIconSolid className="h-3 w-3 text-yellow-400 opacity-50" />
                <StarIconSolid className="h-3 w-3 text-yellow-400 absolute top-0 left-0 clip-half" />
              </div>
            );
          } else {
            return <StarIcon key={i} className="h-3 w-3 text-gray-300" />;
          }
        })}
        <span className="ml-1 text-xs text-gray-600">
          {rating.toFixed(1)} ({course.rating_count || 0})
        </span>
      </div>
    );
  };

  // แสดงวันที่แบบย่อ
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    // เปลี่ยนจาก Link เป็น a (เปิดในแท็บใหม่)
    <a
      href={knowledgeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="flex-none w-72 bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-amber-100 group cursor-pointer"
    >
      <div className="h-40 bg-gradient-to-br from-amber-400 to-amber-600 relative">
        {!imageError && course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-amber-500">
            <AcademicCapIcon className="h-16 w-16 text-white opacity-70" />
          </div>
        )}

        <span className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
          ฟรี
        </span>

        <div className="absolute bottom-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded-full flex items-center">
          <EyeIcon className="h-3 w-3 mr-1" />
          {course.views?.toLocaleString() || 0}
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-800 mb-1 line-clamp-2 group-hover:text-amber-600 transition min-h-[3rem]">
          {course.title || "ไม่มีชื่อหลักสูตร"}
        </h3>

        {/* ผู้เขียน */}
        {course.author && (
          <div className="flex items-center text-xs text-gray-500 mb-1">
            <UserIcon className="h-3 w-3 mr-1 text-amber-500" />
            {course.author}
          </div>
        )}

        {/* วันที่เผยแพร่ */}
        {course.publish_date && (
          <div className="flex items-center text-xs text-gray-500 mb-2">
            <CalendarIcon className="h-3 w-3 mr-1 text-amber-500" />
            {formatDate(course.publish_date)}
          </div>
        )}

        {/* แสดงคะแนน */}
        <div className="mb-2">{renderRating()}</div>

        <p className="text-sm text-gray-500 mb-3 line-clamp-2">
          {course.description || "ไม่มีรายละเอียด"}
        </p>

        {/* ข้อมูลเพิ่มเติม (อาจไม่จำเป็น) */}
        {/* <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
          <span className="flex items-center">
            <ClockIcon className="h-4 w-4 mr-1 text-amber-500" />
            {course.duration || "N/A"} ชม.
          </span>
          <span className="flex items-center">
            <UserGroupIcon className="h-4 w-4 mr-1 text-amber-500" />
            {course.students || 0} คน
          </span>
        </div> */}
      </div>
    </a>
  );
}

// เพิ่ม CSS สำหรับครึ่งดาว
const style = document.createElement("style");
style.textContent = `
  .clip-half {
    clip-path: inset(0 50% 0 0);
  }
`;
document.head.appendChild(style);

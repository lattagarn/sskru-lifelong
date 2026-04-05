import React from "react";
import { Link } from "react-router-dom";
import {
  AcademicCapIcon,
  CalendarDaysIcon,
  BanknotesIcon,
  ComputerDesktopIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";

export default function CourseCard({ course }) {
  // ----------------------------
  // Safe Data Handling (รองรับทั้ง Home และ Courses)
  // ----------------------------
  const title = course.title_th || course.title || "ไม่มีชื่อหลักสูตร";
  const description = course.description || "ไม่มีรายละเอียด";
  const price =
    course.price !== undefined
      ? course.price
      : course.raw_price !== undefined
        ? course.raw_price
        : 0;

  const imageSrc = course.thumbnail
    ? `/assets/course/${course.thumbnail}`
    : course.image
      ? course.image
      : null;

  const courseType = course.course_type || "unknown";
  const learningFormat = course.learning_format || null;

  // ----------------------------
  // Helpers
  // ----------------------------
  const getCourseTypeText = (type) => {
    const types = {
      knowledge: "เพิ่มพูนความรู้",
      competency: "รับรองสมรรถนะ",
      credit_bank: "สะสมหน่วยกิต",
      competency_credit_bank: "รับรองสมรรถนะ / สะสมหน่วยกิต",
    };
    return types[type] || type;
  };

  const getCourseTypeBadge = (type) => {
    const baseStyle =
      "inline-block text-xs px-3 py-1 rounded-full font-semibold";

    switch (type) {
      case "knowledge":
        return `${baseStyle} bg-blue-100 text-blue-700`;

      case "competency":
        return `${baseStyle} bg-emerald-100 text-emerald-700`;

      case "credit_bank":
        return `${baseStyle} bg-purple-100 text-purple-700`;

      case "competency_credit_bank":
        return `${baseStyle} bg-indigo-100 text-indigo-700`;

      default:
        return `${baseStyle} bg-gray-100 text-gray-600`;
    }
  };

  const getLearningFormatBadge = (format) => {
    if (!format) return null;

    const baseStyle =
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700";

    switch (format) {
      case "online":
        return (
          <span className={baseStyle}>
            <ComputerDesktopIcon className="h-4 w-4" />
            เรียนออนไลน์
          </span>
        );

      case "onsite":
        return (
          <span className={baseStyle}>
            <BuildingOfficeIcon className="h-4 w-4" />
            เรียนในสถานศึกษา
          </span>
        );

      case "hybrid":
        return (
          <span className={baseStyle}>
            <GlobeAltIcon className="h-4 w-4" />
            เรียนแบบผสมผสาน
          </span>
        );

      default:
        return <span className={baseStyle}>ไม่ระบุรูปแบบ</span>;
    }
  };

  const formatEnrollDate = (dateString) => {
    if (!dateString) return null;

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;

    return date.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === "0000-00-00") return null;

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;

    return date.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const start = formatDate(course.start_date);
  const end = formatDate(course.end_date);

  let enrollText = "เปิดรับสมัครเร็วๆ นี้";

  if (start && end) {
    enrollText = `รับสมัคร ${start} - ${end}`;
  } else if (start) {
    enrollText = `เริ่มรับสมัคร ${start}`;
  } else if (end) {
    enrollText = `รับสมัครถึง ${end}`;
  }

  // ----------------------------
  // Render
  // ----------------------------
  return (
    <Link
      to={`/courses/${course.id}`}
      className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden group flex flex-col"
    >
      {/* Image Section */}
      <div className="h-[230px] overflow-hidden relative">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={title}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23FFB300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Prompt, sans-serif' font-size='24' fill='white'%3ESSKRU%3C/text%3E%3C/svg%3E";
            }}
          />
        ) : (
          <div className="w-full h-full bg-amber-500 flex items-center justify-center">
            <AcademicCapIcon className="h-20 w-20 text-white opacity-70" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="space-y-4">
          {/* Course Type */}
          <span className={getCourseTypeBadge(courseType)}>
            {getCourseTypeText(courseType)}
          </span>

          {/* Title */}
          <h3 className="text-lg font-bold text-gray-800 leading-snug group-hover:text-amber-600 transition">
            {title}
          </h3>

          {/* Description */}
          <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">
            {description}
          </p>

          {/* Enrollment Date */}
          <div className="flex items-start gap-2 text-sm font-semibold text-green-600">
            <CalendarDaysIcon className="h-4 w-4 mt-0.5" />
            <span>{enrollText}</span>
          </div>

          {/* Price */}
          {price > 0 ? (
            <div className="flex items-center gap-2 text-base font-semibold text-blue-600">
              <BanknotesIcon className="h-4 w-4" />
              ราคา {parseInt(price).toLocaleString()} บาท
            </div>
          ) : (
            <div className="flex items-center gap-2 text-base font-semibold text-blue-600">
              <BanknotesIcon className="h-4 w-4" />
              ไม่มีค่าใช้จ่าย
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="mt-auto pt-5 border-t border-gray-200 text-center">
          {getLearningFormatBadge(learningFormat)}
        </div>
      </div>
    </Link>
  );
}

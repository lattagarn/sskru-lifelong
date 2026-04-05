// frontend/src/pages/Home.js
import React, { useState, useEffect, useContext, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AcademicCapIcon,
  ChartBarIcon,
  DocumentTextIcon,
  SparklesIcon,
  ArrowRightIcon,
  ClockIcon,
  UserGroupIcon,
  TrophyIcon,
  ComputerDesktopIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
  BanknotesIcon,
  CalendarDaysIcon,
  BookOpenIcon,
  BeakerIcon,
  BriefcaseIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

import api from "../services/api";
import toast from "react-hot-toast";
import CourseCard from "../components/CourseCard";
import ExternalCourseCard from "../components/ExternalCourseCard";
import { AuthContext } from "../contexts/AuthContext";

export default function Home() {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [featuredCourses, setFeaturedCourses] = useState([]);
  const [courseStats, setCourseStats] = useState({
    total: 0,
    knowledge: 0,
    competency: 0,
    credit_bank: 0,
    competency_credit_bank: 0,
  });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // State สำหรับ external courses
  const [externalCourses, setExternalCourses] = useState([]);
  const [externalLoading, setExternalLoading] = useState(false);
  const [externalError, setExternalError] = useState(null);
  const [externalScrollPosition, setExternalScrollPosition] = useState(0);
  const [externalShowLeftArrow, setExternalShowLeftArrow] = useState(false);
  const [externalShowRightArrow, setExternalShowRightArrow] = useState(true);
  const externalContainerRef = useRef(null);

  const courseTypes = [
    {
      id: "knowledge",
      title: "หลักสูตรเพิ่มพูนความรู้",
      description: "พัฒนาทักษะและความรู้ใหม่",
      icon: AcademicCapIcon,
      color: "from-blue-500 to-blue-600",
      features: ["เรียนออนไลน์", "ใบประกาศนียบัตร", "เพิ่มพูนความรู้"],
      filterValue: "knowledge",
      statKey: "knowledge",
    },
    {
      id: "competency",
      title: "หลักสูตรรับรองสมรรถนะ",
      description: "รับรองความสามารถด้วยมาตรฐานวิชาชีพ",
      icon: ChartBarIcon,
      color: "from-green-500 to-green-600",
      features: ["ทดสอบสมรรถนะ", "รับรองมาตรฐาน", "เพิ่มโอกาสทางอาชีพ"],
      filterValue: "competency",
      statKey: "competency",
    },
    {
      id: "credit_bank",
      title: "หลักสูตรสะสมหน่วยกิต",
      description: "สะสมหน่วยกิตเพื่อเทียบโอนสู่ระบบการศึกษา",
      icon: DocumentTextIcon,
      color: "from-purple-500 to-purple-600",
      features: ["สะสมหน่วยกิต", "เทียบโอนได้", "เรียนต่อเนื่อง"],
      filterValue: "credit_bank",
      statKey: "credit_bank",
    },
  ];

  useEffect(() => {
    fetchData();
    fetchExternalCourses();
  }, []);

  // ตรวจสอบ arrow visibility หลังโหลดข้อมูล
  useEffect(() => {
    if (externalCourses.length > 0 && externalContainerRef.current) {
      setTimeout(() => {
        updateArrowVisibility(externalContainerRef.current);
      }, 100);
    }
  }, [externalCourses]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setApiError(null);

      // ดึงข้อมูลหลักสูตรแนะนำ
      const coursesResponse = await api.get("/", {
        params: {
          endpoint: "featured-courses",
          limit: 4,
        },
      });

      console.log("📡 Featured courses response:", coursesResponse.data);

      if (coursesResponse.data?.status === "success") {
        if (coursesResponse.data.data && coursesResponse.data.data.length > 0) {
          setFeaturedCourses(coursesResponse.data.data);
        }
      }

      // ดึงข้อมูลสถิติหลักสูตรแยกตามประเภท
      try {
        const statsResponse = await api.get("/", {
          params: {
            endpoint: "course-stats",
          },
        });

        console.log("📡 Course stats response:", statsResponse.data);

        if (statsResponse.data?.status === "success") {
          setCourseStats({
            total: statsResponse.data.total || 0,
            knowledge: statsResponse.data.knowledge || 0,
            competency: statsResponse.data.competency || 0,
            credit_bank: statsResponse.data.credit_bank || 0,
            competency_credit_bank:
              statsResponse.data.competency_credit_bank || 0,
          });
        }
      } catch (statsError) {
        console.warn("⚠️ Course stats endpoint not available, using fallback");
        setCourseStats({
          total: 24,
          knowledge: 8,
          competency: 7,
          credit_bank: 5,
          competency_credit_bank: 4,
        });
      }
    } catch (error) {
      console.error("❌ Error fetching data:", error);
      setApiError(error.message);
      toast.error("ไม่สามารถโหลดข้อมูลได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  const fetchExternalCourses = async () => {
    try {
      setExternalLoading(true);
      setExternalError(null);

      const response = await api.get("/", {
        params: {
          endpoint: "external-courses",
        },
      });

      console.log("📡 External courses response:", response.data);

      if (response.data?.status === "success") {
        setExternalCourses(response.data.data);
      } else {
        setExternalError("ไม่สามารถโหลดข้อมูลได้");
      }
    } catch (error) {
      console.error("❌ Error fetching external courses:", error);
      setExternalError(error.message);
      // ไม่ต้อง setExternalCourses เลย จะได้ไม่แสดง Section
    } finally {
      setExternalLoading(false);
    }
  };

  const getCourseTypeText = (type) => {
    const types = {
      knowledge: "เพิ่มพูนความรู้",
      competency: "รับรองสมรรถนะ",
      credit_bank: "สะสมหน่วยกิต",
      competency_credit_bank: "รับรองสมรรถนะ/สะสมหน่วยกิต",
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
        return `${baseStyle} bg-orange-100 text-orange-700`;

      default:
        return `${baseStyle} bg-gray-100 text-gray-600`;
    }
  };

  const getLearningFormatText = (format) => {
    const formats = {
      online: "เรียนออนไลน์",
      onsite: "เรียนในสถานศึกษา",
      hybrid: "เรียนแบบผสมผสาน",
    };
    return formats[format] || "ไม่ระบุรูปแบบ";
  };

  const getLearningFormatBadge = (format) => {
    const baseStyle =
      "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700";

    switch (format) {
      case "เรียนออนไลน์":
        return (
          <span className={baseStyle}>
            <ComputerDesktopIcon className="h-4 w-4" />
            เรียนออนไลน์
          </span>
        );

      case "เรียนในสถานศึกษา":
        return (
          <span className={baseStyle}>
            <BuildingOfficeIcon className="h-4 w-4" />
            เรียนในสถานศึกษา
          </span>
        );

      case "เรียนแบบผสมผสาน":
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

  const formatEnrollDate = (course) => {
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
    const enrollEnd = formatDate(course.enrollment_end_date);

    if (start && end) {
      return `รับสมัคร ${start} - ${end}`;
    }

    if (start) {
      return `เริ่มรับสมัคร ${start}`;
    }

    if (end) {
      return `รับสมัครถึง ${end}`;
    }

    if (enrollEnd) {
      return `รับสมัครถึง ${enrollEnd}`;
    }

    return "เปิดรับสมัครตลอดปี";
  };

  // ฟังก์ชันจัดการ scroll
  const handleExternalScroll = (direction) => {
    const container = externalContainerRef.current;
    if (container) {
      const scrollAmount = 400;
      const newPosition =
        direction === "left"
          ? externalScrollPosition - scrollAmount
          : externalScrollPosition + scrollAmount;

      container.scrollTo({
        left: newPosition,
        behavior: "smooth",
      });

      setExternalScrollPosition(newPosition);
      updateArrowVisibility(container);
    }
  };

  const handleExternalScrollEvent = () => {
    const container = externalContainerRef.current;
    if (container) {
      setExternalScrollPosition(container.scrollLeft);
      updateArrowVisibility(container);
    }
  };

  const updateArrowVisibility = (container) => {
    if (container) {
      setExternalShowLeftArrow(container.scrollLeft > 10);
      setExternalShowRightArrow(
        container.scrollLeft <
          container.scrollWidth - container.clientWidth - 10,
      );
    }
  };

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-amber-50 to-white py-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-amber-200 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-amber-300 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center bg-amber-100 text-amber-800 rounded-full px-4 py-1 mb-6">
              <SparklesIcon className="h-4 w-4 mr-2" />
              <span>เรียนรู้ตลอดชีวิต กับมหาวิทยาลัยราชภัฏศรีสะเกษ</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6 leading-tight">
              พัฒนาตนเอง
              <span className="text-amber-500 block">
                สู่ความสำเร็จที่ยั่งยืน
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              เปิดโอกาสการเรียนรู้สำหรับทุกคน ทุกวัย ทุกอาชีพ
              <br />
              ด้วยหลักสูตรที่ตอบโจทย์ความต้องการ
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/courses"
                className="group bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                ค้นหาหลักสูตร
                <ArrowRightIcon className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* ปุ่มสมัครสมาชิก / ไปแดชบอร์ด */}
              {isAuthenticated ? (
                <Link
                  to="/user/dashboard"
                  className="border-2 border-amber-500 text-amber-600 hover:bg-amber-50 px-8 py-4 rounded-lg text-lg font-semibold transition"
                >
                  ไปแดชบอร์ด
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="border-2 border-amber-500 text-amber-600 hover:bg-amber-50 px-8 py-4 rounded-lg text-lg font-semibold transition"
                >
                  สมัครสมาชิก
                </Link>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section - แสดงจำนวนหลักสูตรตามประเภท */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-xl transition border border-amber-100"
          >
            <BookOpenIcon className="h-10 w-10 text-amber-500 mx-auto mb-3" />
            <div className="text-3xl font-bold text-gray-800">
              {courseStats.total}
            </div>
            <div className="text-sm text-gray-500">หลักสูตรทั้งหมด</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-xl transition border border-amber-100"
          >
            <AcademicCapIcon className="h-10 w-10 text-blue-500 mx-auto mb-3" />
            <div className="text-3xl font-bold text-gray-800">
              {courseStats.knowledge}
            </div>
            <div className="text-sm text-gray-500">เพิ่มพูนความรู้</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-xl transition border border-amber-100"
          >
            <ChartBarIcon className="h-10 w-10 text-green-500 mx-auto mb-3" />
            <div className="text-3xl font-bold text-gray-800">
              {courseStats.competency}
            </div>
            <div className="text-sm text-gray-500">รับรองสมรรถนะ</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-xl transition border border-amber-100"
          >
            <DocumentTextIcon className="h-10 w-10 text-purple-500 mx-auto mb-3" />
            <div className="text-3xl font-bold text-gray-800">
              {courseStats.credit_bank + courseStats.competency_credit_bank}
            </div>
            <div className="text-sm text-gray-500">สะสมหน่วยกิต</div>
          </motion.div>
        </div>
      </section>

      {/* Course Types Section */}
      <section className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            หลักสูตรของเรา
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            เลือกหลักสูตรที่เหมาะกับเป้าหมายการเรียนรู้ของคุณ
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {courseTypes.map((type, index) => (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl shadow-lg overflow-hidden border border-amber-100 hover:shadow-2xl transition-all group"
            >
              <div className={`bg-gradient-to-r ${type.color} p-6 relative`}>
                <type.icon className="h-16 w-16 text-white mx-auto" />
                <span className="absolute top-4 right-4 bg-white/20 text-white px-3 py-1 rounded-full text-sm font-medium">
                  {courseStats[type.statKey]} หลักสูตร
                </span>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-amber-600 transition">
                  {type.title}
                </h3>
                <p className="text-gray-600 mb-4">{type.description}</p>

                <ul className="space-y-2 mb-6">
                  {type.features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-center text-sm text-gray-500"
                    >
                      <SparklesIcon className="h-4 w-4 text-amber-500 mr-2" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/courses?type=${type.filterValue}`}
                  className="inline-flex items-center text-amber-600 hover:text-amber-700 font-medium group/link"
                >
                  ดูหลักสูตร
                  <ArrowRightIcon className="h-4 w-4 ml-1 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="bg-[#f3ebdb] py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-3">
              หลักสูตรแนะนำ
            </h2>
            <p className="text-gray-600 text-lg">
              หลักสูตรยอดนิยมที่ผู้เรียนให้ความสนใจ
            </p>
          </div>

          {featuredCourses.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
              {featuredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-xl shadow">
              <AcademicCapIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">ไม่มีข้อมูลหลักสูตรแนะนำ</p>
              {apiError && (
                <p className="text-sm text-red-500 mt-2">Error: {apiError}</p>
              )}
            </div>
          )}

          <div className="text-center mt-16">
            <Link
              to="/courses"
              className="inline-flex items-center bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 rounded-lg font-semibold transition shadow-lg"
            >
              ดูหลักสูตรทั้งหมด
              <ArrowRightIcon className="h-5 w-5 ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* {!externalError && externalCourses.length > 0 && (
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                คลังปัญญา
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                องค์ความรู้ที่เกิดจากในการพัฒนาท้องถิ่น
              </p>
            </div>

            {externalLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-200 border-t-amber-600"></div>
              </div>
            ) : (
              <div className="relative">
                {externalShowLeftArrow && (
                  <button onClick={() => handleExternalScroll("left")}>
                    <ChevronLeftIcon />
                  </button>
                )}

                {externalShowRightArrow && (
                  <button onClick={() => handleExternalScroll("right")}>
                    <ChevronRightIcon />
                  </button>
                )}

                <div
                  ref={externalContainerRef}
                  className="flex overflow-x-auto space-x-6 pb-4 scrollbar-hide"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                  onScroll={handleExternalScrollEvent}
                >
                  {externalCourses.map((course) => (
                    <ExternalCourseCard key={course.id} course={course} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}*/}

      {/* Why Choose Us */}
      <section className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
              ทำไมต้องเลือก
              <span className="text-amber-500 block mt-2">SSKRU Lifelong?</span>
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              เรามุ่งมั่นพัฒนาระบบการเรียนรู้ที่ตอบโจทย์ทุกความต้องการ
              ด้วยเทคโนโลยีที่ทันสมัยและมาตรฐานการศึกษา
            </p>

            <div className="space-y-4">
              {[
                "หลักสูตรที่ออกแบบโดยผู้เชี่ยวชาญ",
                "เรียนรู้ได้ทุกที่ทุกเวลา",
                "ได้รับใบประกาศนียบัตรรับรอง",
                "ระบบคลังหน่วยกิตเพื่อเทียบโอน",
                "ชุมชนผู้เรียนขนาดใหญ่",
              ].map((item, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="bg-amber-100 rounded-full p-1">
                    <SparklesIcon className="h-5 w-5 text-amber-600" />
                  </div>
                  <span className="text-gray-700">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src="/assets/img/c1.png"
              alt="Students"
              className="rounded-lg shadow-lg h-64 object-cover w-full"
            />
            <img
              src="/assets/img/c2.png"
              alt="Learning"
              className="rounded-lg shadow-lg h-64 object-cover w-full mt-8"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-amber-600 to-amber-700 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            พร้อมเริ่มต้นการเรียนรู้หรือยัง?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
            สมัครวันนี้ ฟรี! ไม่มีค่าใช้จ่าย
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {/* ปุ่มสมัครสมาชิก / ไปแดชบอร์ด ใน CTA Section */}
            {isAuthenticated ? (
              <Link
                to="/user/dashboard"
                className="bg-white text-amber-600 hover:bg-amber-50 px-8 py-3 rounded-lg text-lg font-semibold transition shadow-lg"
              >
                ไปแดชบอร์ด
              </Link>
            ) : (
              <Link
                to="/register"
                className="bg-white text-amber-600 hover:bg-amber-50 px-8 py-3 rounded-lg text-lg font-semibold transition shadow-lg"
              >
                สมัครสมาชิก
              </Link>
            )}

            <Link
              to="/courses"
              className="border-2 border-white text-white hover:bg-white hover:text-amber-600 px-8 py-3 rounded-lg text-lg font-semibold transition"
            >
              ดูหลักสูตร
            </Link>
          </div>
        </div>
      </section>

      {/* CSS for hiding scrollbar */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}

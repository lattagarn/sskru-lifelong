// frontend/src/pages/CourseDetail.js
import React, { useState, useEffect, useContext } from "react"; // เพิ่ม useContext
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ClockIcon,
  AcademicCapIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  PlayCircleIcon,
  StarIcon,
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid";
import api from "../services/api";
import toast from "react-hot-toast";
import { AuthContext } from "../contexts/AuthContext"; // import AuthContext

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext); // ดึงข้อมูลผู้ใช้
  const [course, setCourse] = useState(null);
  const [recommendedCourses, setRecommendedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false); // state สำหรับ loading ขณะลงทะเบียน
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [isEnrolled, setIsEnrolled] = useState(false); // ตรวจสอบว่าลงทะเบียนแล้วหรือยัง

  // Scroll state for recommended courses
  const [scrollPosition, setScrollPosition] = useState(0);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  useEffect(() => {
    fetchCourseDetail();
  }, [id]);

  useEffect(() => {
    // ตรวจสอบว่าผู้ใช้ลงทะเบียนหลักสูตรนี้แล้วหรือไม่
    if (user && course) {
      checkEnrollmentStatus();
    }
  }, [user, course]);

  const checkEnrollmentStatus = async () => {
    try {
      const response = await api.get("/", {
        params: {
          endpoint: "check-enrollment",
          course_id: id,
        },
      });

      if (response.data?.status === "success") {
        setIsEnrolled(response.data.enrolled);
      }
    } catch (error) {
      console.error("Error checking enrollment:", error);
    }
  };

  const fetchCourseDetail = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log(`📡 Fetching course detail for ID: ${id}`);

      const response = await api.get("/", {
        params: {
          endpoint: "course-detail",
          id: id,
        },
      });

      console.log("📡 Course detail response:", response.data);

      if (response.data?.status === "success") {
        if (response.data.data) {
          setCourse(response.data.data);
          // หลังจากได้ข้อมูลหลักสูตรแล้ว ให้ดึงหลักสูตรแนะนำทั้งหมด
          fetchRecommendedCourses(id);
        } else {
          setError("ไม่พบข้อมูลหลักสูตร");
          toast.error("ไม่พบข้อมูลหลักสูตร");
        }
      } else {
        setError("รูปแบบข้อมูลไม่ถูกต้อง");
        toast.error("รูปแบบข้อมูลไม่ถูกต้อง");
      }
    } catch (error) {
      console.error("❌ Error fetching course detail:", error);
      setError(error.message);
      toast.error("ไม่สามารถโหลดข้อมูลหลักสูตรได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendedCourses = async (currentCourseId) => {
    try {
      const response = await api.get("/", {
        params: {
          endpoint: "all-courses",
        },
      });

      if (response.data?.status === "success") {
        if (response.data.data && response.data.data.length > 0) {
          // กรองเอาหลักสูตรทั้งหมด ยกเว้นหลักสูตรปัจจุบัน
          const filtered = response.data.data
            .filter(
              (c) =>
                c.id !== parseInt(currentCourseId) && c.status === "published",
            )
            .slice(0, 10); // จำกัด 10 รายการ

          setRecommendedCourses(filtered);
        }
      }
    } catch (error) {
      console.error("Error fetching recommended courses:", error);
    }
  };

  const handleEnroll = async () => {
    // ตรวจสอบว่าผู้ใช้ล็อกอินหรือไม่
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("กรุณาเข้าสู่ระบบก่อนลงทะเบียน");
      navigate("/login", { state: { from: `/courses/${id}` } });
      return;
    }

    // ตรวจสอบว่าลงทะเบียนแล้วหรือยัง
    if (isEnrolled) {
      toast.success("คุณลงทะเบียนหลักสูตรนี้แล้ว");
      navigate(`/learning/${id}`); // ไปหน้าเรียน
      return;
    }

    setEnrolling(true);
    try {
      console.log("📡 Enrolling in course:", id);

      const response = await api.post("/", {
        endpoint: "enroll",
        course_id: id,
      });

      console.log("📡 Enroll response:", response.data);

      if (response.data?.status === "success") {
        toast.success("ลงทะเบียนเรียนสำเร็จ");
        setIsEnrolled(true);

        // ถ้าหลักสูตรฟรี ให้ไปหน้าเรียนทันที
        if (course.price == 0) {
          navigate(`/learning/${id}`);
        } else {
          // ถ้ามีค่าใช้จ่าย ให้ไปหน้าชำระเงิน
          navigate(`/payment/${id}`);
        }
      } else {
        toast.error(response.data?.message || "ลงทะเบียนไม่สำเร็จ");
      }
    } catch (error) {
      console.error("❌ Error enrolling:", error);
      toast.error(
        error.response?.data?.message || "เกิดข้อผิดพลาดในการลงทะเบียน",
      );
    } finally {
      setEnrolling(false);
    }
  };

  const handleScroll = (direction) => {
    const container = document.getElementById("recommended-courses-container");
    if (container) {
      const scrollAmount = 300;
      const newPosition =
        direction === "left"
          ? scrollPosition - scrollAmount
          : scrollPosition + scrollAmount;

      container.scrollTo({
        left: newPosition,
        behavior: "smooth",
      });

      setScrollPosition(newPosition);

      // อัปเดตการแสดงลูกศร
      setTimeout(() => {
        setShowLeftArrow(container.scrollLeft > 0);
        setShowRightArrow(
          container.scrollLeft < container.scrollWidth - container.clientWidth,
        );
      }, 100);
    }
  };

  const getCourseTypeText = (type) => {
    const types = {
      knowledge: "เพิ่มพูนความรู้",
      competency: "รับรองสมรรถนะ",
      credit_bank: "สะสมหน่วยกิต",
      competency_credit_bank: "รับรองสมรรถนะ / สะสมหน่วยกิต",
    };
    return types[type] || type;
  };

  const getLevelText = (level) => {
    const levels = {
      beginner: "เริ่มต้น",
      intermediate: "กลาง",
      advanced: "สูง",
    };
    return levels[level] || level;
  };

  const getLearningFormatText = (format) => {
    const formats = {
      online: "เรียนออนไลน์",
      onsite: " เรียนในสถานศึกษา",
      hybrid: "เรียนแบบผสมผสาน",
    };
    return formats[format] || format;
  };

  const getCourseTypeColor = (type) => {
    const colors = {
      knowledge: "bg-blue-100 text-blue-700",
      competency: "bg-green-100 text-green-700",
      credit_bank: "bg-purple-100 text-purple-700",
      competency_credit_bank: "bg-indigo-100 text-indigo-700",
    };
    return colors[type] || "bg-gray-100 text-gray-700";
  };

  const getLevelColor = (level) => {
    const colors = {
      beginner: "bg-green-100 text-green-700",
      intermediate: "bg-yellow-100 text-yellow-700",
      advanced: "bg-red-100 text-red-700",
    };
    return colors[level] || "bg-gray-100 text-gray-700";
  };

  const getLearningFormatColor = (format) => {
    const colors = {
      online: "bg-indigo-100 text-indigo-700",
      onsite: "bg-emerald-100 text-emerald-700",
      hybrid: "bg-amber-100 text-amber-700",
    };
    return colors[format] || "bg-gray-100 text-gray-700";
  };

  const formatObjectives = (objectives) => {
    if (!objectives) return [];
    return objectives.split("\n").filter((obj) => obj.trim() !== "");
  };

  const formatRequirements = (requirements) => {
    if (!requirements) return [];
    return requirements.split("\n").filter((req) => req.trim() !== "");
  };

  const formatWhatYouLearn = (course) => {
    if (course.objectives) {
      return formatObjectives(course.objectives);
    }
    return [
      "เข้าใจเนื้อหาหลักของหลักสูตร",
      "สามารถนำความรู้ไปประยุกต์ใช้ได้",
      "ได้รับใบประกาศนียบัตรเมื่อเรียนจบ",
      "พัฒนาทักษะและความรู้ใหม่ๆ",
    ];
  };

  // ตรวจสอบว่าเป็นหลักสูตรที่มีการสะสมหน่วยกิตหรือไม่
  const isCreditBankType = () => {
    return (
      course.course_type === "credit_bank" ||
      course.course_type === "competency_credit_bank"
    );
  };

  // ฟังก์ชันตรวจสอบสถานะการรับสมัคร
  const getEnrollmentStatus = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = course.start_date ? new Date(course.start_date) : null;
    const endDate = course.end_date ? new Date(course.end_date) : null;

    // ถ้าลงทะเบียนแล้ว
    if (isEnrolled) {
      return {
        text: "ไปเรียนต่อ",
        disabled: false,
        className: "bg-green-600 hover:bg-green-700 text-white",
      };
    }

    // ไม่มีวันที่
    if (!startDate && !endDate) {
      return {
        text: "เปิดรับสมัครเร็วๆ นี้",
        disabled: true,
        className: "bg-gray-400 cursor-not-allowed",
      };
    }

    // มี end_date อย่างเดียว
    if (!startDate && endDate) {
      if (today > endDate) {
        return {
          text: "ปิดรับสมัครแล้ว",
          disabled: true,
          className: "bg-gray-400 cursor-not-allowed",
        };
      }
      return {
        text: "ลงทะเบียนเรียน",
        disabled: false,
        className: "bg-white text-amber-600 hover:bg-amber-50",
      };
    }

    // มี start_date อย่างเดียว
    if (startDate && !endDate) {
      if (today < startDate) {
        return {
          text: "ยังไม่เปิดรับสมัคร",
          disabled: true,
          className: "bg-gray-400 cursor-not-allowed",
        };
      }
      return {
        text: "ลงทะเบียนเรียน",
        disabled: false,
        className: "bg-white text-amber-600 hover:bg-amber-50",
      };
    }

    // มีทั้ง start_date และ end_date
    if (startDate && endDate) {
      if (today < startDate) {
        return {
          text: "ยังไม่เปิดรับสมัคร",
          disabled: true,
          className: "bg-gray-400 cursor-not-allowed",
        };
      }
      if (today > endDate) {
        return {
          text: "ปิดรับสมัครแล้ว",
          disabled: true,
          className: "bg-gray-400 cursor-not-allowed",
        };
      }
      return {
        text: "ลงทะเบียนเรียน",
        disabled: false,
        className: "bg-white text-amber-600 hover:bg-amber-50",
      };
    }

    // fallback
    return {
      text: "ลงทะเบียนเรียน",
      disabled: false,
      className: "bg-white text-amber-600 hover:bg-amber-50",
    };
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-amber-200 border-t-amber-600 mx-auto mb-4"></div>
          <p className="text-gray-500">กำลังโหลดข้อมูลหลักสูตร...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="text-center py-12">
        <AcademicCapIcon className="h-20 w-20 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">ไม่พบหลักสูตร</h2>
        <p className="text-gray-500 mb-6">ไม่พบข้อมูลหลักสูตรที่คุณต้องการ</p>
        <button
          onClick={() => navigate("/courses")}
          className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-medium transition"
        >
          กลับไปหน้าหลักสูตร
        </button>
      </div>
    );
  }

  const whatYouLearn = formatWhatYouLearn(course);
  const requirements = formatRequirements(course.requirements);
  const creditSubjects = course.credit_subjects || [];
  const enrollmentStatus = getEnrollmentStatus();

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Back Button */}
      <button
        onClick={() => navigate("/courses")}
        className="flex items-center text-gray-600 hover:text-amber-600 transition"
      >
        <ArrowLeftIcon className="h-5 w-5 mr-2" />
        กลับไปหน้าหลักสูตร
      </button>

      {/* Hero Section */}
      <div className="bg-gray-900 text-white rounded-2xl overflow-hidden">
        <div className="container mx-auto px-8 py-12">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap gap-2 mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getCourseTypeColor(
                    course.course_type,
                  )}`}
                >
                  {getCourseTypeText(course.course_type)}
                </span>
                <span className="bg-white/20 text-white px-3 py-1 rounded-full text-sm">
                  {getLevelText(course.level)}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getLearningFormatColor(
                    course.learning_format,
                  )}`}
                >
                  {getLearningFormatText(course.learning_format)}
                </span>
                {course.price == 0 && (
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm">
                    ฟรี
                  </span>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                {course.title_th}
              </h1>

              <div className="flex flex-wrap gap-6 text-white/90">
                <div className="flex items-center">
                  <ClockIcon className="h-5 w-5 mr-2" />
                  <span>{course.duration_hours || 0} ชั่วโมง</span>
                </div>
                <div className="flex items-center">
                  <AcademicCapIcon className="h-5 w-5 mr-2" />
                  <span>
                    {isCreditBankType()
                      ? `${course.total_credits || course.credit || 0} หน่วยกิต (รวม)`
                      : `${course.credit || 0} หน่วยกิต`}
                  </span>
                </div>
                <div className="flex items-center">
                  <UserGroupIcon className="h-5 w-5 mr-2" />
                  <span>{course.enrolled_count || 0} ผู้เรียน</span>
                </div>
              </div>
            </div>

            <div className="text-center lg:text-right w-full lg:w-auto">
              <div className="text-4xl font-bold mb-4">
                {course.price > 0
                  ? `฿${parseInt(course.price).toLocaleString()}`
                  : "เรียนฟรี"}
              </div>

              {/* แสดงวันที่รับสมัคร */}
              {course.start_date && course.end_date && (
                <p className="text-sm text-amber-200 mb-2">
                  รับสมัคร {formatDate(course.start_date)} -{" "}
                  {formatDate(course.end_date)}
                </p>
              )}

              {course.start_date && !course.end_date && (
                <p className="text-sm text-amber-200 mb-2">
                  เริ่มรับสมัคร {formatDate(course.start_date)}
                </p>
              )}

              {!course.start_date && course.end_date && (
                <p className="text-sm text-amber-200 mb-2">
                  รับสมัครถึง {formatDate(course.end_date)}
                </p>
              )}

              {!course.start_date && !course.end_date && (
                <p className="text-sm text-amber-200 mb-2"></p>
              )}

              {/* ปุ่มลงทะเบียนตามสถานะ */}
              <button
                onClick={enrollmentStatus.disabled ? null : handleEnroll}
                disabled={enrollmentStatus.disabled || enrolling}
                className={`w-full lg:w-auto px-8 py-3 rounded-lg font-semibold transition shadow-lg ${enrollmentStatus.className} ${
                  enrolling ? "opacity-50 cursor-wait" : ""
                }`}
              >
                {enrolling ? "กำลังดำเนินการ..." : enrollmentStatus.text}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: "overview", name: "ภาพรวม" },
            { id: "curriculum", name: "เนื้อหาหลักสูตร" },
            { id: "instructor", name: "ผู้รับผิดชอบหลักสูตร" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition ${
                activeTab === tab.id
                  ? "border-amber-500 text-amber-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Description */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  เกี่ยวกับหลักสูตร
                </h2>
                <div className="text-gray-600 leading-relaxed whitespace-pre-line">
                  {course.description || "ไม่มีรายละเอียด"}
                </div>
              </div>

              {/* What you'll learn */}
              {whatYouLearn.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">
                    สิ่งที่คุณจะได้เรียนรู้
                  </h2>
                  <div className="grid md:grid-cols-2 gap-3">
                    {whatYouLearn.map((item, index) => (
                      <div key={index} className="flex items-start">
                        <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Requirements */}
              {requirements.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">
                    คุณสมบัติผู้เรียน
                  </h2>
                  <ul className="space-y-3">
                    {requirements.map((req, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircleIcon className="h-5 w-5 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600">{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {activeTab === "curriculum" && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                เนื้อหาหลักสูตร
              </h2>
              <div className="space-y-3">
                {course.curriculum ? (
                  course.curriculum.split("\n").map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-amber-200 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="bg-amber-100 text-amber-600 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <div>
                          <h3 className="font-medium text-gray-800">{item}</h3>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    ยังไม่มีข้อมูลเนื้อหาหลักสูตร
                  </p>
                )}
              </div>
            </div>
          )}

          {activeTab === "instructor" && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">
                ผู้รับผิดชอบหลักสูตร
              </h2>

              <div className="space-y-3">
                {course.instructor ? (
                  course.instructor.split("\n").map((name, index) => (
                    <div
                      key={index}
                      className="flex items-center p-4 border border-gray-200 rounded-lg hover:border-amber-200 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="bg-amber-100 text-amber-600 w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>

                        <UserIcon className="h-5 w-5 text-amber-500" />

                        <h3 className="font-medium text-gray-800">
                          {name.trim()}
                        </h3>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    ยังไม่มีข้อมูลผู้รับผิดชอบหลักสูตร
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Cover Image Card */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {course.thumbnail ? (
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={`/assets/course/${course.thumbnail}`}
                  alt={course.title_th}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            ) : (
              <div className="h-56 bg-gray-100 flex items-center justify-center">
                <AcademicCapIcon className="h-16 w-16 text-gray-300" />
              </div>
            )}
          </div>

          {/* Course Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-bold text-gray-800 mb-4">ข้อมูลหลักสูตร</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">รหัสหลักสูตร</span>
                <span className="text-gray-800 font-medium">
                  {course.code || "-"}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">ประเภท</span>
                <span className="text-gray-800 font-medium">
                  {getCourseTypeText(course.course_type)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">ระดับ</span>
                <span className="text-gray-800 font-medium">
                  {getLevelText(course.level)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">รูปแบบการเรียน</span>
                <span className="text-gray-800 font-medium">
                  {getLearningFormatText(course.learning_format)}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-gray-500">ภาษา</span>
                <span className="text-gray-800 font-medium">ไทย</span>
              </div>
            </div>
          </div>

          {/* Credit Bank Subjects - แสดงเฉพาะหลักสูตรที่มีการสะสมหน่วยกิต */}
          {isCreditBankType() && creditSubjects.length > 0 && (
            <div className="bg-purple-50 rounded-lg shadow-md p-6">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                <DocumentTextIcon className="h-5 w-5 text-purple-600 mr-2" />
                รายวิชาที่สะสมหน่วยกิต
              </h3>
              <div className="space-y-4">
                {creditSubjects.map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-purple-100 pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-gray-800">
                        {item.name_th}
                      </span>
                      <span className="text-xs bg-purple-200 text-purple-700 px-2 py-1 rounded-full">
                        {item.credits} หน่วยกิต
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {item.description}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {item.major && (
                        <p className="text-xs text-gray-500">
                          หลักสูตร: {item.major}
                        </p>
                      )}
                      <p className="text-xs text-gray-500">
                        รหัสวิชา: {item.code}
                      </p>
                    </div>
                  </div>
                ))}
                <div className="mt-3 pt-2 border-t border-purple-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">
                      หน่วยกิตรวม
                    </span>
                    <span className="text-sm font-bold text-purple-700">
                      {creditSubjects.reduce(
                        (sum, item) => sum + item.credits,
                        0,
                      )}{" "}
                      หน่วยกิต
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* What's included - สำหรับหลักสูตรทั่วไป */}
          {!isCreditBankType() && (
            <div className="bg-amber-50 rounded-lg shadow-md p-6">
              <h3 className="font-bold text-gray-800 mb-4">
                สิ่งที่คุณจะได้รับ
              </h3>
              <ul className="space-y-3">
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2" />
                  ใบประกาศนียบัตรรับรอง
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2" />
                  เรียนรู้ตลอดชีวิต
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2" />
                  กิจกรรม ทักษะต่างๆ
                </li>
                <li className="flex items-center text-sm text-gray-600">
                  <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2" />
                  ชุมชนผู้เรียน
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Courses Section - แสดงทุกหลักสูตร */}
      {recommendedCourses.length > 0 && (
        <section className="py-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              หลักสูตรอื่นๆ ที่น่าสนใจ
            </h2>
            <Link
              to="/courses"
              className="text-amber-600 hover:text-amber-700 font-medium flex items-center"
            >
              ดูทั้งหมด
              <ChevronRightIcon className="h-5 w-5 ml-1" />
            </Link>
          </div>

          <div className="relative">
            {/* Left Arrow */}
            {showLeftArrow && (
              <button
                onClick={() => handleScroll("left")}
                className="absolute -left-4 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition border border-gray-200"
              >
                <ChevronLeftIcon className="h-6 w-6 text-gray-600" />
              </button>
            )}

            {/* Right Arrow */}
            {showRightArrow && (
              <button
                onClick={() => handleScroll("right")}
                className="absolute -right-4 top-1/2 transform -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition border border-gray-200"
              >
                <ChevronRightIcon className="h-6 w-6 text-gray-600" />
              </button>
            )}

            {/* Scrollable Container */}
            <div
              id="recommended-courses-container"
              className="flex overflow-x-auto space-x-4 pb-4 scrollbar-hide"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              onScroll={(e) => {
                const container = e.currentTarget;
                setShowLeftArrow(container.scrollLeft > 0);
                setShowRightArrow(
                  container.scrollLeft <
                    container.scrollWidth - container.clientWidth,
                );
                setScrollPosition(container.scrollLeft);
              }}
            >
              {recommendedCourses.map((recCourse) => (
                <Link
                  key={recCourse.id}
                  to={`/courses/${recCourse.id}`}
                  className="flex-none w-64 bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition group"
                >
                  <div className="h-32 bg-gradient-to-br from-amber-400 to-amber-600 relative">
                    {recCourse.thumbnail ? (
                      <img
                        src={`/assets/course/${recCourse.thumbnail}`}
                        alt={recCourse.title_th}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <AcademicCapIcon className="h-12 w-12 text-white opacity-50" />
                      </div>
                    )}
                    {recCourse.price == 0 && (
                      <span className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                        ฟรี
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${getCourseTypeColor(
                          recCourse.course_type,
                        )}`}
                      >
                        {getCourseTypeText(recCourse.course_type)}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${getLevelColor(
                          recCourse.level,
                        )}`}
                      >
                        {getLevelText(recCourse.level)}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-800 line-clamp-2 group-hover:text-amber-600 transition text-sm">
                      {recCourse.title_th}
                    </h3>
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                      <span>{recCourse.duration_hours || 0} ชม.</span>
                      <span>{recCourse.enrolled_count || 0} คน</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CSS for hiding scrollbar */}
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}

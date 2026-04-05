// frontend/src/pages/About.js
import React from "react";
import { motion } from "framer-motion";
import {
  AcademicCapIcon,
  UserGroupIcon,
  TrophyIcon,
  LightBulbIcon,
  HeartIcon,
  SparklesIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";

export default function About() {
  const stats = [
    {
      label: "ปรัชญาองค์กร",
      value: "Knowledge & Ethics",
      icon: AcademicCapIcon,
    },
    { label: "พันธกิจ", value: "6 ด้าน", icon: TrophyIcon },
    { label: "สมรรถนะหลัก", value: "4 ด้าน", icon: UserGroupIcon },
    { label: "วัฒนธรรมองค์กร", value: "SISAKET", icon: ClockIcon },
  ];

  const values = [
    {
      title: "S : Synergy",
      description: "รวมพลังมุ่งสู่เป้าหมายเดียวกัน",
      icon: UserGroupIcon,
      color: "from-blue-500 to-blue-600",
    },
    {
      title: "S : Social Devotion",
      description: "บริการวิชาการแก่สังคม",
      icon: HeartIcon,
      color: "from-red-500 to-red-600",
    },
    {
      title: "K : Knowledge & Ethics",
      description: "ความรู้คู่คุณธรรม",
      icon: AcademicCapIcon,
      color: "from-green-500 to-green-600",
    },
    {
      title: "R : Responsibility For Society",
      description: "รับผิดชอบต่อสังคม",
      icon: LightBulbIcon,
      color: "from-yellow-500 to-yellow-600",
    },
    {
      title: "U : Ultimate Goal For All",
      description: "มุ่งความสำเร็จครบมิติ",
      icon: TrophyIcon,
      color: "from-purple-500 to-purple-600",
    },
  ];

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gray-900 text-white py-20 rounded-2xl p-8">
        <div className="relative container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              เกี่ยวกับเรา
            </h1>
            <p className="text-xl max-w-3xl mx-auto opacity-90">
              มหาวิทยาลัยราชภัฏศรีสะเกษ มุ่งมั่นพัฒนาการศึกษา
              เพื่อสร้างโอกาสทางการเรียนรู้ตลอดชีวิตให้กับทุกคน
            </p>
          </motion.div>
        </div>
      </section>
      {/* Stats */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-xl transition border border-amber-100"
            >
              <stat.icon className="h-10 w-10 text-amber-500 mx-auto mb-3" />
              <div className="text-xl font-bold text-gray-800">
                {stat.value}
              </div>
              <div className="text-sm text-gray-500">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>
      {/* Philosophy & Vision */}
      <section className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gradient-to-br from-amber-500 to-amber-600 text-white rounded-2xl p-8 shadow-xl">
            <h2 className="text-3xl font-bold mb-4">ปรัชญามหาวิทยาลัย</h2>
            <p className="text-lg opacity-90">
              ความรู้คู่คุณธรรม นำชุมชนให้เข้มแข็ง แหล่งภูมิปัญญาไทย
            </p>

            <h3 className="text-2xl font-bold mt-6 mb-3">ปรัชญาการศึกษา</h3>
            <p className="text-lg opacity-90">
              เก่งวิชาการ ชำนาญปฏิบัติ เด่นชัดนวัตกรชุมชน
            </p>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-xl border border-amber-100">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              วิสัยทัศน์
            </h2>
            <p className="text-lg text-gray-600">
              มหาวิทยาลัยชั้นนำในการพัฒนาท้องถิ่นระดับภูมิภาค
            </p>
          </div>
        </div>
      </section>
      {/* Mission */}
      <section className="container mx-auto px-4 py-20 bg-amber-50 py-20">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-8 text-center">
          พันธกิจ
        </h2>

        <ul className="space-y-4 max-w-4xl mx-auto">
          {[
            "(M1) ผลิตบัณฑิตและพัฒนากำลังคนที่มีสมรรถนะสอดคล้องกับบริบทพื้นที่ สามารถแข่งขันได้และเรียนรู้ตลอดชีวิต",
            "(M2) ผลิตบัณฑิตครูมืออาชีพ พร้อมเป็นศูนย์กลางพัฒนาครูและบุคลากรทางการศึกษาตามมาตรฐานวิชาชีพ",
            "(M3) พัฒนางานวิจัยและนวัตกรรมเพื่อยกระดับคุณภาพชีวิตชุมชน",
            "(M4) ให้บริการวิชาการตอบสนองความต้องการของชุมชนอย่างยั่งยืน",
            "(M5) อนุรักษ์ สืบสาน ส่งเสริมศิลปวัฒนธรรม และยกระดับภูมิปัญญาท้องถิ่น",
            "(M6) พัฒนาระบบบริหารจัดการตามหลักธรรมาภิบาลสู่ความเป็นเลิศ",
          ].map((item, index) => (
            <li key={index} className="flex items-start">
              <SparklesIcon className="h-5 w-5 text-amber-500 mr-2 mt-1" />
              <span className="text-gray-600">{item}</span>
            </li>
          ))}
        </ul>
      </section>
      {/* University Identity */}
      {/* Contact */}{" "}
      <section className="container  mx-auto px-4 py-20">
        {" "}
        <div className="grid md:grid-cols-2 gap-12">
          {" "}
          <div>
            {" "}
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
              {" "}
              ติดต่อเรา{" "}
            </h2>{" "}
            <p className="text-lg text-gray-600 mb-8">
              {" "}
              หากมีข้อสงสัยหรือต้องการข้อมูลเพิ่มเติม
              สามารถติดต่อเราได้ตามช่องทางด้านล่าง{" "}
            </p>{" "}
            <div className="space-y-4">
              {" "}
              <div className="flex items-start space-x-4">
                {" "}
                <div className="bg-amber-100 p-3 rounded-lg">
                  {" "}
                  <MapPinIcon className="h-6 w-6 text-amber-600" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h3 className="font-bold text-gray-800 mb-1">ที่อยู่</h3>{" "}
                  <p className="text-gray-600">
                    {" "}
                    319 <br /> ถ.ไทยพันทา ต.โพธิ์ อ.เมือง <br /> จ.ศรีสะเกษ
                    33000{" "}
                  </p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start space-x-4">
                {" "}
                <div className="bg-amber-100 p-3 rounded-lg">
                  {" "}
                  <PhoneIcon className="h-6 w-6 text-amber-600" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h3 className="font-bold text-gray-800 mb-1">
                    โทรศัพท์
                  </h3>{" "}
                  <p className="text-gray-600">045-564-362-2</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start space-x-4">
                {" "}
                <div className="bg-amber-100 p-3 rounded-lg">
                  {" "}
                  <EnvelopeIcon className="h-6 w-6 text-amber-600" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h3 className="font-bold text-gray-800 mb-1">อีเมล์</h3>{" "}
                  <p className="text-gray-600">lifelong@sskru.ac.th</p>{" "}
                </div>{" "}
              </div>{" "}
              <div className="flex items-start space-x-4">
                {" "}
                <div className="bg-amber-100 p-3 rounded-lg">
                  {" "}
                  <ClockIcon className="h-6 w-6 text-amber-600" />{" "}
                </div>{" "}
                <div>
                  {" "}
                  <h3 className="font-bold text-gray-800 mb-1">
                    เวลาทำการ
                  </h3>{" "}
                  <p className="text-gray-600">
                    {" "}
                    จันทร์ - ศุกร์ 08:30 - 16:30 น.{" "}
                  </p>{" "}
                  <p className="text-gray-600">เสาร์ - อาทิตย์ ปิดทำการ</p>{" "}
                </div>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            {" "}
            <iframe
              title="มหาวิทยาลัยราชภัฏศรีสะเกษ"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3875.5471191093397!2d104.327866!3d15.118357!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTXCsDA3JzA2LjEiTiAxMDTCsDE5JzQwLjMiRQ!5e0!3m2!1sth!2sth!4v1623456789012!5m2!1sth!2sth"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              className="w-full h-full min-h-[400px]"
            ></iframe>{" "}
          </div>{" "}
        </div>{" "}
      </section>
    </div>
  );
}

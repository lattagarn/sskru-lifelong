// frontend/src/pages/FAQ.js
import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronDownIcon,
  MagnifyingGlassIcon,
  AcademicCapIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  DocumentTextIcon,
  ClockIcon,
  PhoneIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";

export default function FAQ() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [openItems, setOpenItems] = useState({});

  const categories = [
    { id: "all", name: "ทั้งหมด", icon: AcademicCapIcon },
    { id: "registration", name: "การสมัครเรียน", icon: UserGroupIcon },
    { id: "payment", name: "การชำระเงิน", icon: CurrencyDollarIcon },
    { id: "certificate", name: "ใบประกาศนียบัตร", icon: DocumentTextIcon },
    { id: "credit", name: "คลังหน่วยกิต", icon: AcademicCapIcon },
    { id: "general", name: "ทั่วไป", icon: ClockIcon },
  ];

  const faqData = [
    {
      id: 1,
      category: "general",
      question: "SSKRU Lifelong คืออะไร?",
      answer:
        "SSKRU Lifelong คือระบบจัดการเรียนรู้ตลอดชีวิตของมหาวิทยาลัยราชภัฏศรีสะเกษ ที่เปิดโอกาสให้ประชาชนทั่วไปได้เรียนรู้และพัฒนาทักษะในด้านต่างๆ ผ่านหลักสูตรออนไลน์ที่หลากหลาย โดยไม่จำกัดอายุ วุฒิการศึกษา หรืออาชีพ",
    },
    {
      id: 2,
      category: "general",
      question: "ใครสามารถสมัครเรียนได้บ้าง?",
      answer:
        "ทุกคนสามารถสมัครเรียนได้ ไม่จำกัดอายุ วุฒิการศึกษา หรืออาชีพ เพียงมีบัตรประจำตัวประชาชนและอีเมล์ที่ใช้งานได้จริง",
    },
    {
      id: 3,
      category: "general",
      question: "ต้องเสียค่าใช้จ่ายในการสมัครหรือไม่?",
      answer:
        "การสมัครสมาชิกไม่มีค่าใช้จ่าย แต่บางหลักสูตรอาจมีค่าลงทะเบียนเรียน ซึ่งจะแจ้งให้ทราบในหน้ารายละเอียดของแต่ละหลักสูตร",
    },
    {
      id: 4,
      category: "registration",
      question: "ขั้นตอนการสมัครเรียนเป็นอย่างไร?",
      answer:
        "1. สมัครสมาชิกด้วยอีเมลและเบอร์โทรศัพท์\n2. ยืนยันตัวตนผ่านอีเมล์\n3. เข้าสู่ระบบและเลือกหลักสูตรที่สนใจ\n4. กดปุ่ม 'ลงทะเบียนเรียน'\n5. หากเป็นหลักสูตรที่ต้องชำระเงิน ให้ดำเนินการชำระตามขั้นตอน",
    },
    {
      id: 5,
      category: "registration",
      question: "ลืมรหัสผ่านทำอย่างไร?",
      answer:
        "คลิกที่ 'ลืมรหัสผ่าน' บนหน้าเข้าสู่ระบบ จากนั้นกรอกอีเมลที่ใช้สมัครสมาชิก ระบบจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ไปยังอีเมลของคุณ",
    },
    {
      id: 6,
      category: "registration",
      question: "เปลี่ยนอีเมล์ที่ใช้สมัครได้หรือไม่?",
      answer:
        "สามารถแจ้งขอเปลี่ยนแปลงอีเมล์ได้ที่เจ้าหน้าของมหาวิทยาลัย โดยติดต่อผ่านช่องทางติดต่อที่ระบุไว้ในหน้าเกี่ยวกับเรา",
    },

    {
      id: 7,
      category: "payment",
      question: "หลังจากโอนเงินแล้วต้องทำอย่างไร?",
      answer:
        "หลังจากโอนเงิน กรุณาอัปโหลดหลักฐานการโอนเงินในระบบ (สลิป) จากนั้นเจ้าหน้าที่จะตรวจสอบและยืนยันการชำระเงินภายใน 1-2 วันทำการ",
    },
    {
      id: 8,
      category: "payment",
      question: "ขอยกเลิกการลงทะเบียนและขอเงินคืนได้หรือไม่?",
      answer:
        "กรุณาติดต่อเจ้าหน้าที่โดยตรงผ่านช่องทางติดต่อที่ระบุไว้ ทั้งนี้ขึ้นอยู่กับเงื่อนไขของแต่ละหลักสูตร",
    },
    {
      id: 9,
      category: "certificate",
      question: "ได้รับใบประกาศนียบัตรเมื่อไหร่?",
      answer:
        "หลังจากเรียนจบหลักสูตรและผ่านเกณฑ์การประเมิน ระบบจะสร้างใบประกาศนียบัตรให้โดยอัตโนมัติ สามารถดาวน์โหลดได้ในหน้า 'ใบประกาศนียบัตร'",
    },
    {
      id: 10,
      category: "certificate",
      question: "ใบประกาศนียบัตรมีอายุเท่าไหร่?",
      answer:
        "ใบประกาศนียบัตรมีอายุตลอดชีพ และสามารถตรวจสอบความถูกต้องได้ผ่านระบบตรวจสอบใบประกาศนียบัตรของมหาวิทยาลัย",
    },

    {
      id: 11,
      category: "credit",
      question: "คลังหน่วยกิตคืออะไร?",
      answer:
        "คลังหน่วยกิตคือระบบสะสมหน่วยกิตจากการเรียนรู้ตลอดชีวิต โดยหน่วยกิตที่สะสมไว้สามารถนำไปเทียบโอนเป็นส่วนหนึ่งของการศึกษาในระบบได้",
    },
    {
      id: 12,
      category: "credit",
      question: "หน่วยกิตที่สะสมมีอายุเท่าไหร่?",
      answer:
        "หน่วยกิตที่สะสมในคลังหน่วยกิตมีอายุ 2 ปี นับจากวันที่เรียนจบหลักสูตร",
    },
    {
      id: 13,
      category: "credit",
      question: "สามารถเทียบโอนหน่วยกิตไปยังมหาวิทยาลัยอื่นได้หรือไม่?",
      answer:
        "ขึ้นอยู่กับข้อกำหนดของแต่ละมหาวิทยาลัย กรุณาตรวจสอบกับมหาวิทยาลัยปลายทางที่ต้องการเทียบโอน",
    },
    {
      id: 14,
      category: "general",
      question: "มีช่องทางติดต่อเจ้าหน้าที่อย่างไรบ้าง?",
      answer:
        "สามารถติดต่อได้ที่:\n- โทรศัพท์: 045-564-362-2\n- อีเมล์: lifelong@sskru.ac.th\n - หรือมาด้วยตนเองที่สำนักวิชาการ มหาวิทยาลัยราชภัฏศรีสะเกษ",
    },
    {
      id: 15,
      category: "general",
      question: "ระบบเปิดให้เรียน 24 ชั่วโมงหรือไม่?",
      answer:
        "ได้ ผู้เรียนสามารถเข้าเรียนได้ตลอด 24 ชั่วโมง ผ่านเว็บไซต์หรือแอปพลิเคชันบนมือถือ",
    },
  ];

  const toggleItem = (id) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const filteredFaqs = faqData.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      activeCategory === "all" || faq.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryName = (categoryId) => {
    const category = categories.find((cat) => cat.id === categoryId);
    return category ? category.name : categoryId;
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gray-900 text-white py-20 rounded-2xl p-8">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-white rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative container mx-auto px-4 text-center ">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              คำถามที่พบบ่อย
            </h1>
            <p className="text-xl max-w-3xl mx-auto opacity-90">
              รวมคำถามและข้อสงสัยเกี่ยวกับระบบการเรียนรู้ตลอดชีวิต
              มหาวิทยาลัยราชภัฏศรีสะเกษ
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search Section */}
      <section className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="ค้นหาคำถาม..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 text-lg"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition ${
                activeCategory === category.id
                  ? "bg-amber-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-amber-100 hover:text-amber-600"
              }`}
            >
              <category.icon className="h-5 w-5" />
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* FAQ List */}
      <section className="container mx-auto px-4 pb-20">
        <div className="max-w-3xl mx-auto">
          {filteredFaqs.length > 0 ? (
            <div className="space-y-4">
              {filteredFaqs.map((faq, index) => (
                <motion.div
                  key={faq.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100"
                >
                  <button
                    onClick={() => toggleItem(faq.id)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-amber-50 transition"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <span className="text-xs font-medium text-amber-600 bg-amber-100 px-2 py-1 rounded">
                          {getCategoryName(faq.category)}
                        </span>
                        <h3 className="text-lg font-medium text-gray-800">
                          {faq.question}
                        </h3>
                      </div>
                    </div>
                    <ChevronDownIcon
                      className={`h-5 w-5 text-gray-500 transition-transform duration-300 ${
                        openItems[faq.id] ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      openItems[faq.id] ? "max-h-96" : "max-h-0"
                    }`}
                  >
                    <div className="px-6 pb-4 pt-2 text-gray-600 whitespace-pre-line border-t border-gray-100">
                      {faq.answer}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <DocumentTextIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                ไม่พบคำถามที่ค้นหา
              </h3>
              <p className="text-gray-500">
                ลองเปลี่ยนคำค้นหาหรือเลือกหมวดหมู่อื่น
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-amber-50 py-20 ">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            หากยังมีข้อสงสัย?
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            หากไม่พบคำตอบที่ต้องการ สามารถติดต่อเราได้โดยตรง
            เจ้าหน้าที่ยินดีให้บริการ
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:045123456"
              className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg font-medium transition"
            >
              <PhoneIcon className="h-5 w-5 mr-2" />
              045-564-362-2
            </a>
            <a
              href="mailto:lifelong@sskru.ac.th"
              className="inline-flex items-center justify-center border-2 border-amber-500 text-amber-600 hover:bg-amber-500 hover:text-white px-6 py-3 rounded-lg font-medium transition"
            >
              <EnvelopeIcon className="h-5 w-5 mr-2" />
              lifelong@sskru.ac.th
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

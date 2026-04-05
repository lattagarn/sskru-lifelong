-- database/seed.sql

-- Insert sample users
INSERT INTO users (username, email, password, first_name, last_name, role, status) VALUES
('admin', 'admin@sskru.ac.th', '$2y$10$YourHashedPasswordHere', 'ผู้ดูแล', 'ระบบ', 'super_admin', 'active'),
('staff1', 'staff1@sskru.ac.th', '$2y$10$YourHashedPasswordHere', 'เจ้าหน้าที่', 'ทะเบียน', 'staff', 'active'),
('staff2', 'staff2@sskru.ac.th', '$2y$10$YourHashedPasswordHere', 'เจ้าหน้าที่', 'การเงิน', 'staff', 'active'),
('student1', 'student1@email.com', '$2y$10$YourHashedPasswordHere', 'สมชาย', 'ใจดี', 'learner', 'active'),
('student2', 'student2@email.com', '$2y$10$YourHashedPasswordHere', 'สมหญิง', 'มีสุข', 'learner', 'active');

-- Insert sample courses
INSERT INTO courses (code, category_id, title_th, description, duration_hours, credit, price, course_type, level, status, created_by) VALUES
('ICT101', 3, 'การเขียนโปรแกรมเบื้องต้น', 'เรียนรู้พื้นฐานการเขียนโปรแกรมด้วย Python', 30, 3, 0, 'knowledge', 'beginner', 'published', 1),
('DGT202', 3, 'การตลาดดิจิทัล', 'กลยุทธ์การตลาดออนไลน์และโซเชียลมีเดีย', 25, 2, 1500, 'competency', 'intermediate', 'published', 1),
('EDU105', 1, 'จิตวิทยาการเรียนรู้', 'เข้าใจผู้เรียนและการจัดการเรียนรู้', 20, 2, 0, 'credit_bank', 'beginner', 'published', 1),
('BUS301', 4, 'การเป็นผู้ประกอบการ', 'การเริ่มต้นธุรกิจและการวางแผน', 35, 3, 2000, 'knowledge', 'advanced', 'published', 2),
('LNG102', 2, 'ภาษาอังกฤษเพื่อการสื่อสาร', 'พัฒนาทักษะการสื่อสารภาษาอังกฤษ', 40, 3, 0, 'knowledge', 'beginner', 'published', 2);

-- Insert sample lessons
INSERT INTO lessons (course_id, title_th, description, video_url, duration_minutes, sort_order) VALUES
(1, 'บทที่ 1: ความรู้เบื้องต้นเกี่ยวกับ Python', 'เรียนรู้ประวัติและความสำคัญของ Python', 'https://youtube.com/watch?v=...', 45, 1),
(1, 'บทที่ 2: ตัวแปรและประเภทข้อมูล', 'การใช้งานตัวแปรและประเภทข้อมูลพื้นฐาน', 'https://youtube.com/watch?v=...', 50, 2),
(1, 'บทที่ 3: การควบคุมการทำงาน', 'การใช้คำสั่ง if-else และ loops', 'https://youtube.com/watch?v=...', 55, 3),
(2, 'บทที่ 1: พื้นฐานการตลาดดิจิทัล', 'ความรู้เบื้องต้นเกี่ยวกับการตลาดออนไลน์', 'https://youtube.com/watch?v=...', 40, 1),
(2, 'บทที่ 2: การใช้โซเชียลมีเดีย', 'การทำการตลาดผ่าน Facebook, Instagram, TikTok', 'https://youtube.com/watch?v=...', 45, 2);

-- Insert sample announcements
INSERT INTO announcements (title_th, content, published_at, status, created_by) VALUES
('เปิดรับสมัครหลักสูตรใหม่ ประจำภาคเรียนที่ 1/2567', 'มหาวิทยาลัยเปิดรับสมัครผู้สนใจเข้าร่วมหลักสูตรการเรียนรู้ตลอดชีวิต...', NOW(), 'published', 1),
('ปรับปรุงระบบการเรียนรู้ออนไลน์', 'ระบบจะปิดปรับปรุงชั่วคราวในวันที่ ...', NOW(), 'published', 1),
('ขอเชิญร่วมงาน open house การศึกษา', 'พบกับกิจกรรมและนิทรรศการทางการศึกษา', NOW(), 'published', 2);
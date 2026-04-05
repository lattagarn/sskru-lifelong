// frontend/src/config.js
const config = {
  // สำหรับ API calls
  apiUrl:
    process.env.REACT_APP_API_URL || "https://www.lifelong.sskru.ac.th/backend",

  // สำหรับแสดงรูปภาพ
  storageUrl:
    process.env.REACT_APP_STORAGE_URL ||
    "https://www.lifelong.sskru.ac.th/backend",

  // สำหรับ upload รูปภาพ
  uploadUrl:
    process.env.REACT_APP_API_URL || "https://www.lifelong.sskru.ac.th/backend",
};

export default config;

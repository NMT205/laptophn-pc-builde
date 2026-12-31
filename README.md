# PC Builder

Trang xây dựng cấu hình PC: Node.js, Express, EJS, SQLite (mô hình MVC).

## Chạy

Cần Node.js 22.13 trở lên.

    npm install
    copy .env.example .env  # macOS/Linux: cp; rồi đặt ADMIN_PASS
    npm start               # http://localhost:3000, quản trị: /admin
    npm test

## Cấu trúc

    src/models        truy vấn SQLite
    src/views         giao diện EJS
    src/controllers   xử lý yêu cầu
    src/routes        đường dẫn
    src/services      tương thích, đánh giá
    src/middleware    đăng nhập quản trị
    src/config        CSDL, dữ liệu mẫu
    public            CSS, JavaScript phía trình duyệt

Giá và linh kiện hiện là dữ liệu mẫu.

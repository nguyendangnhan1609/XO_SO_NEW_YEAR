Thể lệ game xổ số

danh sách vé số: 
    mỗi vé số là một số có 5 chữ số được tách từ mã nhân viên: 
    ví dụ: BRYCENTV506 -> vé số là 00506

Game là 1 trang html đơn giản.
    Giao diện: 
        it1- có 1 nút để quay số        
        it2- danh sách kết quả
        it3- một nút reset để reset kết quả trong danh sách kết quả
        it4- 5 ô để hiển thị lần lượt 5 số trúng thưởng trong số trúng thưởng
        it5- 1 ô để hiển thị tên và số trúng thưởng
        it6- Title lớn ở đầu: NEW YEAR PARTY 2026
        it7- Danh sách giải thưởng bằng hình ảnh (trong /images) tự động dịch chuyển từ phải sang trái 
        it8- Logo: hiển thị logo của công ty ở trong thư mục /logo
    Hoạt động: 
        - khi nhấn nút quay số: 
            st1- chọn ngẫu nhiên 1 số trong danh sách vé số
            st2- các ô trong 5 ô trúng thưởng hiển thị thay đổi lần lượt từ 0-9
            st3- sau mỗi 3 giầy thì xuất ra 1 số trong 5 số trúng thưởng (lần lượt từng số từ trái sang phải)
            st4- khi có kết quả thì ô trúng thưởng tương ứng dừng lại. 
            st5- sau khi có kết thúc quay số (đủ 5 số trúng thưởng) thì hiển thị tên và số trúng thưởng trong ô it5
            st6- xóa số trúng thưởng trong danh sách vé số
            st7- đưa danh sách tên và số trúng thưởng vào danh sách kết quả it2
        - khi nhấn nút reset: 
            rst1- xóa kết quả trong danh sách kết quả it2
            rst2- xóa số trúng thưởng trong 5 ô trúng thưởng it4
            rst3- xóa tên và số trúng thưởng trong ô it5
            rst4- đưa danh sách vé số vào danh sách vé số it1
    Style: 
        Màu chủ đạo là đỏ - xanh lá theo như 2 màu chủ đạo của logo
    
Deploy: 
    triển khai bằng docker compose xuất ra web ở cổng 5555

Ghi chú: hình ảnh giải thưởng: sử dụng các ảnh có sẵn trong thư mục images chứ không cần phải tìm kiếm trên mạng
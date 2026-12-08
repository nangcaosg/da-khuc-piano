# Finney Piano V1.0 — Hướng dẫn đóng gói Android AAB (`L-03`) & Play Console Checklist (`L-04`)

## 1. Build Android AAB ký hợp lệ trên Windows PC (hoặc giao cho Codex CLI)

**Điều kiện sẵn có:** Node.js >= 18, Android Studio (JDK 17 + Android SDK Platform 35).

### Bước 1: Khởi tạo dự án Android
```powershell
npm install
npx cap add android
npx cap sync android
```

### Bước 2: Kiểm tra cấu hình bảo mật & Families Policy (BẮT BUỘC)
1. Mở `android/variables.gradle`: đảm bảo `compileSdkVersion = 35`, `targetSdkVersion = 35`, `minSdkVersion = 24`.
2. Mở `android/app/build.gradle`: đặt `versionCode 1`, `versionName "1.0.0"`.
3. Mở `android/app/src/main/AndroidManifest.xml`:
   - Kiểm tra **KHÔNG** có các quyền thừa (`CAMERA`, `RECORD_AUDIO`, `ACCESS_FINE_LOCATION`, `READ_EXTERNAL_STORAGE`, `com.google.android.gms.permission.AD_ID`).
   - Có thể bỏ luôn `INTERNET` nếu chỉ chạy offline hoàn toàn, hoặc giữ tối thiểu cho WebView chuẩn (app không gọi bất kỳ API ngoài nào).
4. Thay icon launcher bằng `resources/icon-1024.png` qua **Android Studio → New → Image Asset (Adaptive Launcher Icon)** với màu nền `#060c1a`.

### Bước 3: Tạo khóa ký Release Keystore & Sao lưu ngay
```powershell
keytool -genkey -v -keystore finney-piano-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias finney-release
```
- **BẮT BUỘC BACKUP:** Lưu ngay file `finney-piano-release.jks` + mật khẩu vào 2 nơi an toàn (Google Drive riêng tư & Password Manager). **Tuyệt đối không commit `.jks` lên GitHub.**

### Bước 4: Build file `.aab` ký hợp lệ
- Mở `android/` bằng Android Studio → **Build → Generate Signed App Bundle / APK → Android App Bundle (AAB)** → chọn `finney-piano-release.jks` → chọn `release` → tạo file tại:
  `android/app/release/app-release.aab`
- Kiểm tra chữ ký:
```powershell
jarsigner -verify -verbose -certs android/app/release/app-release.aab
```

---

## 2. Checklist QA Thiết bị thật (Bắt buộc PASS trước khi đẩy Track Test)

| Hạng mục QA | Android thật | iPad thật (PWA) | Kết quả |
| :--- | :---: | :---: | :--- |
| Cold start `< 2s`, không màn hình trắng | [ ] | [ ] | |
| Bật **Chế độ Máy bay (Airplane Mode)** mở app: đủ 10 bài, 5 bài Finney, 4 ảnh WebP, 11 giọng MP3 | [ ] | [ ] | |
| Chạm đa điểm 4 ngón cùng lúc (hợp âm không rè, không kẹt phím) | [ ] | [ ] | |
| Khóa màn hình / chuyển app rồi quay lại (`resume`): không kẹt nốt, âm thanh kêu lại bình thường | [ ] | [ ] | |
| **Toddler Mode (Bé 2–3 tuổi):** 7 phím lớn vừa màn hình, không cuộn ngang, không báo sai | [ ] | [ ] | |
| **Tập theo bài & Học cùng Finney:** hoàn thành 1 bài → lưu sao & Streak sau khi tắt mở lại app | [ ] | [ ] | |
| Mở nút **Quyền riêng tư** trong app: hiện modal song ngữ, không đẩy trẻ ra trình duyệt ngoài | [ ] | [ ] | |
| Đo `FinneyPiano.diagnostics.getStats()` trong DevTools: ghi nhận độ trễ thực tế | [ ] | [ ] | |

---

## 3. Checklist Google Play Console (`L-04`)

1. **Privacy Policy URL:** Đẩy `privacy.html` lên GitHub/Cloudflare Pages và dán URL `https://<domain>.pages.dev/privacy.html` vào mục *App content → Privacy policy*.
2. **Data Safety:** Chọn **No** (*Ứng dụng không thu thập hay chia sẻ bất kỳ dữ liệu người dùng nào*).
3. **Target Audience & Families Policy:**
   - Chọn nhóm tuổi: **5 & under** và **6–8**.
   - **Ads:** Chọn **No, my app does not contain ads**.
   - Xác nhận tuân thủ *Google Play Families Policy* (không thu dữ liệu trẻ, không dụ mua hàng, không link ngoài cho trẻ).
4. **IARC Content Rating:** Khai báo khảo sát (mức dự kiến: *Everyone / PEGI 3*).
5. **Store Listing Assets:**
   - App icon: `resources/playstore-512.png` (`512×512` PNG).
   - Feature graphic (`1024×500`) + tối thiểu 2 ảnh chụp màn hình điện thoại & 2 ảnh máy tính bảng (chụp từ bản chạy thật gồm *Chơi tự do*, *Bé 2–3 tuổi*, *Học cùng Finney*).
6. **Testing Track:** Upload `app-release.aab` lên **Closed Testing** (tài khoản cá nhân tạo sau 13/11/2023 cần tối thiểu **12 tester opt-in liên tục 14 ngày** trước khi xin Production access).
7. **Rollback / Hotfix:** Giữ sẵn `app-release.aab` bản trước; nếu có lỗi P0/P1, tăng `versionCode`, build bản vá và đẩy cập nhật ngay trên cùng track.

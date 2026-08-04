-- ============================================================
-- Database Seed Data
-- Generated: 2026-08-04T02:29:27Z
-- Tables: notes (16 rows), feature_logs (16 rows)
-- ============================================================

-- Reset sequences (run after migrations)
SELECT setval('feature_logs_no_seq', COALESCE((SELECT MAX(no) FROM feature_logs), 1), true);

-- ============================================================
-- Table: notes
-- ============================================================

INSERT INTO notes (id, title, content, category, status, priority, tags, created_at, updated_at, items, parent_id) VALUES ('c696d779-6a7c-4216-9538-1b0029b1f257', 'ExpoHub - 24/07/26', '1. Nambah Npwp field pada created agent admin pada portal exhibitor admin (done)
2. Assign agent admin dan agent user, sekarang sesuai schema yang sudah ada
3. QR Code ID Voucher , bisa lower case dan uppercase secara random (issued) (done)
4. bisa lihat team yang di management oleh exhibitor di portal superadmin (done)		
5.  Wording CS Support expohub (done)
6. noted untuk agent admin dan agent user rawan ketika event nya bareng , jadinya bisa transaksi tanpa harus di assign ke event', 'adjust', 'done', 'medium', '{}', '2026-07-27 13:17:20.098713+00', '2026-08-01 03:41:41.496+00', '[{"id": "f272358f-d358-40d6-aca8-056d2753ab29", "done": true, "text": "1. Nambah Npwp field pada created agent admin pada portal exhibitor admin (done)"}, {"id": "3dede141-a5ba-4818-a31c-3bcfec8cc411", "done": true, "text": "2. Assign agent admin dan agent user, sekarang sesuai schema yang sudah ada"}, {"id": "55c95f5b-a655-49e6-9219-a29c2ff765ed", "done": true, "text": "3. QR Code ID Voucher , bisa lower case dan uppercase secara random (issued) (done)"}, {"id": "95259983-1d8d-48d0-8aeb-684a2a417948", "done": true, "text": "4. bisa lihat team yang di management oleh exhibitor di portal superadmin (done)"}, {"id": "3827e284-70ce-42d6-aa45-6f3281838ac4", "done": true, "text": "6. noted untuk agent admin dan agent user rawan ketika event nya bareng , jadinya bisa transaksi tanpa harus di assign ke event"}]', NULL);
INSERT INTO notes (id, title, content, category, status, priority, tags, created_at, updated_at, items, parent_id) VALUES ('26402dad-a202-4458-8da1-a54c3d328372', 'ExpoHub - 25/07/26', '1. npwp kurang alert 16 digit di bagian assign pada bikin akun agent, alert popup lengkapi smua field
2. superadmin bisa lihat created akun yang di lakukan exhibitor untuk agent admin 
3. digital showcase di tampilakn di web giias (json)
4. Timestamps cancelled voucher
5. qrnya di tambahkan alert untuk di reedem di counter atau di kalimaya
6. tambahkan search di billing pada portal finance order refrence', 'adjust', 'done', 'medium', '{}', '2026-07-27 13:18:24.404041+00', '2026-07-28 11:14:37.718342+00', '[{"id": "18aa0d44-1943-4091-bf3e-6cc8aae7b932", "done": true, "text": "1. npwp kurang alert 16 digit di bagian assign pada bikin akun agent, alert popup lengkapi smua field"}, {"id": "a2218a86-69f6-48b6-91f5-37c3deea4e44", "done": true, "text": "2. superadmin bisa lihat created akun yang di lakukan exhibitor untuk agent admin"}, {"id": "a0b19cbe-ec55-4a9e-9f9b-8051f354ba15", "done": true, "text": "3. digital showcase di tampilakn di web giias (json)"}, {"id": "96d61f7f-aa1e-4c14-b6f5-af0b8302ee53", "done": true, "text": "4. Timestamps cancelled voucher"}, {"id": "79dee470-7ace-4c0c-87e2-fa43bcb01d13", "done": true, "text": "5. qrnya di tambahkan alert untuk di reedem di counter atau di kalimaya"}, {"id": "8acc81ed-a7b5-4a26-becc-da8dea4bf48e", "done": true, "text": "6. tambahkan search di billing pada portal finance order refrence"}]', NULL);


INSERT INTO notes (id, title, content, category, status, priority, tags, created_at, updated_at, items, parent_id) VALUES ('f8932b43-4e02-4424-bafa-38b4df8f136f', 'ExpoHub - 26/07/26', '# List Enhancement & Discussion

## 1. Log Voucher Adjustment (Complimentary Voucher)

### Latar Belakang

Saat ini belum terdapat riwayat (log) mengenai siapa **PO Hall** yang memberikan **Complimentary Voucher** kepada exhibitor.

### Studi Kasus

Terdapat exhibitor yang dikelola oleh lebih dari satu PO Hall. Masing-masing PO Hall memiliki akses untuk memberikan complimentary voucher. Namun setelah voucher diberikan, tidak ada informasi yang menunjukkan voucher tersebut diberikan oleh PO Hall yang mana.

Akibatnya, ketika terjadi pertanyaan atau perbedaan data, tim harus melakukan konfirmasi secara manual melalui chat kepada masing-masing PO Hall.

### Request

Menambahkan **Voucher Adjustment Log** yang mencatat informasi berikut:

* User/PO Hall yang memberikan voucher.
* Tanggal dan waktu pemberian.
* Jenis voucher.
* Jumlah voucher yang diberikan.
* Alasan pemberian (opsional).

### Benefit

* Mempermudah proses audit.
* Meningkatkan transparansi pemberian complimentary voucher.
* Mengurangi kebutuhan konfirmasi manual melalui chat.

---

## 2. Log Pembuatan Agent Admin & Agent User

### Latar Belakang

Saat ini belum tersedia informasi mengenai siapa yang membuat akun **Agent Admin** maupun **Agent User**.

### Studi Kasus

Sebagai contoh:

* Exhibitor membuat Agent Admin.
* Agent Admin membuat Agent User.
* Agent Admin juga masih dapat membuat Agent Admin lainnya.

Namun tidak terdapat riwayat yang menunjukkan siapa pembuat setiap akun tersebut.

### Request

Menambahkan informasi **Created By** pada setiap akun, sehingga dapat diketahui:

* Username pembuat akun.
* Role pembuat akun.
* Tanggal dan waktu pembuatan akun.

Contoh:

* Agent Admin → Created by: Exhibitor A
* Agent User → Created by: Agent Admin John
* Agent Admin 2 → Created by: Agent Admin John

### Catatan

**Status: Out of Scope**

Fitur ini merupakan enhancement dan dapat dipertimbangkan untuk pengembangan berikutnya.

---

## 3. Invoice Issued Mengikuti Company User

### Latar Belakang

Saat ini ketika Agent Admin membuat **Global Agent User**, informasi **Company** pada Invoice Issued akan mengikuti company milik Agent Admin pertama yang membuat akun tersebut.

### Studi Kasus

Contoh:

* Agent Admin berasal dari **PT ABC**.
* Agent Admin membuat Global Agent User.
* Ketika Agent User melakukan transaksi, Invoice Issued masih menggunakan **PT ABC**, padahal seharusnya menggunakan company milik Agent User tersebut.

### Request

Invoice Issued sebaiknya menampilkan **Company** sesuai dengan user yang melakukan transaksi (login), bukan selalu mengikuti company Agent Admin pertama.

### Catatan

Perlu didiskusikan lebih lanjut dengan **Kak Nabila** (PIC: Mas Eky).

---

## 4. Disable Create Agent Admin pada Agent Admin

### Latar Belakang

Saat ini Agent Admin masih memiliki hak untuk membuat Agent Admin lainnya melalui menu Team Management.

Padahal dalam satu Team Management, kebutuhan bisnis umumnya hanya memerlukan satu Agent Admin, sedangkan anggota lainnya cukup sebagai Agent User.

### Request

Menghilangkan hak akses atau tombol **Create Agent Admin** pada akun Agent Admin, sehingga Agent Admin hanya dapat membuat **Agent User**.

### Concern

Perlu dipastikan dampaknya terhadap data yang sudah ada, misalnya:

* Apakah Agent Admin yang sebelumnya dibuat oleh Agent Admin lain tetap dapat login.
* Apakah perubahan ini hanya menonaktifkan fitur pembuatan Agent Admin tanpa memengaruhi akun yang sudah ada.

### Catatan

Fitur Create Agent Admin pada level Agent Admin dinilai cukup redundan karena berada dalam Team Management yang sama. Apabila masih terdapat kebutuhan bisnis tertentu, perlu didiskusikan kembali.

---

## 5. Wording ID Card Voucher Dapat Diubah (CRUD)

### Latar Belakang

Saat ini wording atau teks pada halaman **ID Card Voucher** masih bersifat statis sehingga setiap perubahan harus dilakukan melalui perubahan sistem.

### Request

Membuat wording menjadi **dinamis** sehingga dapat dikelola melalui halaman konfigurasi (CRUD).

Contoh yang dapat diubah:

* Judul.
* Deskripsi.
* Informasi tambahan.
* Disclaimer.

### Benefit

* Tidak memerlukan deployment ketika ada perubahan wording.
* Lebih fleksibel untuk setiap event.
* Memudahkan tim operasional dalam melakukan penyesuaian.

---

## 6. Pembelian Voucher pada Event yang Berjalan Bersamaan

### Latar Belakang

Pada event berikutnya, seperti **GJAW** dan **IMOS**, kedua event akan berlangsung pada periode yang bersamaan.

### Concern

Perlu dipastikan mekanisme pembelian:

* ID Card Voucher.
* Invitation Voucher.

Agar transaksi antar event tidak saling tercampur.

Hal-hal yang perlu dipastikan antara lain:

* Validasi voucher berdasarkan event.
* Mekanisme pembelian apabila user mengikuti lebih dari satu event.
* Pemisahan invoice dan transaksi untuk masing-masing event.

### Catatan

Perlu didiskusikan lebih lanjut dengan **Pak Wahyu** (PIC: Mas Eky).

---

# Summary

| No | Request                                              | Status                               |
| -- | ---------------------------------------------------- | ------------------------------------ |
| 1  | Log Voucher Adjustment (Complimentary Voucher)       | Enhancement                          |
| 2  | Log Created By Agent Admin & Agent User              | Out of Scope (Perlu Pertimbangan)    |
| 3  | Invoice Issued mengikuti Company User                | Perlu Diskusi (Mas Eky & Kak Nabila) |
| 4  | Disable Create Agent Admin pada Agent Admin          | Perlu Diskusi Dampak Existing Data   |
| 5  | Wording ID Card Voucher dapat di-CRUD                | Enhancement                          |
| 6  | Mekanisme Voucher pada Event Bersamaan (GJAW & IMOS) | Perlu Diskusi (Mas Eky & Pak Wahyu)  |', 'adjust', 'done', 'medium', '{"Log Pembuatan Agent Admin & Agent User (DONE)","Disable Create Agent Admin pada Agent Admin (DONE)"}', '2026-07-27 13:22:10.007551+00', '2026-07-30 13:42:56.007824+00', '[{"id": "229731fb-ed01-4833-835e-33c813c559a3", "done": false, "text": "1. Log Voucher Adjustment (Complimentary Voucher)"}, {"id": "3ba37ab7-8c75-447f-a6e7-b5c576ef1826", "done": true, "text": "2. Log Pembuatan Agent Admin & Agent User"}, {"id": "339a5edb-a6d3-409a-a413-c5b965441d97", "done": false, "text": "3. Invoice Issued Mengikuti Company User"}, {"id": "217e4403-9d44-4120-b109-b9d915e2473a", "done": true, "text": "4. Disable Create Agent Admin pada Agent Admin"}, {"id": "62e51696-71cf-406b-ac61-53bea5c3b1c0", "done": false, "text": "5. Wording ID Card Voucher Dapat Diubah (CRUD)"}, {"id": "e9795caa-190b-428c-84c1-36ff2648a037", "done": true, "text": "6. JSON Digital Show Case"}]', NULL);


INSERT INTO notes (id, title, content, category, status, priority, tags, created_at, updated_at, items, parent_id) VALUES ('6b28faf6-d5fd-4f92-92c1-5e20c85aaffb', 'ExpoHub - 27/07/26', '', 'adjust', 'open', 'medium', '{"alert box hold di create jika sudah multiple event"}', '2026-07-27 13:25:03.548097+00', '2026-07-28 11:10:10.802642+00', '[{"id": "7e841f93-5489-4545-8df7-f06317066254", "done": false, "text": "1. semua alert box dibikin user friendly, terutama ketika session habis atau npwp tidak valid"}, {"id": "c0e5987b-73be-4a1f-9ce4-d54c26eab469", "done": false, "text": "2.  Refresing page otomatis mas, untuk status ."}, {"id": "6b2a8c1d-e867-4b54-904e-31eb618e78bb", "done": false, "text": "3. Tambahkan search pada module user (spesific tenant)"}]', NULL);


INSERT INTO notes (id, title, content, category, status, priority, tags, created_at, updated_at, items, parent_id) VALUES ('66eaee3b-131c-4f57-bade-3e5d8a3ba274', 'ExpoHub - 28/07/26', '', 'adjust', 'in_progress', 'medium', '{}', '2026-07-28 04:41:09.833775+00', '2026-07-30 13:42:27.27001+00', '[{"id": "61d33fc9-297d-4917-bd7a-0d0ed87c2b18", "done": true, "text": "1. Paging History QR Code"}, {"id": "7d80893a-be71-4503-9815-bd066b88bc57", "done": false, "text": "2. Cuman beberapa orang finance saja yang bisa mark as paid, mas ardi dan mba nelfa"}, {"id": "d154e08a-2b37-461f-a3ae-ad3706075002", "done": true, "text": "3. paging urgent karena exhibitor harus punya visibility history reedemed qr"}]', NULL);


INSERT INTO notes (id, title, content, category, status, priority, tags, created_at, updated_at, items, parent_id) VALUES ('ce512599-922a-4c6a-98e8-44d300ab58c7', 'ExpoHub 30/7/26', 'Assalamualaikum Mas Eky.

Terkait case kemarin, kami menemukan issue pada proses download file di perangkat mobile (Android). Saat exhibitor maupun agent user menekan tombol **Download**, browser hanya menampilkan prompt **Buka**. Jika pengguna tidak menekan **Buka**, file tidak tersimpan di folder **Download**, sehingga dari sisi user terlihat seperti download gagal.

Mohon dicek apakah mekanisme download dapat diubah menjadi **force download**, sehingga setelah tombol **Download** ditekan, browser langsung menyimpan file ke folder **Download** tanpa memerlukan aksi tambahan dari pengguna.

Kemungkinan yang dapat dicek:

* Response header dari backend Go, terutama `Content-Disposition: attachment; filename=...`.
* `Content-Type` yang dikirim sudah sesuai dengan jenis file.
* Mekanisme download di frontend Next.js (misalnya menggunakan Blob/Object URL atau `window.open`) agar kompatibel dengan browser mobile.

Tujuannya agar proses download di perangkat mobile memiliki perilaku yang sama seperti di desktop, yaitu file langsung tersimpan setelah pengguna menekan tombol **Download**.', 'adjust', 'open', 'medium', '{"Jadinya buat alert dan action di fitur module invitation card"}', '2026-07-30 10:35:37.673307+00', '2026-08-01 09:59:58.873162+00', '[{"id": "e1620260-805c-47e4-ace0-398131b2babc", "done": true, "text": "Buat logs invitation card di superadmin dan bisa di download"}]', NULL);



-- ============================================================
-- Table: feature_logs
-- ============================================================

INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('90864ee3-601b-4e7f-9608-9d71b581246a', 1, 'Field NPWP pada Create Agent Admin', 'Menambahkan field NPWP saat membuat akun Agent Admin di portal Exhibitor Admin, supaya data perpajakan agent tercatat sejak awal pembuatan akun.', 'Exhibitor', 'adjust', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/fe92f76c-46bf-47e1-a25d-39af3faeefef.png', NULL, '2026-08-02 07:55:33.910289+00', '2026-08-02 08:05:59.774301+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('e9d2ba59-1ece-4e22-a803-52a1436be591', 2, 'Random Case QR Code ID Voucher', 'QR Code ID Voucher sekarang bisa generate kombinasi huruf lowercase dan uppercase secara random, memperbaiki issue format ID voucher sebelumnya.', 'Exhibitor, Agent User', 'bugfix', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/7a6fdd94-5947-4120-939d-f6152195d361.png', NULL, '2026-08-02 07:58:39.271798+00', '2026-08-02 07:58:39.271798+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('4df02e29-c27e-47c1-a868-fe94249af2d4', 3, 'Lihat Team Management Exhibitor', 'SuperAdmin bisa melihat daftar team yang dikelola (di-manage) oleh masing-masing Exhibitor langsung dari portal SuperAdmin.', 'Super Admin', 'new_feature', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/c1ac746d-7562-472d-ba2e-dece51065a99.png', NULL, '2026-08-02 08:00:03.380742+00', '2026-08-02 08:00:03.380742+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('1d94b61c-c9ce-4f1d-8fea-778c1faca5cd', 4, 'Lihat Team Management Agent Admin', 'SuperAdmin bisa melihat daftar team yang dikelola (di-manage) oleh masing-masing Exhibitor langsung dari portal SuperAdmin.', 'Super Admin', 'new_feature', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/d3d19d0f-a9fb-4c2a-bc7a-2e35d2f08970.png', NULL, '2026-08-02 08:01:18.108661+00', '2026-08-02 08:01:18.108661+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('a8e08532-3ee5-4b3f-967f-a15a0a384ea6', 5, 'Update Wording CS Support', 'Penyesuaian copy/wording pada bagian CS Support ExpoHub supaya lebih jelas dan konsisten untuk user.', 'Exhibitor, Agent User', 'new_feature', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/2e7075bd-ecd5-4ee6-9ddf-5698f5771faf.png', NULL, '2026-08-02 08:01:55.309079+00', '2026-08-02 08:01:55.309079+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('3afae2f6-44b5-4b7d-b42e-56e556ec0b49', 6, 'Alert Validasi NPWP 16 Digit', 'Menambahkan alert popup saat assign/bikin akun Agent jika NPWP belum 16 digit atau field belum lengkap, meminta user melengkapi semua field sebelum submit.', 'Exhibitor', 'enhancement', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/29c0a275-7a26-4216-88db-911c61a6bf29.png', NULL, '2026-08-02 08:02:31.162653+00', '2026-08-02 08:02:31.162653+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('a8a061ba-1e6f-4473-b658-82599c555205', 7, 'SuperAdmin Lihat Akun Agent Admin Buatan Exhibitor', 'SuperAdmin bisa melihat akun Agent Admin yang dibuat (created) oleh Exhibitor, untuk keperluan monitoring dan audit akun.', 'Super Admin', 'new_feature', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/b389f2e8-f1b9-43ff-b8c0-38677d39f1e3.png', NULL, '2026-08-02 08:04:57.545365+00', '2026-08-02 08:04:57.545365+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('fdd23f04-efbc-4f2e-bc41-397caca0e96c', 8, 'Digital Showcase di Web GIIAS', 'Menampilkan digital showcase (data JSON) exhibitor di website GIIAS, terintegrasi dari data ExpoHub 360.', 'Superadmin', 'enhancement', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/1bfb5ca7-321a-4b77-b40b-b4e7a0780bc4.png', NULL, '2026-08-02 08:05:51.651331+00', '2026-08-02 08:05:51.651331+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('a384748c-6cd4-415c-a376-90b455f820ad', 9, 'Timestamp Voucher Cancelled', 'Menambahkan timestamp (waktu) saat voucher di-cancel, supaya ada jejak waktu pembatalan voucher yang jelas.', 'Exhbitor dan Agent User', 'adjust', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/3b929ff1-e192-4084-8644-0af3fae22fdc.png', NULL, '2026-08-02 08:06:54.714285+00', '2026-08-02 08:06:54.714285+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('44c601f7-45df-4ef2-9eaa-76fc29f648f9', 10, 'Alert Lokasi Redeem QR', 'Menambahkan alert pada QR code untuk menginformasikan lokasi redeem, Kalimaya.', 'Exhibitor dan Agent User', 'adjust', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/9f113007-3d16-464d-8497-2d9a7e43245d.png', NULL, '2026-08-02 08:07:45.110318+00', '2026-08-02 08:07:45.110318+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('18aafefe-c615-429f-9d9c-4e20dc66fe56', 11, 'Search Order Reference di Billing', 'Menambahkan fitur search berdasarkan order reference pada halaman billing di portal EO Finance.', 'EO Finance', 'adjust', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/52ae1f86-ccf7-4d01-84b8-1d9f42345fbb.png', NULL, '2026-08-02 08:08:20.625027+00', '2026-08-02 08:08:20.625027+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('60df90a1-215c-4bad-a32f-2506ed0e10f5', 12, 'Disable Create Agent Admin (Agent Admin)', 'Menonaktifkan (disable) opsi Create Agent Admin pada portal Agent Admin, supaya pembuatan akun Agent Admin hanya bisa dilakukan dari role yang berwenang.', 'Agent Admin', 'enhancement', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/5c170cab-cd83-4de8-957c-13b28fdda509.png', NULL, '2026-08-02 08:08:51.81858+00', '2026-08-02 08:08:51.81858+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('ded83afc-51c2-473f-af66-e0b0e1df9915', 13, 'Alert & Action Download ZIP Invitation Card', 'Menambahkan alert dan action tambahan saat proses download ZIP file invitation card, supaya user mendapat notifikasi status download.', 'Exhibitor', 'enhancement', 'done', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/0f83c00d-9612-47d5-a102-8f2a5a969f3f.png', NULL, '2026-08-02 08:09:27.159331+00', '2026-08-02 08:09:27.159331+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('435632dc-dc61-40b2-bbf8-b3943ecbe237', 14, 'Restriksi Akses Mark as Paid', 'Membatasi fitur Mark as Paid pada Portal Finance', 'EO Finance', 'enhancement', 'on_hold', NULL, NULL, '2026-08-02 08:20:53.050213+00', '2026-08-02 08:22:17.430747+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('6e394a2b-3158-493e-ba2e-353aec4048de', 15, 'User-Friendly Alert Box (Session Expired & NPWP Invalid)', 'Merapihkan seluruh alert box agar lebih User Friendly', 'All Portal', 'enhancement', 'on_hold', NULL, NULL, '2026-08-02 08:24:40.857931+00', '2026-08-02 08:24:40.857931+00');
INSERT INTO feature_logs (id, no, feature_name, description, module, category, status, screenshot_url, notes, created_at, updated_at) VALUES ('77864917-b052-4e8d-820a-e8699c35cddc', 16, 'Search pada Module User (Per Tenant)', 'Menambahkan fitur search pada module user, agar mencari exhibitor/tenant secara spesifik', 'Superadmin', 'adjust', 'on_hold', 'https://jqjkingsqhguslkdwhlj.supabase.co/storage/v1/object/public/feature-screenshots/4633589f-f22c-49a0-9e87-58335f6b988c.png', NULL, '2026-08-02 08:26:20.399628+00', '2026-08-02 08:27:16.043069+00');

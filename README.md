<div align="center">

# YouTube Music Desktop

**แอปพลิเคชัน YouTube Music สำหรับ Desktop พร้อมระบบ Plugins ปรับแต่งเสียง บล็อกโฆษณา และการควบคุมระดับสูง**

[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux-0078D6?style=flat-square&logo=windows&logoColor=white)](https://github.com/phwyverysad/youtube-music-desktop)
[![Language](https://img.shields.io/badge/Language-TypeScript%20%7C%20Electron-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Framework](https://img.shields.io/badge/Framework-Solid.js-446b9e?style=flat-square&logo=solid&logoColor=white)](https://www.solidjs.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](license)
[![Download](https://img.shields.io/badge/Download-Latest%20Release-brightgreen?style=flat-square)](https://github.com/phwyverysad/youtube-music-desktop/releases)
[![GitHub Stars](https://img.shields.io/github/stars/phwyverysad/youtube-music-desktop?style=flat-square&color=gold)](https://github.com/phwyverysad/youtube-music-desktop/stargazers)
[![GitHub Issues](https://img.shields.io/github/issues/phwyverysad/youtube-music-desktop?style=flat-square&color=orange)](https://github.com/phwyverysad/youtube-music-desktop/issues)

[ภาพรวม](#ภาพรวม) | [ฟีเจอร์หลัก](#ฟีเจอร์หลัก) | [รูปแบบตัวติดตั้ง](#รูปแบบตัวติดตั้ง) | [การใช้งาน](#การใช้งาน) | [การคอมไพล์จาก Source Code](#การคอมไพล์จาก-source-code) | [ความปลอดภัยและประสิทธิภาพ](#ความปลอดภัยและประสิทธิภาพ) | [สัญญาอนุญาต](#สัญญาอนุญาต)

</div>

---

## ภาพรวม

YouTube Music Desktop คือแอปพลิเคชันเล่นเพลง YouTube Music แบบสแตนด์อโลนสำหรับ Desktop (Windows, macOS, Linux) พัฒนาด้วย Electron, TypeScript และ Solid.js ออกแบบมาเพื่อเพิ่มประสิทธิภาพการฟังเพลง ไม่มีโฆษณาคั่น พร้อมระบบ Plugins ปรับแต่งเสียงและควบคุมการทำงานระดับระบบ

---

## ฟีเจอร์หลัก

### การเล่นเพลงและปลั๊กอิน
* **AdBlocker**: บล็อกโฆษณาวิดีโอและแบนเนอร์ทั้งหมดโดยอัตโนมัติ
* **Synced Lyrics**: แสดงเนื้อเพลงวิ่งตามจังหวะแบบเรียลไทม์
* **Discord Rich Presence**: แสดงสถานะเพลงและเวลาบน Discord
* **Music Downloader**: ดาวน์โหลดเพลงและเพลย์ลิสต์ลงเครื่อง
* **Music Together**: ระบบฟังเพลงพร้อมกันกับผู้อื่นแบบเรียลไทม์

### ระบบเสียงและการแสดงผล
* **Equalizer**: ปรับแต่งย่านความถี่เสียงและพรีเซ็ตสำเร็จรูป
* **Skip Silences**: ข้ามช่วงเงียบต้นเพลงและท้ายเพลงอัตโนมัติ
* **Crossfade**: ปรับการเปลี่ยนเพลงให้สมูทต่อเนื่อง
* **Visualizer**: กราฟิกคลื่นเสียงตอบสนองตามจังหวะดนตรี
* **Precise Volume**: ปรับระดับเสียงได้อย่างละเอียด

### การควบคุมและระบบ
* **Global Shortcuts**: ควบคุมการเล่นเพลงผ่านปุ่มคีย์บอร์ดจากทุกหน้าต่าง
* **System Tray & Mini Player**: ย่อโปรแกรมลง Tray และควบคุมผ่าน Taskbar
* **Windows Notifications**: แจ้งเตือนชื่อเพลงและกดเปลี่ยนเพลงจากการแจ้งเตือน
* **Custom Output Device**: เลือกอุปกรณ์ขับเสียงได้โดยตรงจากโปรแกรม
* **Privacy First**: บล็อก Telemetry และไม่มีการเก็บข้อมูลผู้ใช้

---

## รูปแบบตัวติดตั้ง

| รูปแบบ | ไฟล์ | ขนาด | คำอธิบาย |
| :--- | :--- | :---: | :--- |
| **Portable** | `YouTube Music 3.12.0.exe` | ~98 MB | ไฟล์เดี่ยวเปิดใช้งานได้ทันที ไม่ต้องติดตั้ง พกพาใส่ USB ได้ |
| **Full Installer** | `YouTube Music Setup 3.12.0.exe` | ~98 MB | ตัวติดตั้งออฟไลน์ ติดตั้งลง `C:\Program Files` และสร้างทางลัดบน Desktop |
| **Web Installer** | `YouTube Music Web Setup 3.12.0.exe` | ~0.66 MB | ตัวติดตั้งขนาดเล็กพิเศษ (670 KB) ดาวน์โหลดข้อมูลระหว่างติดตั้ง |

---

## การใช้งาน

1. ดาวน์โหลดไฟล์เวอร์ชันล่าสุดจากหน้า [Releases](https://github.com/phwyverysad/youtube-music-desktop/releases)
2. สำหรับ Portable: เปิดไฟล์ `YouTube Music 3.12.0.exe` เพื่อใช้งานได้ทันที
3. สำหรับ Installer: ติดตั้งลงเครื่อง โปรแกรมจะติดตั้งไปที่ `C:\Program Files\YouTube Music` และสร้างทางลัดหน้า Desktop
4. เข้าสู่ระบบด้วยบัญชี Google เพื่อใช้งานเพลย์ลิสต์ส่วนตัว
5. จัดการเปิดหรือปิดฟังก์ชันเสริมได้ที่เมนู Plugins

---

## การคอมไพล์จาก Source Code

### สิ่งที่จำเป็นต้องมี
* Node.js 22.0.0 ขึ้นไป
* pnpm 11.0.0 ขึ้นไป
* Git

### ขั้นตอนการคอมไพล์
1. โคลนคลังข้อมูล:
   ```bash
   git clone https://github.com/phwyverysad/youtube-music-desktop.git
   cd youtube-music-desktop
   ```

2. ติดตั้ง Dependencies:
   ```bash
   pnpm install
   ```

3. รันในโหมดพัฒนา:
   ```bash
   pnpm dev
   ```

4. คอมไพล์โปรเจกต์ (Windows):
   ```bash
   pnpm clean
   pnpm build
   pnpm electron-builder --win portable:x64 nsis:x64 nsis-web:x64 -p never
   ```

---

## ความปลอดภัยและประสิทธิภาพ

* **ทำงานรวดเร็ว**: สถาปัตยกรรม Vite + Electron พร้อม Solid.js ใช้ทรัพยากรต่ำ
* **ไม่มีโค้ดแฝง**: ไม่มีการส่งข้อมูลสถิติหรือ Tracking ใดๆ ออกนอกเครื่อง
* **โอเพนซอร์ส**: ตรวจสอบซอร์สโค้ดได้ทั้งหมด

---

## สัญญาอนุญาต

โปรเจกต์นี้เผยแพร่ภายใต้สัญญาอนุญาต MIT License

```
MIT License - Copyright (c) 2026 phwyverysad
```

> [!NOTE]
> ข้อสงวนสิทธิ์ (Disclaimer): ซอฟต์แวร์นี้เป็นโครงการอิสระ (Unofficial Desktop Client) ไม่มีส่วนเกี่ยวข้อง ได้รับการสนับสนุน หรือรับรองโดย Google LLC หรือ YouTube เครื่องหมายการค้าทั้งหมดเป็นกรรมสิทธิ์ของเจ้าของลิขสิทธิ์

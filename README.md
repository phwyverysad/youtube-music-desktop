<div align="center">

# 🎵 YouTube Music Desktop

**แอปพลิเคชัน YouTube Music สำหรับ Desktop พร้อมระบบ Plugins ปรับแต่งเสียง บล็อกโฆษณา และฟังก์ชันการควบคุมระดับสูง**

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

**YouTube Music Desktop** คือโปรแกรมเล่นเพลง YouTube Music แบบสแตนด์อโลนสำหรับ Desktop (Windows, macOS, Linux) พัฒนาด้วย **Electron + TypeScript + Solid.js** โดยมุ่งเน้นการมอบประสบการณ์การฟังเพลงที่ไร้รอยต่อ รวดเร็ว ไร้โฆษณารบกวน พร้อมระบบเสริม (Plugins Ecosystem) มากมายที่ช่วยให้คุณควบคุมเสียง เนื้อเพลง คีย์ลัด และการเชื่อมต่อกับแอปพลิเคชันภายนอกได้อย่างอิสระ

---

## ฟีเจอร์หลัก

### 🎵 การเล่นเพลง & ปลั๊กอินเสริมยอดนิยม (Plugins & Playback)
* **AdBlocker ในตัว**: บล็อกโฆษณาวิดีโอและแบนเนอร์ทั้งหมดโดยอัตโนมัติ ฟังเพลงได้ต่อเนื่องไม่มีสะดุด
* **Synced Lyrics**: แสดงเนื้อเพลงแบบซิงโครไนซ์วิ่งตามจังหวะเพลง รองรับทั้ง MusixMatch, YTMusic และไฟล์ LRC
* **Discord Rich Presence**: แสดงเพลงที่กำลังเล่น ชื่อศิลปิน อัลบั้ม และสถานะ Progress bar บนโปรไฟล์ Discord ของคุณแบบ Real-time
* **Music Downloader**: ดาวน์โหลดเพลงหรือเพลย์ลิสต์ลงเครื่องในรูปแบบ MP3/AAC ได้โดยตรง
* **Music Together**: ฟังเพลงไปพร้อมๆ กันกับเพื่อนแบบเรียลไทม์ผ่านระบบ Peer-to-Peer / Room

### 🎛️ ระบบเสียง & การแสดงผล (Audio & Visuals)
* **Equalizer (EQ)**: ปรับแต่งย่านความถี่เสียงได้ละเอียด พร้อมพรีเซ็ตสำเร็จรูป (Rock, Pop, Bass Boost, Flat ฯลฯ)
* **Skip Silences**: ข้ามช่วงเงียบต้นเพลง/ท้ายเพลงโดยอัตโนมัติ ไม่ต้องเสียเวลารอ
* **Crossfade**: ผสมผสานช่วงต่อระหว่างเพลงแบบไร้รอยต่อ (Smooth transition)
* **Visualizer**: แสดงกราฟิกคลื่นเสียง (Waveform / Butterchurn) ตอบสนองตามจังหวะดนตรี
* **Precise Volume Control**: ปรับระดับเสียงได้ละเอียดด้วย Scroll wheel หรือคีย์ลัด ป้องกันเสียงดังกระชาก

### ⚡ ความสะดวก & การควบคุมระดับระบบ (Control & Utilities)
* **Global Shortcuts & Media Keys**: รองรับปุ่ม Multimedia บนคีย์บอร์ดทุกชนิด (Play/Pause, Next, Prev, Volume) แม้โปรแกรมจะพับย่ออยู่
* **System Tray & Mini Player**: ย่อโปรแกรมลง System Tray และควบคุมการเล่นเพลงผ่านปุ่มลัด Taskbar
* **Windows Interactive Toast Notifications**: แจ้งเตือนชื่อเพลงเมื่อเปลี่ยนแทร็ก พร้อมปุ่มกด Play/Pause/Next จากหน้าต่างแจ้งเตือนของ Windows
* **Custom Output Device**: สลับและเลือกอุปกรณ์ขับเสียง (ลำโพง / หูฟัง) ได้โดยตรงจากในโปรแกรม
* **Do Not Track & Privacy**: ปกป้องความเป็นส่วนตัว บล็อก Telemetry และ Tracking ต่างๆ

---

## รูปแบบตัวติดตั้ง

โปรเจกต์นี้มีตัวเลือกการใช้งานบน Windows ให้เลือก 3 รูปแบบตามความต้องการ:

| รูปแบบ | ไฟล์ | ขนาด | คำอธิบาย |
| :--- | :--- | :---: | :--- |
| **🚀 Portable** | `YouTube Music 3.12.0.exe` | ~98 MB | **ไฟล์เดียวเปิดใช้งานได้ทันที** ไม่ต้องติดตั้ง พกพาใส่ USB แฟลชไดรฟ์ไปใช้เครื่องอื่นได้สะดวก |
| **📦 Full Installer** | `YouTube Music Setup 3.12.0.exe` | ~98 MB | **ตัวติดตั้งออฟไลน์สมบูรณ์** ติดตั้งลง `C:\Program Files` สร้างทางลัดหน้า Desktop และ Start Menu |
| **⚡ Web Installer** | `YouTube Music Web Setup 3.12.0.exe` | ~0.66 MB | **ตัวติดตั้งขนาดเล็กพิเศษ (670 KB)** ดาวน์โหลดแพ็กเกจขณะติดตั้ง เหมาะสำหรับการแชร์ไฟล์ขนาดเบา |

---

## การใช้งาน

1. ดาวน์โหลดไฟล์เวอร์ชันล่าสุดจากหน้า [Releases](https://github.com/phwyverysad/youtube-music-desktop/releases)
2. **สำหรับ Portable**: ดับเบิ้ลคลิกไฟล์ `YouTube Music 3.12.0.exe` เพื่อเริ่มฟังเพลงได้ทันที
3. **สำหรับ Installer**: ดับเบิ้ลคลิกเพื่อติดตั้ง โปรแกรมจะติดตั้งไปยัง `C:\Program Files\YouTube Music` และสร้างทางลัดบน Desktop ให้อัตโนมัติ
4. เข้าสู่ระบบด้วยบัญชี Google/YouTube ของคุณเพื่อใช้งานเพลย์ลิสต์ส่วนตัว
5. คลิกที่เมนู **Plugins** ด้านบนเพื่อเปิดใช้งานฟังก์ชันเสริมต่างๆ เช่น Discord RPC, Equalizer, Synced Lyrics ตามต้องการ

---

## การคอมไพล์จาก Source Code

### สิ่งที่จำเป็นต้องมี
* **Node.js**: เวอร์ชัน 22.0.0 ขึ้นไป
* **pnpm**: เวอร์ชัน 11.0.0 ขึ้นไป
* **Git**

### ขั้นตอนการคอมไพล์
1. โคลนคลังข้อมูล (Repository):
   ```bash
   git clone https://github.com/phwyverysad/youtube-music-desktop.git
   cd youtube-music-desktop
   ```

2. ติดตั้ง Dependencies:
   ```bash
   pnpm install
   ```

3. รันในโหมดพัฒนา (Development Mode):
   ```bash
   pnpm dev
   ```

4. คอมไพล์โปรเจกต์และสร้างแพ็กเกจตัวติดตั้ง (Windows):
   ```bash
   # คอมไพล์สร้างทั้ง Portable, Full Installer และ Web Installer
   pnpm clean
   pnpm build
   pnpm electron-builder --win portable:x64 nsis:x64 nsis-web:x64 -p never
   ```
   *ไฟล์ผลลัพธ์ทั้งหมดจะอยู่ในโฟลเดอร์ `pack/`*

---

## ความปลอดภัยและประสิทธิภาพ

* **รวดเร็วและใช้หน่วยความจำอย่างคุ้มค่า**: สร้างด้วยสถาปัตยกรรม Vite + Electron ล่าสุด พร้อม Solid.js ที่ไม่สร้าง Virtual DOM overhead
* **ปราศจาก Bloatware & Spyware**: ไม่มีโค้ดแฝง ไม่มีการเก็บสถิติผู้ใช้ (No telemetry tracking)
* **โอเพนซอร์ส 100%**: โค้ดทั้งหมดเปิดเผยและผ่านการตรวจสอบอย่างละเอียด

---

## สัญญาอนุญาต

โปรเจกต์นี้เผยแพร่ภายใต้สัญญาอนุญาต **MIT License**

```
MIT License - Copyright (c) 2026 phwyverysad
```

> [!NOTE]
> **ข้อสงวนสิทธิ์ (Disclaimer)**: ซอฟต์แวร์นี้เป็นโครงการอิสระ (Unofficial Desktop Client) ไม่มีส่วนเกี่ยวข้อง ได้รับการสนับสนุน หรือรับรองโดย Google LLC หรือ YouTube แต่อย่างใด เครื่องหมายการค้าทั้งหมดเป็นกรรมสิทธิ์ของเจ้าของลิขสิทธิ์

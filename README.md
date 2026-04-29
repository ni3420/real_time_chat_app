
# <p align="center">🚀 CONNECT</p>

<p align="center">
  <strong>A Premium Real-Time Chat Experience</strong><br />
  High-fidelity messaging built with React 19, Tailwind CSS 4, and Appwrite.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Appwrite-Backend-F02E65?style=for-the-badge&logo=appwrite&logoColor=white" />
  <img src="https://img.shields.io/badge/Redux-Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white" />
</p>

---

## 🎭 Project Philosophy
**Connect** is designed with a **cinematic and minimalist** approach. It moves away from cluttered interfaces to focus on what matters most: your conversations. Experience smooth transitions, instant feedback, and a clean workspace.

---

## ⚡ Core Features

- **🛡️ Secure Authentication** – Robust login/signup flow powered by Appwrite Auth.
- **💬 Real-Time Streams** – Sub-second message delivery using Appwrite Realtime.
- **📁 Media Storage** – Drag-and-drop file sharing with secure cloud buckets.
- **✨ Expression Engine** – Integrated Giphy search for rich media communication.
- **🌗 Cinematic UI** – Fully responsive, dark-mode optimized interface with Tailwind 4.
- **🧠 State Management** – Predictive UI updates and global state handled by Redux Toolkit.

---

## 🛠️ Technical Implementation

| Feature | Technology |
| :--- | :--- |
| **Framework** | React 19 (Vite 8) |
| **Styling** | Tailwind CSS 4 |
| **Backend** | Appwrite Cloud |
| **Validation** | Zod + React Hook Form |
| **State** | Redux Toolkit |
| **Notifications** | React Hot Toast |

---

## 📂 Architecture

```text
root/
├── src/
│   ├── Appwrite/       # Realtime & Auth Logic
│   ├── components/     # Atomic UI Components
│   ├── pages/          # Main Views (Chat, Login, Register)
│   ├── redux-store/    # Global State Slices
│   ├── Zod/            # Validation Schemas
│   └── App.jsx         # Routing & Init
├── .env.example        # Environment Template
└── tailwind.config.js  # Custom Design Tokens



git clone [https://github.com/ni3420/website.git](https://github.com/ni3420/website.git)
cd website
npm install
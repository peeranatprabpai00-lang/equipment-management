import { useState, useEffect, useRef, createContext, useContext } from 'react';

import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import JsBarcode from 'jsbarcode';
import axios from 'axios';
import * as XLSX from 'xlsx';

// =========================================================================
// CONFIRMATION DIALOG MODAL SYSTEM (แทนที่ window.confirm แบบดั้งเดิม)
// =========================================================================
export const ConfirmContext = createContext({
  showConfirm: () => {}
});

export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmModal({ isOpen, title, message, confirmText = 'ยืนยัน', cancelText = 'ยกเลิก', type = 'danger', onConfirm, onCancel }) {
  if (!isOpen) return null;
  const isDanger = type === 'danger';
  const isWarning = type === 'warning';
  const isSuccess = type === 'success';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200 no-print">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden transform transition-all p-6 text-center">
        {/* Icon */}
        <div className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
          isDanger ? 'bg-rose-50 text-rose-600' :
          isWarning ? 'bg-amber-50 text-amber-600' :
          isSuccess ? 'bg-emerald-50 text-emerald-600' :
          'bg-sky-50 text-[#005691]'
        }`}>
          {isDanger ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          ) : isWarning ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          ) : (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-slate-800 mb-2 font-heading">
          {title || 'ยืนยันการดำเนินการ'}
        </h3>

        {/* Message */}
        <p className="text-xs text-slate-500 mb-6 leading-relaxed px-2">
          {message}
        </p>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white transition shadow-sm cursor-pointer ${
              isDanger ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-200' :
              isWarning ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-200' :
              isSuccess ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' :
              'bg-[#005691] hover:bg-[#003B71] shadow-blue-200'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// PSU BRAND THEME CONSTANTS (มหาวิทยาลัยสงขลานครินทร์)
// Deep Royal Navy: #071d36 / #002D62 | PSU Blue: #005691 / #0066B2
// Accent Sky: #0284C7 / #38BDF8 | Gold Accent: #D4AF37 / #EAB308
// =========================================================================

export const ROLE_DEFINITIONS = {
  admin: {
    key: 'admin',
    label: 'ผู้ดูแลระบบ (Administrator)',
    shortLabel: 'ผู้ดูแลระบบ',
    badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
    icon: '🛡️',
    description: 'สิทธิ์สูงสุด เข้าถึงได้ทุกเมนู จัดการครุภัณฑ์ ยืม-คืน ซ่อม และจัดการผู้ใช้/กำหนดสิทธิ์',
    permissions: ['จัดการครุภัณฑ์', 'ยืม-คืน', 'แจ้งซ่อม', 'พิมพ์ป้ายบาร์โค้ด', 'จัดการผู้ใช้และสิทธิ์']
  },
  staff: {
    key: 'staff',
    label: 'เจ้าหน้าที่พัสดุ (Staff)',
    shortLabel: 'เจ้าหน้าที่พัสดุ',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
    icon: '📋',
    description: 'จัดการข้อมูลครุภัณฑ์, ทำรายการยืม-คืน, แจ้งซ่อม และพิมพ์ป้ายบาร์โค้ด',
    permissions: ['จัดการครุภัณฑ์', 'ยืม-คืน', 'แจ้งซ่อม', 'พิมพ์ป้ายบาร์โค้ด']
  },
  committee: {
    key: 'committee',
    label: 'คณะกรรมการตรวจสอบ (Committee)',
    shortLabel: 'คณะกรรมการตรวจสอบ',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    icon: '📋',
    description: 'ตรวจนับครุภัณฑ์ประจำปี ตรวจสอบสถานะ และดูข้อมูลทะเบียนครุภัณฑ์',
    permissions: ['ตรวจนับครุภัณฑ์', 'ดูทะเบียนครุภัณฑ์', 'แจ้งซ่อมครุภัณฑ์']
  },
  viewer: {
    key: 'viewer',
    label: 'ผู้ใช้งานทั่วไป (Viewer)',
    shortLabel: 'ผู้ใช้งานทั่วไป',
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
    icon: '👁️',
    description: 'ดูข้อมูลครุภัณฑ์, ส่งแจ้งซ่อมครุภัณฑ์ และติดตามสถานะการซ่อมบำรุง',
    permissions: ['ดูข้อมูลครุภัณฑ์', 'ส่งแจ้งซ่อมครุภัณฑ์']
  }
};

// Helper: สร้างรหัสครุภัณฑ์ (รูปแบบ KYL-หมวดหมู่-เลขรัน-ปีงบประมาณ เช่น KYL-IT-006-2568)
export function getAssetCode(eq) {
  if (!eq) return 'KYL-IT-000-2570';
  if (eq.code) return String(eq.code);
  let prefix = 'IT';
  if (eq.category) {
    if (eq.category.toLowerCase().includes('แอร์') || eq.category.toLowerCase().includes('ปรับอากาศ')) prefix = 'AIR';
    else if (eq.category.toLowerCase().includes('อิเล็ก') || eq.category.toLowerCase().includes('electronics')) prefix = 'EL';
    else if (eq.category.toLowerCase().includes('สำนักงาน') || eq.category.toLowerCase().includes('office')) prefix = 'OFF';
    else if (eq.category.toLowerCase().includes('โสต') || eq.category.toLowerCase().includes('audio')) prefix = 'AV';
    else if (eq.category.toLowerCase().includes('เฟอร์นิเจอร์') || eq.category.toLowerCase().includes('furniture')) prefix = 'FUR';
    else if (eq.category.toLowerCase().includes('ยานพาหนะ') || eq.category.toLowerCase().includes('ขนส่ง') || eq.category.toLowerCase().includes('vehicle')) prefix = 'VEH';
  }
  const fy = String(eq.fiscal_year || '2570').trim() || '2570';
  return `KYL-${prefix}-${String(eq.id || 0).padStart(3, '0')}-${fy}`;
}

// Helper: สร้างรหัสครุภัณฑ์ถัดไปที่ไม่ซ้ำ รูปแบบ KYL-{PREFIX}-{SEQ}-{YEAR}
export function buildNextAssetCode(equipments = [], prefix = 'IT', fiscalYear = '2570') {
  const cleanPrefix = String(prefix || 'IT').trim().toUpperCase();
  const cleanYear = String(fiscalYear || '2570').trim() || '2570';
  let num = 1;
  while (true) {
    const candidate = `KYL-${cleanPrefix}-${String(num).padStart(3, '0')}-${cleanYear}`;
    const exists = equipments.some(eq => (eq.code || '').trim().toLowerCase() === candidate.toLowerCase());
    if (!exists) return candidate;
    num++;
  }
}

// Helper: ตรวจสอบว่าครุภัณฑ์เป็นประเภทยานพาหนะ/รถหรือไม่ (สำหรับแสดงช่องหมายเลขป้ายทะเบียนรถ)
export function isVehicleAsset(category = '', name = '') {
  const text = `${category || ''} ${name || ''}`.toLowerCase();
  return ['ยานพาหนะ', 'ขนส่ง', 'vehicle', 'รถยนต์', 'รถตู้', 'รถกระบะ', 'รถบรรทุก', 'รถจักรยานยนต์', 'รถพยาบาล', 'รถบัส'].some(k => text.includes(k));
}

// Helper: สร้างข้อความใน QR Code สำหรับตรวจสอบข้อมูล
export function getAssetQRValue(eq) {
  if (!eq) return '';
  // QR Code now contains only the asset code (เช่น ITs001) for easy scanning
  const code = getAssetCode(eq);
  return code;
}

// Helper: คำนวณราคาหรือมูลค่า
export function getAssetPrice(eq) {
  if (eq.price !== undefined && eq.price !== null && !isNaN(Number(eq.price)) && Number(eq.price) > 0) {
    return Number(eq.price);
  }
  const basePrices = { 'IT': 32500, 'คอมพิวเตอร์และอุปกรณ์': 32500, 'Electronics': 18900, 'เครื่องใช้สำนักงาน': 12900, 'เครื่องปรับอากาศ': 38500 };
  return basePrices[eq.category] || (eq.id ? eq.id * 5200 + 8500 : 15000);
}

// Helper: กำหนดหน่วยงานเริ่มต้น
export function getAssetDepartment(eq) {
  if (eq.department) return eq.department;
  return 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร';
}

// --- Component แสดง Barcode (Code 128) ---
export function Barcode({ 
  value, 
  width = 1.1, 
  height = 28, 
  fontSize = 8.5, 
  margin = 2,
  displayValue = true,
  className = "" 
}) {
  const barcodeRef = useRef(null);

  useEffect(() => {
    if (barcodeRef.current && value) {
      try {
        JsBarcode(barcodeRef.current, String(value), {
          format: "CODE128",
          width,
          height,
          displayValue,
          font: "monospace",
          fontSize,
          textMargin: 2,
          margin,
          background: "#ffffff",
          lineColor: "#071d36",
        });
        const svg = barcodeRef.current;
        const w = parseFloat(svg.getAttribute('width'));
        const h = parseFloat(svg.getAttribute('height'));
        if (w && h) {
          svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
          svg.removeAttribute('width');
          svg.removeAttribute('height');
        }
      } catch (err) {
        console.error("Barcode rendering error:", err);
      }
    }
  }, [value, width, height, fontSize, margin, displayValue]);

  return <svg ref={barcodeRef} className={`mx-auto w-full max-w-full h-auto ${className}`} />;
}

// --- Component ป้ายทะเบียนครุภัณฑ์ (ขนาด 5.4 x 4.3 ซม.) ---
export function AssetTag({ 
  equipment, 
  size = "standard", 
  showQr = true, 
  showBarcode = true,
  id = ""
}) {
  if (!equipment) return null;
  const assetCode = getAssetCode(equipment);
  const isCompact = size === "compact";
  const tagWidth = isCompact ? '48mm' : '54mm';
  const tagHeight = isCompact ? '38mm' : '43mm';

  return (
    <div 
      id={id}
      className="asset-tag-card bg-white text-gray-900 border-[1.5px] border-[#002D62] rounded-md text-center shadow-2xs relative mx-auto select-none flex flex-col justify-between overflow-hidden"
      style={{
        width: tagWidth,
        minWidth: tagWidth,
        maxWidth: tagWidth,
        height: tagHeight,
        minHeight: tagHeight,
        padding: isCompact ? '1.5mm' : '2mm',
        boxSizing: 'border-box',
        pageBreakInside: 'avoid',
        breakInside: 'avoid',
        breakInsidePage: 'avoid',
        WebkitColumnBreakInside: 'avoid'
      }}
    >
      {/* Header: เน้นรหัสครุภัณฑ์ (จัดกลาง) และชื่อครุภัณฑ์ (จัดกลาง) */}
      <div className="border-b border-[#002D62]/80 pb-1 text-center shrink-0">
        <div
          className={`font-mono font-extrabold text-[#002D62] tracking-tight leading-tight truncate text-center ${
            isCompact ? 'text-[9.5px]' : 'text-[10.5px]'
          }`}
          title={assetCode}
        >
          {assetCode}
        </div>
        <h4
          className={`font-bold text-slate-900 leading-tight truncate text-center mt-0.5 ${
            isCompact ? 'text-[8.5px]' : 'text-[9.5px]'
          }`}
          title={equipment.name}
        >
          {equipment.name}
        </h4>
      </div>

      {/* Body: QR Code & Barcode ขนาดกะทัดรัด */}
      <div
        className={`grid ${
          showQr && showBarcode ? 'grid-cols-[50px_1fr]' : 'grid-cols-1'
        } gap-1 items-center flex-1 min-h-0 pt-1`}
      >
        {showQr && (
          <div className="flex items-center justify-center p-0.5 bg-white rounded border border-slate-200 h-full">
            <QRCodeCanvas 
              id={`qr-canvas-${equipment.id}`}
              value={getAssetQRValue(equipment)} 
              size={isCompact ? 36 : 42} 
              level="H"
              marginSize={1}
            />
          </div>
        )}

        {showBarcode && (
          <div className="flex items-center justify-center px-1 py-0.5 bg-white rounded border border-slate-200 overflow-hidden h-full min-w-0">
            <Barcode 
              value={assetCode} 
              width={isCompact ? 0.75 : 0.85} 
              height={isCompact ? 20 : 24} 
              fontSize={isCompact ? 7 : 8}
              margin={1}
            />
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================================================
// 1. หน้าเข้าสู่ระบบ (LOGIN PAGE) - โทนสถาบัน ม.อ. ตามภาพ Image 2
// =========================================================================
function LoginPage({ onLoginSuccess, equipmentsCount = 1248 }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/login', { username, password });
      const sessionStart = res.data.session_started_at || new Date().toISOString();
      const userObj = {
        ...(res.data.user || {
          username: res.data.username || username,
          role: res.data.role || 'admin',
          department: res.data.department || 'สำนักงานอธิการบดี ม.อ.',
          full_name: res.data.full_name || 'เจ้าหน้าที่พัสดุ ม.อ.'
        }),
        session_started_at: sessionStart
      };
      const token = res.data.token || 'demo-token';
      localStorage.setItem('token', token);
      localStorage.setItem('username', userObj.username);
      localStorage.setItem('role', userObj.role || 'admin');
      localStorage.setItem('session_started_at', sessionStart);
      localStorage.setItem('user_profile', JSON.stringify(userObj));
      onLoginSuccess(userObj);
    } catch (err) {
      setError(err.response?.data?.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/40 flex flex-col justify-center items-center p-4 sm:p-6">
      {/* Center Form Card */}
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 p-8 sm:p-10 relative overflow-hidden">
        {/* Decorative Top Accent Bar in PSU Navy */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#071d36] via-[#005691] to-[#002D62]"></div>

        {/* Brand Logo & Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img src="/psu-logo.png" alt="PSU Logo" className="h-14 w-auto object-contain drop-shadow-xs" />
          </div>
          <h2 className="text-2xl font-extrabold text-[#002D62] font-heading">
            เข้าสู่ระบบ
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">
            ระบบบริหารจัดการครุภัณฑ์ มหาวิทยาลัยสงขลานครินทร์
          </p>
        </div>

        {error && (
          <div className="mb-5 bg-red-50 text-red-600 text-xs p-3.5 rounded-xl border border-red-200 flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              อีเมลหรือชื่อผู้ใช้งาน
            </label>
            <input 
              type="text" 
              required 
              value={username} 
              onChange={e => setUsername(e.target.value)}
              placeholder="name@psu.ac.th หรือ admin"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-[#005691] focus:border-[#005691] outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              รหัสผ่าน
            </label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm pr-12 focus:ring-2 focus:ring-[#005691] focus:border-[#005691] outline-none transition"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-xs text-slate-400 hover:text-slate-700 font-medium cursor-pointer"
              >
                {showPassword ? "ซ่อน" : "แสดง"}
              </button>
            </div>
          </div>

          <div className="flex items-center text-xs text-slate-600 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                checked={rememberMe} 
                onChange={e => setRememberMe(e.target.checked)}
                className="rounded text-[#005691] focus:ring-[#005691] cursor-pointer" 
              />
              <span>จดจำการเข้าสู่ระบบ</span>
            </label>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#005691] hover:bg-[#003B71] text-white font-bold py-3.5 px-4 rounded-xl shadow-md hover:shadow-lg transition duration-150 flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-60 mt-2"
          >
            <span>{loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}</span>
            <span>→</span>
          </button>
        </form>
      </div>
    </div>
  );
}

// =========================================================================
// 2. SIDEBAR NAVIGATION (PSU Dark Navy Theme ตามภาพ Image 1)
// =========================================================================
function Sidebar({ currentUser, onLogout, isOpen, onClose }) {
  const location = useLocation();
  const role = currentUser?.role || 'viewer';
  const isAdmin = role === 'admin';
  const isStaff = role === 'staff';
  const isCommittee = role === 'committee';
  const canManage = isAdmin || isStaff;
  const canAudit = isAdmin || isStaff || isCommittee;
  const canRepair = true; // ทุกสิทธิ์รวมถึงผู้ใช้งานทั่วไป (Viewer) สามารถเข้าดูและส่งแจ้งซ่อมได้

  const menuWorkspace = [
    { to: '/', label: 'ภาพรวมระบบ', icon: '🔲' },
    { to: '/manage', label: 'ทะเบียนครุภัณฑ์', icon: '🗂️' },
    ...(canManage ? [
      { to: '/purchase', label: 'รายละเอียดการซื้อ', icon: '📑' },
      { to: '/tags', label: 'ป้ายรหัส & บาร์โค้ด', icon: '🏷️' },
      { to: '/categories', label: 'หมวดหมู่ครุภัณฑ์', icon: '🗃️' },
      { to: '/departments', label: 'หน่วยงานและสถานที่', icon: '🏢' },
    ] : []),
  ];

  const menuOperations = [
    ...(canManage ? [
      { to: '/receive', label: 'รับเข้าครุภัณฑ์', icon: '📥' },
      { to: '/transfer', label: 'โอนย้ายครุภัณฑ์ / คืน', icon: '🔄' },
    ] : []),
    { to: '/repairs', label: 'แจ้งซ่อม / ซ่อมบำรุง', icon: '🔧' },
    ...(canAudit ? [{ to: '/audit', label: 'ตรวจนับครุภัณฑ์', icon: '📋' }] : []),
    ...(canManage ? [{ to: '/disposal', label: 'จำหน่ายครุภัณฑ์', icon: '🗑️' }] : []),
    ...(isAdmin ? [{ to: '/users', label: 'รายงานและผู้ใช้งาน', icon: '👥', highlight: true }] : [])
  ];

  return (
    <>
      {/* Overlay backdrop สำหรับมือถือ */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 bg-[#071d36] text-slate-300 flex flex-col justify-between h-screen
        shrink-0 border-r border-[#002D62] no-print
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
      <div className="flex flex-col h-full overflow-hidden">
        {/* App Logo & Header */}
        <div className="p-5 border-b border-[#002D62] flex items-center justify-center">
          <img src="/psu-logo.png" alt="PSU" className="h-10 w-auto object-contain brightness-0 invert drop-shadow" />
        </div>

        {/* Nav Links Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs custom-sidebar-scroll">
          {/* WORKSPACE SECTION */}
          <div>
            <div className="px-3 mb-2 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
              WORKSPACE
            </div>
            <nav className="space-y-1">
              {menuWorkspace.map(item => {
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => onClose && onClose()}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
                      isActive 
                        ? 'bg-[#003B71] text-white shadow-sm font-semibold border-l-4 border-sky-400' 
                        : 'text-slate-300 hover:bg-[#002D62]/60 hover:text-white'
                    }`}
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* OPERATIONS SECTION */}
          {menuOperations.length > 0 && (
            <div>
              <div className="px-3 mb-2 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                การดำเนินงาน
              </div>
              <nav className="space-y-1">
                {menuOperations.map(item => {
                  const isActive = location.pathname === item.to;
                  return (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => onClose && onClose()}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl font-medium transition ${
                        isActive 
                          ? 'bg-[#003B71] text-white shadow-sm font-semibold border-l-4 border-sky-400' 
                          : 'text-slate-300 hover:bg-[#002D62]/60 hover:text-white'
                      }`}
                    >
                      <span className="text-sm">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#002D62] bg-[#05162a] text-xs">
          <div className="flex justify-between items-center text-[11px]">
            <div>
              <div className="font-bold text-slate-200">มหาวิทยาลัยสงขลานครินทร์</div>
              <div className="text-slate-400 text-[10px]">ระบบบริหารจัดการครุภัณฑ์</div>
            </div>
            <button 
              onClick={onLogout}
              className="text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded hover:bg-red-950/40 transition cursor-pointer"
              title="ออกจากระบบ"
            >
              ออก
            </button>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}

// =========================================================================
// 3. TOPBAR HEADER (Breadcrumbs, Search, Profile)
// =========================================================================
function Topbar({ currentUser, onLogout, onMenuToggle, equipments = [], repairs = [], logs = [], disposals = [] }) {
  const currentRoleInfo = ROLE_DEFINITIONS[currentUser?.role] || ROLE_DEFINITIONS.staff;
  const location = useLocation();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);

  const role = currentUser?.role || 'viewer';
  const isCommittee = role === 'committee';
  const isAdminOrStaff = role === 'admin' || role === 'staff';

  const pendingRepairs = repairs.filter(r => (r.repair_status || r.status) !== 'ซ่อมเสร็จสิ้น' && (r.repair_status || r.status) !== 'ซ่อมเสร็จแล้ว');
  const missingEquipments = equipments.filter(e => e.status === 'สูญหาย');
  const repairEquipments = equipments.filter(e => e.status === 'ส่งซ่อม');
  const disposalPending = disposals.filter(d => d.disposal_status === 'รอจำหน่าย');

  // รายการยืมเกินกำหนด (มากกว่า 7 วัน หรือ เกิน return_date)
  const now = new Date();
  const overdueBorrows = logs.filter(l => {
    if (l.status === 'คืนแล้ว') return false;
    if (l.return_date) return new Date(l.return_date) < now;
    if (l.borrow_date) {
      const bDate = new Date(l.borrow_date);
      const diffDays = (now - bDate) / (1000 * 60 * 60 * 24);
      return diffDays > 7;
    }
    return false;
  });

  // ครุภัณฑ์ใกล้หมดประกัน (ภายใน 60 วัน)
  const expiringWarranties = equipments.filter(eq => {
    if (!eq.warranty_end_date) return false;
    const wDate = new Date(eq.warranty_end_date);
    const diffDays = (wDate - now) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 60;
  });

  // แยกการแจ้งเตือนตาม Role ผู้ใช้งาน
  let notifications = [];

  if (isCommittee) {
    // สำหรับคณะกรรมการตรวจสอบ: แจ้งเตือนรายการครุภัณฑ์สูญหายหรือต้องตรวจสอบที่หน้าตรวจนับครุภัณฑ์
    notifications = missingEquipments.map(eq => ({
      id: `audit-missing-${eq.id}`,
      type: 'danger',
      title: `รอตรวจสอบ (สูญหาย): ${eq.name}`,
      subtitle: `รหัส ${getAssetCode(eq)} • ${eq.location || '-'}`,
      to: '/audit'
    }));
  } else if (isAdminOrStaff) {
    // สำหรับผู้ดูแลระบบ และ พัสดุ: แจ้งเตือนงานบริหาร อนุมัติ ทวงคืน และประกัน
    notifications = [
      ...disposalPending.map(d => ({
        id: `disp-appr-${d.id}`,
        type: 'danger',
        title: `รออนุมัติจำหน่าย: ${d.equipment_name || `ครุภัณฑ์ #${d.equipment_id}`}`,
        subtitle: `เอกสาร ${d.doc_no || '-'} • วิธี: ${d.disposal_method || 'ขายทอดตลาด'}`,
        to: '/disposal'
      })),
      ...overdueBorrows.map(l => ({
        id: `overdue-${l.id}`,
        type: 'warning',
        title: `เกินกำหนดส่งคืน: [${l.equipment_code || '-'}] ${l.equipment_name}`,
        subtitle: `ผู้ยืม: ${l.borrower_name}`,
        to: '/transfer'
      })),
      ...expiringWarranties.map(eq => ({
        id: `warranty-${eq.id}`,
        type: 'info',
        title: `ใกล้หมดประกัน (${new Date(eq.warranty_end_date).toLocaleDateString('th-TH')}): ${eq.name}`,
        subtitle: `รหัส ${getAssetCode(eq)} • ${getAssetDepartment(eq)}`,
        to: '/manage'
      })),
      ...missingEquipments.map(eq => ({
        id: `missing-${eq.id}`,
        type: 'danger',
        title: `ครุภัณฑ์สูญหาย: ${eq.name}`,
        subtitle: `รหัส ${getAssetCode(eq)} • ${eq.location || '-'}`,
        to: '/manage'
      })),
      ...pendingRepairs.slice(0, 3).map(r => ({
        id: `repair-${r.id}`,
        type: 'warning',
        title: `แจ้งซ่อมใหม่: ${r.equipment_name}`,
        subtitle: `อาการ: ${r.issue_detail || 'รอช่างเข้าดำเนินการ'}`,
        to: '/repairs'
      }))
    ];
  } else {
    // สำหรับผู้ใช้งานทั่วไป (Viewer): แจ้งเตือนรายการยืมที่ตนเกี่ยวข้อง หรือข้อมูลทั่วไป
    notifications = overdueBorrows.map(l => ({
      id: `overdue-${l.id}`,
      type: 'warning',
      title: `รายการยืมที่ถึงกำหนดคืน: ${l.equipment_name}`,
      subtitle: `ผู้ยืม: ${l.borrower_name}`,
      to: '/manage'
    }));
  }

  const totalAlerts = notifications.length;

  const BREADCRUMB_MAP = {
    '/': { group: 'พื้นที่ทำงาน', label: 'ภาพรวมระบบ' },
    '/manage': { group: 'พื้นที่ทำงาน', label: 'ทะเบียนครุภัณฑ์' },
    '/purchase': { group: 'พื้นที่ทำงาน', label: 'รายละเอียดการซื้อ' },
    '/tags': { group: 'พื้นที่ทำงาน', label: 'ป้ายรหัส & บาร์โค้ด' },
    '/categories': { group: 'พื้นที่ทำงาน', label: 'หมวดหมู่ครุภัณฑ์' },
    '/departments': { group: 'พื้นที่ทำงาน', label: 'หน่วยงานและสถานที่' },
    '/receive': { group: 'การดำเนินงาน', label: 'รับเข้าครุภัณฑ์' },
    '/transfer': { group: 'การดำเนินงาน', label: 'โอนย้ายครุภัณฑ์ / คืน' },
    '/repairs': { group: 'การดำเนินงาน', label: 'ซ่อมบำรุง' },
    '/audit': { group: 'การดำเนินงาน', label: 'ตรวจนับครุภัณฑ์' },
    '/disposal': { group: 'การดำเนินงาน', label: 'จำหน่ายครุภัณฑ์' },
    '/users': { group: 'การดำเนินงาน', label: 'รายงานและผู้ใช้งาน' }
  };

  const currentCrumb = BREADCRUMB_MAP[location.pathname] || { group: 'พื้นที่ทำงาน', label: 'ทะเบียนครุภัณฑ์' };

  return (
    <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between sticky top-0 z-30 no-print shadow-2xs">
      {/* Left: Hamburger (mobile) + Breadcrumb */}
      <div className="flex items-center gap-3 text-xs text-slate-500">
        {/* Hamburger button — แสดงเฉพาะมือถือ/แท็บเล็ต */}
        <button
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
          title="เมนู"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline hover:text-slate-800">{currentCrumb.group}</span>
          <span className="hidden sm:inline">/</span>
          <span className="font-semibold text-slate-800">{currentCrumb.label}</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Notification Bell (ใช้งานได้จริง) */}
        <div className="relative">
          <button 
            onClick={() => setNotifOpen(o => !o)}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer relative"
            title="การแจ้งเตือน"
          >
            <span>🔔</span>
            {totalAlerts > 0 ? (
              <span className="min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full absolute -top-0.5 -right-0.5 flex items-center justify-center shadow-xs">
                {totalAlerts > 99 ? '99+' : totalAlerts}
              </span>
            ) : (
              <span className="w-2 h-2 bg-emerald-500 rounded-full absolute top-1.5 right-1.5"></span>
            )}
          </button>

          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)}></div>
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                <div className="bg-[#071d36] text-white px-4 py-3 flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5">
                    <span>🔔</span> การแจ้งเตือนระบบ ({totalAlerts})
                  </span>
                  <span className="text-[10px] text-sky-300">
                    ซ่อม {repairEquipments.length} • สูญหาย {missingEquipments.length}
                  </span>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      ✅ ไม่มีรายการแจ้งเตือนค้างในระบบ
                    </div>
                  ) : (
                    notifications.slice(0, 15).map(n => (
                      <button
                        key={n.id}
                        onClick={() => { setNotifOpen(false); navigate(n.to); }}
                        className="w-full text-left px-4 py-3 hover:bg-slate-50 transition flex items-start gap-2.5 cursor-pointer"
                      >
                        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          n.type === 'danger' ? 'bg-red-500' : n.type === 'warning' ? 'bg-amber-500' : 'bg-sky-500'
                        }`}></span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-800 truncate">{n.title}</div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">{n.subtitle}</div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Profile Pill */}
        <div className="flex items-center gap-2 md:gap-3 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 flex items-center justify-center text-xs font-bold shadow-2xs">
            ✓
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-slate-800 leading-tight">
              {currentUser?.full_name || currentUser?.username}
            </div>
            <div className="text-[10px] text-slate-500">
              {currentRoleInfo.shortLabel} ม.อ.
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="text-slate-400 hover:text-red-600 text-xs cursor-pointer ml-1"
            title="ออกจากระบบ"
          >
            ▾
          </button>
        </div>
      </div>
    </header>
  );
}

// =========================================================================
// 4. หน้าจัดการทะเบียนครุภัณฑ์ (ASSET REGISTRY) - ตรงตามภาพ Image 1
// =========================================================================
function Management({ equipments, categoriesData = [], departmentsData = [], fetchAllData, onOpenSingleTag, onOpenBatchPrint, onOpenImport, currentUser, allowAdd = false }) {
  const { showConfirm } = useConfirm();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ทั้งหมด');
  const [categoryFilter, setCategoryFilter] = useState('ทั้งหมด');
  const [departmentFilter, setDepartmentFilter] = useState('ทั้งหมด');
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'available', 'repair', 'disposal', 'missing', 'disposed'
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  // Sync searchTerm with URL query param ?search=
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('search');
    if (q !== null) {
      setSearchTerm(q);
      setCurrentPage(1);
    }
  }, [location.search]);

  // Reset to page 1 whenever any filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, categoryFilter, departmentFilter, activeTab, pageSize]);
  // Categories & Departments อิงจากข้อมูลในฐานข้อมูลเป็นหลัก
  const CATEGORY_LIST = categoriesData.length > 0 ? categoriesData : [
    { code: 'IT', name: 'คอมพิวเตอร์และอุปกรณ์' },
    { code: 'OFF', name: 'เครื่องใช้สำนักงาน' },
    { code: 'AIR', name: 'เครื่องปรับอากาศ' },
    { code: 'AV', name: 'โสตทัศนูปกรณ์' },
    { code: 'FUR', name: 'เฟอร์นิเจอร์สำนักงาน' },
    { code: 'EL', name: 'อิเล็กทรอนิกส์' },
    { code: 'GEN', name: 'อื่นๆ' },
  ];

  const categories = Array.from(new Set([
    ...categoriesData.map(c => c.name),
    ...equipments.map(e => e.category)
  ].filter(Boolean)));

  const departments = departmentsData.length > 0
    ? departmentsData.map(d => d.name)
    : ['สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร'];
  const [newDeptName, setNewDeptName] = useState('');
  const [showDeptManager, setShowDeptManager] = useState(false);

  const [addForm, setAddForm] = useState({ 
    categoryCode: 'IT',
    category: 'คอมพิวเตอร์และอุปกรณ์', 
    name: '', 
    brand: '', 
    department: 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร', 
    price: '',
    customCode: ''
  });
  const [actionMenuId, setActionMenuId] = useState(null);
  const [detailEq, setDetailEq] = useState(null);
  const [isEditingDetail, setIsEditingDetail] = useState(false);
  const [detailForm, setDetailForm] = useState({});
  const [auditHistory, setAuditHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const openAssetDetailModal = async (eq, edit = false) => {
    setDetailEq(eq);
    setIsEditingDetail(edit);
    setAuditHistory([]);
    setLoadingHistory(true);

    try {
      const res = await axios.get(`http://localhost:5000/api/equipments/${eq.id}/history`);
      setAuditHistory(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch history error:', err);
    } finally {
      setLoadingHistory(false);
    }

    setDetailForm({
      code: getAssetCode(eq),
      name: eq.name || '',
      category: eq.category || '',
      details: eq.details || '',
      brand: eq.brand || '',
      serial_no: eq.serial_no || '',
      license_plate: (eq.license_plate && eq.license_plate !== '-') ? eq.license_plate : '',
      price: getAssetPrice(eq),
      shipping_cost: parseFloat(eq.shipping_cost) || 0,
      installation_cost: parseFloat(eq.installation_cost) || 0,
      other_cost: parseFloat(eq.other_cost) || 0,
      location: eq.location || '',
      dept_code: eq.dept_code || 'LRC-01',
      department: getAssetDepartment(eq),
      fiscal_year: eq.fiscal_year || '2570',
      fund_code: eq.fund_code || 'BG-70',
      fund_source: eq.fund_source || 'เงินงบประมาณแผ่นดิน',
      requisition_no: eq.requisition_no || '',
      requisition_date: eq.requisition_date || '',
      purchase_approval_no: eq.purchase_approval_no || '',
      purchase_approval_date: eq.purchase_approval_date || '',
      purchase_method: eq.purchase_method || 'เฉพาะเจาะจง',
      vendor: eq.vendor || '',
      payment_doc_no: eq.payment_doc_no || '',
      contract_no: eq.contract_no || '',
      contract_start_date: eq.contract_start_date || '',
      contract_end_date: eq.contract_end_date || '',
      received_date: eq.received_date || (eq.created_at ? new Date(eq.created_at).toISOString().slice(0, 10) : ''),
      useful_life: eq.useful_life || '5 ปี',
      salvage_value: eq.salvage_value !== undefined && eq.salvage_value !== null ? eq.salvage_value : 1,
      warranty_period: eq.warranty_period || '1 ปี',
      warranty_end_date: eq.warranty_end_date || '',
      status: eq.status || 'พร้อมใช้งาน',
      disposal_date: eq.disposal_date || '',
      disposal_doc_no: eq.disposal_doc_no || '',
      disposal_note: eq.disposal_note || '',
      remark: eq.remark || ''
    });
  };

  const handleSaveAssetDetail = async (e) => {
    e.preventDefault();
    if (!canManage) {
      alert('คุณไม่มีสิทธิ์แก้ไขข้อมูลครุภัณฑ์ (เฉพาะ Admin และ Staff)');
      return;
    }
    if (!detailEq) return;

    // เช็ก id ซ้ำก่อนบันทึก
    const newCode = (detailForm.code || '').trim();
    if (newCode && equipments.some(eq => eq.id !== detailEq.id && (eq.code || '').trim().toLowerCase() === newCode.toLowerCase())) {
      alert(`รหัสครุภัณฑ์ "${newCode}" มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่นเพื่อป้องกันการใช้รหัสซ้ำ`);
      return;
    }

    try {
      const payload = {
        ...detailForm,
        modified_by: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ'
      };
      await axios.put(`http://localhost:5000/api/equipments/${detailEq.id}`, payload);
      setDetailEq(null);
      fetchAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูลครุภัณฑ์');
    }
  };

  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const canPrintTags = currentUser?.role !== 'viewer';

  // Tab counts (ซ่อนรายการที่ "จำหน่ายแล้ว" เป็นค่าเริ่มต้น)
  const activeEquipmentsList = equipments.filter(eq => eq.status !== 'จำหน่ายแล้ว');
  const totalActiveCount = activeEquipmentsList.length;
  const availableCount = equipments.filter(eq => eq.status === 'พร้อมใช้งาน').length;
  const repairCount = equipments.filter(eq => eq.status === 'ส่งซ่อม').length;
  const disposalCount = equipments.filter(eq => eq.status === 'กำลังถูกยืม' || eq.status === 'รอจำหน่าย').length;
  const missingCount = equipments.filter(eq => eq.status === 'สูญหาย').length;
  const disposedCount = equipments.filter(eq => eq.status === 'จำหน่ายแล้ว').length;

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    try {
      const finalCode = (addForm.customCode || '').trim() || buildNextAssetCode(equipments, addForm.categoryCode, addForm.fiscal_year || '2570');

      // เช็ก id ซ้ำก่อนบันทึก
      if (equipments.some(eq => (eq.code || '').trim().toLowerCase() === finalCode.toLowerCase())) {
        alert(`รหัสครุภัณฑ์ "${finalCode}" มีอยู่ในระบบแล้ว กรุณาเปลี่ยนรหัสหรือใช้รหัสอื่นเพื่อป้องกันการใช้รหัสซ้ำ`);
        return;
      }

      await axios.post('http://localhost:5000/api/equipments', {
        code: finalCode,
        name: addForm.name,
        category: addForm.category,
        brand: addForm.brand,
        department: addForm.department,
        price: parseFloat(addForm.price) || 0,
        status: 'พร้อมใช้งาน'
      });
      setIsAddModalOpen(false);
      setAddForm({ 
        categoryCode: 'IT',
        category: 'คอมพิวเตอร์และอุปกรณ์', 
        name: '', 
        brand: '', 
        department: departments[0] || 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร', 
        price: '',
        customCode: ''
      });
      fetchAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการเพิ่มครุภัณฑ์');
    }
  };

  const handleDelete = (id) => {
    if (!isAdmin) {
      alert('คุณไม่มีสิทธิ์ในการลบครุภัณฑ์ (สงวนสิทธิ์เฉพาะผู้ดูแลระบบ Admin เท่านั้น)');
      return;
    }
    const targetEq = equipments.find(e => e.id === id);
    showConfirm({
      title: 'ยืนยันการลบครุภัณฑ์',
      message: `คุณแน่ใจหรือไม่ว่าต้องการลบครุภัณฑ์ "${targetEq ? targetEq.name : id}" ออกจากระบบ ม.อ.? การดำเนินการนี้ไม่สามารถเรียกคืนได้`,
      confirmText: 'ลบครุภัณฑ์',
      cancelText: 'ยกเลิก',
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.delete(`http://localhost:5000/api/equipments/${id}`, {
            headers: { 'x-user-role': currentUser?.role || '' }
          });
          fetchAllData();
        } catch (err) {
          alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการลบข้อมูล');
        }
      }
    });
  };

  const handleExportCSV = () => {
    const headers = ['รหัสครุภัณฑ์,ชื่อครุภัณฑ์,หมวดหมู่,ยี่ห้อ,หน่วยงาน,มูลค่า (บาท),สถานะปัจจุบัน,วันที่บันทึก'];
    const rows = equipments.map(eq => `${getAssetCode(eq)},"${eq.name}","${eq.category}","${eq.brand || '-'}","${getAssetDepartment(eq)}",${getAssetPrice(eq)},"${eq.status}","${new Date(eq.created_at).toLocaleDateString('th-TH')}"`);
    const csvContent = '\uFEFF' + [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ทะเบียนครุภัณฑ์_คุณหญิงหลง_${new Date().toLocaleDateString('th-TH')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter list
  const filteredEquipments = equipments.filter(eq => {
    const assetCode = getAssetCode(eq).toLowerCase();
    const matchesSearch = eq.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (eq.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          assetCode.includes(searchTerm.toLowerCase());
    
    // Status Tab Filter (ซ่อนรายการที่ "จำหน่ายแล้ว" เป็นค่าเริ่มต้น)
    let matchesTab = true;
    if (activeTab === 'all') matchesTab = eq.status !== 'จำหน่ายแล้ว';
    else if (activeTab === 'available') matchesTab = eq.status === 'พร้อมใช้งาน';
    else if (activeTab === 'repair') matchesTab = eq.status === 'ส่งซ่อม';
    else if (activeTab === 'disposal') matchesTab = eq.status === 'กำลังถูกยืม' || eq.status === 'รอจำหน่าย';
    else if (activeTab === 'missing') matchesTab = eq.status === 'สูญหาย';
    else if (activeTab === 'disposed') matchesTab = eq.status === 'จำหน่ายแล้ว';

    // Dropdown Filters
    const matchesStatus = statusFilter === 'ทั้งหมด' || eq.status === statusFilter;
    const matchesCategory = categoryFilter === 'ทั้งหมด' || eq.category === categoryFilter;
    const matchesDept = departmentFilter === 'ทั้งหมด' || getAssetDepartment(eq) === departmentFilter;

    return matchesSearch && matchesTab && matchesStatus && matchesCategory && matchesDept;
  });

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredEquipments.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, filteredEquipments.length);
  const paginatedEquipments = filteredEquipments.slice(startIndex, endIndex);

  const isAllPageSelected = paginatedEquipments.length > 0 && paginatedEquipments.every(e => selectedIds.includes(e.id));
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const pageIds = paginatedEquipments.map(e => e.id);
      setSelectedIds(prev => Array.from(new Set([...prev, ...pageIds])));
    } else {
      const pageIds = new Set(paginatedEquipments.map(e => e.id));
      setSelectedIds(prev => prev.filter(id => !pageIds.has(id)));
    }
  };

  const getPageNumbers = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 4) {
      return [1, 2, 3, 4, 5, '...', totalPages];
    }
    if (currentPage >= totalPages - 3) {
      return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  const handleToggleSelect = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const selectedEquipments = equipments.filter(e => selectedIds.includes(e.id));

  return (
    <div className="p-6 space-y-6">
      {/* Title & Top Action Buttons (ตามแบบ Image 1) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002D62] font-heading">ทะเบียนครุภัณฑ์</h1>
          <p className="text-xs text-slate-500 mt-1">จัดการข้อมูลครุภัณฑ์ทั้งหมดขององค์กรอย่างเป็นระบบ</p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* ปุ่ม นำเข้า / ส่งออก */}
          <div className="relative group">
            <button 
              className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 px-4 rounded-xl border border-slate-300 shadow-2xs transition flex items-center gap-2 cursor-pointer"
            >
              <span>↓ นำเข้า / ส่งออก</span>
              <span className="text-[10px]">▾</span>
            </button>
            <div className="absolute right-0 mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-1 text-xs hidden group-hover:block z-20">
              {canManage && onOpenImport && (
                <button onClick={onOpenImport} className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-emerald-700 font-semibold flex items-center gap-2 cursor-pointer border-b border-slate-100">
                  <span>📤</span> นำเข้าไฟล์ Excel / CSV
                </button>
              )}
              <button onClick={handleExportCSV} className="w-full text-left px-4 py-2 hover:bg-slate-50 text-slate-700 flex items-center gap-2 cursor-pointer">
                <span>📥</span> ส่งออกข้อมูล CSV
              </button>
              {canPrintTags && (
                <>
                  <button onClick={() => onOpenBatchPrint(filteredEquipments)} className="w-full text-left px-4 py-2 hover:bg-slate-50 text-slate-700 flex items-center gap-2">
                    <span>🖨️</span> พิมพ์ป้ายทั้งหมด ({filteredEquipments.length})
                  </button>
                  {selectedIds.length > 0 && (
                    <button onClick={() => onOpenBatchPrint(selectedEquipments)} className="w-full text-left px-4 py-2 hover:bg-blue-50 text-[#005691] font-semibold flex items-center gap-2">
                      <span>🏷️</span> พิมพ์ป้ายที่เลือก ({selectedIds.length})
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ปุ่ม เพิ่มครุภัณฑ์ (PSU Blue Accent) — แสดงเฉพาะหน้า รับเข้าครุภัณฑ์ */}
          {canManage && allowAdd && (
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer"
            >
              <span>+ เพิ่มครุภัณฑ์</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs ตัวกรองสถานะหลัก (ตามแบบ Image 1 - ซ่อนจำหน่ายแล้วเป็นค่าเริ่มต้น) */}
      <div className="border-b border-slate-200 flex gap-8 text-xs font-semibold overflow-x-auto">
        <button 
          onClick={() => setActiveTab('all')}
          className={`pb-3 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'all' 
              ? 'text-[#005691] border-b-2 border-[#005691] font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>ทั้งหมด</span>
          <span className="text-slate-400 font-normal">({totalActiveCount})</span>
        </button>

        <button 
          onClick={() => setActiveTab('available')}
          className={`pb-3 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'available' 
              ? 'text-[#005691] border-b-2 border-[#005691] font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>พร้อมใช้งาน</span>
          <span className="text-slate-400 font-normal">({availableCount})</span>
        </button>

        <button 
          onClick={() => setActiveTab('repair')}
          className={`pb-3 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'repair' 
              ? 'text-[#005691] border-b-2 border-[#005691] font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>ซ่อมบำรุง</span>
          <span className="text-slate-400 font-normal">({repairCount})</span>
        </button>

        <button 
          onClick={() => setActiveTab('disposal')}
          className={`pb-3 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'disposal' 
              ? 'text-[#005691] border-b-2 border-[#005691] font-bold' 
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>รอจำหน่าย / ยืม</span>
          <span className="text-slate-400 font-normal">({disposalCount})</span>
        </button>

        <button 
          onClick={() => setActiveTab('missing')}
          className={`pb-3 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'missing' 
              ? 'text-red-600 border-b-2 border-red-600 font-bold' 
              : 'text-slate-500 hover:text-red-600'
          }`}
        >
          <span>สูญหาย</span>
          <span className={`font-normal ${missingCount > 0 ? 'text-red-500 font-bold' : 'text-slate-400'}`}>({missingCount})</span>
        </button>

        <button 
          onClick={() => setActiveTab('disposed')}
          className={`pb-3 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            activeTab === 'disposed' 
              ? 'text-rose-600 border-b-2 border-rose-600 font-bold' 
              : 'text-slate-500 hover:text-rose-600'
          }`}
        >
          <span>จำหน่ายแล้ว</span>
          <span className={`font-normal ${disposedCount > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}`}>({disposedCount})</span>
        </button>
      </div>

      {/* Filter Bar กล่องขาวกลม (ตามแบบ Image 1) */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* ช่องค้นหา */}
          <div className="relative min-w-[240px] flex-1 sm:flex-initial">
            <input 
              type="text" 
              placeholder="ค้นหาชื่อหรือรหัสครุภัณฑ์..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 pl-8 text-xs outline-none focus:ring-2 focus:ring-[#005691]"
            />
            <span className="absolute left-2.5 top-2 text-slate-400 text-xs">🔍</span>
          </div>

          {/* หมวดหมู่ทั้งหมด */}
          <select 
            value={categoryFilter} 
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="ทั้งหมด">หมวดหมู่ทั้งหมด ▾</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* หน่วยงานทั้งหมด */}
          <select 
            value={departmentFilter} 
            onChange={e => setDepartmentFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="ทั้งหมด">หน่วยงานทั้งหมด ▾</option>
            {departments.map(d => <option key={d} value={d}>{d}</option>)}
          </select>

          {/* สถานะทั้งหมด */}
          <select 
            value={statusFilter} 
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-700 outline-none cursor-pointer"
          >
            <option value="ทั้งหมด">สถานะทั้งหมด</option>
            <option value="พร้อมใช้งาน">พร้อมใช้งาน</option>
            <option value="กำลังถูกยืม">กำลังถูกยืม</option>
            <option value="ส่งซ่อม">ส่งซ่อม</option>
            <option value="รอจำหน่าย">รอจำหน่าย</option>
            <option value="สูญหาย">สูญหาย</option>
          </select>
        </div>

        {/* จำนวนรายการ */}
        <div className="text-slate-400 text-xs font-medium">
          {filteredEquipments.length} รายการ
        </div>
      </div>

      {/* Data Table ตามแบบ Image 1 */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-auto max-h-[68vh]">
          <table className="min-w-full divide-y divide-slate-100 text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 text-slate-400 uppercase font-semibold shadow-[inset_0_-1px_0_#e2e8f0]">
              <tr>
                <th className="px-4 py-3.5 text-center w-10">
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll}
                    checked={filteredEquipments.length > 0 && isAllPageSelected}
                    className="rounded text-[#005691] focus:ring-[#005691] cursor-pointer" 
                  />
                </th>
                <th className="px-3 py-3.5 text-center font-semibold w-10">ลำดับ</th>
                <th className="px-4 py-3.5 text-left font-semibold">รหัสครุภัณฑ์</th>
                <th className="px-4 py-3.5 text-left font-semibold">ชื่อครุภัณฑ์ / หมวดหมู่</th>
                <th className="px-4 py-3.5 text-left font-semibold">ยี่ห้อ</th>
                <th className="px-4 py-3.5 text-left font-semibold">หน่วยงาน</th>
                <th className="px-4 py-3.5 text-left font-semibold">สถานที่</th>
                <th className="px-4 py-3.5 text-left font-semibold">Serial No.</th>
                <th className="px-4 py-3.5 text-center font-semibold">ปีงบประมาณ</th>
                <th className="px-4 py-3.5 text-left font-semibold">มูลค่า (บาท)</th>
                <th className="px-4 py-3.5 text-left font-semibold">สถานะ</th>
                <th className="px-4 py-3.5 text-center font-semibold">ซ่อม</th>
                {canPrintTags && <th className="px-4 py-3.5 text-center font-semibold">ป้ายรหัส & พิมพ์</th>}
                <th className="px-4 py-3.5 text-center font-semibold">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {paginatedEquipments.map((eq, idx) => {
                const assetCode = getAssetCode(eq);
                const isSelected = selectedIds.includes(eq.id);
                const price = getAssetPrice(eq);
                const dept = getAssetDepartment(eq);

                return (
                  <tr key={eq.id} className={`hover:bg-slate-50/80 transition ${isSelected ? 'bg-sky-50/60' : ''}`}>
                    <td className="px-4 py-3.5 text-center">
                      <input 
                        type="checkbox" 
                        checked={isSelected}
                        onChange={() => handleToggleSelect(eq.id)}
                        className="rounded text-[#005691] focus:ring-[#005691] cursor-pointer" 
                      />
                    </td>

                    {/* ลำดับที่ */}
                    <td className="px-3 py-3.5 text-center text-slate-500 font-mono text-[11px]">
                      {startIndex + idx + 1}
                    </td>

                    {/* รหัสครุภัณฑ์ (PSU Blue Highlight) */}
                    <td className="px-4 py-3.5 whitespace-nowrap font-mono font-bold text-[#005691]">
                      {assetCode}
                    </td>

                    {/* ชื่อครุภัณฑ์ / หมวดหมู่ */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-bold text-slate-800 text-sm">{eq.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {eq.category}
                      </div>
                    </td>

                    {/* ยี่ห้อ */}
                    <td className="px-4 py-3.5 whitespace-nowrap font-medium text-slate-700">
                      {eq.brand || '-'}
                    </td>

                    {/* หน่วยงาน */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 font-medium">
                      {dept}
                    </td>

                    {/* สถานที่ */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 text-[11px]">
                      {eq.location || '-'}
                    </td>

                    {/* Serial No. */}
                    <td className="px-4 py-3.5 whitespace-nowrap font-mono text-slate-700 text-[11px]">
                      {eq.serial_no || '-'}
                    </td>

                    {/* ปีงบประมาณ */}
                    <td className="px-4 py-3.5 whitespace-nowrap text-center font-bold text-[#005691] text-xs">
                      {eq.fiscal_year || '2570'}
                    </td>

                    {/* มูลค่า (บาท) */}
                    <td className="px-4 py-3.5 whitespace-nowrap font-semibold text-slate-700">
                      {price.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>

                    {/* สถานะ */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                        eq.status === 'พร้อมใช้งาน' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        eq.status === 'ส่งซ่อม' 
                          ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        eq.status === 'สูญหาย'
                          ? 'bg-red-50 text-red-700 border border-red-200 font-bold' :
                        eq.status === 'กำลังถูกยืม'
                          ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                        eq.status === 'จำหน่ายแล้ว'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          eq.status === 'พร้อมใช้งาน' ? 'bg-emerald-500' : eq.status === 'ส่งซ่อม' ? 'bg-amber-500' : eq.status === 'สูญหาย' ? 'bg-red-500' : eq.status === 'กำลังถูกยืม' ? 'bg-sky-500' : eq.status === 'จำหน่ายแล้ว' ? 'bg-rose-500' : 'bg-slate-400'
                        }`}></span>
                        <span>{eq.status}</span>
                      </span>
                    </td>

                    {/* จำนวนการซ่อม */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold whitespace-nowrap ${
                        (eq.repair_count || 0) > 0 
                          ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                          : 'bg-slate-50 text-slate-400 border border-slate-200'
                      }`}>
                        {eq.repair_count || 0} ครั้ง
                      </span>
                    </td>

                    {/* ป้ายรหัส QR & Barcode (ซ่อนสำหรับผู้ใช้งานทั่วไป Viewer และปิดสำหรับรายการจำหน่ายแล้ว) */}
                    {canPrintTags && (
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        {eq.status === 'จำหน่ายแล้ว' ? (
                          <span className="text-[11px] text-slate-300">-</span>
                        ) : (
                          <button 
                            onClick={() => onOpenSingleTag(eq)} 
                            className="bg-sky-50 hover:bg-sky-100 text-[#005691] font-semibold px-2.5 py-1.5 rounded-lg border border-sky-200 transition text-[11px] flex items-center gap-1 mx-auto cursor-pointer"
                            title="ดูป้ายทะเบียนครุภัณฑ์พร้อม QR Code และ Barcode"
                          >
                            <span>🏷️</span>
                            <span>ป้ายรหัส & พิมพ์</span>
                          </button>
                        )}
                      </td>
                    )}

                    {/* จัดการ (เมื่อจำหน่ายแล้ว เหลือเพียงปุ่มดูรายละเอียด) */}
                    <td className="px-4 py-3.5 text-center whitespace-nowrap text-slate-400 relative">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openAssetDetailModal(eq, false)}
                          className="bg-sky-50 hover:bg-sky-100 text-[#005691] border border-sky-200 font-semibold px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                        >
                          👁️ ดูรายละเอียด
                        </button>
                        {eq.status !== 'จำหน่ายแล้ว' && (
                          <button 
                            onClick={() => setActionMenuId(actionMenuId === eq.id ? null : eq.id)}
                            className="p-1 hover:text-slate-700 rounded transition cursor-pointer text-sm font-bold"
                            title="ตัวเลือกเพิ่มเติม"
                          >
                            •••
                          </button>
                        )}
                      </div>

                      {actionMenuId === eq.id && eq.status !== 'จำหน่ายแล้ว' && (
                        <div className="absolute right-4 mt-1 w-36 bg-white border border-slate-200 rounded-xl shadow-xl py-1 text-xs text-left z-20">
                          {canManage && (
                            <button 
                              onClick={() => { openAssetDetailModal(eq, true); setActionMenuId(null); }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>✏️</span> แก้ไขรายละเอียด
                            </button>
                          )}
                          <Link 
                            to="/repairs"
                            onClick={() => setActionMenuId(null)}
                            className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>🔧</span> ส่งแจ้งซ่อม
                          </Link>
                          {canPrintTags && (
                            <button 
                              onClick={() => { onOpenSingleTag(eq); setActionMenuId(null); }}
                              className="w-full px-3 py-1.5 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>🖨️</span> พิมพ์ป้าย
                            </button>
                          )}
                          {isAdmin && (
                            <button 
                              onClick={() => { handleDelete(eq.id); setActionMenuId(null); }}
                              className="w-full px-3 py-1.5 hover:bg-red-50 text-red-600 flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>🗑️</span> ลบรายการ
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredEquipments.length === 0 && (
                <tr>
                  <td colSpan="14" className="px-6 py-12 text-center text-slate-400 text-xs">
                    🔍 ไม่พบครุภัณฑ์ที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-3">
          <div className="flex items-center gap-3">
            <div>
              แสดง <span className="font-bold text-slate-700">{filteredEquipments.length === 0 ? 0 : startIndex + 1}-{endIndex}</span> จาก <span className="font-bold text-slate-700">{filteredEquipments.length}</span> รายการ
              {filteredEquipments.length !== equipments.length && (
                <span className="text-slate-400 ml-1">(กรองจากทั้งหมด {equipments.length} รายการ)</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 pl-3 border-l border-slate-200">
              <span className="text-slate-400 text-[11px]">หน้าละ:</span>
              <select
                value={pageSize}
                onChange={e => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-xs text-slate-700 outline-none cursor-pointer"
              >
                <option value={10}>10 รายการ</option>
                <option value={25}>25 รายการ</option>
                <option value={50}>50 รายการ</option>
                <option value={100}>100 รายการ</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
              title="หน้าก่อนหน้า"
            >
              ‹
            </button>

            {getPageNumbers().map((p, idx) => (
              p === '...' ? (
                <span key={`ellipsis-${idx}`} className="px-2 py-1 text-slate-400">...</span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    currentPage === p
                      ? 'bg-[#005691] text-white shadow-xs'
                      : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              )
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="px-2.5 py-1 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
              title="หน้าถัดไป"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Modal เพิ่มครุภัณฑ์ใหม่ตาม 5 ขั้นตอน */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <span>📦</span> ขั้นตอนการเพิ่มครุภัณฑ์
                </h3>
                <p className="text-[11px] text-sky-300 mt-0.5">กรอกข้อมูล 5 ขั้นตอนเพื่อบันทึกและสร้างรหัสครุภัณฑ์</p>
              </div>
              <button 
                onClick={() => setIsAddModalOpen(false)} 
                className="text-slate-400 hover:text-white font-bold p-1 rounded-lg text-lg transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAsset} className="p-6 space-y-4 text-xs max-h-[80vh] overflow-y-auto">
              
              {/* 1. เลือกหมวดหมู่ */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">1</span>
                    <span>เลือกหมวดหมู่</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">กำหนดรหัสหมวดหมู่เริ่มต้น</span>
                </label>
                <select 
                  value={addForm.category} 
                  onChange={e => {
                    const selName = e.target.value;
                    const found = CATEGORY_LIST.find(c => c.name === selName);
                    setAddForm({
                      ...addForm, 
                      category: selName,
                      categoryCode: found ? found.code : 'IT'
                    });
                  }}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white font-semibold text-slate-800"
                >
                  {CATEGORY_LIST.map(cat => (
                    <option key={cat.code} value={cat.name}>
                      [{cat.code}] {cat.name}
                    </option>
                  ))}
                </select>

                {/* รหัสครุภัณฑ์ Preview */}
                <div className="flex items-center justify-between pt-1 text-[11px] bg-white p-2 rounded-lg border border-slate-200">
                  <span className="text-slate-600">รหัสครุภัณฑ์ที่จะได้รับ:</span>
                  <span className="font-mono font-extrabold text-sm text-[#005691] px-2 py-0.5 rounded bg-sky-50 border border-sky-200">
                    {(addForm.customCode || '').trim() || buildNextAssetCode(equipments, addForm.categoryCode, addForm.fiscal_year || '2570')}
                  </span>
                </div>
              </div>

              {/* 2. ใส่ชื่อ */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">2</span>
                  <span>ใส่ชื่อครุภัณฑ์</span>
                  <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" required placeholder="เช่น Dell OptiPlex 7020, โน้ตบุ๊ก ThinkPad, จอภาพ LED 27 นิ้ว..."
                  value={addForm.name} onChange={e => setAddForm({...addForm, name: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs"
                />
              </div>

              {/* 3. ใส่ยี่ห้อ */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">3</span>
                  <span>ใส่ยี่ห้อ</span>
                  <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" required placeholder="เช่น Dell, HP, Apple, Canon, Epson, Daikin, Modernform..."
                  value={addForm.brand} onChange={e => setAddForm({...addForm, brand: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs"
                />
              </div>

              {/* 4. เลือกหน่วยงานรับผิดชอบ */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">4</span>
                    <span>เลือกหน่วยงานรับผิดชอบ</span>
                    <span className="text-red-500">*</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowDeptManager(!showDeptManager)}
                    className="text-[11px] text-[#005691] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    ⚙️ จัดการหน่วยงานเอง
                  </button>
                </label>

                {/* Department Manager Panel */}
                {showDeptManager && (
                  <div className="mb-2 border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">จัดการรายการหน่วยงาน/แผนก</p>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {departments.map((d, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 text-xs bg-white px-2 py-1 rounded border border-slate-100">
                          <span className="flex-1 truncate">{d}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = departments.filter((_, idx) => idx !== i);
                              setDepartments(updated);
                              if (addForm.department === d) setAddForm({ ...addForm, department: updated[0] || '' });
                            }}
                            className="text-red-500 hover:text-red-700 text-[11px] shrink-0 font-bold cursor-pointer"
                          >
                            ✕ ลบ
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="พิมพ์ชื่อหน่วยงานใหม่..."
                        value={newDeptName}
                        onChange={e => setNewDeptName(e.target.value)}
                        className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-[#005691]"
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const trimmed = newDeptName.trim();
                            if (trimmed && !departments.includes(trimmed)) {
                              setDepartments([...departments, trimmed]);
                              setAddForm({ ...addForm, department: trimmed });
                              setNewDeptName('');
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const trimmed = newDeptName.trim();
                          if (trimmed && !departments.includes(trimmed)) {
                            setDepartments([...departments, trimmed]);
                            setAddForm({ ...addForm, department: trimmed });
                            setNewDeptName('');
                          }
                        }}
                        className="px-3 py-1.5 bg-[#005691] hover:bg-[#003B71] text-white rounded-lg text-xs font-bold cursor-pointer"
                      >
                        + เพิ่ม
                      </button>
                    </div>
                  </div>
                )}

                <select
                  value={addForm.department} onChange={e => setAddForm({...addForm, department: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white font-medium text-slate-800"
                >
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              {/* 5. ใส่ราคา */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">5</span>
                  <span>ใส่ราคา (บาท)</span>
                  <span className="text-red-500">*</span>
                </label>
                <input 
                  type="number" required placeholder="เช่น 32500" min="0" step="any"
                  value={addForm.price} onChange={e => setAddForm({...addForm, price: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs font-semibold"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)} 
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium transition cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2.5 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md hover:shadow-lg transition cursor-pointer flex items-center gap-1.5"
                >
                  <span>✓</span>
                  <span>บันทึกรับเข้าครุภัณฑ์</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal รายละเอียดการจัดซื้อและทะเบียนคุมครุภัณฑ์ (แสดงในหน้าทะเบียนครุภัณฑ์) */}
      {detailEq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <span>📑</span>
                  <span>{isEditingDetail ? 'แก้ไขรายละเอียดการจัดซื้อและทะเบียนคุมครุภัณฑ์' : 'รายละเอียดการจัดซื้อและทะเบียนคุมครุภัณฑ์'}</span>
                </h3>
                <p className="text-[11px] text-sky-300 mt-0.5">
                  [{getAssetCode(detailEq)}] {detailEq.name} — สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร
                </p>
              </div>
              <div className="flex items-center gap-2">
                {detailEq?.status === 'จำหน่ายแล้ว' ? (
                  <span className="bg-rose-900/60 text-rose-200 text-xs font-bold px-3 py-1.5 rounded-lg border border-rose-700/50 flex items-center gap-1.5">
                    <span>🛑</span> จำหน่ายแล้ว (โหมดดูประวัติย้อนหลัง)
                  </span>
                ) : (
                  <>
                    {!isEditingDetail && (
                      <Link
                        to="/repairs"
                        onClick={() => setDetailEq(null)}
                        className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1"
                      >
                        <span>🔧</span> ส่งแจ้งซ่อม
                      </Link>
                    )}
                    {!isEditingDetail && canManage && (
                      <button
                        type="button"
                        onClick={() => setIsEditingDetail(true)}
                        className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                      >
                        ✏️ แก้ไขข้อมูล
                      </button>
                    )}
                  </>
                )}
                <button onClick={() => setDetailEq(null)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
              </div>
            </div>

            <form onSubmit={handleSaveAssetDetail} className="p-6 space-y-6 text-xs max-h-[80vh] overflow-y-auto">
              <div className="space-y-3">
                <h4 className="font-extrabold text-[#002D62] border-b border-slate-200 pb-1.5">
                  1. ข้อมูลครุภัณฑ์และหน่วยงานผู้ใช้
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">รหัสครุภัณฑ์</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.code} onChange={e => setDetailForm({ ...detailForm, code: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-mono font-bold bg-slate-50" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ชื่อครุภัณฑ์</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.name} onChange={e => setDetailForm({ ...detailForm, name: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ประเภทครุภัณฑ์</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.category} onChange={e => setDetailForm({ ...detailForm, category: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ยี่ห้อ</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.brand} onChange={e => setDetailForm({ ...detailForm, brand: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">SERIAL_NO</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.serial_no} onChange={e => setDetailForm({ ...detailForm, serial_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-mono" />
                  </div>
                  {(isVehicleAsset(detailForm.category, detailForm.name) || (detailForm.license_plate && detailForm.license_plate !== '-')) && (
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">หมายเลขป้ายทะเบียนรถ</label>
                      <input
                        type="text"
                        disabled={!isEditingDetail}
                        value={detailForm.license_plate || ''}
                        onChange={e => setDetailForm({ ...detailForm, license_plate: e.target.value })}
                        placeholder="เฉพาะครุภัณฑ์ยานพาหนะ เช่น กข 1234 สงขลา"
                        className="w-full border border-slate-300 rounded-xl p-2 font-mono"
                      />
                    </div>
                  )}
                  <div className="sm:col-span-3">
                    <label className="block font-bold text-slate-700 mb-1">รายละเอียดครุภัณฑ์ (คุณลักษณะเฉพาะ)</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.details} onChange={e => setDetailForm({ ...detailForm, details: e.target.value })}
                      placeholder="ระบุรุ่น สเปก หรือรายละเอียดเพิ่มเติม..." className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">รหัสส่วนงาน</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.dept_code} onChange={e => setDetailForm({ ...detailForm, dept_code: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ชื่อส่วนงาน</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.department} onChange={e => setDetailForm({ ...detailForm, department: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">สถานที่ใช้งาน</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.location} onChange={e => setDetailForm({ ...detailForm, location: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-extrabold text-[#002D62] border-b border-slate-200 pb-1.5">
                  2. ราคาและค่าใช้จ่ายในการจัดซื้อ
                </h4>
                <div className="bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2.5 text-[11px] text-sky-800">
                  <span className="font-bold">หมายเหตุ:</span> ค่าขนส่ง / ค่าติดตั้ง / ค่าใช้จ่ายอื่น คือ <span className="font-semibold">ต้นทุนเริ่มแรกต่อหน่วย</span> เพื่อนำมารวมเป็นราคาทุนสินทรัพย์สำหรับคำนวณค่าเสื่อมราคา — หากรวมอยู่ในราคาต่อหน่วยแล้ว ให้ใส่ <span className="font-mono font-bold">0</span> ตามปกติ
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ราคาต่อหน่วย (บาท)</label>
                    <input type="number" step="any" disabled={!isEditingDetail} value={detailForm.price} onChange={e => setDetailForm({ ...detailForm, price: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-bold text-[#005691]" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ค่าขนส่ง (บาท)</label>
                    <input type="number" step="any" disabled={!isEditingDetail} value={detailForm.shipping_cost} onChange={e => setDetailForm({ ...detailForm, shipping_cost: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                    <p className="text-[10px] text-slate-400 mt-1">ต้นทุนเริ่มแรก / ถ้ารวมแล้วใส่ 0</p>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ค่าติดตั้ง (บาท)</label>
                    <input type="number" step="any" disabled={!isEditingDetail} value={detailForm.installation_cost} onChange={e => setDetailForm({ ...detailForm, installation_cost: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                    <p className="text-[10px] text-slate-400 mt-1">ต้นทุนเริ่มแรก / ถ้ารวมแล้วใส่ 0</p>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ค่าใช้จ่ายอื่น (บาท)</label>
                    <input type="number" step="any" disabled={!isEditingDetail} value={detailForm.other_cost} onChange={e => setDetailForm({ ...detailForm, other_cost: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                    <p className="text-[10px] text-slate-400 mt-1">ต้นทุนเริ่มแรก / ถ้ารวมแล้วใส่ 0</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-extrabold text-[#002D62] border-b border-slate-200 pb-1.5">
                  3. รายละเอียดการจัดซื้อ แหล่งเงิน และสัญญา
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ปีงบประมาณ</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.fiscal_year} onChange={e => setDetailForm({ ...detailForm, fiscal_year: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">รหัสแหล่งเงิน</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.fund_code} onChange={e => setDetailForm({ ...detailForm, fund_code: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">แหล่งเงิน</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.fund_source} onChange={e => setDetailForm({ ...detailForm, fund_source: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่ใบเบิก</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.requisition_no} onChange={e => setDetailForm({ ...detailForm, requisition_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่ใบเบิกครุภัณฑ์</label>
                    <input type="date" disabled={!isEditingDetail} value={detailForm.requisition_date} onChange={e => setDetailForm({ ...detailForm, requisition_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วิธีการจัดซื้อ</label>
                    <select disabled={!isEditingDetail} value={detailForm.purchase_method} onChange={e => setDetailForm({ ...detailForm, purchase_method: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 bg-white">
                      <option value="เฉพาะเจาะจง">เฉพาะเจาะจง</option>
                      <option value="ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)">ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)</option>
                      <option value="ตลาดอิเล็กทรอนิกส์ (e-market)">ตลาดอิเล็กทรอนิกส์ (e-market)</option>
                      <option value="คัดเลือก">คัดเลือก</option>
                      <option value="รับบริจาค/โอน">รับบริจาค/โอน</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่เอกสารขออนุมัติซื้อ</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.purchase_approval_no} onChange={e => setDetailForm({ ...detailForm, purchase_approval_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่เอกสารขออนุมัติซื้อ</label>
                    <input type="date" disabled={!isEditingDetail} value={detailForm.purchase_approval_date} onChange={e => setDetailForm({ ...detailForm, purchase_approval_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ซื้อจาก (บริษัท / ห้างหุ้นส่วน / ร้านค้า)</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.vendor} onChange={e => setDetailForm({ ...detailForm, vendor: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่เอกสารเบิกจ่าย</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.payment_doc_no} onChange={e => setDetailForm({ ...detailForm, payment_doc_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่สัญญา / ใบสั่งซื้อ</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.contract_no} onChange={e => setDetailForm({ ...detailForm, contract_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่ตรวจรับ</label>
                    <input type="date" disabled={!isEditingDetail} value={detailForm.received_date} onChange={e => setDetailForm({ ...detailForm, received_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันเริ่มสัญญา</label>
                    <input type="date" disabled={!isEditingDetail} value={detailForm.contract_start_date} onChange={e => setDetailForm({ ...detailForm, contract_start_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันสิ้นสุดสัญญา</label>
                    <input type="date" disabled={!isEditingDetail} value={detailForm.contract_end_date} onChange={e => setDetailForm({ ...detailForm, contract_end_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-extrabold text-[#002D62] border-b border-slate-200 pb-1.5">
                  4. อายุการใช้งาน การรับประกัน และการตัดจำหน่าย
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">อายุการใช้งาน</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.useful_life} onChange={e => setDetailForm({ ...detailForm, useful_life: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">มูลค่าคงเหลือ (บาท)</label>
                    <input type="number" step="any" disabled={!isEditingDetail} value={detailForm.salvage_value} onChange={e => setDetailForm({ ...detailForm, salvage_value: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ระยะเวลาประกัน</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.warranty_period} onChange={e => setDetailForm({ ...detailForm, warranty_period: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันสิ้นสุดประกัน</label>
                    <input type="date" disabled={!isEditingDetail} value={detailForm.warranty_end_date} onChange={e => setDetailForm({ ...detailForm, warranty_end_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">สถานะ</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.status} onChange={e => setDetailForm({ ...detailForm, status: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่ตัดจำหน่าย</label>
                    <input type="date" disabled={!isEditingDetail} value={detailForm.disposal_date} onChange={e => setDetailForm({ ...detailForm, disposal_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่เอกสารตัดจำหน่าย</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.disposal_doc_no} onChange={e => setDetailForm({ ...detailForm, disposal_doc_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ประวัติการซ่อมแซม</label>
                    <input type="text" disabled value={`${detailEq.repair_count || 0} ครั้ง`}
                      className="w-full border border-slate-200 bg-slate-50 rounded-xl p-2 text-slate-500" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">หมายเหตุการตัดจำหน่าย</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.disposal_note} onChange={e => setDetailForm({ ...detailForm, disposal_note: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">หมายเหตุทั่วไป</label>
                    <input type="text" disabled={!isEditingDetail} value={detailForm.remark} onChange={e => setDetailForm({ ...detailForm, remark: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                </div>
              </div>

              {/* 5. ประวัติการแก้ไขข้อมูล (Audit Trail) */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                  <h4 className="font-extrabold text-[#002D62] flex items-center gap-2 text-xs">
                    <span>📝</span>
                    <span>5. ประวัติการแก้ไขข้อมูล (Audit Trail)</span>
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {auditHistory.length > 0 ? `พบ ${auditHistory.length} รายการ` : 'ยังไม่มีบันทึกประวัติ'}
                  </span>
                </div>

                {loadingHistory ? (
                  <div className="py-4 text-center text-slate-400 text-xs flex items-center justify-center gap-2">
                    <span className="inline-block animate-spin">⏳</span> กำลังโหลดประวัติการแก้ไข...
                  </div>
                ) : auditHistory.length === 0 ? (
                  <div className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-4 text-center text-slate-400 text-xs">
                    ยังไม่มีประวัติการแก้ไขข้อมูลสำหรับครุภัณฑ์ชิ้นนี้ (ระบบจะบันทึกอัตโนมัติเมื่อมีการแก้ไข)
                  </div>
                ) : (
                  <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {auditHistory.map((log) => {
                      const logDate = log.modified_at ? new Date(log.modified_at) : null;
                      const dateStr = logDate 
                        ? logDate.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) + ' ' + 
                          logDate.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + ' น.'
                        : '-';
                      return (
                        <div key={log.id} className="bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl p-3 transition text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] mb-1">
                            <div className="flex items-center gap-1.5 font-bold text-slate-800">
                              <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-semibold text-[10px]">
                                {log.action || 'แก้ไขข้อมูล'}
                              </span>
                              <span>โดย: <span className="text-[#005691] font-bold">{log.modified_by || 'ผู้ดูแลระบบ'}</span></span>
                            </div>
                            <span className="text-slate-400 font-mono text-[10px]">
                              🕒 {dateStr}
                            </span>
                          </div>
                          <div className="text-slate-600 bg-white p-2 rounded-lg border border-slate-200/80 text-[11px] font-mono leading-relaxed break-words">
                            {log.changes || 'แก้ไขรายละเอียดข้อมูลทั่วไป'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setDetailEq(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ปิดหน้าต่าง
                </button>
                {isEditingDetail && (
                  <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer">
                    ✓ บันทึกข้อมูล
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5. หน้ารับเข้าครุภัณฑ์ (RECEIVE PAGE)
// =========================================================================
function ReceivePage({ equipments, categories = [], departmentsData = [], locationsData = [], fiscalYearsData = [], fetchAllData, currentUser, onOpenSingleTag, onOpenBatchPrint, onOpenImport }) {
  const { showConfirm } = useConfirm();
  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeptManager, setShowDeptManager] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [showLocManager, setShowLocManager] = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [showFyManager, setShowFyManager] = useState(false);
  const [newFyName, setNewFyName] = useState('');
  const locationOptions = locationsData.length > 0
    ? locationsData.map(l => l.name)
    : ['ห้องเซิร์ฟเวอร์ ชั้น 2'];
  const fiscalYearOptions = Array.from(
    new Set([
      ...fiscalYearsData.map(f => String(f.year)),
      ...equipments.map(e => String(e.fiscal_year || '2570')),
      '2571', '2570', '2569', '2568'
    ].filter(Boolean))
  ).sort().reverse();
  const departments = departmentsData.length > 0
    ? departmentsData.map(d => d.name)
    : ['สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร'];
  const CATEGORY_LIST = categories.length > 0 ? categories : [
    { code: 'IT',  name: 'คอมพิวเตอร์และอุปกรณ์' },
    { code: 'OFF', name: 'เครื่องใช้สำนักงาน' },
    { code: 'AIR', name: 'เครื่องปรับอากาศ' },
    { code: 'AV',  name: 'โสตทัศนูปกรณ์' },
    { code: 'FUR', name: 'เฟอร์นิเจอร์สำนักงาน' },
    { code: 'EL',  name: 'อิเล็กทรอนิกส์' },
    { code: 'GEN', name: 'อื่นๆ' },
    { code: 'VEH', name: 'ยานพาหนะและขนส่ง' },
  ];
  const [addForm, setAddForm] = useState({
    categoryCode: 'IT', category: 'คอมพิวเตอร์และอุปกรณ์',
    name: '', brand: '', department: 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร',
    price: '', serial_no: '', location: 'ห้องเซิร์ฟเวอร์ ชั้น 2', fiscal_year: '2570', license_plate: '', customCode: ''
  });

  const handleAddDeptToApi = async (name) => {
    const t = String(name || '').trim();
    if (!t) return;
    try {
      await axios.post('http://localhost:5000/api/departments', { name: t, building: 'อาคารคุณหญิงหลงฯ' });
      setAddForm(prev => ({ ...prev, department: t }));
      setNewDeptName('');
      await fetchAllData();
    } catch (e) {
      alert('ไม่สามารถเพิ่มหน่วยงานได้');
    }
  };

  const handleDeleteDeptFromApi = (deptName) => {
    const eqCount = equipments.filter(e => getAssetDepartment(e) === deptName).length;
    if (eqCount > 0) {
      alert(`ไม่สามารถลบหน่วยงาน "${deptName}" ได้ เนื่องจากยังมีครุภัณฑ์สังกัดอยู่ ${eqCount} รายการ กรุณาโอนย้ายครุภัณฑ์ไปยังหน่วยงานอื่นก่อน`);
      return;
    }
    const found = departmentsData.find(d => d.name === deptName);
    if (!found) return;
    showConfirm({
      title: 'ยืนยันการลบหน่วยงาน',
      message: `ยืนยันการลบหน่วยงาน "${deptName}" ออกจากระบบ? การดำเนินการนี้ไม่สามารถเรียกคืนได้`,
      confirmText: 'ลบหน่วยงาน',
      cancelText: 'ยกเลิก',
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.delete(`http://localhost:5000/api/departments/${found.id}`);
          await fetchAllData();
        } catch (e) {
          alert(e.response?.data?.error || 'ไม่สามารถลบหน่วยงานได้');
        }
      }
    });
  };

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    try {
      const finalCode = (addForm.customCode || '').trim() || buildNextAssetCode(equipments, addForm.categoryCode, addForm.fiscal_year || '2570');

      // เช็ก id ซ้ำก่อนบันทึก
      if (equipments.some(eq => (eq.code || '').trim().toLowerCase() === finalCode.toLowerCase())) {
        alert(`รหัสครุภัณฑ์ "${finalCode}" มีอยู่ในระบบแล้ว กรุณาเปลี่ยนรหัสหรือใช้รหัสอื่นเพื่อป้องกันการใช้รหัสซ้ำ`);
        return;
      }

      await axios.post('http://localhost:5000/api/equipments', {
        code: finalCode, name: addForm.name, category: addForm.category,
        brand: addForm.brand, department: addForm.department,
        price: parseFloat(addForm.price) || 0,
        serial_no: addForm.serial_no, location: addForm.location,
        fiscal_year: addForm.fiscal_year || '2570',
        license_plate: addForm.license_plate || '',
        status: 'พร้อมใช้งาน',
        modified_by: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ'
      });
      setIsAddModalOpen(false);
      setAddForm({ categoryCode: 'IT', category: 'คอมพิวเตอร์และอุปกรณ์', name: '', brand: '',
        department: departments[0] || '', price: '', serial_no: '', location: 'ห้องเซิร์ฟเวอร์ ชั้น 2', fiscal_year: addForm.fiscal_year || '2570', license_plate: '', customCode: '' });
      fetchAllData();
    } catch (err) { alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการเพิ่มครุภัณฑ์'); }
  };

  const activeEquipments = equipments.filter(eq => eq.status !== 'จำหน่ายแล้ว');
  const recentEquipments = [...activeEquipments]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .filter(eq => !searchTerm ||
      eq.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetCode(eq).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.serial_no || '').toLowerCase().includes(searchTerm.toLowerCase()));
  const receivedThisMonthCount = activeEquipments.filter(e => {
    const d = new Date(e.created_at);
    const n = new Date();
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear();
  }).length;
  const availableCount = activeEquipments.filter(e => e.status === 'พร้อมใช้งาน').length;

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">รับเข้าครุภัณฑ์</h1>
          <p className="text-xs text-slate-500 mt-0.5">บันทึกการรับครุภัณฑ์ใหม่เข้าสู่ระบบ ม.อ. — สร้างรหัสและป้ายทะเบียนอัตโนมัติ</p>
        </div>
        {canManage && (
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {onOpenImport && (
              <button onClick={onOpenImport}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer">
                <span>นำเข้า Excel / CSV</span>
              </button>
            )}
            <button onClick={() => setIsAddModalOpen(true)}
              className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer">
              <span>+ เพิ่มครุภัณฑ์ใหม่</span>
            </button>
          </div>
        )}
      </div>

      {/* Unified Summary & Search Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">ใช้งานอยู่:</span>
            <span className="text-base font-extrabold text-[#002D62] tabular-nums">{activeEquipments.length}</span>
            <span className="text-slate-400">รายการ</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              พร้อมใช้ <span className="tabular-nums">{availableCount}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/80">
              รับเข้าเดือนนี้ <span className="tabular-nums">{receivedThisMonthCount}</span>
            </span>
          </div>
          {recentEquipments[0] && (
            <>
              <div className="h-4 w-px bg-slate-200 hidden xl:block" />
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 max-w-xs truncate">
                <span>ล่าสุด:</span>
                <span className="font-semibold text-slate-700 truncate">{recentEquipments[0].name}</span>
              </div>
            </>
          )}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <input type="text" placeholder="ค้นหาชื่อ, รหัส, Serial No..."
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691] transition" />
          <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-auto max-h-[62vh]">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
              <tr>
                <th className="px-2.5 py-2.5 text-center w-10">ลำดับ</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">รหัส / S/N</th>
                <th className="px-3 py-2.5 text-left">ชื่อครุภัณฑ์ / หมวดหมู่</th>
                <th className="px-3 py-2.5 text-left">หน่วยงาน / สถานที่</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">มูลค่า (บาท)</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">สถานะ</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">วันที่รับเข้า</th>
                <th className="px-3 py-2.5 text-center whitespace-nowrap">ป้ายรหัส</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {recentEquipments.map((eq, idx) => (
                <tr key={eq.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-2.5 py-2.5 text-center text-slate-400 font-mono">{idx + 1}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <div className="font-mono font-bold text-[#005691]">{getAssetCode(eq)}</div>
                    {eq.serial_no && <div className="font-mono text-[10px] text-slate-400">S/N: {eq.serial_no}</div>}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-semibold text-slate-800">{eq.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {eq.category}{eq.brand ? ` • ${eq.brand}` : ''}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 max-w-[180px]">
                    <div className="text-slate-700 font-medium truncate" title={getAssetDepartment(eq)}>{getAssetDepartment(eq)}</div>
                    <div className="text-[11px] text-slate-400 truncate">{eq.location || '-'}</div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap">{getAssetPrice(eq).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                      eq.status === 'พร้อมใช้งาน' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      eq.status === 'ส่งซ่อม' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      eq.status === 'กำลังถูกยืม' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                      'bg-slate-100 text-slate-600 border border-slate-200'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${eq.status==='พร้อมใช้งาน'?'bg-emerald-500':eq.status==='ส่งซ่อม'?'bg-amber-500':eq.status==='กำลังถูกยืม'?'bg-sky-500':'bg-slate-400'}`}></span>
                      {eq.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap tabular-nums">
                    {eq.created_at ? new Date(eq.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}
                  </td>
                  <td className="px-3 py-2.5 text-center whitespace-nowrap">
                    <button onClick={() => onOpenSingleTag(eq)}
                      className="bg-sky-50 hover:bg-sky-100 text-[#005691] font-semibold px-2.5 py-1 rounded-md border border-sky-200 transition text-[11px] mx-auto cursor-pointer whitespace-nowrap">
                      พิมพ์ป้าย
                    </button>
                  </td>
                </tr>
              ))}
              {recentEquipments.length === 0 && (
                <tr><td colSpan="8" className="px-6 py-16 text-center text-slate-400 text-xs">
                  <div className="font-semibold text-slate-500">ไม่พบรายการครุภัณฑ์</div>
                  <div className="mt-1">กดปุ่ม "+ เพิ่มครุภัณฑ์ใหม่" เพื่อบันทึกการรับเข้า</div>
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal เพิ่มครุภัณฑ์ */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base flex items-center gap-2"><span>📦</span> รับเข้าครุภัณฑ์ใหม่</h3>
                <p className="text-[11px] text-sky-300 mt-0.5">กรอกข้อมูลครุภัณฑ์เพื่อบันทึกเข้าระบบ ม.อ.</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white font-bold p-1 rounded-lg text-lg transition cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleCreateAsset} className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              {/* 1. หมวดหมู่ */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-bold text-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">1</span>
                    <span>เลือกหมวดหมู่</span>
                  </span>
                </label>
                <select value={addForm.category} onChange={e => {
                  const selName = e.target.value;
                  const found = CATEGORY_LIST.find(c => c.name === selName);
                  setAddForm({
                    ...addForm,
                    category: selName,
                    categoryCode: found ? found.code : 'IT',
                    license_plate: isVehicleAsset(selName, addForm.name) ? addForm.license_plate : ''
                  });
                }} className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white font-semibold text-slate-800">
                  {CATEGORY_LIST.map(cat => <option key={cat.code} value={cat.name}>[{cat.code}] {cat.name}</option>)}
                </select>
                <div className="flex items-center justify-between pt-1 text-[11px] bg-white p-2 rounded-lg border border-slate-200">
                  <span className="text-slate-600">รหัสที่จะได้รับ:</span>
                  <span className="font-mono font-extrabold text-sm text-[#005691] px-2 py-0.5 rounded bg-sky-50 border border-sky-200">
                    {(addForm.customCode || '').trim() || buildNextAssetCode(equipments, addForm.categoryCode, addForm.fiscal_year || '2570')}
                  </span>
                </div>
              </div>
              {/* 2. ชื่อ */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">2</span>
                  <span>ใส่ชื่อครุภัณฑ์</span><span className="text-red-500">*</span>
                </label>
                <input type="text" required placeholder="เช่น Dell OptiPlex 7020..."
                  value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs" />
              </div>
              {/* 3. ยี่ห้อ */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">3</span>
                  <span>ใส่ยี่ห้อ</span><span className="text-red-500">*</span>
                </label>
                <input type="text" required placeholder="เช่น Dell, HP, Apple, Canon..."
                  value={addForm.brand} onChange={e => setAddForm({ ...addForm, brand: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs" />
              </div>
              {/* 4. หน่วยงาน */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">4</span>
                    <span>หน่วยงานรับผิดชอบ</span><span className="text-red-500">*</span>
                  </span>
                  <button type="button" onClick={() => setShowDeptManager(!showDeptManager)}
                    className="text-[11px] text-[#005691] hover:underline font-semibold cursor-pointer">⚙️ จัดการหน่วยงาน</button>
                </label>
                {showDeptManager && (
                  <div className="mb-2 border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {departments.map((d, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 text-xs bg-white px-2 py-1 rounded border border-slate-100">
                          <span className="flex-1 truncate">{d}</span>
                          <button type="button" onClick={() => handleDeleteDeptFromApi(d)} className="text-red-500 text-[11px] font-bold cursor-pointer">✕ ลบ</button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <input type="text" placeholder="ชื่อหน่วยงานใหม่..." value={newDeptName}
                        onChange={e => setNewDeptName(e.target.value)}
                        className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-[#005691]"
                        onKeyDown={e => { if (e.key==='Enter') { e.preventDefault(); handleAddDeptToApi(newDeptName); }}} />
                      <button type="button" onClick={() => handleAddDeptToApi(newDeptName)}
                        className="px-3 py-1.5 bg-[#005691] text-white rounded-lg text-xs font-bold cursor-pointer">+ เพิ่ม</button>
                    </div>
                  </div>
                )}
                <select value={addForm.department} onChange={e => setAddForm({ ...addForm, department: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white font-medium text-slate-800">
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              {/* 5. ราคา และ 6. ปีงบประมาณ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">5</span>
                    <span>ราคา (บาท)</span><span className="text-red-500">*</span>
                  </label>
                  <input type="number" required placeholder="เช่น 32500" min="0" step="any"
                    value={addForm.price} onChange={e => setAddForm({ ...addForm, price: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs font-semibold" />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-[#005691] text-white flex items-center justify-center text-[10px] font-bold">6</span>
                      <span>ปีงบประมาณ</span><span className="text-red-500">*</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowFyManager(!showFyManager)}
                      className="text-[10px] text-[#005691] hover:underline font-semibold cursor-pointer"
                    >
                      + เพิ่มปีงบประมาณ
                    </button>
                  </label>
                  <select
                    value={addForm.fiscal_year || '2570'}
                    onChange={e => setAddForm({ ...addForm, fiscal_year: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white text-xs font-bold text-[#002D62]"
                  >
                    {fiscalYearOptions.map(fy => (
                      <option key={fy} value={fy}>ปีงบประมาณ {fy}</option>
                    ))}
                  </select>
                </div>
              </div>

              {showFyManager && (
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                  <div className="text-[11px] font-bold text-slate-700">📅 เพิ่มปีงบประมาณใหม่</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="ระบุปี พ.ศ. เช่น 2572..."
                      value={newFyName}
                      onChange={e => setNewFyName(e.target.value)}
                      className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white outline-none focus:ring-1 focus:ring-[#005691]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const y = newFyName.trim();
                        if (!y) return;
                        try {
                          await axios.post('http://localhost:5000/api/fiscal-years', { year: y });
                          setAddForm({ ...addForm, fiscal_year: y });
                          setNewFyName('');
                          setShowFyManager(false);
                          await fetchAllData();
                        } catch (e) {
                          alert('เกิดข้อผิดพลาดในการเพิ่มปีงบประมาณ');
                        }
                      }}
                      className="px-3 py-1.5 bg-[#005691] text-white rounded-lg text-xs font-bold cursor-pointer"
                    >
                      + บันทึกปีงบ
                    </button>
                  </div>
                </div>
              )}
              {/* Serial No. + สถานที่ */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1 text-[11px]">🔢 Serial No.</label>
                  <input type="text" placeholder="เช่น SN-20240001"
                    value={addForm.serial_no} onChange={e => setAddForm({ ...addForm, serial_no: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs font-mono" />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1 text-[11px] flex items-center justify-between">
                    <span>📍 สถานที่ติดตั้ง</span>
                    <button
                      type="button"
                      onClick={() => setShowLocManager(!showLocManager)}
                      className="text-[10px] text-[#005691] hover:underline font-semibold cursor-pointer"
                    >
                      + เพิ่มสถานที่
                    </button>
                  </label>
                  <select
                    value={addForm.location || locationOptions[0] || ''}
                    onChange={e => setAddForm({ ...addForm, location: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white text-xs font-medium text-slate-800"
                  >
                    {locationOptions.map(loc => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* หมายเลขป้ายทะเบียนรถ (แสดงเฉพาะครุภัณฑ์ประเภทยานพาหนะ) */}
              {isVehicleAsset(addForm.category, addForm.name) && (
                <div>
                  <label className="block font-bold text-slate-800 mb-1 text-[11px]">หมายเลขป้ายทะเบียนรถ</label>
                  <input
                    type="text"
                    placeholder="ระบุหมายเลขป้ายทะเบียนรถ เช่น กข 1234 สงขลา"
                    value={addForm.license_plate}
                    onChange={e => setAddForm({ ...addForm, license_plate: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] text-xs font-mono"
                  />
                </div>
              )}
              {showLocManager && (
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                  <div className="text-[11px] font-bold text-slate-700">📍 เพิ่มสถานที่ติดตั้งใหม่</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="พิมพ์ชื่อห้อง / สถานที่ใหม่ เช่น ห้องเซิร์ฟเวอร์ ชั้น 2..."
                      value={newLocName}
                      onChange={e => setNewLocName(e.target.value)}
                      className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white outline-none focus:ring-1 focus:ring-[#005691]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const t = newLocName.trim();
                        if (!t) return;
                        if (!customLocations.includes(t)) setCustomLocations([...customLocations, t]);
                        setAddForm({ ...addForm, location: t });
                        setNewLocName('');
                        setShowLocManager(false);
                        try {
                          await axios.post('http://localhost:5000/api/locations', {
                            name: t,
                            building: 'อาคารคุณหญิงหลงฯ',
                            department: addForm.department
                          });
                          fetchAllData();
                        } catch (e) {}
                      }}
                      className="px-3 py-1.5 bg-[#005691] text-white rounded-lg text-xs font-bold cursor-pointer"
                    >
                      + บันทึก
                    </button>
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium transition cursor-pointer">ยกเลิก</button>
                <button type="submit"
                  className="px-5 py-2.5 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md transition cursor-pointer flex items-center gap-1.5">
                  <span>✓</span><span>บันทึกรับเข้าครุภัณฑ์</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5b. หน้าโอนย้ายครุภัณฑ์ / ยืม-คืน (TRANSFER & BORROW/RETURN PAGE)
// =========================================================================
function TransferPage({ equipments, logs = [], departmentsData = [], locationsData = [], fetchAllData, currentUser }) {
  const { showConfirm } = useConfirm();
  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const [activeTab, setActiveTab] = useState('transfer'); // 'transfer' | 'borrow' | 'history'
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ทั้งหมด');
  const [transfers, setTransfers] = useState([]);

  const locationOptions = locationsData.length > 0
    ? locationsData.map(l => l.name)
    : ['ห้องเซิร์ฟเวอร์ ชั้น 2'];

  // Modal โอนย้าย
  const [transferModalEq, setTransferModalEq] = useState(null);
  const [showDeptManager, setShowDeptManager] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const departments = departmentsData.length > 0
    ? departmentsData.map(d => d.name)
    : ['สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร'];
  const [transferForm, setTransferForm] = useState({
    to_department: '',
    to_location: '',
    transferred_by: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ',
    note: ''
  });

  // Modal ยืมครุภัณฑ์ (เลือกชื่อผู้ยืม และหน่วยงานแยกกัน)
  const [borrowModalEq, setBorrowModalEq] = useState(null);
  const [borrowerPerson, setBorrowerPerson] = useState('');
  const [borrowerDept, setBorrowerDept] = useState(departments[0] || '');

  const fetchTransfers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/transfers');
      setTransfers(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setTransfers([]);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, [equipments]);

  const openTransferModal = (eq) => {
    const currentDept = getAssetDepartment(eq);
    const otherDepts = departments.filter(d => d !== currentDept);
    setTransferModalEq(eq);
    setTransferForm({
      to_department: otherDepts[0] || '',
      to_location: eq.location || '',
      transferred_by: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ',
      note: ''
    });
  };

  const handleSubmitTransfer = async (e) => {
    e.preventDefault();
    if (!transferModalEq) return;
    const currentDept = getAssetDepartment(transferModalEq);
    if (!transferForm.to_department || transferForm.to_department === currentDept) {
      alert('การโอนย้ายครุภัณฑ์ต้องเป็นการย้ายข้ามหน่วยงานเท่านั้น ไม่สามารถโอนย้ายภายในหน่วยงานเดิมได้');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/transfers', {
        equipment_id: transferModalEq.id,
        to_department: transferForm.to_department,
        to_location: transferForm.to_location,
        transferred_by: transferForm.transferred_by,
        note: transferForm.note
      });
      setTransferModalEq(null);
      await fetchAllData();
      await fetchTransfers();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการโอนย้ายครุภัณฑ์');
    }
  };

  const handleSubmitBorrow = async (e) => {
    e.preventDefault();
    if (!borrowModalEq || !borrowerPerson.trim() || !borrowerDept.trim()) return;
    try {
      await axios.post('http://localhost:5000/api/borrow', {
        equipment_id: borrowModalEq.id,
        borrower_name: `${borrowerPerson.trim()} (${borrowerDept.trim()})`,
        modified_by: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ'
      });
      setBorrowModalEq(null);
      setBorrowerPerson('');
      setBorrowerDept(departments[0] || '');
      await fetchAllData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกการยืม');
    }
  };

  const handleReturnEquipment = (log) => {
    showConfirm({
      title: 'ยืนยันการรับคืนครุภัณฑ์',
      message: `ยืนยันการรับคืน "${log.equipment_name}" จาก ${log.borrower_name}? สถานะครุภัณฑ์จะเปลี่ยนกลับเป็นพร้อมใช้งาน`,
      confirmText: 'รับคืนครุภัณฑ์',
      cancelText: 'ยกเลิก',
      type: 'primary',
      onConfirm: async () => {
        try {
          await axios.put(`http://localhost:5000/api/return/${log.id}`, {
            equipment_id: log.equipment_id,
            modified_by: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ'
          });
          await fetchAllData();
        } catch (err) {
          alert('เกิดข้อผิดพลาดในการรับคืนครุภัณฑ์');
        }
      }
    });
  };

  const handleReturnByEquipment = (eq) => {
    const activeLog = logs.find(l => l.equipment_id == eq.id && l.status === 'กำลังยืม');
    if (activeLog) {
      handleReturnEquipment(activeLog);
    } else {
      showConfirm({
        title: 'ยืนยันเปลี่ยนสถานะ',
        message: `ยืนยันการเปลี่ยนสถานะ "${eq.name}" เป็นพร้อมใช้งาน?`,
        confirmText: 'เปลี่ยนเป็นพร้อมใช้งาน',
        cancelText: 'ยกเลิก',
        type: 'primary',
        onConfirm: async () => {
          try {
            await axios.put(`http://localhost:5000/api/equipments/${eq.id}`, { status: 'พร้อมใช้งาน' });
            await fetchAllData();
          } catch (err) {
            alert('เกิดข้อผิดพลาดในการคืนสถานะ');
          }
        }
      });
    }
  };

  const allDepts = departments;
  const activeEquipments = equipments.filter(eq => eq.status !== 'จำหน่ายแล้ว');

  const filtered = activeEquipments.filter(eq => {
    const matchSearch =
      !searchTerm ||
      eq.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetCode(eq).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.serial_no || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.location || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetDepartment(eq).toLowerCase().includes(searchTerm.toLowerCase());
    const matchDept = deptFilter === 'ทั้งหมด' || getAssetDepartment(eq) === deptFilter;
    return matchSearch && matchDept;
  });

  const activeBorrows = logs.filter(l => l.status === 'กำลังยืม');
  const borrowedCount = activeEquipments.filter(e => e.status === 'กำลังถูกยืม').length;
  const returnedCount = logs.filter(l => l.status === 'คืนแล้ว').length;

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">โอนย้ายครุภัณฑ์ข้ามหน่วยงาน / ยืม-คืน</h1>
          <p className="text-xs text-slate-500 mt-0.5">จัดการโอนย้ายครุภัณฑ์ข้ามหน่วยงานรับผิดชอบ (ไม่สามารถโอนย้ายภายในหน่วยงานเดียวกันได้) และบันทึกการยืม-คืน</p>
        </div>
      </div>

      {/* Unified Summary & Filter Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">ครุภัณฑ์ใช้งานอยู่:</span>
            <span className="text-base font-extrabold text-[#002D62] tabular-nums">{activeEquipments.length}</span>
            <span className="text-slate-400">รายการ</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('borrow')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition cursor-pointer ${
                activeTab === 'borrow'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 border border-amber-200/80 hover:bg-amber-100'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'borrow' ? 'bg-white' : 'bg-amber-500'}`} />
              กำลังถูกยืม <span className="tabular-nums">{borrowedCount}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-[#005691] text-white'
                  : 'bg-sky-50 text-sky-800 border border-sky-200/80 hover:bg-sky-100'
              }`}
            >
              ประวัติโอนย้าย <span className="tabular-nums">{transfers.length}</span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80">
              คืนแล้ว <span className="tabular-nums">{returnedCount}</span>
            </span>
          </div>
        </div>

        {/* Search & Dept Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="ค้นหาชื่อ, รหัส, สถานที่, Serial No..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
            />
            <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
          </div>
          {activeTab === 'transfer' && (
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-700 outline-none focus:bg-white focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
            >
              <option value="ทั้งหมด">ทุกหน่วยงาน</option>
              {allDepts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          )}
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="border-b border-slate-200 flex gap-8 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('transfer')}
          className={`pb-2.5 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'transfer' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>โอนย้ายหน่วยงาน / สถานที่</span>
          <span className="text-slate-400 font-normal tabular-nums">({activeEquipments.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('borrow')}
          className={`pb-2.5 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'borrow' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>รายการยืม / คืนครุภัณฑ์</span>
          <span className="text-slate-400 font-normal tabular-nums">({activeBorrows.length} กำลังยืม)</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-2.5 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'history' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>ประวัติการโอนย้าย</span>
          <span className="text-slate-400 font-normal tabular-nums">({transfers.length})</span>
        </button>
      </div>

      {/* TAB 1: โอนย้ายหน่วยงาน / สถานที่ + ยืม/คืนด่วน */}
      {activeTab === 'transfer' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-auto max-h-[64vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left w-28">รหัสครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์ / หมวดหมู่</th>
                  <th className="px-4 py-3 text-left">หน่วยงานปัจจุบัน / สถานที่</th>
                  <th className="px-4 py-3 text-left w-36">สถานะ / ผู้ยืม</th>
                  <th className="px-4 py-3 text-center w-44">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((eq, idx) => {
                  const activeBorrow = logs.find(l => l.equipment_id == eq.id && l.status === 'กำลังยืม');
                  return (
                    <tr key={eq.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono font-bold text-[#005691] whitespace-nowrap">{getAssetCode(eq)}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{eq.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {eq.category}{eq.brand ? ` • ${eq.brand}` : ''}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-700">{getAssetDepartment(eq)}</div>
                        <div className="text-[11px] text-slate-400">{eq.location || 'ไม่ระบุสถานที่'}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                          eq.status === 'พร้อมใช้งาน' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          eq.status === 'กำลังถูกยืม' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                          eq.status === 'ส่งซ่อม' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            eq.status === 'พร้อมใช้งาน' ? 'bg-emerald-500' :
                            eq.status === 'กำลังถูกยืม' ? 'bg-sky-500' :
                            eq.status === 'ส่งซ่อม' ? 'bg-amber-500' : 'bg-slate-400'
                          }`} />
                          <span>{eq.status}</span>
                        </span>
                        {activeBorrow && (
                          <div className="text-[10px] text-sky-700 font-medium mt-0.5 truncate max-w-[160px]" title={activeBorrow.borrower_name}>
                            ผู้ยืม: {activeBorrow.borrower_name}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        {canManage ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => openTransferModal(eq)}
                              className="bg-[#005691] hover:bg-[#003B71] text-white font-semibold px-3 py-1.5 rounded-lg transition text-[11px] cursor-pointer whitespace-nowrap"
                            >
                              โอนย้าย
                            </button>
                            {eq.status === 'พร้อมใช้งาน' && (
                              <button
                                onClick={() => { setBorrowModalEq(eq); setBorrowerName(''); }}
                                className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold px-2.5 py-1.5 rounded-lg transition text-[11px] cursor-pointer whitespace-nowrap"
                              >
                                ยืม
                              </button>
                            )}
                            {eq.status === 'กำลังถูกยืม' && (
                              <button
                                onClick={() => handleReturnByEquipment(eq)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-2.5 py-1.5 rounded-lg transition text-[11px] cursor-pointer whitespace-nowrap"
                              >
                                รับคืน
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-400">ไม่พบครุภัณฑ์ที่ค้นหา</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: รายการยืม-คืนครุภัณฑ์ */}
      {activeTab === 'borrow' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            <div className="font-bold text-slate-800 text-xs">ประวัติและรายการยืม-คืนครุภัณฑ์ทั้งหมด</div>
            <span className="text-xs text-slate-500 tabular-nums">{logs.length} รายการ</span>
          </div>
          <div className="overflow-auto max-h-[64vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left">ครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">ผู้ยืม / หน่วยงานผู้ยืม</th>
                  <th className="px-4 py-3 text-left w-36">วันที่ยืม</th>
                  <th className="px-4 py-3 text-left w-36">วันที่คืน</th>
                  <th className="px-4 py-3 text-left w-28">สถานะ</th>
                  <th className="px-4 py-3 text-center w-32">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {logs.map((log, idx) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{log.equipment_name}</div>
                      {log.equipment_code && <div className="text-[11px] font-mono text-[#005691]">{log.equipment_code}</div>}
                    </td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{log.borrower_name}</td>
                    <td className="px-4 py-3 text-slate-500 tabular-nums">
                      {log.borrow_date ? new Date(log.borrow_date).toLocaleString('th-TH') : '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-500 tabular-nums">
                      {log.return_date ? new Date(log.return_date).toLocaleString('th-TH') : '-'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                        log.status === 'คืนแล้ว'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-sky-50 text-sky-700 border border-sky-200'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {log.status === 'กำลังยืม' && canManage ? (
                        <button
                          onClick={() => handleReturnEquipment(log)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded-lg text-[11px] transition cursor-pointer whitespace-nowrap"
                        >
                          รับคืนครุภัณฑ์
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px]">เรียบร้อย</span>
                      )}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-400">ยังไม่มีประวัติการยืม-คืน</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ประวัติการโอนย้าย */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            <div className="font-bold text-slate-800 text-xs">ประวัติการโอนย้ายครุภัณฑ์</div>
            <span className="text-xs text-slate-500 tabular-nums">{transfers.length} รายการ</span>
          </div>
          <div className="overflow-auto max-h-[64vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left w-28">รหัส</th>
                  <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">จากหน่วยงาน / สถานที่</th>
                  <th className="px-4 py-3 text-left">ไปยังหน่วยงาน / สถานที่</th>
                  <th className="px-4 py-3 text-left">ผู้ทำรายการ</th>
                  <th className="px-4 py-3 text-left">หมายเหตุ</th>
                  <th className="px-4 py-3 text-left w-36">วัน-เวลาที่โอนย้าย</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {transfers.map((tr, idx) => (
                  <tr key={tr.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#005691] whitespace-nowrap">{tr.equipment_code || '-'}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{tr.equipment_name}</td>
                    <td className="px-4 py-3 text-slate-600">
                      <div className="font-medium">{tr.from_department || '-'}</div>
                      <div className="text-[11px] text-slate-400">{tr.from_location || '-'}</div>
                    </td>
                    <td className="px-4 py-3 text-emerald-700">
                      <div className="font-bold">{tr.to_department || '-'}</div>
                      <div className="text-[11px] text-emerald-600">{tr.to_location || '-'}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{tr.transferred_by || '-'}</td>
                    <td className="px-4 py-3 text-slate-500">{tr.note || '-'}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap tabular-nums">
                      {tr.transfer_date ? new Date(tr.transfer_date).toLocaleString('th-TH') : '-'}
                    </td>
                  </tr>
                ))}
                {transfers.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-slate-400">ยังไม่มีประวัติการโอนย้ายครุภัณฑ์</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal โอนย้ายครุภัณฑ์ */}
      {transferModalEq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <span>🔄</span> โอนย้ายครุภัณฑ์
                </h3>
                <p className="text-[11px] text-sky-300 mt-0.5">
                  [{getAssetCode(transferModalEq)}] {transferModalEq.name}
                </p>
              </div>
              <button onClick={() => setTransferModalEq(null)} className="text-slate-400 hover:text-white font-bold p-1 rounded-lg text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmitTransfer} className="p-6 space-y-4 text-xs max-h-[75vh] overflow-y-auto">
              {/* ข้อมูลต้นทาง */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase">ข้อมูลปัจจุบัน (ต้นทาง)</div>
                <div className="flex justify-between text-slate-700 pt-1">
                  <span className="text-slate-500">หน่วยงานเดิม:</span>
                  <span className="font-bold">{getAssetDepartment(transferModalEq)}</span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span className="text-slate-500">สถานที่เดิม:</span>
                  <span className="font-semibold">{transferModalEq.location || '-'}</span>
                </div>
              </div>

              {/* เลือกหน่วยงานปลายทาง */}
              <div>
                <label className="block font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>🏢 โอนย้ายไปยังหน่วยงานรับผิดชอบใหม่ <span className="text-red-500">*</span></span>
                  <button
                    type="button"
                    onClick={() => setShowDeptManager(!showDeptManager)}
                    className="text-[11px] text-[#005691] hover:underline font-semibold cursor-pointer"
                  >
                    ⚙️ จัดการหน่วยงาน
                  </button>
                </label>
                {showDeptManager && (
                  <div className="mb-2 border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                    <div className="space-y-1 max-h-28 overflow-y-auto">
                      {departments.map((d, i) => (
                        <div key={i} className="flex items-center justify-between gap-2 text-xs bg-white px-2 py-1 rounded border border-slate-100">
                          <span className="flex-1 truncate">{d}</span>
                          <button type="button" onClick={async () => {
                            const eqCount = equipments.filter(e => getAssetDepartment(e) === d).length;
                            if (eqCount > 0) {
                              alert(`ไม่สามารถลบหน่วยงาน "${d}" ได้ เนื่องจากยังมีครุภัณฑ์สังกัดอยู่ ${eqCount} รายการ กรุณาโอนย้ายครุภัณฑ์ไปยังหน่วยงานอื่นก่อน`);
                              return;
                            }
                            const found = departmentsData.find(x => x.name === d);
                            if (found) {
                              showConfirm({
                                title: 'ยืนยันการลบหน่วยงาน',
                                message: `ยืนยันการลบหน่วยงาน "${d}" ออกจากระบบ? การดำเนินการนี้ไม่สามารถเรียกคืนได้`,
                                confirmText: 'ลบหน่วยงาน',
                                cancelText: 'ยกเลิก',
                                type: 'danger',
                                onConfirm: async () => {
                                  try {
                                    await axios.delete(`http://localhost:5000/api/departments/${found.id}`);
                                    await fetchAllData();
                                  } catch (err) {
                                    alert(err.response?.data?.error || 'ไม่สามารถลบหน่วยงานได้');
                                  }
                                }
                              });
                            }
                          }} className="text-red-500 text-[11px] font-bold cursor-pointer">✕ ลบ</button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="เพิ่มชื่อหน่วยงานใหม่..."
                        value={newDeptName}
                        onChange={e => setNewDeptName(e.target.value)}
                        className="flex-1 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          const t = newDeptName.trim();
                          if (t) {
                            await axios.post('http://localhost:5000/api/departments', { name: t, building: 'อาคารคุณหญิงหลงฯ' });
                            setTransferForm({ ...transferForm, to_department: t });
                            setNewDeptName('');
                            await fetchAllData();
                          }
                        }}
                        className="px-3 py-1.5 bg-[#005691] text-white rounded-lg text-xs font-bold cursor-pointer"
                      >
                        + เพิ่ม
                      </button>
                    </div>
                  </div>
                )}
                <select
                  required
                  value={transferForm.to_department}
                  onChange={e => setTransferForm({ ...transferForm, to_department: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white font-semibold text-slate-800"
                >
                  {allDepts.filter(d => d !== getAssetDepartment(transferModalEq)).length === 0 ? (
                    <option value="">-- ไม่มีหน่วยงานอื่น กรุณาเพิ่มหน่วยงานใหม่ก่อน --</option>
                  ) : (
                    allDepts
                      .filter(d => d !== getAssetDepartment(transferModalEq))
                      .map(d => <option key={d} value={d}>{d}</option>)
                  )}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  * ระบบแสดงเฉพาะหน่วยงานอื่นเพื่อการโอนย้ายข้ามหน่วยงาน (ไม่สามารถเลือกหน่วยงานเดิมได้)
                </p>
              </div>

              {/* สถานที่ติดตั้งใหม่ */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">📍 สถานที่ติดตั้ง / ห้องใหม่ <span className="text-red-500">*</span></label>
                <select
                  value={transferForm.to_location || locationOptions[0] || ''}
                  onChange={e => setTransferForm({ ...transferForm, to_location: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white font-semibold text-slate-800"
                >
                  {locationOptions.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              {/* ผู้โอนย้าย & หมายเหตุ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">👤 ผู้ทำรายการโอนย้าย</label>
                  <input
                    type="text"
                    value={transferForm.transferred_by}
                    onChange={e => setTransferForm({ ...transferForm, transferred_by: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">📝 หมายเหตุ / เหตุผลการโอนย้าย</label>
                  <input
                    type="text"
                    placeholder="เช่น ปรับปรุงโครงสร้าง, ย้ายห้องทำงาน..."
                    value={transferForm.note}
                    onChange={e => setTransferForm({ ...transferForm, note: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTransferModalEq(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer"
                >
                  ✓ ยืนยันการโอนย้าย
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal ยืมครุภัณฑ์ */}
      {borrowModalEq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">📤 บันทึกการยืมครุภัณฑ์</h3>
                <p className="text-[11px] text-sky-300 mt-0.5">[{getAssetCode(borrowModalEq)}] {borrowModalEq.name}</p>
              </div>
              <button onClick={() => setBorrowModalEq(null)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSubmitBorrow} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">ชื่อผู้ยืม <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="เช่น นายสมชาย ใจดี"
                  value={borrowerPerson}
                  onChange={e => setBorrowerPerson(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-800 mb-1">หน่วยงานผู้ยืม <span className="text-red-500">*</span></label>
                <select
                  required
                  value={borrowerDept || departments[0] || ''}
                  onChange={e => setBorrowerDept(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691] bg-white"
                >
                  {departments.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setBorrowModalEq(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">ยกเลิก</button>
                <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold cursor-pointer">✓ ยืนยันการยืม</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5c. หน้าจัดการหมวดหมู่ครุภัณฑ์ (CATEGORIES PAGE)
// =========================================================================
function CategoriesPage({ equipments = [], categories = [], fetchAllData, currentUser, onOpenSingleTag }) {
  const { showConfirm } = useConfirm();
  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const [selectedCatName, setSelectedCatName] = useState('ทั้งหมด');
  const [catSearch, setCatSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDisposedInCat, setShowDisposedInCat] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [form, setForm] = useState({ code: '', name: '', description: '', icon: '💻' });

  const defaultCategories = [
    { id: 1, code: 'IT',  name: 'คอมพิวเตอร์และอุปกรณ์', description: 'เครื่องคอมพิวเตอร์ โน้ตบุ๊ก เซิร์ฟเวอร์ จอภาพ และอุปกรณ์ต่อพ่วง IT', icon: '💻' },
    { id: 2, code: 'OFF', name: 'เครื่องใช้สำนักงาน', description: 'เครื่องถ่ายเอกสาร เครื่องพิมพ์ เครื่องสแกน และอุปกรณ์สำนักงาน', icon: '🖨️' },
    { id: 3, code: 'AIR', name: 'เครื่องปรับอากาศ', description: 'แอร์ เครื่องฟอกอากาศ และระบบระบายอากาศ', icon: '❄️' },
    { id: 4, code: 'AV',  name: 'โสตทัศนูปกรณ์', description: 'โปรเจคเตอร์ กล้อง เครื่องเสียง ไมโครโฟน และจอแสดงผลห้องประชุม', icon: '📽️' },
    { id: 5, code: 'FUR', name: 'เฟอร์นิเจอร์สำนักงาน', description: 'โต๊ะ เก้าอี้ ตู้เก็บเอกสาร ชั้นวางหนังสือ', icon: '🪑' },
    { id: 6, code: 'EL',  name: 'อิเล็กทรอนิกส์', description: 'เครื่องใช้ไฟฟ้าและอุปกรณ์อิเล็กทรอนิกส์ทั่วไป', icon: '⚡' },
    { id: 7, code: 'GEN', name: 'อื่นๆ', description: 'ครุภัณฑ์ทั่วไปอื่นๆ ที่ไม่อยู่ในหมวดหมู่หลัก', icon: '📦' },
    { id: 8, code: 'VEH', name: 'ยานพาหนะและขนส่ง', description: 'รถยนต์ รถตู้ รถจักรยานยนต์ และครุภัณฑ์ยานพาหนะส่วนกลาง', icon: '🚐' },
  ];

  const catList = categories.length > 0 ? categories : defaultCategories;

  const openCreateModal = () => {
    setEditingCat(null);
    setForm({ code: '', name: '', description: '', icon: '📦' });
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setForm({
      code: cat.code || '',
      name: cat.name || '',
      description: cat.description || '',
      icon: cat.icon || '📦'
    });
    setModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCat) {
        await axios.put(`http://localhost:5000/api/categories/${editingCat.id}`, {
          ...form,
          oldName: editingCat.name
        });
        if (selectedCatName === editingCat.name) setSelectedCatName(form.name);
      } else {
        await axios.post('http://localhost:5000/api/categories', form);
      }
      setModalOpen(false);
      await fetchAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการบันทึกหมวดหมู่');
    }
  };

  const handleDeleteCategory = (cat) => {
    const count = equipments.filter(eq => eq.category === cat.name).length;
    const msg = count > 0 
      ? `หมวดหมู่ "${cat.name}" มีครุภัณฑ์อยู่ ${count} รายการ ยืนยันที่จะลบหมวดหมู่นี้หรือไม่?`
      : `ยืนยันการลบหมวดหมู่ "[${cat.code}] ${cat.name}" ออกจากระบบ?`;
    showConfirm({
      title: 'ยืนยันการลบหมวดหมู่',
      message: msg,
      confirmText: 'ลบหมวดหมู่',
      cancelText: 'ยกเลิก',
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.delete(`http://localhost:5000/api/categories/${cat.id}`);
          if (selectedCatName === cat.name) setSelectedCatName('ทั้งหมด');
          await fetchAllData();
        } catch (err) {
          alert('เกิดข้อผิดพลาดในการลบหมวดหมู่');
        }
      }
    });
  };

  // สรุปสถิติรายหมวดหมู่ (นับยอดใช้งานจริงแยกจากรายการจำหน่ายแล้ว)
  const activeEquipments = equipments.filter(eq => eq.status !== 'จำหน่ายแล้ว');
  const catStats = catList.map(cat => {
    const allItems = equipments.filter(eq =>
      eq.category === cat.name ||
      (cat.code === 'IT' && eq.category === 'IT') ||
      (cat.code === 'EL' && eq.category === 'Electronics')
    );
    const activeItems = allItems.filter(eq => eq.status !== 'จำหน่ายแล้ว');
    const disposedCount = allItems.length - activeItems.length;
    const totalValue = activeItems.reduce((sum, eq) => sum + getAssetPrice(eq), 0);
    const available = activeItems.filter(eq => eq.status === 'พร้อมใช้งาน').length;
    const repairing = activeItems.filter(eq => eq.status === 'ส่งซ่อม').length;
    const borrowed = activeItems.filter(eq => eq.status === 'กำลังถูกยืม').length;
    const otherStatus = activeItems.length - available - repairing - borrowed;
    return {
      ...cat,
      count: activeItems.length,
      disposedCount,
      totalValue,
      available,
      repairing,
      borrowed,
      otherStatus
    };
  });

  const filteredCatStats = catStats.filter(cat => {
    if (!catSearch.trim()) return true;
    const q = catSearch.trim().toLowerCase();
    return (
      (cat.code || '').toLowerCase().includes(q) ||
      (cat.name || '').toLowerCase().includes(q) ||
      (cat.description || '').toLowerCase().includes(q)
    );
  });

  const totalValueAll = activeEquipments.reduce((sum, eq) => sum + getAssetPrice(eq), 0);
  const totalAvailableAll = activeEquipments.filter(eq => eq.status === 'พร้อมใช้งาน').length;
  const totalBorrowedAll = activeEquipments.filter(eq => eq.status === 'กำลังถูกยืม').length;
  const totalRepairingAll = activeEquipments.filter(eq => eq.status === 'ส่งซ่อม').length;

  const displayedEquipments = equipments.filter(eq => {
    if (!showDisposedInCat && eq.status === 'จำหน่ายแล้ว') return false;
    const matchCat =
      selectedCatName === 'ทั้งหมด' ||
      eq.category === selectedCatName ||
      (selectedCatName === 'คอมพิวเตอร์และอุปกรณ์' && eq.category === 'IT') ||
      (selectedCatName === 'อิเล็กทรอนิกส์' && eq.category === 'Electronics');
    const matchSearch =
      !searchTerm ||
      eq.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetCode(eq).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.brand || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">หมวดหมู่ครุภัณฑ์ & รหัส Prefix</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            กำหนดรหัสย่อสำหรับสร้างเลขครุภัณฑ์และนำเข้าข้อมูล พร้อมเปรียบเทียบยอดคงเหลือและมูลค่าแต่ละหมวด
          </p>
        </div>
        {canManage && (
          <button
            onClick={openCreateModal}
            className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>+ เพิ่มหมวดหมู่ใหม่</span>
          </button>
        )}
      </div>

      {/* Unified Summary & Filter Strip (แทนที่การ์ด 3 ใบแบบเดิม) */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">หมวดหมู่:</span>
            <span className="text-base font-extrabold text-[#002D62] tabular-nums">{catList.length}</span>
            <span className="text-slate-400">หมวด</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">ใช้งานอยู่:</span>
            <span className="text-base font-extrabold text-slate-800 tabular-nums">{activeEquipments.length}</span>
            <span className="text-slate-400">รายการ</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">มูลค่ารวม:</span>
            <span className="text-base font-extrabold text-[#005691] tabular-nums">
              ฿{totalValueAll.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden xl:block" />
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              พร้อมใช้ {totalAvailableAll}
            </span>
            {totalBorrowedAll > 0 && (
              <span className="inline-flex items-center gap-1 text-sky-700 bg-sky-50 border border-sky-200/80 px-2 py-0.5 rounded-md">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
                ถูกยืม {totalBorrowedAll}
              </span>
            )}
            {totalRepairingAll > 0 && (
              <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                ซ่อม {totalRepairingAll}
              </span>
            )}
          </div>
        </div>

        {/* Search Categories */}
        <div className="relative w-full lg:w-64 shrink-0">
          <input
            type="text"
            placeholder="ค้นหารหัส Prefix หรือชื่อหมวด..."
            value={catSearch}
            onChange={e => setCatSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
          />
          <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
        </div>
      </div>

      {/* Category Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-auto max-h-[62vh]">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] shadow-[inset_0_-1px_0_#e2e8f0]">
              <tr>
                <th className="px-4 py-3 text-left w-32">รหัส (Prefix)</th>
                <th className="px-4 py-3 text-left">หมวดหมู่ครุภัณฑ์</th>
                <th className="px-4 py-3 text-right w-28">จำนวน (ชิ้น)</th>
                <th className="px-4 py-3 text-left w-64">สถานะการใช้งาน</th>
                <th className="px-4 py-3 text-right w-40">มูลค่ารวม (บาท)</th>
                <th className="px-4 py-3 text-right w-52">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredCatStats.map(cat => {
                const isSelected = selectedCatName === cat.name;
                const pctAvail = cat.count > 0 ? (cat.available / cat.count) * 100 : 0;
                const pctBorrow = cat.count > 0 ? (cat.borrowed / cat.count) * 100 : 0;
                const pctRepair = cat.count > 0 ? (cat.repairing / cat.count) * 100 : 0;
                const pctOther = Math.max(0, 100 - pctAvail - pctBorrow - pctRepair);

                return (
                  <tr
                    key={cat.id || cat.code}
                    onClick={() => {
                      setSelectedCatName(isSelected ? 'ทั้งหมด' : cat.name);
                      setSearchTerm('');
                    }}
                    className={`transition cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50/70'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {/* Prefix & Format Example */}
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center justify-center font-mono font-extrabold text-xs px-2.5 py-1 rounded-md border ${
                          isSelected
                            ? 'bg-[#005691] text-white border-[#005691]'
                            : 'bg-slate-100 text-[#002D62] border-slate-200'
                        }`}>
                          {(cat.code || '').toUpperCase()}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-1">
                        เช่น KYL-{(cat.code || '').toUpperCase()}-001-2570
                      </div>
                    </td>

                    {/* Name & Description */}
                    <td className="px-4 py-3 align-middle">
                      <div className="font-bold text-slate-800 text-[13px] flex items-center gap-2">
                        <span>{cat.name}</span>
                        {isSelected && (
                          <span className="text-[10px] font-semibold text-[#005691] bg-sky-100 px-1.5 py-0.5 rounded">
                            กำลังแสดงรายการ
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                        {cat.description || '-'}
                      </div>
                    </td>

                    {/* Count */}
                    <td className="px-4 py-3 text-right align-middle">
                      <span className="font-extrabold text-slate-800 text-sm tabular-nums">{cat.count}</span>
                      {cat.disposedCount > 0 && (
                        <div className="text-[10px] text-slate-400">จำหน่าย {cat.disposedCount}</div>
                      )}
                    </td>

                    {/* Status Bar + Non-zero Badges */}
                    <td className="px-4 py-3 align-middle">
                      {cat.count === 0 ? (
                        <span className="text-[11px] text-slate-400">ยังไม่มีครุภัณฑ์ในหมวด</span>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden flex">
                            {pctAvail > 0 && <div style={{ width: `${pctAvail}%` }} className="bg-emerald-500" />}
                            {pctBorrow > 0 && <div style={{ width: `${pctBorrow}%` }} className="bg-sky-500" />}
                            {pctRepair > 0 && <div style={{ width: `${pctRepair}%` }} className="bg-amber-500" />}
                            {pctOther > 0 && <div style={{ width: `${pctOther}%` }} className="bg-slate-400" />}
                          </div>
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px]">
                            {cat.available > 0 && (
                              <span className="text-emerald-700 font-semibold">พร้อมใช้ {cat.available}</span>
                            )}
                            {cat.borrowed > 0 && (
                              <span className="text-sky-700 font-semibold">ยืม {cat.borrowed}</span>
                            )}
                            {cat.repairing > 0 && (
                              <span className="text-amber-700 font-semibold">ซ่อม {cat.repairing}</span>
                            )}
                            {cat.otherStatus > 0 && (
                              <span className="text-slate-500 font-semibold">อื่นๆ {cat.otherStatus}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Total Value */}
                    <td className="px-4 py-3 text-right align-middle font-bold text-slate-800 tabular-nums">
                      {cat.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Clear Labeled Actions */}
                    <td className="px-4 py-3 text-right align-middle" onClick={e => e.stopPropagation()}>
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCatName(isSelected ? 'ทั้งหมด' : cat.name);
                            setSearchTerm('');
                          }}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                            isSelected
                              ? 'bg-[#005691] text-white border-[#005691]'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {isSelected ? 'ปิดรายการ' : 'ดูรายการ'}
                        </button>
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditModal(cat)}
                              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white hover:bg-sky-50 text-[#005691] border border-slate-200 hover:border-sky-200 transition cursor-pointer"
                            >
                              แก้ไข
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 transition cursor-pointer"
                            >
                              ลบ
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredCatStats.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-slate-400">
                    ไม่พบหมวดหมู่ที่ตรงกับ "{catSearch}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Equipment List Filtered by Category */}
      {selectedCatName !== 'ทั้งหมด' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-3.5 px-4 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-bold text-slate-800 text-sm">
                รายการครุภัณฑ์ในหมวด: <span className="text-[#005691]">{selectedCatName}</span>
                <span className="ml-1.5 text-xs font-normal text-slate-500">({displayedEquipments.length} รายการ)</span>
              </span>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showDisposedInCat}
                  onChange={e => setShowDisposedInCat(e.target.checked)}
                  className="rounded border-slate-300 text-[#005691] focus:ring-[#005691]"
                />
                แสดงรายการที่จำหน่ายแล้วด้วย
              </label>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-60">
                <input
                  type="text"
                  placeholder="ค้นหาชื่อ, รหัส, ยี่ห้อ..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
                />
                <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
              </div>
              <button
                onClick={() => setSelectedCatName('ทั้งหมด')}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer shrink-0"
              >
                ✕ ปิด
              </button>
            </div>
          </div>

          <div className="overflow-auto max-h-[55vh]">
            <table className="min-w-full divide-y divide-slate-100 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 font-semibold shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-2.5 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-2.5 text-left">รหัสครุภัณฑ์</th>
                  <th className="px-4 py-2.5 text-left">ชื่อครุภัณฑ์</th>
                  <th className="px-4 py-2.5 text-left">ยี่ห้อ</th>
                  <th className="px-4 py-2.5 text-left">หน่วยงาน / สถานที่</th>
                  <th className="px-4 py-2.5 text-right">มูลค่า (บาท)</th>
                  <th className="px-4 py-2.5 text-left">สถานะ</th>
                  <th className="px-4 py-2.5 text-center">ป้ายรหัส</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {displayedEquipments.map((eq, idx) => (
                  <tr key={eq.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-2.5 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-[#005691]">{getAssetCode(eq)}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{eq.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{eq.brand || '-'}</td>
                    <td className="px-4 py-2.5 text-slate-600">
                      <div>{getAssetDepartment(eq)}</div>
                      {eq.location && <div className="text-[10px] text-slate-400">{eq.location}</div>}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-slate-700 tabular-nums">
                      {getAssetPrice(eq).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                        eq.status === 'พร้อมใช้งาน' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        eq.status === 'ส่งซ่อม' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        eq.status === 'กำลังถูกยืม' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                        eq.status === 'จำหน่ายแล้ว' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {eq.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {eq.status === 'จำหน่ายแล้ว' ? (
                        <span className="text-slate-300">-</span>
                      ) : (
                        <button
                          onClick={() => onOpenSingleTag && onOpenSingleTag(eq)}
                          className="bg-sky-50 hover:bg-sky-100 text-[#005691] font-semibold px-2.5 py-1 rounded-md border border-sky-200 text-[11px] cursor-pointer"
                        >
                          พิมพ์ป้าย
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {displayedEquipments.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-6 py-10 text-center text-slate-400">ไม่มีรายการครุภัณฑ์ในหมวดหมู่นี้</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal เพิ่ม / แก้ไขหมวดหมู่ */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">
                  {editingCat ? '✏️ แก้ไขหมวดหมู่ครุภัณฑ์' : '➕ เพิ่มหมวดหมู่ครุภัณฑ์ใหม่'}
                </h3>
                <p className="text-[11px] text-sky-300 mt-0.5">กำหนดรหัสย่อสำหรับสร้างเลขครุภัณฑ์อัตโนมัติ</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveCategory} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">รหัสย่อ (Prefix) <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    maxLength={8}
                    placeholder="เช่น MED"
                    value={form.code}
                    onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono font-bold uppercase outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-800 mb-1">ชื่อหมวดหมู่ <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ครุภัณฑ์วิทยาศาสตร์และการแพทย์"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">คำอธิบายรายละเอียด</label>
                <textarea
                  rows={2}
                  placeholder="ระบุประเภทอุปกรณ์ที่จัดอยู่ในหมวดหมู่นี้..."
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                <span className="text-slate-500">ตัวอย่างรหัสครุภัณฑ์ที่จะได้:</span>
                <span className="font-mono font-extrabold text-sm text-[#005691]">
                  KYL-{(form.code || 'CAT').toUpperCase()}-001-2570
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ บันทึกหมวดหมู่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5d. หน้าหน่วยงานและสถานที่ (DEPARTMENTS & LOCATIONS PAGE)
// =========================================================================
function DepartmentsPage({ equipments = [], departmentsData = [], locationsData = [], fetchAllData, currentUser, onOpenSingleTag }) {
  const { showConfirm } = useConfirm();
  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const [activeTab, setActiveTab] = useState('departments'); // 'departments' | 'locations'
  const [selectedDept, setSelectedDept] = useState('ทั้งหมด');
  const [selectedLoc, setSelectedLoc] = useState('ทั้งหมด');
  const [entitySearch, setEntitySearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal หน่วยงาน
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptForm, setDeptForm] = useState({ name: '', building: '', floor: '', description: '' });

  // Modal สถานที่
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [editingLoc, setEditingLoc] = useState(null);
  const [locForm, setLocForm] = useState({ name: '', building: '', floor: '', department: '', note: '' });

  const defaultDepts = [
    { id: 1, name: 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 1-7', description: 'หน่วยงานหลักและส่วนกลางของสำนักทรัพยากรการเรียนรู้ฯ' },
    { id: 2, name: 'ฝ่ายเทคโนโลยีสารสนเทศ', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 2', description: 'ดูแลระบบเครือข่าย เซิร์ฟเวอร์ คอมพิวเตอร์ และระบบสารสนเทศ' },
    { id: 3, name: 'ฝ่ายบริหารทั่วไป', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 2', description: 'งานธุรการ งานพัสดุ การเงิน และบุคลากร' },
    { id: 4, name: 'ฝ่ายบริการสารสนเทศ', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 3-4', description: 'บริการยืม-คืน สืบค้น และพื้นที่การเรียนรู้' },
    { id: 5, name: 'ฝ่ายจัดการทรัพยากรสารสนเทศ', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 5', description: 'จัดหา วิเคราะห์หมวดหมู่ และเตรียมทรัพยากรสารสนเทศ' },
    { id: 6, name: 'สำนักงานอธิการบดี', building: 'อาคารสำนักงานอธิการบดี', floor: 'ชั้น 1-4', description: 'หน่วยงานบริหารส่วนกลาง มหาวิทยาลัยสงขลานครินทร์' }
  ];

  const defaultLocs = [
    { id: 1, name: 'ห้องเซิร์ฟเวอร์ ชั้น 2', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 2', department: 'ฝ่ายเทคโนโลยีสารสนเทศ', note: 'ห้องควบคุมระบบเครือข่ายและแม่ข่ายหลัก' },
    { id: 2, name: 'ห้องสำนักงานบริหาร ชั้น 2', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 2', department: 'ฝ่ายบริหารทั่วไป', note: 'พื้นที่ปฏิบัติงานเจ้าหน้าที่ธุรการและพัสดุ' },
    { id: 3, name: 'เคาน์เตอร์บริการยืม-คืน ชั้น 3', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 3', department: 'ฝ่ายบริการสารสนเทศ', note: 'จุดบริการนักศึกษาและบุคลากร' },
    { id: 4, name: 'ห้องประชุมใหญ่ ชั้น 4', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 4', department: 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร', note: 'ห้องประชุมและอบรมสัมมนา' },
    { id: 5, name: 'ห้องปฏิบัติการคอมพิวเตอร์ ชั้น 5', building: 'อาคารคุณหญิงหลงฯ', floor: 'ชั้น 5', department: 'ฝ่ายจัดการทรัพยากรสารสนเทศ', note: 'ห้องปฏิบัติการและจัดเตรียมข้อมูล' }
  ];

  const deptList = departmentsData.length > 0 ? departmentsData : defaultDepts;
  const locList = locationsData.length > 0 ? locationsData : defaultLocs;

  // รวมสถานที่จากตัวครุภัณฑ์ที่อาจยังไม่ได้บันทึกในตาราง locations
  const extraLocNames = Array.from(new Set(equipments.map(e => e.location).filter(Boolean)))
    .filter(name => !locList.some(l => l.name === name));
  const mergedLocations = [
    ...locList,
    ...extraLocNames.map((name, idx) => ({
      id: `auto-${idx}`,
      name,
      building: 'อาคารคุณหญิงหลงฯ',
      floor: '-',
      department: equipments.find(e => e.location === name)?.department || '-',
      note: 'ดึงข้อมูลจากทะเบียนครุภัณฑ์อัตโนมัติ',
      isAuto: true
    }))
  ];

  const activeEquipments = equipments.filter(eq => eq.status !== 'จำหน่ายแล้ว');
  const totalValueAll = activeEquipments.reduce((sum, eq) => sum + getAssetPrice(eq), 0);

  // สรุปข้อมูลรายหน่วยงาน
  const deptStats = deptList.map(dept => {
    const items = activeEquipments.filter(eq => getAssetDepartment(eq) === dept.name);
    const totalValue = items.reduce((sum, eq) => sum + getAssetPrice(eq), 0);
    const available = items.filter(eq => eq.status === 'พร้อมใช้งาน').length;
    const repairing = items.filter(eq => eq.status === 'ส่งซ่อม').length;
    const borrowed = items.filter(eq => eq.status === 'กำลังถูกยืม').length;
    const roomCount = mergedLocations.filter(l => l.department === dept.name).length;
    return { ...dept, count: items.length, totalValue, available, repairing, borrowed, roomCount };
  });

  // สรุปข้อมูลรายสถานที่
  const locStats = mergedLocations.map(loc => {
    const items = activeEquipments.filter(eq => (eq.location || '') === loc.name);
    const totalValue = items.reduce((sum, eq) => sum + getAssetPrice(eq), 0);
    return { ...loc, count: items.length, totalValue };
  });

  const filteredDeptStats = deptStats.filter(d => {
    const q = entitySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (d.name || '').toLowerCase().includes(q) ||
      (d.building || '').toLowerCase().includes(q) ||
      (d.description || '').toLowerCase().includes(q)
    );
  });

  const filteredLocStats = locStats.filter(l => {
    const q = entitySearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (l.name || '').toLowerCase().includes(q) ||
      (l.building || '').toLowerCase().includes(q) ||
      (l.department || '').toLowerCase().includes(q)
    );
  });

  const openAddDept = () => {
    setEditingDept(null);
    setDeptForm({ name: '', building: 'อาคารคุณหญิงหลงฯ', floor: '', description: '' });
    setDeptModalOpen(true);
  };

  const openEditDept = (dept) => {
    setEditingDept(dept);
    setDeptForm({
      name: dept.name || '',
      building: dept.building || '',
      floor: dept.floor || '',
      description: dept.description || ''
    });
    setDeptModalOpen(true);
  };

  const handleSaveDept = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await axios.put(`http://localhost:5000/api/departments/${editingDept.id}`, {
          ...deptForm,
          oldName: editingDept.name
        });
        if (selectedDept === editingDept.name) setSelectedDept(deptForm.name);
      } else {
        await axios.post('http://localhost:5000/api/departments', deptForm);
      }
      setDeptModalOpen(false);
      await fetchAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการบันทึกหน่วยงาน');
    }
  };

  const handleDeleteDept = (dept) => {
    const eqCount = equipments.filter(eq => getAssetDepartment(eq) === dept.name).length;
    if (eqCount > 0) {
      alert(`ไม่สามารถลบหน่วยงาน "${dept.name}" ได้ เนื่องจากยังมีครุภัณฑ์สังกัดอยู่ ${eqCount} รายการ กรุณาโอนย้ายครุภัณฑ์ไปยังหน่วยงานอื่นก่อน`);
      return;
    }
    showConfirm({
      title: 'ยืนยันการลบหน่วยงาน',
      message: `ยืนยันการลบหน่วยงาน "${dept.name}" ออกจากระบบ? การดำเนินการนี้ไม่สามารถเรียกคืนได้`,
      confirmText: 'ลบหน่วยงาน',
      cancelText: 'ยกเลิก',
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.delete(`http://localhost:5000/api/departments/${dept.id}`);
          if (selectedDept === dept.name) setSelectedDept('ทั้งหมด');
          await fetchAllData();
        } catch (err) {
          alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการลบหน่วยงาน');
        }
      }
    });
  };

  const openAddLoc = () => {
    setEditingLoc(null);
    setLocForm({
      name: '',
      building: 'อาคารคุณหญิงหลงฯ',
      floor: '',
      department: deptList[0]?.name || '',
      note: ''
    });
    setLocModalOpen(true);
  };

  const openEditLoc = (loc) => {
    if (loc.isAuto) {
      setEditingLoc(null);
      setLocForm({
        name: loc.name,
        building: loc.building || 'อาคารคุณหญิงหลงฯ',
        floor: loc.floor || '',
        department: loc.department || deptList[0]?.name || '',
        note: ''
      });
    } else {
      setEditingLoc(loc);
      setLocForm({
        name: loc.name || '',
        building: loc.building || '',
        floor: loc.floor || '',
        department: loc.department || '',
        note: loc.note || ''
      });
    }
    setLocModalOpen(true);
  };

  const handleSaveLoc = async (e) => {
    e.preventDefault();
    try {
      if (editingLoc && !editingLoc.isAuto) {
        await axios.put(`http://localhost:5000/api/locations/${editingLoc.id}`, {
          ...locForm,
          oldName: editingLoc.name
        });
        if (selectedLoc === editingLoc.name) setSelectedLoc(locForm.name);
      } else {
        await axios.post('http://localhost:5000/api/locations', locForm);
      }
      setLocModalOpen(false);
      await fetchAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการบันทึกสถานที่');
    }
  };

  const handleDeleteLoc = (loc) => {
    const eqCount = equipments.filter(eq => (eq.location || '') === loc.name).length;
    if (loc.isAuto || eqCount > 0) {
      alert(`ไม่สามารถลบสถานที่ "${loc.name}" ได้ เนื่องจากยังมีครุภัณฑ์ติดตั้งอยู่ ${eqCount} รายการ กรุณาโอนย้ายครุภัณฑ์ออกก่อน`);
      return;
    }
    showConfirm({
      title: 'ยืนยันการลบสถานที่',
      message: `ยืนยันการลบสถานที่ "${loc.name}" ออกจากระบบ? การดำเนินการนี้ไม่สามารถเรียกคืนได้`,
      confirmText: 'ลบสถานที่',
      cancelText: 'ยกเลิก',
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.delete(`http://localhost:5000/api/locations/${loc.id}`);
          if (selectedLoc === loc.name) setSelectedLoc('ทั้งหมด');
          await fetchAllData();
        } catch (err) {
          alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการลบสถานที่');
        }
      }
    });
  };

  const displayedEquipments = activeEquipments.filter(eq => {
    const matchDept = selectedDept === 'ทั้งหมด' || getAssetDepartment(eq) === selectedDept;
    const matchLoc = selectedLoc === 'ทั้งหมด' || (eq.location || '') === selectedLoc;
    const matchSearch =
      !searchTerm ||
      eq.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetCode(eq).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.location || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchDept && matchLoc && matchSearch;
  });

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">หน่วยงานและสถานที่ติดตั้ง</h1>
          <p className="text-xs text-slate-500 mt-0.5">บริหารจัดการโครงสร้างหน่วยงาน/แผนก และสถานที่ติดตั้งครุภัณฑ์ภายในองค์กร</p>
        </div>
        {canManage && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={openAddDept}
              className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>+ เพิ่มหน่วยงาน</span>
            </button>
            <button
              onClick={openAddLoc}
              className="bg-white hover:bg-slate-50 text-[#005691] border border-slate-300 text-xs font-bold py-2 px-4 rounded-lg shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>+ เพิ่มสถานที่/ห้อง</span>
            </button>
          </div>
        )}
      </div>

      {/* Unified Summary & Filter Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">หน่วยงาน:</span>
            <span className="text-base font-extrabold text-[#002D62] tabular-nums">{deptList.length}</span>
            <span className="text-slate-400">แห่ง</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">สถานที่/ห้อง:</span>
            <span className="text-base font-extrabold text-slate-800 tabular-nums">{mergedLocations.length}</span>
            <span className="text-slate-400">แห่ง</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">ครุภัณฑ์ใช้งานอยู่:</span>
            <span className="text-base font-extrabold text-slate-800 tabular-nums">{activeEquipments.length}</span>
            <span className="text-slate-400">รายการ</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">มูลค่ารวม:</span>
            <span className="text-sm font-extrabold text-[#005691] tabular-nums">
              ฿{totalValueAll.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <input
            type="text"
            placeholder={activeTab === 'departments' ? 'ค้นหาชื่อหน่วยงาน, อาคาร...' : 'ค้นหาชื่อห้อง, อาคาร, หน่วยงานสังกัด...'}
            value={entitySearch}
            onChange={e => setEntitySearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
          />
          <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex gap-8 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('departments')}
          className={`pb-2.5 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'departments' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>หน่วยงาน / แผนก ({deptList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('locations')}
          className={`pb-2.5 transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'locations' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>สถานที่ติดตั้ง / ห้อง ({mergedLocations.length})</span>
        </button>
      </div>

      {/* TAB 1: ตารางเปรียบเทียบหน่วยงาน */}
      {activeTab === 'departments' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
          <div className="overflow-auto max-h-[62vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-3 py-2.5 text-left min-w-[200px]">หน่วยงาน / แผนก</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">อาคาร / ชั้น</th>
                  <th className="px-3 py-2.5 text-center whitespace-nowrap">ห้อง</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">ครุภัณฑ์</th>
                  <th className="px-3 py-2.5 text-left w-36 whitespace-nowrap">สถานะการใช้งาน</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">มูลค่ารวม (บาท)</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredDeptStats.map(dept => {
                  const isSelected = selectedDept === dept.name;
                  const pctAvail = dept.count > 0 ? (dept.available / dept.count) * 100 : 0;
                  const pctBorrow = dept.count > 0 ? (dept.borrowed / dept.count) * 100 : 0;
                  const pctRepair = dept.count > 0 ? (dept.repairing / dept.count) * 100 : 0;
                  const pctOther = Math.max(0, 100 - pctAvail - pctBorrow - pctRepair);

                  return (
                    <tr
                      key={dept.id || dept.name}
                      onClick={() => {
                        setSelectedDept(isSelected ? 'ทั้งหมด' : dept.name);
                        setSelectedLoc('ทั้งหมด');
                      }}
                      className={`transition cursor-pointer ${isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50/80'}`}
                    >
                      <td className="px-3 py-2.5 align-middle max-w-[240px]">
                        <div className="font-bold text-slate-800 text-[13px] leading-snug">{dept.name}</div>
                        {dept.description && (
                          <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{dept.description}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 align-middle text-slate-600">
                        {[dept.building, dept.floor].filter(Boolean).join(' • ') || '-'}
                      </td>
                      <td className="px-3 py-2.5 align-middle text-center tabular-nums text-slate-600 whitespace-nowrap">
                        {dept.roomCount} ห้อง
                      </td>
                      <td className="px-3 py-2.5 align-middle text-right font-extrabold text-slate-800 tabular-nums whitespace-nowrap">
                        {dept.count} ชิ้น
                      </td>
                      <td className="px-3 py-2.5 align-middle">
                        {dept.count > 0 ? (
                          <div className="space-y-1">
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden flex">
                              {pctAvail > 0 && <div style={{ width: `${pctAvail}%` }} className="bg-emerald-500" title={`พร้อมใช้ ${dept.available}`} />}
                              {pctBorrow > 0 && <div style={{ width: `${pctBorrow}%` }} className="bg-sky-500" title={`ถูกยืม ${dept.borrowed}`} />}
                              {pctRepair > 0 && <div style={{ width: `${pctRepair}%` }} className="bg-amber-500" title={`ส่งซ่อม ${dept.repairing}`} />}
                              {pctOther > 0 && <div style={{ width: `${pctOther}%` }} className="bg-slate-300" />}
                            </div>
                            <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] font-semibold">
                              {dept.available > 0 && <span className="text-emerald-700">พร้อมใช้ {dept.available}</span>}
                              {dept.borrowed > 0 && <span className="text-sky-700">ยืม {dept.borrowed}</span>}
                              {dept.repairing > 0 && <span className="text-amber-700">ซ่อม {dept.repairing}</span>}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">ยังไม่มีรายการ</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 align-middle text-right font-bold text-slate-700 tabular-nums whitespace-nowrap">
                        {dept.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-3 py-2.5 align-middle text-right whitespace-nowrap" onClick={e => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => {
                              setSelectedDept(isSelected ? 'ทั้งหมด' : dept.name);
                              setSelectedLoc('ทั้งหมด');
                            }}
                            className={`px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                              isSelected
                                ? 'bg-[#005691] text-white border-[#005691]'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {isSelected ? 'ซ่อนรายการ' : 'ดูรายการ'}
                          </button>
                          {canManage && (
                            <>
                              <button
                                onClick={() => openEditDept(dept)}
                                className="px-2 py-1 rounded-md text-[11px] font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
                              >
                                แก้ไข
                              </button>
                              <button
                                onClick={() => handleDeleteDept(dept)}
                                className="px-2 py-1 rounded-md text-[11px] font-semibold bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
                              >
                                ลบ
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredDeptStats.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center text-slate-400">ไม่พบหน่วยงานที่ตรงกับคำค้นหา</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ตารางสถานที่ติดตั้ง */}
      {activeTab === 'locations' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
          <div className="overflow-auto max-h-[62vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-left">สถานที่ติดตั้ง / ห้อง</th>
                  <th className="px-4 py-3 text-left w-44">อาคาร / ชั้น</th>
                  <th className="px-4 py-3 text-left">หน่วยงานสังกัด</th>
                  <th className="px-4 py-3 text-right w-28">ครุภัณฑ์ (ชิ้น)</th>
                  <th className="px-4 py-3 text-right w-36">มูลค่ารวม (บาท)</th>
                  <th className="px-4 py-3 text-right w-48">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredLocStats.map(loc => {
                  const isSelected = selectedLoc === loc.name;
                  return (
                    <tr
                      key={loc.id || loc.name}
                      onClick={() => {
                        setSelectedLoc(isSelected ? 'ทั้งหมด' : loc.name);
                        setSelectedDept('ทั้งหมด');
                      }}
                      className={`transition cursor-pointer ${isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50/80'}`}
                    >
                      <td className="px-4 py-3 align-middle">
                        <div className="font-bold text-slate-800 text-[13px]">{loc.name}</div>
                        {loc.note && <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{loc.note}</div>}
                      </td>
                      <td className="px-4 py-3 align-middle text-slate-600">
                        {[loc.building, loc.floor].filter(Boolean).join(' • ') || '-'}
                      </td>
                      <td className="px-4 py-3 align-middle font-medium text-slate-700">
                        {loc.department || '-'}
                      </td>
                      <td className="px-4 py-3 align-middle text-right font-extrabold text-slate-800 tabular-nums">
                        {loc.count}
                      </td>
                      <td className="px-4 py-3 align-middle text-right font-bold text-slate-700 tabular-nums whitespace-nowrap">
                        {loc.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 align-middle text-right whitespace-nowrap" onClick={e => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedLoc(isSelected ? 'ทั้งหมด' : loc.name);
                              setSelectedDept('ทั้งหมด');
                            }}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                              isSelected
                                ? 'bg-[#005691] text-white border-[#005691]'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {isSelected ? 'ซ่อนรายการ' : 'ดูรายการ'}
                          </button>
                          {canManage && (
                            <>
                              <button
                                onClick={() => openEditLoc(loc)}
                                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition cursor-pointer"
                              >
                                แก้ไข
                              </button>
                              {!loc.isAuto && (
                                <button
                                  onClick={() => handleDeleteLoc(loc)}
                                  className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-rose-600 border border-rose-200 hover:bg-rose-50 transition cursor-pointer"
                                >
                                  ลบ
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredLocStats.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center text-slate-400">ไม่พบสถานที่ที่ตรงกับคำค้นหา</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ตารางแสดงครุภัณฑ์ตามหน่วยงาน/สถานที่ที่คลิกเลือกเท่านั้น */}
      {(selectedDept !== 'ทั้งหมด' || selectedLoc !== 'ทั้งหมด') && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              {selectedDept !== 'ทั้งหมด' && (
                <span className="px-2.5 py-1 rounded-md bg-sky-50 text-[#005691] font-bold border border-sky-200">
                  หน่วยงาน: {selectedDept}
                </span>
              )}
              {selectedLoc !== 'ทั้งหมด' && (
                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-bold border border-slate-200">
                  สถานที่: {selectedLoc}
                </span>
              )}
              <span className="text-slate-500 tabular-nums">({displayedEquipments.length} รายการ)</span>
              <button
                onClick={() => { setSelectedDept('ทั้งหมด'); setSelectedLoc('ทั้งหมด'); }}
                className="text-[11px] px-2.5 py-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold border border-rose-200 cursor-pointer"
              >
                ปิดตาราง
              </button>
            </div>
            <div className="relative w-full sm:w-64">
              <input
                type="text"
                placeholder="ค้นหาชื่อ, รหัส, สถานที่..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
              />
              <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
            </div>
          </div>

          <div className="overflow-auto max-h-[55vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left w-28">รหัสครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">หมวดหมู่</th>
                  <th className="px-4 py-3 text-left">หน่วยงานรับผิดชอบ</th>
                  <th className="px-4 py-3 text-left">สถานที่ติดตั้ง</th>
                  <th className="px-4 py-3 text-right w-28">มูลค่า (บาท)</th>
                  <th className="px-4 py-3 text-left w-28">สถานะ</th>
                  <th className="px-4 py-3 text-center w-20">ป้ายรหัส</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {displayedEquipments.map((eq, idx) => (
                  <tr key={eq.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#005691] whitespace-nowrap">{getAssetCode(eq)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{eq.name}</td>
                    <td className="px-4 py-3 text-slate-500">{eq.category}</td>
                    <td className="px-4 py-3 text-slate-700 font-medium">{getAssetDepartment(eq)}</td>
                    <td className="px-4 py-3 text-sky-700 font-medium">{eq.location || '-'}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                      {getAssetPrice(eq).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                        eq.status === 'พร้อมใช้งาน' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        eq.status === 'ส่งซ่อม' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        eq.status === 'กำลังถูกยืม' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                        'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}>
                        {eq.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => onOpenSingleTag && onOpenSingleTag(eq)}
                        className="bg-sky-50 hover:bg-sky-100 text-[#005691] font-semibold px-2.5 py-1 rounded-md border border-sky-200 text-[11px] cursor-pointer"
                      >
                        พิมพ์ป้าย
                      </button>
                    </td>
                  </tr>
                ))}
                {displayedEquipments.length === 0 && (
                  <tr>
                    <td colSpan="9" className="px-6 py-12 text-center text-slate-400">ไม่พบรายการครุภัณฑ์ตามเงื่อนไขที่เลือก</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal เพิ่ม / แก้ไขหน่วยงาน */}
      {deptModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">
                  {editingDept ? '✏️ แก้ไขข้อมูลหน่วยงาน' : '🏢 เพิ่มหน่วยงานใหม่'}
                </h3>
                <p className="text-[11px] text-sky-300 mt-0.5">ระบุชื่อหน่วยงาน อาคาร และรายละเอียด</p>
              </div>
              <button onClick={() => setDeptModalOpen(false)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveDept} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">ชื่อหน่วยงาน / แผนก <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ฝ่ายส่งเสริมการเรียนรู้"
                  value={deptForm.name}
                  onChange={e => setDeptForm({ ...deptForm, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">อาคาร</label>
                  <input
                    type="text"
                    placeholder="เช่น อาคารคุณหญิงหลงฯ"
                    value={deptForm.building}
                    onChange={e => setDeptForm({ ...deptForm, building: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">ชั้น</label>
                  <input
                    type="text"
                    placeholder="เช่น ชั้น 3"
                    value={deptForm.floor}
                    onChange={e => setDeptForm({ ...deptForm, floor: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-800 mb-1">รายละเอียดหน้าที่รับผิดชอบ</label>
                <textarea
                  rows={2}
                  placeholder="ระบุภารกิจหรือขอบเขตงานของหน่วยงาน..."
                  value={deptForm.description}
                  onChange={e => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setDeptModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ บันทึกหน่วยงาน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal เพิ่ม / แก้ไขสถานที่ติดตั้ง */}
      {locModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">
                  {editingLoc ? '✏️ แก้ไขสถานที่ติดตั้ง' : '📍 เพิ่มสถานที่ติดตั้ง / ห้องใหม่'}
                </h3>
                <p className="text-[11px] text-sky-300 mt-0.5">ระบุชื่อห้อง อาคาร ชั้น และหน่วยงานที่ดูแล</p>
              </div>
              <button onClick={() => setLocModalOpen(false)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSaveLoc} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">ชื่อสถานที่ / ห้อง <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ห้องเซิร์ฟเวอร์ ชั้น 2, ห้องประชุม 401..."
                  value={locForm.name}
                  onChange={e => setLocForm({ ...locForm, name: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">อาคาร</label>
                  <input
                    type="text"
                    placeholder="เช่น อาคารคุณหญิงหลงฯ"
                    value={locForm.building}
                    onChange={e => setLocForm({ ...locForm, building: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">ชั้น</label>
                  <input
                    type="text"
                    placeholder="เช่น ชั้น 2"
                    value={locForm.floor}
                    onChange={e => setLocForm({ ...locForm, floor: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-800 mb-1">หน่วยงานที่รับผิดชอบพื้นที่</label>
                <select
                  value={locForm.department}
                  onChange={e => setLocForm({ ...locForm, department: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 bg-white outline-none focus:ring-2 focus:ring-[#005691]"
                >
                  {deptList.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-800 mb-1">หมายเหตุเพิ่มเติม</label>
                <input
                  type="text"
                  placeholder="เช่น ห้องควบคุมอุณหภูมิ, ต้องใช้คีย์การ์ด..."
                  value={locForm.note}
                  onChange={e => setLocForm({ ...locForm, note: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setLocModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ บันทึกสถานที่
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5e. หน้าตรวจนับครุภัณฑ์ (AUDIT PAGE)
// =========================================================================
function AuditPage({ equipments = [], audits = [], fetchAllData, currentUser }) {
  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const canAudit = canManage || currentUser?.role === 'committee';
  const [fiscalYear, setFiscalYear] = useState('2569');
  const [activeTab, setActiveTab] = useState('checklist'); // 'checklist' | 'history'
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ทั้งหมด');
  const [auditFilter, setAuditFilter] = useState('ทั้งหมด'); // 'ทั้งหมด' | 'ตรวจแล้ว' | 'ยังไม่ตรวจ'

  // Modal บันทึกผลตรวจนับละเอียด
  const [modalEq, setModalEq] = useState(null);
  const [form, setForm] = useState({
    audit_status: 'พบปกติ',
    found_location: '',
    auditor: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ',
    note: ''
  });

  // หาผลตรวจนับล่าสุดของครุภัณฑ์แต่ละชิ้นในปีงบที่เลือก
  const latestAuditByEqId = {};
  audits
    .filter(a => String(a.fiscal_year || '2569') === String(fiscalYear))
    .forEach(a => {
      if (!latestAuditByEqId[a.equipment_id]) {
        latestAuditByEqId[a.equipment_id] = a;
      }
    });

  const activeEquipments = equipments.filter(e => e.status !== 'จำหน่ายแล้ว');
  const activeAudits = activeEquipments.map(e => latestAuditByEqId[e.id]).filter(Boolean);
  const auditedCount = activeAudits.length;
  const pendingCount = activeEquipments.length - auditedCount;
  const foundNormalCount = activeAudits.filter(a => a.audit_status === 'พบปกติ').length;
  const issueCount = activeAudits.filter(a => a.audit_status !== 'พบปกติ').length;
  const progressPercent = activeEquipments.length > 0 ? Math.round((auditedCount / activeEquipments.length) * 100) : 0;

  const allDepts = Array.from(new Set(activeEquipments.map(e => getAssetDepartment(e)).filter(Boolean)));

  const filteredEquipments = activeEquipments.filter(eq => {
    const hasAudit = !!latestAuditByEqId[eq.id];
    const matchAudit =
      auditFilter === 'ทั้งหมด' ||
      (auditFilter === 'ตรวจแล้ว' && hasAudit) ||
      (auditFilter === 'ยังไม่ตรวจ' && !hasAudit);
    const matchDept = deptFilter === 'ทั้งหมด' || getAssetDepartment(eq) === deptFilter;
    const matchSearch =
      !searchTerm ||
      eq.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getAssetCode(eq).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (eq.location || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchAudit && matchDept && matchSearch;
  });

  const handleQuickAudit = async (eq, status) => {
    try {
      await axios.post('http://localhost:5000/api/audits', {
        equipment_id: eq.id,
        fiscal_year: fiscalYear,
        audit_status: status,
        found_location: eq.location || '-',
        auditor: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ',
        note: 'ตรวจนับด่วนประจำปี'
      });
      await fetchAllData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกผลตรวจนับ');
    }
  };

  const openAuditModal = (eq) => {
    const prev = latestAuditByEqId[eq.id];
    setModalEq(eq);
    setForm({
      audit_status: prev?.audit_status || 'พบปกติ',
      found_location: prev?.found_location || eq.location || '',
      auditor: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ',
      note: prev?.note || ''
    });
  };

  const handleSubmitAudit = async (e) => {
    e.preventDefault();
    if (!modalEq) return;
    try {
      await axios.post('http://localhost:5000/api/audits', {
        equipment_id: modalEq.id,
        fiscal_year: fiscalYear,
        ...form
      });
      setModalEq(null);
      await fetchAllData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกผลตรวจนับ');
    }
  };

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">ตรวจนับครุภัณฑ์ประจำปี</h1>
          <p className="text-xs text-slate-500 mt-0.5">ตรวจสอบสภาพและสถานะการคงอยู่ของครุภัณฑ์ตามรอบปีงบประมาณ ม.อ.</p>
        </div>
        <div className="flex items-center gap-2 text-xs shrink-0">
          <span className="font-bold text-slate-600">ปีงบประมาณ:</span>
          <select
            value={fiscalYear}
            onChange={e => setFiscalYear(e.target.value)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 font-bold text-[#002D62] outline-none focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
          >
            <option value="2569">พ.ศ. 2569</option>
            <option value="2570">พ.ศ. 2570</option>
            <option value="2568">พ.ศ. 2568</option>
          </select>
        </div>
      </div>

      {/* Unified Progress & Summary Strip */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-700">ความคืบหน้าการตรวจนับ ปีงบประมาณ {fiscalYear}</span>
            <span className="font-extrabold text-[#005691] tabular-nums">
              {auditedCount} / {activeEquipments.length} รายการ ({progressPercent}%)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => { setActiveTab('checklist'); setAuditFilter('ทั้งหมด'); }}
              className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                auditFilter === 'ทั้งหมด'
                  ? 'bg-[#002D62] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ทั้งหมด <span className="tabular-nums">{activeEquipments.length}</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('checklist'); setAuditFilter('ตรวจแล้ว'); }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition cursor-pointer ${
                auditFilter === 'ตรวจแล้ว'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${auditFilter === 'ตรวจแล้ว' ? 'bg-white' : 'bg-emerald-500'}`} />
              ตรวจแล้ว <span className="tabular-nums">{auditedCount}</span>
              <span className="opacity-80 font-normal">(พบปกติ {foundNormalCount})</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('checklist'); setAuditFilter('ยังไม่ตรวจ'); }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition cursor-pointer ${
                auditFilter === 'ยังไม่ตรวจ'
                  ? 'bg-slate-700 text-white'
                  : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
              }`}
            >
              รอตรวจนับ <span className="tabular-nums">{pendingCount}</span>
            </button>
            {issueCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 border border-rose-200/80">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                ชำรุด/สูญหาย <span className="tabular-nums">{issueCount}</span>
              </span>
            )}
          </div>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#005691] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex gap-8 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('checklist')}
          className={`pb-2.5 transition cursor-pointer ${
            activeTab === 'checklist' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          รายการตรวจนับครุภัณฑ์ ({activeEquipments.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-2.5 transition cursor-pointer ${
            activeTab === 'history' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          ประวัติบันทึกการตรวจนับทั้งหมด ({audits.length})
        </button>
      </div>

      {activeTab === 'checklist' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-3.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                placeholder="ค้นหาชื่อ, รหัสครุภัณฑ์, สถานที่..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
              />
              <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <select
                value={auditFilter}
                onChange={e => setAuditFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#005691]/30"
              >
                <option value="ทั้งหมด">สถานะตรวจนับทั้งหมด</option>
                <option value="ยังไม่ตรวจ">ยังไม่ตรวจนับ</option>
                <option value="ตรวจแล้ว">ตรวจนับแล้ว</option>
              </select>
              <select
                value={deptFilter}
                onChange={e => setDeptFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-[#005691]/30"
              >
                <option value="ทั้งหมด">ทุกหน่วยงาน</option>
                {allDepts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <span className="text-slate-500 tabular-nums">{filteredEquipments.length} รายการ</span>
            </div>
          </div>

          <div className="overflow-auto max-h-[64vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left w-28">รหัสครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">หน่วยงาน / สถานที่</th>
                  <th className="px-4 py-3 text-left w-36">ผลการตรวจ (ปี {fiscalYear})</th>
                  <th className="px-4 py-3 text-left w-40">ผู้ตรวจ / วันเวลา</th>
                  <th className="px-4 py-3 text-center w-44">บันทึกผลตรวจนับ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredEquipments.map((eq, idx) => {
                  const audit = latestAuditByEqId[eq.id];
                  return (
                    <tr key={eq.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono font-bold text-[#005691] whitespace-nowrap">{getAssetCode(eq)}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{eq.name}</div>
                        <div className="text-[11px] text-slate-400">{eq.category}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <div className="font-medium">{getAssetDepartment(eq)}</div>
                        <div className="text-[11px] text-slate-400">{eq.location || '-'}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {audit ? (
                          <div>
                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                              audit.audit_status === 'พบปกติ'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : audit.audit_status === 'ชำรุด'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                audit.audit_status === 'พบปกติ' ? 'bg-emerald-500' :
                                audit.audit_status === 'ชำรุด' ? 'bg-amber-500' : 'bg-rose-500'
                              }`} />
                              {audit.audit_status}
                            </span>
                            {audit.note && <div className="text-[11px] text-slate-400 mt-1 max-w-[160px] truncate">{audit.note}</div>}
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-500 border border-slate-200 whitespace-nowrap">
                            รอตรวจนับ
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {audit ? (
                          <div>
                            <div className="font-medium text-slate-700">{audit.auditor}</div>
                            <div className="text-[10px] text-slate-400 tabular-nums">
                              {new Date(audit.audited_at).toLocaleString('th-TH')}
                            </div>
                          </div>
                        ) : '-'}
                      </td>
                      <td className="px-4 py-3 text-center whitespace-nowrap">
                        {canAudit ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleQuickAudit(eq, 'พบปกติ')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer whitespace-nowrap"
                              title="กดยืนยันพบครุภัณฑ์ปกติ"
                            >
                              พบปกติ
                            </button>
                            <button
                              onClick={() => openAuditModal(eq)}
                              className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer whitespace-nowrap"
                            >
                              ระบุผล
                            </button>
                          </div>
                        ) : '-'}
                      </td>
                    </tr>
                  );
                })}
                {filteredEquipments.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-400">ไม่พบรายการครุภัณฑ์ตามเงื่อนไข</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-auto max-h-[64vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left w-20">ปีงบ</th>
                  <th className="px-4 py-3 text-left w-28">รหัส</th>
                  <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left w-28">ผลการตรวจ</th>
                  <th className="px-4 py-3 text-left">สถานที่พบจริง</th>
                  <th className="px-4 py-3 text-left">ผู้ตรวจนับ</th>
                  <th className="px-4 py-3 text-left">หมายเหตุ</th>
                  <th className="px-4 py-3 text-left w-36">วัน-เวลา</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {audits.map((a, idx) => (
                  <tr key={a.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-slate-700 tabular-nums">{a.fiscal_year}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#005691] whitespace-nowrap">{a.equipment_code}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{a.equipment_name}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                        a.audit_status === 'พบปกติ'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {a.audit_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{a.found_location || '-'}</td>
                    <td className="px-4 py-3 text-slate-600">{a.auditor || '-'}</td>
                    <td className="px-4 py-3 text-slate-500">{a.note || '-'}</td>
                    <td className="px-4 py-3 text-slate-500">
                      {a.audited_at ? new Date(a.audited_at).toLocaleString('th-TH') : '-'}
                    </td>
                  </tr>
                ))}
                {audits.length === 0 && (
                  <tr>
                    <td colSpan="9" className="px-6 py-12 text-center text-slate-400">ยังไม่มีประวัติการตรวจนับครุภัณฑ์</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal บันทึกผลตรวจนับละเอียด */}
      {modalEq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">📋 บันทึกผลตรวจนับครุภัณฑ์</h3>
                <p className="text-[11px] text-sky-300 mt-0.5">[{getAssetCode(modalEq)}] {modalEq.name}</p>
              </div>
              <button onClick={() => setModalEq(null)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmitAudit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">สภาพ / ผลการตรวจนับ <span className="text-red-500">*</span></label>
                <select
                  value={form.audit_status}
                  onChange={e => setForm({ ...form, audit_status: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-semibold outline-none focus:ring-2 focus:ring-[#005691]"
                >
                  <option value="พบปกติ">✅ พบปกติ (พร้อมใช้งาน)</option>
                  <option value="ชำรุด">⚠️ ชำรุด (เปลี่ยนสถานะเป็นส่งซ่อม)</option>
                  <option value="เสื่อมสภาพ/รอจำหน่าย">🗑️ เสื่อมสภาพ (เสนอจำหน่าย)</option>
                  <option value="สูญหาย/ไม่พบ">❌ สูญหาย / ไม่พบในพื้นที่</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">📍 สถานที่พบจริง</label>
                <input
                  type="text"
                  value={form.found_location}
                  onChange={e => setForm({ ...form, found_location: e.target.value })}
                  placeholder="ระบุห้องหรือจุดที่พบครุภัณฑ์..."
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">👤 ผู้ตรวจนับ</label>
                <input
                  type="text"
                  value={form.auditor}
                  onChange={e => setForm({ ...form, auditor: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">📝 หมายเหตุ</label>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={e => setForm({ ...form, note: e.target.value })}
                  placeholder="บันทึกรายละเอียดสภาพหรือข้อสังเกต..."
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalEq(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ บันทึกผลตรวจนับ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5f. หน้าจำหน่ายครุภัณฑ์ (DISPOSAL PAGE)
// =========================================================================
function DisposalPage({ equipments = [], disposals = [], fetchAllData, currentUser }) {
  const { showConfirm } = useConfirm();
  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const [activeTab, setActiveTab] = useState('records'); // 'records' | 'select'
  const [statusFilter, setStatusFilter] = useState('ทั้งหมด'); // 'ทั้งหมด' | 'รอจำหน่าย' | 'จำหน่ายแล้ว'
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEq, setSelectedEq] = useState(null);
  const [modalEqSearch, setModalEqSearch] = useState('');
  const [showEqDropdown, setShowEqDropdown] = useState(false);
  const [form, setForm] = useState({
    equipment_id: '',
    disposal_method: 'ขายทอดตลาด',
    reason: '',
    committee: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ',
    sale_price: '0',
    doc_no: '',
    disposal_status: 'รอจำหน่าย'
  });

  const pendingDisposals = disposals.filter(d => d.disposal_status === 'รอจำหน่าย');
  const completedDisposals = disposals.filter(d => d.disposal_status === 'จำหน่ายแล้ว');
  const totalSaleRevenue = completedDisposals.reduce((sum, d) => sum + (parseFloat(d.sale_price) || 0), 0);

  const availableForDisposal = equipments.filter(e => e.status !== 'จำหน่ายแล้ว');

  const openDisposalModal = (eq = null) => {
    const target = eq || availableForDisposal[0] || null;
    setSelectedEq(target);
    setModalEqSearch(target ? `[${getAssetCode(target)}] ${target.name} (${getAssetDepartment(target)})` : '');
    setShowEqDropdown(false);
    setForm({
      equipment_id: target ? target.id : '',
      disposal_method: 'ขายทอดตลาด',
      reason: '',
      committee: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ',
      sale_price: '0',
      doc_no: `มอ.301/${new Date().getFullYear() + 543}`,
      disposal_status: 'รอจำหน่าย'
    });
    setModalOpen(true);
  };

  const handleSubmitDisposal = async (e) => {
    e.preventDefault();
    if (!form.equipment_id) return;
    try {
      await axios.post('http://localhost:5000/api/disposals', form);
      setModalOpen(false);
      await fetchAllData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกจำหน่ายครุภัณฑ์');
    }
  };

  const handleApproveDisposal = (disp) => {
    showConfirm({
      title: 'ยืนยันอนุมัติการจำหน่ายครุภัณฑ์',
      message: `ยืนยันอนุมัติการจำหน่ายครุภัณฑ์ "${disp.equipment_name}" ออกจากระบบบัญชี? รายการจะเปลี่ยนสถานะเป็นจำหน่ายเรียบร้อย`,
      confirmText: 'อนุมัติจำหน่าย',
      cancelText: 'ยกเลิก',
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.put(`http://localhost:5000/api/disposals/${disp.id}/approve`);
          await fetchAllData();
        } catch (err) {
          alert('เกิดข้อผิดพลาดในการอนุมัติจำหน่าย');
        }
      }
    });
  };

  const filteredDisposals = disposals.filter(d => {
    const matchStatus = statusFilter === 'ทั้งหมด' || d.disposal_status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      (d.equipment_name || '').toLowerCase().includes(q) ||
      (d.equipment_code || '').toLowerCase().includes(q) ||
      (d.doc_no || '').toLowerCase().includes(q) ||
      (d.reason || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const filteredCandidates = availableForDisposal.filter(eq =>
    !searchTerm ||
    eq.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    getAssetCode(eq).toLowerCase().includes(searchTerm.toLowerCase()) ||
    getAssetDepartment(eq).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">จำหน่ายครุภัณฑ์</h1>
          <p className="text-xs text-slate-500 mt-0.5">บริหารจัดการรายการครุภัณฑ์ชำรุด เสื่อมสภาพ หรือหมดความจำเป็นในการใช้งาน</p>
        </div>
        {canManage && (
          <button
            onClick={() => openDisposalModal(null)}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>+ เสนอจำหน่ายครุภัณฑ์</span>
          </button>
        )}
      </div>

      {/* Unified Summary & Filter Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => { setActiveTab('records'); setStatusFilter('ทั้งหมด'); }}
              className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                activeTab === 'records' && statusFilter === 'ทั้งหมด'
                  ? 'bg-[#002D62] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ทั้งหมด <span className="tabular-nums ml-1">{disposals.length}</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('records'); setStatusFilter('รอจำหน่าย'); }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                activeTab === 'records' && statusFilter === 'รอจำหน่าย'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 border border-amber-200/80 hover:bg-amber-100'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'records' && statusFilter === 'รอจำหน่าย' ? 'bg-white' : 'bg-amber-500'}`} />
              รออนุมัติ <span className="tabular-nums">{pendingDisposals.length}</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('records'); setStatusFilter('จำหน่ายแล้ว'); }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                activeTab === 'records' && statusFilter === 'จำหน่ายแล้ว'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-700 border border-rose-200/80 hover:bg-rose-100'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'records' && statusFilter === 'จำหน่ายแล้ว' ? 'bg-white' : 'bg-rose-500'}`} />
              จำหน่ายแล้ว <span className="tabular-nums">{completedDisposals.length}</span>
            </button>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">รายรับจากการขาย:</span>
            <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
              ฿{totalSaleRevenue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <input
            type="text"
            placeholder={activeTab === 'records' ? 'ค้นหารหัส, ชื่อครุภัณฑ์, เลขที่เอกสาร...' : 'ค้นหาครุภัณฑ์ที่ต้องการเสนอจำหน่าย...'}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
          />
          <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex gap-8 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('records')}
          className={`pb-2.5 transition cursor-pointer ${
            activeTab === 'records' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          รายการเสนอจำหน่าย & ประวัติ ({disposals.length})
        </button>
        <button
          onClick={() => setActiveTab('select')}
          className={`pb-2.5 transition cursor-pointer ${
            activeTab === 'select' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          เลือกครุภัณฑ์เพื่อเสนอจำหน่าย ({availableForDisposal.length})
        </button>
      </div>

      {/* TAB 1: รายการเสนอจำหน่าย */}
      {activeTab === 'records' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-auto max-h-[64vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-3 py-2.5 text-center w-10 whitespace-nowrap">ลำดับ</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">รหัสครุภัณฑ์</th>
                  <th className="px-3 py-2.5 text-left">ชื่อครุภัณฑ์ / หน่วยงาน</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">วิธีจำหน่าย</th>
                  <th className="px-3 py-2.5 text-left">สาเหตุ / เลขที่เอกสาร</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">สถานะ / วันที่</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">ราคาจำหน่าย</th>
                  <th className="px-3 py-2.5 text-center whitespace-nowrap">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredDisposals.map((d, idx) => (
                  <tr key={d.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-3 py-2.5 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-mono font-bold text-[#005691] whitespace-nowrap">{d.equipment_code}</td>
                    <td className="px-3 py-2.5 max-w-[190px]">
                      <div className="font-semibold text-slate-800">{d.equipment_name}</div>
                      <div className="text-[11px] text-slate-400 truncate" title={d.equipment_department || '-'}>{d.equipment_department || '-'}</div>
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-700 whitespace-nowrap">{d.disposal_method}</td>
                    <td className="px-3 py-2.5 text-slate-600 max-w-[220px]">
                      <div className="line-clamp-2">{d.reason || '-'}</div>
                      {d.doc_no && <div className="text-[11px] text-sky-700 font-mono mt-0.5">เอกสาร: {d.doc_no}</div>}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap ${
                        d.disposal_status === 'จำหน่ายแล้ว'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {d.disposal_status}
                      </span>
                      <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                        {d.requested_at ? new Date(d.requested_at).toLocaleDateString('th-TH') : '-'}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                      {(parseFloat(d.sale_price) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                    </td>
                    <td className="px-3 py-2.5 text-center whitespace-nowrap">
                      {d.disposal_status === 'รอจำหน่าย' && canManage ? (
                        <button
                          onClick={() => handleApproveDisposal(d)}
                          className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer whitespace-nowrap"
                        >
                          อนุมัติจำหน่าย
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px]">เสร็จสมบูรณ์</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredDisposals.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-slate-400">
                      {disposals.length === 0
                        ? 'ยังไม่มีรายการเสนอจำหน่ายครุภัณฑ์ — กดปุ่ม "+ เสนอจำหน่ายครุภัณฑ์" ด้านบนเพื่อเริ่มต้น'
                        : 'ไม่พบรายการที่ตรงกับตัวกรองหรือคำค้นหา'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: เลือกครุภัณฑ์จากทะเบียนเพื่อเสนอจำหน่าย */}
      {activeTab === 'select' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>แสดงครุภัณฑ์ที่ยังใช้งานอยู่ทั้งหมด (ไม่รวมรายการที่จำหน่ายแล้ว)</span>
            <span className="font-semibold tabular-nums">{filteredCandidates.length} รายการ</span>
          </div>

          <div className="overflow-auto max-h-[62vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left w-28">รหัส</th>
                  <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">หน่วยงาน</th>
                  <th className="px-4 py-3 text-right w-32">ราคาทุนเดิม</th>
                  <th className="px-4 py-3 text-center w-24">ประวัติซ่อม</th>
                  <th className="px-4 py-3 text-left w-28">สถานะปัจจุบัน</th>
                  <th className="px-4 py-3 text-center w-32">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredCandidates.map((eq, idx) => (
                  <tr key={eq.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#005691] whitespace-nowrap">{getAssetCode(eq)}</td>
                    <td className="px-4 py-3 font-semibold text-slate-800">{eq.name}</td>
                    <td className="px-4 py-3 text-slate-600">{getAssetDepartment(eq)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                      {getAssetPrice(eq).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-medium">
                        {eq.repair_count || 0} ครั้ง
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        eq.status === 'พร้อมใช้งาน'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : eq.status === 'ส่งซ่อม'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : eq.status === 'กำลังถูกยืม'
                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {eq.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {canManage && (
                        <button
                          onClick={() => openDisposalModal(eq)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold px-3 py-1.5 rounded-lg text-[11px] transition cursor-pointer whitespace-nowrap"
                        >
                          เสนอจำหน่าย
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredCandidates.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-slate-400">
                      ไม่พบครุภัณฑ์ที่ตรงกับคำค้นหา
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal เสนอจำหน่ายครุภัณฑ์ */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">🗑️ บันทึกการจำหน่ายครุภัณฑ์</h3>
                <p className="text-[11px] text-sky-300 mt-0.5">กรอกรายละเอียดตามระเบียบพัสดุ ม.อ.</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmitDisposal} className="p-6 space-y-4 text-xs">
              <div className="relative">
                <label className="block font-bold text-slate-800 mb-1">
                  เลือกครุภัณฑ์ที่ต้องการจำหน่าย (พิมพ์ค้นหารหัส / ชื่อ / หน่วยงาน) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={modalEqSearch}
                    onFocus={() => setShowEqDropdown(true)}
                    onChange={e => {
                      setModalEqSearch(e.target.value);
                      setShowEqDropdown(true);
                    }}
                    placeholder="พิมพ์รหัสครุภัณฑ์ ชื่อครุภัณฑ์ หรือหน่วยงานเพื่อค้นหา..."
                    className="w-full border border-slate-300 rounded-xl p-2.5 pr-16 bg-white font-semibold outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                  <div className="absolute right-2.5 top-2 flex items-center gap-1">
                    {modalEqSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          setModalEqSearch('');
                          setForm({ ...form, equipment_id: '' });
                          setShowEqDropdown(true);
                        }}
                        className="text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded text-xs cursor-pointer"
                        title="ล้างข้อความค้นหา"
                      >
                        ✕
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowEqDropdown(!showEqDropdown)}
                      className="text-slate-500 hover:text-slate-800 px-1 py-0.5 text-xs cursor-pointer"
                    >
                      ▾
                    </button>
                  </div>
                </div>

                {showEqDropdown && (
                  <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {availableForDisposal
                      .filter(eq => {
                        const q = modalEqSearch.trim().toLowerCase();
                        if (!q) return true;
                        const label = `[${getAssetCode(eq)}] ${eq.name} (${getAssetDepartment(eq)})`.toLowerCase();
                        if (label === q) return true;
                        return (
                          getAssetCode(eq).toLowerCase().includes(q) ||
                          (eq.name || '').toLowerCase().includes(q) ||
                          getAssetDepartment(eq).toLowerCase().includes(q) ||
                          (eq.serial_no || '').toLowerCase().includes(q)
                        );
                      })
                      .map(eq => {
                        const isSelected = String(form.equipment_id) === String(eq.id);
                        return (
                          <div
                            key={eq.id}
                            onClick={() => {
                              setSelectedEq(eq);
                              setForm({ ...form, equipment_id: eq.id });
                              setModalEqSearch(`[${getAssetCode(eq)}] ${eq.name} (${getAssetDepartment(eq)})`);
                              setShowEqDropdown(false);
                            }}
                            className={`px-3.5 py-2.5 cursor-pointer transition flex items-center justify-between gap-2 ${
                              isSelected ? 'bg-sky-50 text-[#005691] font-bold' : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <div className="truncate">
                              <span className="font-mono font-bold text-[#005691] mr-2">[{getAssetCode(eq)}]</span>
                              <span className="font-semibold">{eq.name}</span>
                              <span className="text-slate-400 text-[11px] ml-1.5">({getAssetDepartment(eq)})</span>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 shrink-0">
                              {eq.status}
                            </span>
                          </div>
                        );
                      })}
                    {availableForDisposal.filter(eq => {
                      const q = modalEqSearch.trim().toLowerCase();
                      if (!q) return true;
                      const label = `[${getAssetCode(eq)}] ${eq.name} (${getAssetDepartment(eq)})`.toLowerCase();
                      if (label === q) return true;
                      return (
                        getAssetCode(eq).toLowerCase().includes(q) ||
                        (eq.name || '').toLowerCase().includes(q) ||
                        getAssetDepartment(eq).toLowerCase().includes(q) ||
                        (eq.serial_no || '').toLowerCase().includes(q)
                      );
                    }).length === 0 && (
                      <div className="px-4 py-3 text-center text-slate-400">
                        ไม่พบครุภัณฑ์ที่ตรงกับคำค้นหา
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">วิธีการจำหน่าย <span className="text-red-500">*</span></label>
                  <select
                    value={form.disposal_method}
                    onChange={e => setForm({ ...form, disposal_method: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 bg-white outline-none focus:ring-2 focus:ring-[#005691]"
                  >
                    <option value="ขายทอดตลาด">💰 ขายทอดตลาด</option>
                    <option value="โอนให้หน่วยงานอื่น">🏢 โอนให้หน่วยงานภายนอก</option>
                    <option value="บริจาค">🎁 บริจาคเพื่อสาธารณประโยชน์</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">สถานะการดำเนินการ</label>
                  <select
                    value={form.disposal_status}
                    onChange={e => setForm({ ...form, disposal_status: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 bg-white outline-none focus:ring-2 focus:ring-[#005691]"
                  >
                    <option value="รอจำหน่าย">⏳ รออนุมัติจำหน่าย</option>
                    <option value="จำหน่ายแล้ว">✅ อนุมัติจำหน่ายทันที</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">สาเหตุการเสนอจำหน่าย <span className="text-red-500">*</span></label>
                <textarea
                  rows={2}
                  required
                  value={form.reason}
                  onChange={e => setForm({ ...form, reason: e.target.value })}
                  placeholder="ระบุสาเหตุ เช่น ชำรุดเสียหายไม่สามารถซ่อมได้, เสื่อมสภาพตามอายุใช้งาน"
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">ราคาขายทอดตลาด (บาท)</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form.sale_price}
                    onChange={e => setForm({ ...form, sale_price: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">เลขที่เอกสารอ้างอิง</label>
                  <input
                    type="text"
                    value={form.doc_no}
                    onChange={e => setForm({ ...form, doc_no: e.target.value })}
                    placeholder="เช่น มอ.301/2569"
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-800 mb-1">ผู้เสนอ / ประธานกรรมการ</label>
                  <input
                    type="text"
                    value={form.committee}
                    onChange={e => setForm({ ...form, committee: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ บันทึกรายการจำหน่าย
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5g. หน้ารายละเอียดการซื้อ (PURCHASE DETAILS PAGE - อ้างอิงทะเบียนคุมครุภัณฑ์ ปีงบ 70)
// =========================================================================
function PurchaseDetailsPage({ equipments = [], fiscalYearsData = [], fetchAllData, currentUser }) {
  const isAdmin = currentUser?.role === 'admin';
  const canManage = currentUser?.role === 'admin' || currentUser?.role === 'staff';
  const [searchTerm, setSearchTerm] = useState('');
  const [fiscalFilter, setFiscalFilter] = useState('ทั้งหมด');
  const [methodFilter, setMethodFilter] = useState('ทั้งหมด');
  const [viewMode, setViewMode] = useState('summary'); // 'summary' | 'full39'
  const [selectedEq, setSelectedEq] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [fyModalOpen, setFyModalOpen] = useState(false);
  const [newFyInput, setNewFyInput] = useState('');
  const [newFyNote, setNewFyNote] = useState('');

  const handleAddFiscalYear = async (e) => {
    e.preventDefault();
    const y = newFyInput.trim();
    if (!y) return;
    try {
      await axios.post('http://localhost:5000/api/fiscal-years', { year: y, note: newFyNote });
      setNewFyInput('');
      setNewFyNote('');
      setFyModalOpen(false);
      await fetchAllData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเพิ่มปีงบประมาณ');
    }
  };

  const emptyForm = {
    code: '', name: '', category: '', details: '', brand: '', serial_no: '', license_plate: '',
    price: 0, shipping_cost: 0, installation_cost: 0, other_cost: 0,
    location: '', dept_code: 'LRC-01', department: 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร',
    fiscal_year: '2570', fund_code: 'F-2570', fund_source: 'เงินงบประมาณแผ่นดิน',
    requisition_no: '', requisition_date: '', purchase_approval_no: '', purchase_approval_date: '',
    purchase_method: 'เฉพาะเจาะจง', vendor: '', payment_doc_no: '', contract_no: '',
    contract_start_date: '', contract_end_date: '', received_date: '',
    useful_life: '5 ปี', salvage_value: 1, warranty_period: '1 ปี', warranty_end_date: '',
    status: 'พร้อมใช้งาน', disposal_date: '', disposal_doc_no: '', disposal_note: '', remark: ''
  };

  const [form, setForm] = useState(emptyForm);

  const openDetailModal = (eq, edit = false) => {
    setSelectedEq(eq);
    setIsEditing(edit);
    setForm({
      code: getAssetCode(eq),
      name: eq.name || '',
      category: eq.category || '',
      details: eq.details || '',
      brand: eq.brand || '',
      serial_no: eq.serial_no || '',
      license_plate: (eq.license_plate && eq.license_plate !== '-') ? eq.license_plate : '',
      price: getAssetPrice(eq),
      shipping_cost: parseFloat(eq.shipping_cost) || 0,
      installation_cost: parseFloat(eq.installation_cost) || 0,
      other_cost: parseFloat(eq.other_cost) || 0,
      location: eq.location || '',
      dept_code: eq.dept_code || 'LRC-01',
      department: getAssetDepartment(eq),
      fiscal_year: eq.fiscal_year || '2570',
      fund_code: eq.fund_code || 'BG-70',
      fund_source: eq.fund_source || 'เงินงบประมาณแผ่นดิน',
      requisition_no: eq.requisition_no || '',
      requisition_date: eq.requisition_date || '',
      purchase_approval_no: eq.purchase_approval_no || '',
      purchase_approval_date: eq.purchase_approval_date || '',
      purchase_method: eq.purchase_method || 'เฉพาะเจาะจง',
      vendor: eq.vendor || '',
      payment_doc_no: eq.payment_doc_no || '',
      contract_no: eq.contract_no || '',
      contract_start_date: eq.contract_start_date || '',
      contract_end_date: eq.contract_end_date || '',
      received_date: eq.received_date || (eq.created_at ? new Date(eq.created_at).toISOString().slice(0, 10) : ''),
      useful_life: eq.useful_life || '5 ปี',
      salvage_value: eq.salvage_value !== undefined && eq.salvage_value !== null ? eq.salvage_value : 1,
      warranty_period: eq.warranty_period || '1 ปี',
      warranty_end_date: eq.warranty_end_date || '',
      status: eq.status || 'พร้อมใช้งาน',
      disposal_date: eq.disposal_date || '',
      disposal_doc_no: eq.disposal_doc_no || '',
      disposal_note: eq.disposal_note || '',
      remark: eq.remark || ''
    });
  };

  const handleSavePurchaseDetails = async (e) => {
    e.preventDefault();
    if (!selectedEq) return;

    // เช็ก id ซ้ำก่อนบันทึก
    const newCode = (form.code || '').trim();
    if (newCode && equipments.some(eq => eq.id !== selectedEq.id && (eq.code || '').trim().toLowerCase() === newCode.toLowerCase())) {
      alert(`รหัสครุภัณฑ์ "${newCode}" มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่นเพื่อป้องกันการใช้รหัสซ้ำ`);
      return;
    }

    try {
      const payload = {
        ...form,
        modified_by: currentUser?.full_name || currentUser?.username || 'ผู้ดูแลระบบ'
      };
      await axios.put(`http://localhost:5000/api/equipments/${selectedEq.id}`, payload);
      setSelectedEq(null);
      await fetchAllData();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการบันทึกรายละเอียดการซื้อ');
    }
  };

  const handleExportFull39CSV = () => {
    const titleRow = ',ทะเบียนครุภัณฑ์สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร ปีงบประมาณ 2570,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,';
    const headers = [
      'ลำดับ', 'รหัสครุภัณฑ์', 'ชื่อครุภัณฑ์', 'ประเภทครุภัณฑ์', 'รายละเอียดครุภัณฑ์', 'ยี่ห้อ', 'SERIAL_NO', 'หมายเลขป้ายทะเบียนรถ',
      'ราคาต่อหน่วย', 'ค่าขนส่ง', 'ค่าติดตั้ง', 'ค่าใช้จ่ายอื่น', 'สถานที่ใช้งาน', 'รหัสส่วนงาน', 'ชื่อส่วนงาน', 'ปีงบประมาณ',
      'รหัสแหล่งเงิน', 'แหล่งเงิน', 'เลขที่ใบเบิก', 'วันที่ใบเบิกครุภัณฑ์', 'เลขที่เอกสารขออนุมัติซื้อ', 'วันที่เอกสารขออนุมัติซื้อ',
      'วิธีการจัดซื้อ', 'ซื้อจาก', 'เลขที่เอกสารเบิกจ่าย', 'เลขที่สัญญา', 'วันเริ่มสัญญา', 'วันสิ้นสุดสัญญา', 'วันที่ตรวจรับ',
      'อายุการใช้งาน', 'มูลค่าคงเหลือ', 'ระยะเวลาประกัน', 'วันสิ้นสุดประกัน', 'สถานะ', 'วันที่ตัดจำหน่าย', 'เลขที่เอกสารตัดจำหน่าย',
      'หมายเหตุการตัดจำหน่าย', 'ประวัติการซ่อมแซม', 'หมายเหตุ'
    ].join(',');

    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

    const rows = filtered.map((eq, idx) => [
      idx + 1,
      q(getAssetCode(eq)),
      q(eq.name || ''),
      q(eq.category || ''),
      q(eq.details || ''),
      q(eq.brand || ''),
      q(eq.serial_no || ''),
      q(eq.license_plate || '-'),
      getAssetPrice(eq),
      parseFloat(eq.shipping_cost) || 0,
      parseFloat(eq.installation_cost) || 0,
      parseFloat(eq.other_cost) || 0,
      q(eq.location || ''),
      q(eq.dept_code || 'LRC-01'),
      q(getAssetDepartment(eq)),
      q(eq.fiscal_year || '2570'),
      q(eq.fund_code || 'BG-70'),
      q(eq.fund_source || 'เงินงบประมาณแผ่นดิน'),
      q(eq.requisition_no || ''),
      q(eq.requisition_date || ''),
      q(eq.purchase_approval_no || ''),
      q(eq.purchase_approval_date || ''),
      q(eq.purchase_method || 'เฉพาะเจาะจง'),
      q(eq.vendor || ''),
      q(eq.payment_doc_no || ''),
      q(eq.contract_no || ''),
      q(eq.contract_start_date || ''),
      q(eq.contract_end_date || ''),
      q(eq.received_date || ''),
      q(eq.useful_life || '5 ปี'),
      parseFloat(eq.salvage_value ?? 1),
      q(eq.warranty_period || '1 ปี'),
      q(eq.warranty_end_date || ''),
      q(eq.status || 'พร้อมใช้งาน'),
      q(eq.disposal_date || ''),
      q(eq.disposal_doc_no || ''),
      q(eq.disposal_note || ''),
      q(`${eq.repair_count || 0} ครั้ง`),
      q(eq.remark || '')
    ].join(','));

    const csvContent = '\uFEFF' + [titleRow, headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ทะเบียนคุมครุภัณฑ์_ปีงบ_70_${new Date().toLocaleDateString('th-TH')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = equipments.filter(eq => {
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      getAssetCode(eq).toLowerCase().includes(q) ||
      (eq.name || '').toLowerCase().includes(q) ||
      (eq.vendor || '').toLowerCase().includes(q) ||
      (eq.contract_no || '').toLowerCase().includes(q) ||
      (eq.purchase_approval_no || '').toLowerCase().includes(q) ||
      (eq.serial_no || '').toLowerCase().includes(q);
    const matchFiscal = fiscalFilter === 'ทั้งหมด' || String(eq.fiscal_year || '2570') === fiscalFilter;
    const matchMethod = methodFilter === 'ทั้งหมด' || (eq.purchase_method || 'เฉพาะเจาะจง') === methodFilter;
    return matchSearch && matchFiscal && matchMethod;
  });

  const totalUnitPrice = filtered.reduce((s, eq) => s + getAssetPrice(eq), 0);
  const totalExtraCost = filtered.reduce(
    (s, eq) => s + (parseFloat(eq.shipping_cost) || 0) + (parseFloat(eq.installation_cost) || 0) + (parseFloat(eq.other_cost) || 0),
    0
  );
  const withContractCount = filtered.filter(eq => eq.contract_no && eq.contract_no.trim() !== '').length;

  // จัดกลุ่มตามปีงบประมาณเป็นหลัก (รวมปีงบที่เพิ่งสร้างใหม่ในระบบด้วย)
  const allAvailableFiscalYears = Array.from(
    new Set([
      ...fiscalYearsData.map(f => String(f.year)),
      ...equipments.map(eq => String(eq.fiscal_year || '2570')),
      '2570'
    ].filter(Boolean))
  ).sort();

  const fiscalYearsList = allAvailableFiscalYears.filter(fy =>
    fiscalFilter === 'ทั้งหมด' ? true : fy === fiscalFilter
  );

  const fiscalGroups = fiscalYearsList.map((fy, gIdx) => {
    const items = filtered.filter(eq => String(eq.fiscal_year || '2570') === fy);
    const sumPrice = items.reduce((s, eq) => s + getAssetPrice(eq), 0);
    return {
      orderNo: gIdx + 1,
      fiscalYear: fy,
      items,
      sumPrice
    };
  });

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">
            รายละเอียดการซื้อ / ทะเบียนคุมครุภัณฑ์
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            ทะเบียนครุภัณฑ์สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร (ข้อมูลมาตรฐาน)
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              onClick={() => setViewMode('summary')}
              className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer ${
                viewMode === 'summary' ? 'bg-[#005691] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              มุมมองสรุปจัดซื้อ
            </button>
            <button
              onClick={() => setViewMode('full39')}
              className={`px-3 py-1.5 rounded-md font-semibold transition cursor-pointer ${
                viewMode === 'full39' ? 'bg-[#005691] text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              ตารางครุภัณฑ์
            </button>
          </div>
          {canManage && (
            <button
              onClick={() => setFyModalOpen(true)}
              className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold py-2 px-3.5 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>+ เพิ่มปีงบประมาณ</span>
            </button>
          )}
          <button
            onClick={handleExportFull39CSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3.5 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>ส่งออก CSV</span>
          </button>
        </div>
      </div>

      {/* Unified Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">รายการครุภัณฑ์:</span>
            <span className="text-base font-extrabold text-[#002D62] tabular-nums">{filtered.length}</span>
            <span className="text-slate-400">รายการ</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">มูลค่าราคาต่อหน่วยรวม:</span>
            <span className="text-sm font-extrabold text-[#005691] tabular-nums">
              ฿{totalUnitPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">ค่าขนส่ง/ติดตั้ง/อื่นๆ:</span>
            <span className="text-sm font-bold text-slate-700 tabular-nums">
              ฿{totalExtraCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden md:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">ระบุเลขที่สัญญาแล้ว:</span>
            <span className="font-bold text-amber-700 tabular-nums">{withContractCount}</span>
            <span className="text-slate-400">รายการ</span>
          </div>
        </div>
      </div>

      {/* Filter Bar & Table Container */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="ค้นหารหัส, ชื่อครุภัณฑ์, ผู้ขาย (ซื้อจาก), เลขที่สัญญา, เลขที่ใบเบิก..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 pl-9 text-xs outline-none focus:ring-2 focus:ring-[#005691]"
            />
            <span className="absolute left-3 top-2.5 text-slate-400 text-xs">🔍</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <select
              value={fiscalFilter}
              onChange={e => setFiscalFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
            >
              <option value="ทั้งหมด">ทุกปีงบประมาณ ▾</option>
              {allAvailableFiscalYears.map(fy => (
                <option key={fy} value={fy}>ปีงบประมาณ {fy}</option>
              ))}
            </select>
            <select
              value={methodFilter}
              onChange={e => setMethodFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none"
            >
              <option value="ทั้งหมด">ทุกวิธีการจัดซื้อ ▾</option>
              <option value="เฉพาะเจาะจง">เฉพาะเจาะจง</option>
              <option value="ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)">e-bidding</option>
              <option value="ตลาดอิเล็กทรอนิกส์ (e-market)">e-market</option>
              <option value="คัดเลือก">คัดเลือก</option>
              <option value="รับบริจาค/โอน">รับบริจาค/โอน</option>
            </select>
          </div>
        </div>

        {/* VIEW 1: แสดงโดยยึดปีงบประมาณเป็นหลัก + รายละเอียดการจัดซื้อและสัญญา */}
        {viewMode === 'summary' && (
          <div className="p-4 space-y-6 bg-slate-50/60">
            {fiscalGroups.map(group => (
              <div key={group.fiscalYear} className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
                {/* แถบหัวข้อปีงบประมาณหลัก */}
                <div className="bg-[#071d36] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-base text-white">
                      งบประมาณปี {group.fiscalYear}
                    </span>
                    <span className="text-xs text-sky-300">
                      ({group.items.length} รายการครุภัณฑ์)
                    </span>
                  </div>
                  <div className="text-xs text-sky-200 font-semibold">
                    มูลค่ารวมปีงบ {group.fiscalYear}:{' '}
                    <span className="text-white font-extrabold text-sm">
                      {group.sumPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท
                    </span>
                  </div>
                </div>

                {/* ตารางสรุปรายละเอียดการจัดซื้อภายในปีงบประมาณนั้นๆ */}
                <div className="overflow-auto max-h-[55vh]">
                  <table className="min-w-full divide-y divide-slate-100 text-xs">
                    <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-semibold shadow-[inset_0_-1px_0_#e2e8f0]">
                      <tr>
                        <th className="px-4 py-3 text-center w-16">ลำดับ</th>
                        <th className="px-4 py-3 text-left">รหัสครุภัณฑ์</th>
                        <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์ / รายละเอียด</th>
                        <th className="px-4 py-3 text-left">เลขที่สัญญา / วันที่ตรวจรับ</th>
                        <th className="px-4 py-3 text-right">ราคาต่อหน่วย</th>
                        <th className="px-4 py-3 text-left">วิธีการจัดซื้อ / ซื้อจาก</th>
                        <th className="px-4 py-3 text-center">จัดการข้อมูลการซื้อ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {group.items.map((eq, idx) => {
                        const plate = (eq.license_plate && eq.license_plate !== '-') ? eq.license_plate.trim() : '';
                        const receivedStr = eq.received_date
                          ? new Date(eq.received_date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
                          : (eq.created_at ? new Date(eq.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-');
                        return (
                          <tr key={eq.id} className="hover:bg-sky-50/40 transition">
                            <td className="px-4 py-3.5 text-center font-extrabold text-[#002D62] whitespace-nowrap">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3.5 font-mono font-bold text-[#005691] whitespace-nowrap">
                              {getAssetCode(eq)}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-bold text-slate-800">{eq.name}</span>
                                {plate && (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded bg-sky-50 text-[#005691] border border-sky-200 font-mono font-semibold text-[11px]">
                                    ทะเบียนรถ: {plate}
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                ยี่ห้อ: {eq.brand || '-'} • สถานที่: {eq.location || '-'}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <div className="font-mono font-semibold text-slate-700">
                                {eq.contract_no && eq.contract_no.trim() !== '' ? eq.contract_no : <span className="text-slate-400 font-sans font-normal">ยังไม่ระบุสัญญา</span>}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                ตรวจรับ: {receivedStr}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right font-bold text-slate-800 whitespace-nowrap tabular-nums">
                              {getAssetPrice(eq).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-semibold text-sky-700">{eq.purchase_method || 'เฉพาะเจาะจง'}</div>
                              <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                                ซื้อจาก: {eq.vendor || 'ยังไม่ระบุผู้ขาย'}
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-center whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => openDetailModal(eq, false)}
                                  className="bg-sky-50 hover:bg-sky-100 text-[#005691] border border-sky-200 font-semibold px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                                >
                                  ดูรายละเอียด
                                </button>
                                {canManage && (
                                  <button
                                    onClick={() => openDetailModal(eq, true)}
                                    className="bg-[#005691] hover:bg-[#003B71] text-white font-semibold px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer"
                                  >
                                    แก้ไขการซื้อ
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {group.items.length === 0 && (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      ยังไม่มีรายการครุภัณฑ์ในปีงบประมาณ {group.fiscalYear} — สามารถเลือกปีงบประมาณนี้เมื่อกดรับเข้าครุภัณฑ์ใหม่ได้
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* VIEW 2: Full 39-Column Table */}
        {viewMode === 'full39' && (
          <div className="overflow-auto max-h-[68vh]">
            <table className="min-w-max divide-y divide-slate-200 text-[11px]">
              <thead className="sticky top-0 z-10 bg-slate-100 text-slate-700 font-bold shadow-[inset_0_-1px_0_#cbd5e1]">
                <tr>
                  <th className="px-3 py-2.5 border-r border-slate-200">ลำดับ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">รหัสครุภัณฑ์</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">ชื่อครุภัณฑ์</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">ประเภทครุภัณฑ์</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">รายละเอียดครุภัณฑ์</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">ยี่ห้อ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">SERIAL_NO</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">หมายเลขป้ายทะเบียนรถ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200 text-right">ราคาต่อหน่วย</th>
                  <th className="px-3 py-2.5 border-r border-slate-200 text-right">ค่าขนส่ง</th>
                  <th className="px-3 py-2.5 border-r border-slate-200 text-right">ค่าติดตั้ง</th>
                  <th className="px-3 py-2.5 border-r border-slate-200 text-right">ค่าใช้จ่ายอื่น</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">สถานที่ใช้งาน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">รหัสส่วนงาน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">ชื่อส่วนงาน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">ปีงบประมาณ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">รหัสแหล่งเงิน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">แหล่งเงิน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">เลขที่ใบเบิก</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วันที่ใบเบิกครุภัณฑ์</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">เลขที่เอกสารขออนุมัติซื้อ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วันที่เอกสารขออนุมัติซื้อ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วิธีการจัดซื้อ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">ซื้อจาก</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">เลขที่เอกสารเบิกจ่าย</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">เลขที่สัญญา</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วันเริ่มสัญญา</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วันสิ้นสุดสัญญา</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วันที่ตรวจรับ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">อายุการใช้งาน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200 text-right">มูลค่าคงเหลือ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">ระยะเวลาประกัน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วันสิ้นสุดประกัน</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">สถานะ</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">วันที่ตัดจำหน่าย</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">เลขที่เอกสารตัดจำหน่าย</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">หมายเหตุการตัดจำหน่าย</th>
                  <th className="px-3 py-2.5 border-r border-slate-200 text-center">ประวัติการซ่อมแซม</th>
                  <th className="px-3 py-2.5 border-r border-slate-200">หมายเหตุ</th>
                  <th className="px-3 py-2.5 text-center">แก้ไข</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((eq, idx) => (
                  <tr key={eq.id} className="hover:bg-sky-50/40">
                    <td className="px-3 py-2 text-center border-r border-slate-100 font-mono">{idx + 1}</td>
                    <td className="px-3 py-2 border-r border-slate-100 font-mono font-bold text-[#005691]">{getAssetCode(eq)}</td>
                    <td className="px-3 py-2 border-r border-slate-100 font-semibold text-slate-800">{eq.name}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.category || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.details || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.brand || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 font-mono">{eq.serial_no || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.license_plate || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 text-right font-semibold">{getAssetPrice(eq).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-3 py-2 border-r border-slate-100 text-right">{(parseFloat(eq.shipping_cost) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-3 py-2 border-r border-slate-100 text-right">{(parseFloat(eq.installation_cost) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-3 py-2 border-r border-slate-100 text-right">{(parseFloat(eq.other_cost) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.location || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 font-mono">{eq.dept_code || 'LRC-01'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{getAssetDepartment(eq)}</td>
                    <td className="px-3 py-2 border-r border-slate-100 text-center">{eq.fiscal_year || '2570'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 font-mono">{eq.fund_code || 'BG-70'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.fund_source || 'เงินงบประมาณแผ่นดิน'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.requisition_no || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.requisition_date || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.purchase_approval_no || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.purchase_approval_date || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.purchase_method || 'เฉพาะเจาะจง'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.vendor || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.payment_doc_no || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 font-mono">{eq.contract_no || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.contract_start_date || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.contract_end_date || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.received_date || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.useful_life || '5 ปี'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 text-right">{(parseFloat(eq.salvage_value ?? 1)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.warranty_period || '1 ปี'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.warranty_end_date || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 font-semibold">{eq.status || 'พร้อมใช้งาน'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.disposal_date || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.disposal_doc_no || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.disposal_note || '-'}</td>
                    <td className="px-3 py-2 border-r border-slate-100 text-center">{eq.repair_count || 0} ครั้ง</td>
                    <td className="px-3 py-2 border-r border-slate-100">{eq.remark || '-'}</td>
                    <td className="px-3 py-2 text-center">
                      <button
                        onClick={() => openDetailModal(eq, true)}
                        className="text-[#005691] hover:underline font-bold cursor-pointer"
                      >
                        ✏️ แก้ไข
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal แสดงและแก้ไขข้อมูลทะเบียนคุมครุภัณฑ์ครบ 39 ช่อง */}
      {selectedEq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base flex items-center gap-2">
                  <span>📑</span>
                  <span>{isEditing ? 'แก้ไขรายละเอียดการจัดซื้อและทะเบียนคุมครุภัณฑ์' : 'รายละเอียดการจัดซื้อและทะเบียนคุมครุภัณฑ์'}</span>
                </h3>
                <p className="text-[11px] text-sky-300 mt-0.5">
                  [{getAssetCode(selectedEq)}] {selectedEq.name} — สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!isEditing && canManage && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    ✏️ แก้ไขข้อมูล
                  </button>
                )}
                <button onClick={() => setSelectedEq(null)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
              </div>
            </div>

            <form onSubmit={handleSavePurchaseDetails} className="p-6 space-y-6 text-xs max-h-[80vh] overflow-y-auto">
              {/* หมวด 1: ราคาและค่าใช้จ่ายในการจัดซื้อ */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-[#002D62] border-b border-slate-200 pb-1.5">
                  ราคาและค่าใช้จ่ายในการจัดซื้อ
                </h4>
                <div className="bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2.5 text-[11px] text-sky-800">
                  <span className="font-bold">หมายเหตุ:</span> ค่าขนส่ง / ค่าติดตั้ง / ค่าใช้จ่ายอื่น คือ <span className="font-semibold">ต้นทุนเริ่มแรกต่อหน่วย</span> เพื่อนำมารวมเป็นราคาทุนสินทรัพย์สำหรับคำนวณค่าเสื่อมราคา — หากรวมอยู่ในราคาต่อหน่วยแล้ว ให้ใส่ <span className="font-mono font-bold">0</span> ตามปกติ
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ราคาต่อหน่วย (บาท)</label>
                    <input type="number" step="any" disabled={!isEditing} value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-bold text-[#005691]" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ค่าขนส่ง (บาท)</label>
                    <input type="number" step="any" disabled={!isEditing} value={form.shipping_cost} onChange={e => setForm({ ...form, shipping_cost: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                    <p className="text-[10px] text-slate-400 mt-1">ต้นทุนเริ่มแรก / ถ้ารวมแล้วใส่ 0</p>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ค่าติดตั้ง (บาท)</label>
                    <input type="number" step="any" disabled={!isEditing} value={form.installation_cost} onChange={e => setForm({ ...form, installation_cost: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                    <p className="text-[10px] text-slate-400 mt-1">ต้นทุนเริ่มแรก / ถ้ารวมแล้วใส่ 0</p>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ค่าใช้จ่ายอื่น (บาท)</label>
                    <input type="number" step="any" disabled={!isEditing} value={form.other_cost} onChange={e => setForm({ ...form, other_cost: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                    <p className="text-[10px] text-slate-400 mt-1">ต้นทุนเริ่มแรก / ถ้ารวมแล้วใส่ 0</p>
                  </div>
                </div>
              </div>

              {/* หมวด 2: ข้อมูลการจัดซื้อ สัญญา และงบประมาณ */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-[#002D62] border-b border-slate-200 pb-1.5">
                  รายละเอียดการจัดซื้อ แหล่งเงิน และสัญญา
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ปีงบประมาณ</label>
                    <input type="text" disabled={!isEditing} value={form.fiscal_year} onChange={e => setForm({ ...form, fiscal_year: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">รหัสแหล่งเงิน</label>
                    <input type="text" disabled={!isEditing} value={form.fund_code} onChange={e => setForm({ ...form, fund_code: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">แหล่งเงิน</label>
                    <input type="text" disabled={!isEditing} value={form.fund_source} onChange={e => setForm({ ...form, fund_source: e.target.value })}
                      placeholder="เช่น เงินงบประมาณแผ่นดิน / เงินรายได้" className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  {(isVehicleAsset(form.category, form.name) || (form.license_plate && form.license_plate !== '-')) && (
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">หมายเลขป้ายทะเบียนรถ</label>
                      <input
                        type="text"
                        disabled={!isEditing}
                        value={form.license_plate || ''}
                        onChange={e => setForm({ ...form, license_plate: e.target.value })}
                        placeholder="เฉพาะครุภัณฑ์ยานพาหนะ เช่น กข 1234 สงขลา"
                        className="w-full border border-slate-300 rounded-xl p-2 font-mono"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่ใบเบิก</label>
                    <input type="text" disabled={!isEditing} value={form.requisition_no} onChange={e => setForm({ ...form, requisition_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่ใบเบิกครุภัณฑ์</label>
                    <input type="date" disabled={!isEditing} value={form.requisition_date} onChange={e => setForm({ ...form, requisition_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วิธีการจัดซื้อ</label>
                    <select disabled={!isEditing} value={form.purchase_method} onChange={e => setForm({ ...form, purchase_method: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 bg-white">
                      <option value="เฉพาะเจาะจง">เฉพาะเจาะจง</option>
                      <option value="ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)">ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)</option>
                      <option value="ตลาดอิเล็กทรอนิกส์ (e-market)">ตลาดอิเล็กทรอนิกส์ (e-market)</option>
                      <option value="คัดเลือก">คัดเลือก</option>
                      <option value="รับบริจาค/โอน">รับบริจาค/โอน</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่เอกสารขออนุมัติซื้อ</label>
                    <input type="text" disabled={!isEditing} value={form.purchase_approval_no} onChange={e => setForm({ ...form, purchase_approval_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่เอกสารขออนุมัติซื้อ</label>
                    <input type="date" disabled={!isEditing} value={form.purchase_approval_date} onChange={e => setForm({ ...form, purchase_approval_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ซื้อจาก (บริษัท / ห้างหุ้นส่วน / ร้านค้า)</label>
                    <input type="text" disabled={!isEditing} value={form.vendor} onChange={e => setForm({ ...form, vendor: e.target.value })}
                      placeholder="เช่น บริษัท คอมพิวเตอร์ จำกัด" className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่เอกสารเบิกจ่าย</label>
                    <input type="text" disabled={!isEditing} value={form.payment_doc_no} onChange={e => setForm({ ...form, payment_doc_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่สัญญา / ใบสั่งซื้อ</label>
                    <input type="text" disabled={!isEditing} value={form.contract_no} onChange={e => setForm({ ...form, contract_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2 font-mono" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่ตรวจรับ</label>
                    <input type="date" disabled={!isEditing} value={form.received_date} onChange={e => setForm({ ...form, received_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันเริ่มสัญญา</label>
                    <input type="date" disabled={!isEditing} value={form.contract_start_date} onChange={e => setForm({ ...form, contract_start_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันสิ้นสุดสัญญา</label>
                    <input type="date" disabled={!isEditing} value={form.contract_end_date} onChange={e => setForm({ ...form, contract_end_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                </div>
              </div>

              {/* หมวด 3: อายุการใช้งาน การรับประกัน และการตัดจำหน่าย */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-[#002D62] border-b border-slate-200 pb-1.5">
                  อายุการใช้งาน การรับประกัน และการตัดจำหน่าย
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">อายุการใช้งาน</label>
                    <input type="text" disabled={!isEditing} value={form.useful_life} onChange={e => setForm({ ...form, useful_life: e.target.value })}
                      placeholder="เช่น 5 ปี" className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">มูลค่าคงเหลือ (บาท)</label>
                    <input type="number" step="any" disabled={!isEditing} value={form.salvage_value} onChange={e => setForm({ ...form, salvage_value: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ระยะเวลาประกัน</label>
                    <input type="text" disabled={!isEditing} value={form.warranty_period} onChange={e => setForm({ ...form, warranty_period: e.target.value })}
                      placeholder="เช่น 1 ปี, 3 ปี" className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันสิ้นสุดประกัน</label>
                    <input type="date" disabled={!isEditing} value={form.warranty_end_date} onChange={e => setForm({ ...form, warranty_end_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">สถานะ</label>
                    <input type="text" disabled={!isEditing} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">วันที่ตัดจำหน่าย</label>
                    <input type="date" disabled={!isEditing} value={form.disposal_date} onChange={e => setForm({ ...form, disposal_date: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">เลขที่เอกสารตัดจำหน่าย</label>
                    <input type="text" disabled={!isEditing} value={form.disposal_doc_no} onChange={e => setForm({ ...form, disposal_doc_no: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">ประวัติการซ่อมแซม</label>
                    <input type="text" disabled value={`${selectedEq.repair_count || 0} ครั้ง`}
                      className="w-full border border-slate-200 bg-slate-50 rounded-xl p-2 text-slate-500" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">หมายเหตุการตัดจำหน่าย</label>
                    <input type="text" disabled={!isEditing} value={form.disposal_note} onChange={e => setForm({ ...form, disposal_note: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-slate-700 mb-1">หมายเหตุทั่วไป</label>
                    <input type="text" disabled={!isEditing} value={form.remark} onChange={e => setForm({ ...form, remark: e.target.value })}
                      className="w-full border border-slate-300 rounded-xl p-2" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setSelectedEq(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ปิดหน้าต่าง
                </button>
                {isEditing && (
                  <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer">
                    ✓ บันทึกรายละเอียดการซื้อ
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal เพิ่มปีงบประมาณใหม่ */}
      {fyModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">📅 เพิ่มปีงบประมาณใหม่</h3>
                <p className="text-[11px] text-sky-300 mt-0.5">สร้างกลุ่มปีงบประมาณสำหรับบันทึกและจัดหมวดหมู่ครุภัณฑ์</p>
              </div>
              <button onClick={() => setFyModalOpen(false)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleAddFiscalYear} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">ปีงบประมาณ (พ.ศ.) <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="เช่น 2571, 2572..."
                  value={newFyInput}
                  onChange={e => setNewFyInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-[#002D62] outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-800 mb-1">รายละเอียด / หมายเหตุปีงบประมาณ</label>
                <input
                  type="text"
                  placeholder="เช่น งบประมาณประจำปี พ.ศ. 2571"
                  value={newFyNote}
                  onChange={e => setNewFyNote(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setFyModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ บันทึกปีงบประมาณ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 5h. หน้าซ่อมบำรุงครุภัณฑ์ (REPAIRS & MAINTENANCE PAGE)
// =========================================================================
function RepairsPage({ equipments = [], repairs = [], fetchAllData, currentUser }) {
  const isAdmin = currentUser?.role === 'admin';
  const isStaff = currentUser?.role === 'staff';
  const canResolve = isAdmin || isStaff; // พัสดุและแอดมินเป็นผู้อนุมัติ/ปิดงานซ่อม
  const canReport = true; // ทุกสิทธิ์สามารถแจ้งซ่อมครุภัณฑ์ได้
  const [activeTab, setActiveTab] = useState('records'); // 'records' | 'select'
  const [statusFilter, setStatusFilter] = useState('ทั้งหมด');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal แจ้งซ่อม
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [modalEqSearch, setModalEqSearch] = useState('');
  const [showEqDropdown, setShowEqDropdown] = useState(false);
  const [reportForm, setReportForm] = useState({ equipment_id: '', issue_detail: '' });

  // Modal ปิดงานซ่อม
  const [resolveModalRep, setResolveModalRep] = useState(null);
  const [repairCost, setRepairCost] = useState('0');

  const inProgressRepairs = repairs.filter(r => r.status === 'กำลังซ่อม');
  const completedRepairs = repairs.filter(r => r.status === 'ซ่อมเสร็จสิ้น');
  const totalRepairCost = repairs.reduce((sum, r) => sum + (parseFloat(r.cost) || 0), 0);

  const availableForRepair = equipments.filter(e => e.status !== 'จำหน่ายแล้ว' && e.status !== 'ส่งซ่อม');

  const openReportModal = (eq = null) => {
    const target = eq || availableForRepair[0] || null;
    setReportForm({
      equipment_id: target ? target.id : '',
      issue_detail: ''
    });
    setModalEqSearch(target ? `[${getAssetCode(target)}] ${target.name} (${getAssetDepartment(target)})` : '');
    setShowEqDropdown(false);
    setReportModalOpen(true);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportForm.equipment_id) {
      alert('กรุณาเลือกครุภัณฑ์ที่ต้องการแจ้งซ่อม');
      return;
    }
    if (!reportForm.issue_detail.trim()) {
      alert('กรุณาระบุอาการเสียหรือรายละเอียดปัญหา');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/maintenance', {
        equipment_id: reportForm.equipment_id,
        issue_detail: reportForm.issue_detail.trim(),
        reporter_name: currentUser?.full_name || currentUser?.username || 'ผู้ใช้งานทั่วไป'
      });
      setReportModalOpen(false);
      await fetchAllData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการบันทึกการแจ้งซ่อม');
    }
  };

  const openResolveModal = (rep) => {
    setResolveModalRep(rep);
    setRepairCost(String(rep.cost || 0));
  };

  const handleSubmitResolve = async (e) => {
    e.preventDefault();
    if (!resolveModalRep) return;
    try {
      await axios.put(`http://localhost:5000/api/maintenance/resolve/${resolveModalRep.id}`, {
        equipment_id: resolveModalRep.equipment_id,
        cost: parseFloat(repairCost) || 0,
        resolved_by: currentUser?.full_name || currentUser?.username || 'เจ้าหน้าที่ผู้ปิดงาน'
      });
      setResolveModalRep(null);
      await fetchAllData();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการปิดงานซ่อม');
    }
  };

  const filteredRepairs = repairs.filter(r => {
    const matchStatus = statusFilter === 'ทั้งหมด' || r.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      (r.equipment_name || '').toLowerCase().includes(q) ||
      (r.equipment_code || '').toLowerCase().includes(q) ||
      (r.issue_detail || '').toLowerCase().includes(q) ||
      (r.equipment_department || '').toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const filteredCandidates = availableForRepair.filter(eq => {
    const q = searchTerm.trim().toLowerCase();
    return (
      !q ||
      (eq.name || '').toLowerCase().includes(q) ||
      getAssetCode(eq).toLowerCase().includes(q) ||
      getAssetDepartment(eq).toLowerCase().includes(q) ||
      (eq.location || '').toLowerCase().includes(q)
    );
  });

  const filteredModalEquipments = availableForRepair.filter(eq => {
    const q = modalEqSearch.trim().toLowerCase();
    if (!q) return true;
    const label = `[${getAssetCode(eq)}] ${eq.name} (${getAssetDepartment(eq)})`.toLowerCase();
    if (label === q) return true;
    return (
      getAssetCode(eq).toLowerCase().includes(q) ||
      (eq.name || '').toLowerCase().includes(q) ||
      getAssetDepartment(eq).toLowerCase().includes(q) ||
      (eq.serial_no || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">ซ่อมบำรุงครุภัณฑ์</h1>
          <p className="text-xs text-slate-500 mt-0.5">บันทึกการแจ้งซ่อม ติดตามสถานะการซ่อม และบันทึกค่าใช้จ่ายในการซ่อมบำรุง</p>
        </div>
        {canReport && (
          <button
            onClick={() => openReportModal(null)}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2 px-4 rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>+ ส่งแจ้งซ่อมครุภัณฑ์</span>
          </button>
        )}
      </div>

      {/* Unified Summary & Filter Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-3.5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => { setActiveTab('records'); setStatusFilter('ทั้งหมด'); }}
              className={`px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                activeTab === 'records' && statusFilter === 'ทั้งหมด'
                  ? 'bg-[#002D62] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              ทั้งหมด <span className="tabular-nums ml-1">{repairs.length}</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('records'); setStatusFilter('กำลังซ่อม'); }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                activeTab === 'records' && statusFilter === 'กำลังซ่อม'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-50 text-amber-800 border border-amber-200/80 hover:bg-amber-100'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'records' && statusFilter === 'กำลังซ่อม' ? 'bg-white' : 'bg-amber-500'}`} />
              กำลังซ่อม <span className="tabular-nums">{inProgressRepairs.length}</span>
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('records'); setStatusFilter('ซ่อมเสร็จสิ้น'); }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition cursor-pointer ${
                activeTab === 'records' && statusFilter === 'ซ่อมเสร็จสิ้น'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-100'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeTab === 'records' && statusFilter === 'ซ่อมเสร็จสิ้น' ? 'bg-white' : 'bg-emerald-500'}`} />
              ซ่อมเสร็จสิ้น <span className="tabular-nums">{completedRepairs.length}</span>
            </button>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-baseline gap-1.5">
            <span className="text-slate-500">ค่าซ่อมรวม:</span>
            <span className="text-sm font-extrabold text-[#005691] tabular-nums">
              ฿{totalRepairCost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <input
            type="text"
            placeholder={activeTab === 'records' ? 'ค้นหารหัส, ชื่อครุภัณฑ์, อาการเสีย...' : 'ค้นหาครุภัณฑ์ที่ต้องการแจ้งซ่อม...'}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 pl-8 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-[#005691]/30 focus:border-[#005691]"
          />
          <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">🔍</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex gap-8 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('records')}
          className={`pb-2.5 transition cursor-pointer ${
            activeTab === 'records' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          รายการแจ้งซ่อม & ประวัติ ({repairs.length})
        </button>
        {canReport && (
          <button
            onClick={() => setActiveTab('select')}
            className={`pb-2.5 transition cursor-pointer ${
              activeTab === 'select' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            เลือกครุภัณฑ์เพื่อแจ้งซ่อม ({availableForRepair.length})
          </button>
        )}
      </div>

      {/* TAB 1: รายการแจ้งซ่อมและประวัติ */}
      {activeTab === 'records' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-auto max-h-[64vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-3 py-2.5 text-center w-10 whitespace-nowrap">ลำดับ</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">รหัสครุภัณฑ์</th>
                  <th className="px-3 py-2.5 text-left">ชื่อครุภัณฑ์ / หน่วยงาน</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">อาการเสีย / รายละเอียด</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">วันที่แจ้ง / เสร็จ</th>
                  <th className="px-3 py-2.5 text-left whitespace-nowrap">สถานะ</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">ค่าซ่อม</th>
                  <th className="px-3 py-2.5 text-center whitespace-nowrap">ดำเนินการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredRepairs.map((rep, idx) => (
                  <tr key={rep.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-3 py-2.5 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-3 py-2.5 font-mono font-bold text-[#005691] whitespace-nowrap">
                      {rep.equipment_code || `#${rep.equipment_id}`}
                    </td>
                    <td className="px-3 py-2.5 max-w-[200px]">
                      <div className="font-semibold text-slate-800">{rep.equipment_name}</div>
                      <div className="text-[11px] text-slate-400 truncate" title={`${rep.equipment_department || '-'}${rep.equipment_location ? ` • ${rep.equipment_location}` : ''}`}>
                        {rep.equipment_department || '-'}{rep.equipment_location ? ` • ${rep.equipment_location}` : ''}
                      </div>
                      {rep.reporter_name && (
                        <div className="text-[10px] text-sky-700 font-medium mt-0.5 truncate">
                          แจ้งโดย: {rep.reporter_name}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700 max-w-[190px]">{rep.issue_detail || '-'}</td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap tabular-nums text-[11px]">
                      <div>แจ้ง: {rep.reported_date ? new Date(rep.reported_date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}</div>
                      <div className="text-slate-400">เสร็จ: {rep.resolved_date ? new Date(rep.resolved_date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}</div>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                        rep.status === 'ซ่อมเสร็จสิ้น'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${rep.status === 'ซ่อมเสร็จสิ้น' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <span>{rep.status}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                      {(parseFloat(rep.cost) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                    </td>
                    <td className="px-3 py-2.5 text-center whitespace-nowrap">
                      {rep.status === 'กำลังซ่อม' && canResolve ? (
                        <button
                          onClick={() => openResolveModal(rep)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-2.5 py-1.5 rounded-lg text-[11px] transition cursor-pointer whitespace-nowrap"
                        >
                          ปิดงานซ่อม
                        </button>
                      ) : rep.status === 'กำลังซ่อม' ? (
                        <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-medium whitespace-nowrap">รอดำเนินการ</span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">เรียบร้อย</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredRepairs.length === 0 && (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-slate-400">
                      {repairs.length === 0
                        ? 'ไม่พบรายการแจ้งซ่อม — กดปุ่ม "+ ส่งแจ้งซ่อมครุภัณฑ์" ด้านบนเพื่อบันทึกรายการใหม่'
                        : 'ไม่พบรายการที่ตรงกับตัวกรองหรือคำค้นหา'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: เลือกครุภัณฑ์เพื่อแจ้งซ่อม */}
      {activeTab === 'select' && canReport && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50/60 border-b border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>แสดงครุภัณฑ์ที่พร้อมสำหรับส่งแจ้งซ่อม</span>
            <span className="font-semibold tabular-nums">{filteredCandidates.length} รายการ</span>
          </div>

          <div className="overflow-auto max-h-[62vh]">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 uppercase font-bold text-[11px] tracking-wider shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-4 py-3 text-center w-12">ลำดับ</th>
                  <th className="px-4 py-3 text-left w-28">รหัส</th>
                  <th className="px-4 py-3 text-left">ชื่อครุภัณฑ์</th>
                  <th className="px-4 py-3 text-left">หน่วยงาน / สถานที่</th>
                  <th className="px-4 py-3 text-center w-24">ประวัติซ่อม</th>
                  <th className="px-4 py-3 text-left w-28">สถานะปัจจุบัน</th>
                  <th className="px-4 py-3 text-center w-28">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filteredCandidates.map((eq, idx) => (
                  <tr key={eq.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-4 py-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#005691] whitespace-nowrap">{getAssetCode(eq)}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{eq.name}</div>
                      <div className="text-[11px] text-slate-400">{eq.brand || '-'} • {eq.category}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{getAssetDepartment(eq)}</div>
                      <div className="text-[11px] text-slate-400">{eq.location || '-'}</div>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        (eq.repair_count || 0) > 0
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-slate-50 text-slate-500 border border-slate-200'
                      }`}>
                        {eq.repair_count || 0} ครั้ง
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        eq.status === 'พร้อมใช้งาน'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : eq.status === 'กำลังถูกยืม'
                          ? 'bg-sky-50 text-sky-700 border border-sky-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}>
                        {eq.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => openReportModal(eq)}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold px-3 py-1.5 rounded-lg text-[11px] transition cursor-pointer whitespace-nowrap"
                      >
                        แจ้งซ่อม
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredCandidates.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-slate-400">ไม่พบครุภัณฑ์ที่สามารถแจ้งซ่อมได้</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal แจ้งซ่อมครุภัณฑ์ */}
      {reportModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">🔧 บันทึกการแจ้งซ่อมครุภัณฑ์</h3>
                <p className="text-[11px] text-sky-300 mt-0.5">ระบุครุภัณฑ์และอาการเสียเพื่อส่งซ่อมบำรุง</p>
              </div>
              <button onClick={() => setReportModalOpen(false)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmitReport} className="p-6 space-y-4 text-xs">
              <div className="relative">
                <label className="block font-bold text-slate-800 mb-1">
                  เลือกครุภัณฑ์ที่ต้องการแจ้งซ่อม (พิมพ์ค้นหารหัส / ชื่อ / หน่วยงาน) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={modalEqSearch}
                    onFocus={() => setShowEqDropdown(true)}
                    onChange={e => {
                      setModalEqSearch(e.target.value);
                      setShowEqDropdown(true);
                    }}
                    placeholder="พิมพ์รหัสครุภัณฑ์ ชื่อครุภัณฑ์ หรือหน่วยงาน..."
                    className="w-full border border-slate-300 rounded-xl p-2.5 pr-16 bg-white font-semibold outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                  <div className="absolute right-2.5 top-2 flex items-center gap-1">
                    {modalEqSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          setModalEqSearch('');
                          setReportForm({ ...reportForm, equipment_id: '' });
                          setShowEqDropdown(true);
                        }}
                        className="text-slate-400 hover:text-slate-600 px-1.5 py-0.5 rounded text-xs cursor-pointer"
                      >
                        ✕
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowEqDropdown(!showEqDropdown)}
                      className="text-slate-500 hover:text-slate-800 px-1 py-0.5 text-xs cursor-pointer"
                    >
                      ▾
                    </button>
                  </div>
                </div>

                {showEqDropdown && (
                  <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {filteredModalEquipments.map(eq => {
                      const isSelected = String(reportForm.equipment_id) === String(eq.id);
                      return (
                        <div
                          key={eq.id}
                          onClick={() => {
                            setReportForm({ ...reportForm, equipment_id: eq.id });
                            setModalEqSearch(`[${getAssetCode(eq)}] ${eq.name} (${getAssetDepartment(eq)})`);
                            setShowEqDropdown(false);
                          }}
                          className={`px-3.5 py-2.5 cursor-pointer transition flex items-center justify-between gap-2 ${
                            isSelected ? 'bg-sky-50 text-[#005691] font-bold' : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="truncate">
                            <span className="font-mono font-bold text-[#005691] mr-2">[{getAssetCode(eq)}]</span>
                            <span className="font-semibold">{eq.name}</span>
                            <span className="text-slate-400 text-[11px] ml-1.5">({getAssetDepartment(eq)})</span>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 shrink-0">
                            {eq.status}
                          </span>
                        </div>
                      );
                    })}
                    {filteredModalEquipments.length === 0 && (
                      <div className="px-4 py-3 text-center text-slate-400">ไม่พบครุภัณฑ์ที่ตรงกับคำค้นหา</div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">ผู้ส่งแจ้งซ่อม</label>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-700 flex items-center justify-between text-xs">
                  <span className="font-semibold">👤 {currentUser?.full_name || currentUser?.username || 'ผู้ใช้งานทั่วไป'}</span>
                  <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                    {ROLE_DEFINITIONS[currentUser?.role]?.shortLabel || 'ผู้ใช้งาน'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">อาการเสีย / รายละเอียดปัญหา <span className="text-red-500">*</span></label>
                <textarea
                  rows={3}
                  required
                  placeholder="เช่น เปิดไม่ติด, หน้าจอกระพริบ, แอร์ไม่เย็นมีน้ำหยด, หัวพิมพ์อุดตัน..."
                  value={reportForm.issue_detail}
                  onChange={e => setReportForm({ ...reportForm, issue_detail: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setReportModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ บันทึกการแจ้งซ่อม
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal ปิดงานซ่อมและบันทึกค่าใช้จ่าย */}
      {resolveModalRep && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
              <div>
                <h3 className="font-extrabold text-base">✓ ปิดงานซ่อมบำรุง</h3>
                <p className="text-[11px] text-sky-300 mt-0.5">
                  [{resolveModalRep.equipment_code || `#${resolveModalRep.equipment_id}`}] {resolveModalRep.equipment_name}
                </p>
              </div>
              <button onClick={() => setResolveModalRep(null)} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleSubmitResolve} className="p-6 space-y-4 text-xs">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="text-[11px] font-bold text-slate-400">อาการที่แจ้งซ่อม</div>
                <div className="text-slate-700 font-medium">{resolveModalRep.issue_detail || '-'}</div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">ค่าใช้จ่ายในการซ่อมจริง (บาท)</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={repairCost}
                  onChange={e => setRepairCost(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-[#002D62] outline-none focus:ring-2 focus:ring-[#005691]"
                />
                <p className="text-[11px] text-slate-400 mt-1">หากซ่อมเองหรืออยู่ในประกัน ให้ใส่ 0 — หลังบันทึกสถานะครุภัณฑ์จะกลับเป็น "พร้อมใช้งาน"</p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setResolveModalRep(null)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md cursor-pointer">
                  ✓ ยืนยันปิดงานซ่อม
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 6. หน้าภาพรวมระบบ (DASHBOARD) - ครอบคลุมสถิติ 100%, กราฟ, แจ้งเตือนเชิงรุก
// =========================================================================
function Dashboard({ equipments = [], logs = [], repairs = [], disposals = [], currentUser }) {
  // แยกครุภัณฑ์ที่ยังอยู่ในความรับผิดชอบ (Active) และรายการที่จำหน่ายแล้ว (Disposed)
  const activeEquipments = equipments.filter(e => e.status !== 'จำหน่ายแล้ว');
  const disposedEquipments = equipments.filter(e => e.status === 'จำหน่ายแล้ว');

  // ยอดสถานะครุภัณฑ์ในระบบ (บวกกันได้ 100% ตรงเป๊ะ)
  const totalActive = activeEquipments.length;
  const available = activeEquipments.filter(eq => eq.status === 'พร้อมใช้งาน').length;
  const borrowed = activeEquipments.filter(eq => eq.status === 'กำลังถูกยืม').length;
  const repairing = activeEquipments.filter(eq => eq.status === 'ส่งซ่อม').length;
  const pendingDisposal = activeEquipments.filter(eq => eq.status === 'รอจำหน่าย').length;
  const missing = activeEquipments.filter(eq => eq.status === 'สูญหาย').length;
  const disposedCount = disposedEquipments.length;

  // มูลค่ารวม (บาท)
  const activeTotalValue = activeEquipments.reduce((sum, e) => sum + getAssetPrice(e), 0);
  const currentFiscalYear = '2570';
  const currentFyEquipments = activeEquipments.filter(e => String(e.fiscal_year || '2570') === currentFiscalYear);
  const currentFyValue = currentFyEquipments.reduce((sum, e) => sum + getAssetPrice(e), 0);
  const disposedTotalValue = disposedEquipments.reduce((sum, e) => sum + getAssetPrice(e), 0);

  // การแจ้งเตือนเชิงรุก (Alerts & Action Required)
  const now = new Date();

  // 1. ครุภัณฑ์ใกล้หมดประกัน / หมดอายุการใช้งาน (ภายใน 60 วัน)
  const expiringWarranties = activeEquipments.filter(eq => {
    if (!eq.warranty_end_date) return false;
    const wDate = new Date(eq.warranty_end_date);
    const diffDays = Math.ceil((wDate - now) / (1000 * 60 * 60 * 24));
    return diffDays >= -30 && diffDays <= 60;
  });

  // 2. รายการยืมเกินกำหนดส่งคืน (Overdue)
  const overdueBorrows = logs.filter(l => {
    if (l.status === 'คืนแล้ว') return false;
    if (l.return_date) return new Date(l.return_date) < now;
    if (l.borrow_date) {
      const bDate = new Date(l.borrow_date);
      const diffDays = Math.ceil((now - bDate) / (1000 * 60 * 60 * 24));
      return diffDays > 7;
    }
    return false;
  });

  // 3. รายการรออนุมัติจำหน่าย / รอตรวจรับ
  const pendingApprovals = disposals.filter(d => d.disposal_status === 'รอจำหน่าย');

  // สถิติแยกตามหมวดหมู่ (สำหรับกราฟหมวดหมู่)
  const categoryStatsMap = {};
  activeEquipments.forEach(eq => {
    const cat = eq.category || 'อื่นๆ';
    if (!categoryStatsMap[cat]) {
      categoryStatsMap[cat] = { count: 0, totalValue: 0 };
    }
    categoryStatsMap[cat].count += 1;
    categoryStatsMap[cat].totalValue += getAssetPrice(eq);
  });
  const categoryStats = Object.entries(categoryStatsMap)
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.count - a.count);

  // สถิติแยกตามส่วนงาน (สำหรับกราฟส่วนงาน)
  const deptStatsMap = {};
  activeEquipments.forEach(eq => {
    const dept = getAssetDepartment(eq) || 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลงฯ';
    if (!deptStatsMap[dept]) {
      deptStatsMap[dept] = 0;
    }
    deptStatsMap[dept] += 1;
  });
  const deptStats = Object.entries(deptStatsMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  // สีสำหรับหมวดหมู่
  const categoryColors = [
    { bar: 'bg-[#005691]', text: 'text-[#005691]', bgLight: 'bg-sky-50' },
    { bar: 'bg-emerald-600', text: 'text-emerald-700', bgLight: 'bg-emerald-50' },
    { bar: 'bg-amber-500', text: 'text-amber-700', bgLight: 'bg-amber-50' },
    { bar: 'bg-indigo-600', text: 'text-indigo-700', bgLight: 'bg-indigo-50' },
    { bar: 'bg-rose-500', text: 'text-rose-700', bgLight: 'bg-rose-50' },
    { bar: 'bg-teal-500', text: 'text-teal-700', bgLight: 'bg-teal-50' },
  ];

  return (
    <div className="p-5 md:p-6 space-y-5 max-w-[1440px] mx-auto">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#002D62] tracking-tight">ภาพรวมครุภัณฑ์</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร • ปีงบประมาณ {currentFiscalYear}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap text-xs">
          <Link to="/manage" className="bg-[#005691] hover:bg-[#003B71] text-white font-semibold px-3.5 py-2 rounded-lg transition">
            เปิดทะเบียนครุภัณฑ์
          </Link>
          <Link to="/transfer" className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold px-3.5 py-2 rounded-lg transition">
            บันทึกยืม-คืน / โอนย้าย
          </Link>
          {currentUser?.role !== 'viewer' && (
            <Link to="/tags" className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold px-3.5 py-2 rounded-lg transition">
              พิมพ์ป้ายรหัส
            </Link>
          )}
        </div>
      </div>

      {/* Primary Summary Panel (แทนที่การ์ด 3 ใบ + การ์ด 5 ใบแบบเดิม) */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 md:p-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-100">
          {/* Primary Metric: Active Assets */}
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              ครุภัณฑ์ในความรับผิดชอบ (ไม่รวมจำหน่ายแล้ว)
            </div>
            <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 mt-1">
              <span className="text-3xl font-extrabold text-[#002D62] tabular-nums tracking-tight">
                {totalActive} <span className="text-sm font-semibold text-slate-500">รายการ</span>
              </span>
              <span className="text-sm font-bold text-slate-700 tabular-nums">
                มูลค่าคงเหลือรวม ฿{activeTotalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Secondary Financial Context */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <div>
              <div className="text-[11px] text-slate-400">จัดซื้อปีงบ {currentFiscalYear}</div>
              <div className="font-bold text-slate-800 tabular-nums mt-0.5">
                {currentFyEquipments.length} รายการ (฿{currentFyValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })})
              </div>
            </div>
            <div className="h-7 w-px bg-slate-200 hidden sm:block" />
            <div>
              <div className="text-[11px] text-slate-400">จำหน่ายออกสะสม</div>
              <div className="font-bold text-slate-600 tabular-nums mt-0.5">
                {disposedCount} รายการ (฿{disposedTotalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })})
              </div>
            </div>
          </div>
        </div>

        {/* 100% Stacked Status Bar + Inline Breakdown */}
        <div className="pt-4 space-y-2.5">
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
            {available > 0 && (
              <div style={{ width: `${(available / totalActive) * 100}%` }} className="bg-emerald-500" title={`พร้อมใช้งาน: ${available}`} />
            )}
            {borrowed > 0 && (
              <div style={{ width: `${(borrowed / totalActive) * 100}%` }} className="bg-sky-500" title={`กำลังถูกยืม: ${borrowed}`} />
            )}
            {repairing > 0 && (
              <div style={{ width: `${(repairing / totalActive) * 100}%` }} className="bg-amber-500" title={`ส่งซ่อม: ${repairing}`} />
            )}
            {pendingDisposal > 0 && (
              <div style={{ width: `${(pendingDisposal / totalActive) * 100}%` }} className="bg-slate-500" title={`รอจำหน่าย: ${pendingDisposal}`} />
            )}
            {missing > 0 && (
              <div style={{ width: `${(missing / totalActive) * 100}%` }} className="bg-rose-600" title={`สูญหาย: ${missing}`} />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                พร้อมใช้งาน <strong className="tabular-nums text-slate-900">{available}</strong>
                <span className="text-slate-400 text-[11px]">({totalActive > 0 ? ((available / totalActive) * 100).toFixed(0) : 0}%)</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2 h-2 rounded-full bg-sky-500" />
                กำลังถูกยืม <strong className="tabular-nums text-slate-900">{borrowed}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                ส่งซ่อม <strong className="tabular-nums text-slate-900">{repairing}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2 h-2 rounded-full bg-slate-500" />
                รอจำหน่าย <strong className="tabular-nums text-slate-900">{pendingDisposal}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                สูญหาย <strong className={`tabular-nums ${missing > 0 ? 'text-rose-700' : 'text-slate-900'}`}>{missing}</strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-400 tabular-nums">
              รวมสถานะใช้งานอยู่ {available + borrowed + repairing + pendingDisposal + missing} / {totalActive} รายการ (100%)
            </span>
          </div>
        </div>
      </div>

      {/* Main Asymmetric Workspace: Left 7 cols (Action Queue + Activity) | Right 5 cols (Analytics) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: Actionable Operations */}
        <div className="lg:col-span-7 space-y-5">
          {/* Action Queue (แสดงรายการที่ต้องจัดการเรียงตามความเร่งด่วน) */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wide">รายการที่ต้องดำเนินการ</h2>
                {(overdueBorrows.length + pendingApprovals.length + expiringWarranties.length) > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 tabular-nums">
                    {overdueBorrows.length + pendingApprovals.length + expiringWarranties.length}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400">เรียงตามความเร่งด่วน</span>
            </div>

            {(overdueBorrows.length + pendingApprovals.length + expiringWarranties.length) === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-400">
                ไม่มีรายการค้างดำเนินการเร่งด่วนในขณะนี้
              </div>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {overdueBorrows.slice(0, 4).map(l => (
                  <Link
                    key={`overdue-${l.id}`}
                    to="/transfer"
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                          เกินกำหนดคืน
                        </span>
                        <span className="font-bold text-slate-800 truncate">
                          <span className="font-mono text-[#005691] mr-1">[{l.equipment_code || 'ITs'}]</span>
                          {l.equipment_name}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        ผู้ยืม: {l.borrower_name}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#005691] shrink-0">ติดตามคืน →</span>
                  </Link>
                ))}

                {pendingApprovals.slice(0, 4).map(d => (
                  <Link
                    key={`disp-${d.id}`}
                    to="/disposal"
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                          รออนุมัติจำหน่าย
                        </span>
                        <span className="font-bold text-slate-800 truncate">{d.equipment_name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        เอกสาร: {d.doc_no || '-'} • {d.disposal_method}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#005691] shrink-0">ตรวจสอบ →</span>
                  </Link>
                ))}

                {expiringWarranties.slice(0, 4).map(eq => (
                  <Link
                    key={`war-${eq.id}`}
                    to="/manage"
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                          ใกล้หมดประกัน
                        </span>
                        <span className="font-bold text-slate-800 truncate">
                          <span className="font-mono text-[#005691] mr-1">[{getAssetCode(eq)}]</span>
                          {eq.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        วันสิ้นสุดประกัน: {new Date(eq.warranty_end_date).toLocaleDateString('th-TH')}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#005691] shrink-0">ดูข้อมูล →</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Borrow / Return */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wide">การยืม-คืนล่าสุด</h2>
              <Link to="/transfer" className="text-[11px] font-semibold text-[#005691] hover:underline">
                จัดการทั้งหมด →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {logs.slice(0, 5).map(log => {
                const eq = equipments.find(e => e.id === log.equipment_id);
                const code = log.equipment_code || (eq ? getAssetCode(eq) : 'KYL-IT');
                const borrowDateStr = log.borrow_date ? new Date(log.borrow_date).toLocaleDateString('th-TH') : '-';
                return (
                  <Link
                    key={log.id}
                    to="/transfer"
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-800 group-hover:text-[#005691] truncate">
                        <span className="font-mono font-bold text-[#005691] mr-1.5">[{code}]</span>
                        {log.equipment_name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {log.borrower_name} <span className="text-slate-400">• ยืมเมื่อ {borrowDateStr}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      log.status === 'คืนแล้ว'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {log.status}
                    </span>
                  </Link>
                );
              })}
              {logs.length === 0 && <p className="text-slate-400 py-5 text-center text-xs">ยังไม่มีประวัติการยืม-คืน</p>}
            </div>
          </div>

          {/* Recent Repairs */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
              <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wide">รายการแจ้งซ่อมล่าสุด</h2>
              <Link to="/repairs" className="text-[11px] font-semibold text-[#005691] hover:underline">
                จัดการทั้งหมด →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {repairs.slice(0, 5).map(rep => {
                const eq = equipments.find(e => e.id === rep.equipment_id);
                const code = rep.equipment_code || (eq ? getAssetCode(eq) : 'KYL-IT');
                const repairDate = rep.reported_date || rep.created_at;
                const repairDateStr = repairDate ? new Date(repairDate).toLocaleDateString('th-TH') : '-';
                return (
                  <Link
                    key={rep.id}
                    to="/repairs"
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-slate-800 group-hover:text-[#005691] truncate">
                        <span className="font-mono font-bold text-[#005691] mr-1.5">[{code}]</span>
                        {rep.equipment_name}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {rep.issue_detail || 'รอตรวจสอบ'} <span className="text-slate-400">• แจ้งเมื่อ {repairDateStr}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                      rep.status === 'ซ่อมเสร็จสิ้น'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {rep.status}
                    </span>
                  </Link>
                );
              })}
              {repairs.length === 0 && <p className="text-slate-400 py-5 text-center text-xs">ยังไม่มีรายการแจ้งซ่อม</p>}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Reference Distribution */}
        <div className="lg:col-span-5 space-y-5">
          {/* Category Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wide">สัดส่วนตามหมวดหมู่</h2>
              <Link to="/categories" className="text-[11px] font-semibold text-[#005691] hover:underline">
                ดูหมวดหมู่ →
              </Link>
            </div>

            <div className="w-full h-2 rounded-full overflow-hidden flex bg-slate-100 my-3.5">
              {categoryStats.map((cat, idx) => {
                const pct = totalActive > 0 ? (cat.count / totalActive) * 100 : 0;
                const col = categoryColors[idx % categoryColors.length];
                return (
                  <div
                    key={cat.name}
                    style={{ width: `${pct}%` }}
                    className={col.bar}
                    title={`${cat.name}: ${cat.count} ชิ้น (${pct.toFixed(1)}%)`}
                  />
                );
              })}
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {categoryStats.map((cat, idx) => {
                const pct = totalActive > 0 ? ((cat.count / totalActive) * 100).toFixed(0) : 0;
                const col = categoryColors[idx % categoryColors.length];
                return (
                  <div key={cat.name} className="py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-xs ${col.bar} shrink-0`} />
                      <span className="font-medium text-slate-700 truncate">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 tabular-nums text-right">
                      <span className="font-bold text-slate-800">{cat.count} <span className="font-normal text-slate-400 text-[10px]">({pct}%)</span></span>
                      <span className="text-[11px] text-slate-500 min-w-[92px]">฿{cat.totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Department Distribution */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-3">
              <h2 className="font-bold text-slate-800 text-xs uppercase tracking-wide">การกระจายตามส่วนงาน</h2>
              <Link to="/departments" className="text-[11px] font-semibold text-[#005691] hover:underline">
                ดูส่วนงาน →
              </Link>
            </div>

            <div className="space-y-3 text-xs">
              {deptStats.slice(0, 6).map((dept) => {
                const pct = totalActive > 0 ? (dept.count / totalActive) * 100 : 0;
                return (
                  <div key={dept.name} className="space-y-1">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-medium text-slate-700 truncate">{dept.name}</span>
                      <span className="font-bold text-slate-800 tabular-nums shrink-0">
                        {dept.count} <span className="font-normal text-slate-400 text-[10px]">({pct.toFixed(0)}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-[#005691] h-full rounded-full"
                        style={{ width: `${Math.min(100, Math.max(6, pct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 6. หน้าศูนย์ป้ายรหัส & บาร์โค้ด (TAG GALLERY & BATCH PRINT)
// =========================================================================
function AssetTagsPage({ equipments, onOpenSingleTag, onOpenBatchPrint }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [tagSize, setTagSize] = useState('standard');

  const filtered = equipments.filter(eq => 
    eq.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    getAssetCode(eq).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedEquipments = equipments.filter(e => selectedIds.includes(e.id));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002D62] font-heading">🏷️ ศูนย์ป้ายรหัส QR Code และบาร์โค้ด</h1>
        </div>
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <button 
              onClick={() => onOpenBatchPrint(selectedEquipments, tagSize)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition cursor-pointer"
            >
              🖨️ พิมพ์ป้ายที่เลือก ({selectedIds.length})
            </button>
          )}
          <button 
            onClick={() => onOpenBatchPrint(filtered, tagSize)}
            className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition cursor-pointer"
          >
            🖨️ พิมพ์ป้ายทั้งหมด ({filtered.length})
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div>
          <label className="block text-slate-500 font-semibold mb-1">ค้นหาครุภัณฑ์</label>
          <input 
            type="text" placeholder="พิมพ์ชื่อหรือรหัส..." 
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:ring-2 focus:ring-[#005691]"
          />
        </div>
        <div>
          <label className="block text-slate-500 font-semibold mb-1">ขนาดป้ายสำหรับพิมพ์</label>
          <select 
            value={tagSize} onChange={e => setTagSize(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs outline-none cursor-pointer"
          >
            <option value="standard">ขนาด 5.4 × 4.3 ซม. (54 × 43 มม.)</option>
            <option value="compact">ขนาดกะทัดรัด 4.8 × 3.8 ซม. (48 × 38 มม.)</option>
          </select>
        </div>
      </div>

      {/* Grid Gallery */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map(eq => (
          <div key={eq.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div className="py-2 flex justify-center">
              <AssetTag equipment={eq} size={tagSize} />
            </div>
            <div className="pt-3 border-t border-slate-100 flex gap-2">
              <button 
                onClick={() => onOpenSingleTag(eq)}
                className="flex-1 bg-sky-50 hover:bg-sky-100 text-[#005691] font-bold text-xs py-2 rounded-xl border border-sky-200 transition cursor-pointer"
              >
                🖨️ สั่งพิมพ์ป้ายนี้
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// =========================================================================
// 7. หน้าจัดการผู้ใช้ & สิทธิ์ + รายงานสรุป (USER MANAGEMENT & REPORTS)
// =========================================================================
function UserManagement({ currentUser, equipments = [] }) {
  const { showConfirm } = useConfirm();
  const [activeTab, setActiveTab] = useState('reports'); // 'reports' | 'users' | 'audit'

  // ===== System Logs state =====
  const toLocalDateInput = (d) => {
    const dt = new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const shiftDateStr = (dateStr, deltaDays) => {
    const [y, m, d] = String(dateStr).split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
    return toLocalDateInput(dt);
  };
  const todayStr = toLocalDateInput(new Date());

  const [allAuditLogs, setAllAuditLogs] = useState([]);
  const [loadingAllLogs, setLoadingAllLogs] = useState(false);
  const [auditSearch, setAuditSearch] = useState('');
  const [datePreset, setDatePreset] = useState('30d');
  const [logStartDate, setLogStartDate] = useState(() => shiftDateStr(todayStr, -29));
  const [logEndDate, setLogEndDate] = useState(() => todayStr);
  const [logStartTime, setLogStartTime] = useState('00:00');
  const [logEndTime, setLogEndTime] = useState('24:00');
  const [logCategoryFilter, setLogCategoryFilter] = useState('all');

  const applyDatePreset = (preset) => {
    const curToday = toLocalDateInput(new Date());
    setDatePreset(preset);
    if (preset === 'today') {
      setLogStartDate(curToday);
      setLogEndDate(curToday);
    } else if (preset === 'yesterday') {
      const yest = shiftDateStr(curToday, -1);
      setLogStartDate(yest);
      setLogEndDate(yest);
    } else if (preset === '7d') {
      setLogStartDate(shiftDateStr(curToday, -6));
      setLogEndDate(curToday);
    } else if (preset === '30d') {
      setLogStartDate(shiftDateStr(curToday, -29));
      setLogEndDate(curToday);
    }
  };

  const shiftRangeWindow = (direction) => {
    const s = new Date(logStartDate);
    const e = new Date(logEndDate);
    const spanDays = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
    setDatePreset('custom');
    setLogStartDate(shiftDateStr(logStartDate, direction * spanDays));
    setLogEndDate(shiftDateStr(logEndDate, direction * spanDays));
  };

  const fetchAllAuditLogs = async () => {
    setLoadingAllLogs(true);
    try {
      const res = await axios.get('http://localhost:5000/api/system-logs', {
        params: { startDate: logStartDate, endDate: logEndDate }
      });
      setAllAuditLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Fetch system logs error:', err);
    } finally {
      setLoadingAllLogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'audit') {
      fetchAllAuditLogs();
    }
  }, [activeTab, logStartDate, logEndDate]);

  // ===== Users state =====
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ทั้งหมด');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [notification, setNotification] = useState('');

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    department: 'สำนักงานอธิการบดี ม.อ.',
    role: 'staff'
  });

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users');
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setFormData({ username: '', password: '', full_name: '', department: 'สำนักงานอธิการบดี ม.อ.', role: 'staff' });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setFormData({ username: user.username || '', password: '', full_name: user.full_name || '', department: user.department || 'สำนักงานอธิการบดี ม.อ.', role: user.role || 'staff' });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setLoading(true);
    try {
      if (editingUser) {
        await axios.put(`http://localhost:5000/api/users/${editingUser.id}`, formData);
        setNotification(`แก้ไขข้อมูลผู้ใช้ ${formData.username} สำเร็จ`);
      } else {
        if (!formData.password) {
          setFormError('กรุณากำหนดรหัสผ่าน');
          setLoading(false);
          return;
        }
        await axios.post('http://localhost:5000/api/users', formData);
        setNotification(`เพิ่มผู้ใช้ใหม่ ${formData.username} สำเร็จ`);
      }
      setIsModalOpen(false);
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    } finally {
      setLoading(false);
      setTimeout(() => setNotification(''), 3000);
    }
  };

  const handleDelete = (user) => {
    if (user.username === currentUser?.username) {
      alert('ไม่สามารถลบบัญชีที่กำลังล็อกอินอยู่ได้');
      return;
    }
    showConfirm({
      title: 'ยืนยันการลบผู้ใช้',
      message: `ยืนยันการลบผู้ใช้ "${user.username}" (${user.full_name || 'ผู้ใช้'}) ออกจากระบบ?`,
      confirmText: 'ลบผู้ใช้',
      cancelText: 'ยกเลิก',
      type: 'danger',
      onConfirm: async () => {
        try {
          await axios.delete(`http://localhost:5000/api/users/${user.id}`);
          setNotification(`ลบผู้ใช้ ${user.username} เรียบร้อย`);
          fetchUsers();
        } catch (err) {
          alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการลบ');
        }
      }
    });
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = (u.username || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'ทั้งหมด' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // ===== Reports calculations =====
  const [reportData, setReportData] = useState([]);
  const [reportEquipments, setReportEquipments] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/equipments').then(res => {
      setReportEquipments(Array.isArray(res.data) ? res.data : []);
    }).catch(() => {});
  }, []);

  const eqList = reportEquipments.length > 0 ? reportEquipments : equipments;

  const totalValue = eqList.reduce((s, e) => s + getAssetPrice(e), 0);
  const statusGroups = {
    'พร้อมใช้งาน': eqList.filter(e => e.status === 'พร้อมใช้งาน'),
    'กำลังถูกยืม': eqList.filter(e => e.status === 'กำลังถูกยืม'),
    'ส่งซ่อม': eqList.filter(e => e.status === 'ส่งซ่อม'),
    'รอจำหน่าย': eqList.filter(e => e.status === 'รอจำหน่าย'),
    'สูญหาย': eqList.filter(e => e.status === 'สูญหาย'),
    'จำหน่ายแล้ว': eqList.filter(e => e.status === 'จำหน่ายแล้ว'),
  };

  // จำนวน + มูลค่า แยกตามหมวดหมู่
  const byCategory = {};
  eqList.forEach(e => {
    const cat = e.category || 'ไม่ระบุ';
    if (!byCategory[cat]) byCategory[cat] = { count: 0, value: 0 };
    byCategory[cat].count++;
    byCategory[cat].value += getAssetPrice(e);
  });
  const categoryRows = Object.entries(byCategory).sort((a, b) => b[1].value - a[1].value);

  // จำนวน + มูลค่า แยกตามหน่วยงาน
  const byDept = {};
  eqList.forEach(e => {
    const dept = getAssetDepartment(e) || 'ไม่ระบุ';
    if (!byDept[dept]) byDept[dept] = { count: 0, value: 0 };
    byDept[dept].count++;
    byDept[dept].value += getAssetPrice(e);
  });
  const deptRows = Object.entries(byDept).sort((a, b) => b[1].value - a[1].value);

  // จำนวน + มูลค่า แยกตามปีงบประมาณ
  const byFiscal = {};
  eqList.forEach(e => {
    const fy = e.fiscal_year || 'ไม่ระบุ';
    if (!byFiscal[fy]) byFiscal[fy] = { count: 0, value: 0 };
    byFiscal[fy].count++;
    byFiscal[fy].value += getAssetPrice(e);
  });
  const fiscalRows = Object.entries(byFiscal).sort((a, b) => b[0].localeCompare(a[0]));

  const handlePrintReport = () => window.print();

  const handleExportReportCSV = () => {
    const rows = [
      ['รายงานสรุปครุภัณฑ์ มหาวิทยาลัยสงขลานครินทร์'],
      ['วันที่จัดทำ', new Date().toLocaleDateString('th-TH')],
      [],
      ['=== สรุปตามสถานะ ==='],
      ['สถานะ', 'จำนวน (รายการ)', 'สัดส่วน (%)'],
      ...Object.entries(statusGroups).map(([s, arr]) => [s, arr.length, eqList.length ? ((arr.length / eqList.length) * 100).toFixed(1) + '%' : '0%']),
      [],
      ['=== สรุปตามหมวดหมู่ ==='],
      ['หมวดหมู่', 'จำนวน (รายการ)', 'มูลค่ารวม (บาท)'],
      ...categoryRows.map(([cat, d]) => [cat, d.count, d.value.toFixed(2)]),
      [],
      ['=== สรุปตามหน่วยงาน ==='],
      ['หน่วยงาน', 'จำนวน (รายการ)', 'มูลค่ารวม (บาท)'],
      ...deptRows.map(([dept, d]) => [dept, d.count, d.value.toFixed(2)]),
      [],
      ['=== สรุปตามปีงบประมาณ ==='],
      ['ปีงบประมาณ', 'จำนวน (รายการ)', 'มูลค่ารวม (บาท)'],
      ...fiscalRows.map(([fy, d]) => [fy, d.count, d.value.toFixed(2)]),
    ];
    const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `รายงานสรุปครุภัณฑ์_ม.อ._${new Date().toLocaleDateString('th-TH').replace(/\//g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="p-6 space-y-6">
      {notification && (
        <div className="fixed top-20 right-6 z-50 bg-[#005691] text-white text-xs font-bold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2">
          <span>✓</span> {notification}
        </div>
      )}

      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#002D62] font-heading">รายงานและผู้ใช้งาน</h1>
          <p className="text-xs text-slate-500 mt-1">สรุปภาพรวมครุภัณฑ์ และจัดการบัญชีผู้ใช้งานระบบ ม.อ.</p>
        </div>
        {activeTab === 'users' && (
          <button onClick={handleOpenAdd} className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer">
            + เพิ่มผู้ใช้งานใหม่
          </button>
        )}
        {activeTab === 'reports' && (
          <div className="flex gap-2">
            <button onClick={handleExportReportCSV} className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-4 py-2.5 rounded-xl border border-slate-300 shadow-2xs transition cursor-pointer flex items-center gap-2">
              📥 ส่งออก CSV
            </button>
            <button onClick={handlePrintReport} className="bg-[#005691] hover:bg-[#003B71] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer flex items-center gap-2">
              🖨️ พิมพ์รายงาน
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex gap-8 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('reports')}
          className={`pb-3 transition cursor-pointer flex items-center gap-1.5 ${activeTab === 'reports' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'}`}
        >
          รายงานสรุปครุภัณฑ์
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 transition cursor-pointer flex items-center gap-1.5 ${activeTab === 'users' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'}`}
        >
          จัดการผู้ใช้งาน ({users.length})
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`pb-3 transition cursor-pointer flex items-center gap-1.5 ${activeTab === 'audit' ? 'text-[#005691] border-b-2 border-[#005691] font-bold' : 'text-slate-500 hover:text-slate-800'}`}
        >
          📋 บันทึกระบบ
        </button>
      </div>

      {/* ===== REPORTS TAB ===== */}
      {activeTab === 'reports' && (
        <div className="space-y-5">
          {/* Unified Executive Summary Panel */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs space-y-3.5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-xs">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-slate-500">ครุภัณฑ์ในทะเบียนทั้งหมด:</span>
                  <span className="text-lg font-extrabold text-[#002D62] tabular-nums">{eqList.length.toLocaleString('th-TH')}</span>
                  <span className="text-slate-400">รายการ</span>
                </div>
                <div className="h-4 w-px bg-slate-200 hidden sm:block" />
                <div className="flex items-baseline gap-1.5">
                  <span className="text-slate-500">มูลค่ารวมทั้งหมด:</span>
                  <span className="text-base font-extrabold text-[#005691] tabular-nums">
                    ฿{totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-slate-400">
                สัดส่วนสถานะครุภัณฑ์ในระบบ
              </span>
            </div>

            {/* 100% Stacked Status Bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
              {[
                { key: 'พร้อมใช้งาน', color: 'bg-emerald-500' },
                { key: 'กำลังถูกยืม', color: 'bg-sky-500' },
                { key: 'ส่งซ่อม', color: 'bg-amber-500' },
                { key: 'รอจำหน่าย', color: 'bg-orange-400' },
                { key: 'สูญหาย', color: 'bg-red-600' },
                { key: 'จำหน่ายแล้ว', color: 'bg-slate-400' }
              ].map(({ key, color }) => {
                const count = (statusGroups[key] || []).length;
                const pct = eqList.length > 0 ? (count / eqList.length) * 100 : 0;
                return pct > 0 ? (
                  <div key={key} style={{ width: `${pct}%` }} className={color} title={`${key}: ${count} รายการ (${pct.toFixed(1)}%)`} />
                ) : null;
              })}
            </div>

            {/* Compact Status Legend Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs pt-0.5">
              {[
                { key: 'พร้อมใช้งาน', dot: 'bg-emerald-500', text: 'text-emerald-700' },
                { key: 'กำลังถูกยืม', dot: 'bg-sky-500', text: 'text-sky-700' },
                { key: 'ส่งซ่อม', dot: 'bg-amber-500', text: 'text-amber-700' },
                { key: 'รอจำหน่าย', dot: 'bg-orange-400', text: 'text-orange-700' },
                { key: 'สูญหาย', dot: 'bg-red-600', text: 'text-red-700' },
                { key: 'จำหน่ายแล้ว', dot: 'bg-slate-400', text: 'text-slate-600' }
              ].map(({ key, dot, text }) => {
                const arr = statusGroups[key] || [];
                const pct = eqList.length > 0 ? ((arr.length / eqList.length) * 100).toFixed(1) : '0.0';
                return (
                  <div key={key} className="inline-flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${dot}`} />
                    <span className="text-slate-600">{key}:</span>
                    <span className={`font-bold tabular-nums ${text}`}>{arr.length}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* สรุปตามหมวดหมู่ + ปีงบประมาณ side by side */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* หมวดหมู่ */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-extrabold text-xs uppercase tracking-wide text-[#002D62]">สรุปตามหมวดหมู่</h3>
                <span className="text-xs text-slate-500 tabular-nums">{categoryRows.length} หมวดหมู่</span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-xs">
                  <thead className="bg-slate-50/90 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5 text-left">หมวดหมู่</th>
                      <th className="px-4 py-2.5 text-center w-24">จำนวน</th>
                      <th className="px-4 py-2.5 text-right w-36">มูลค่ารวม (บาท)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {categoryRows.map(([cat, d]) => (
                      <tr key={cat} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-semibold text-slate-700">{cat}</td>
                        <td className="px-4 py-2.5 text-center tabular-nums">
                          <span className="bg-slate-100 text-[#002D62] font-bold px-2 py-0.5 rounded">{d.count}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-800 tabular-nums">{d.value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td className="px-4 py-2.5 text-slate-700">รวมทั้งหมด</td>
                      <td className="px-4 py-2.5 text-center text-[#005691] tabular-nums">{eqList.length}</td>
                      <td className="px-4 py-2.5 text-right text-[#002D62] tabular-nums">{totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* ปีงบประมาณ */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
                <h3 className="font-extrabold text-xs uppercase tracking-wide text-[#002D62]">สรุปตามปีงบประมาณ</h3>
                <span className="text-xs text-slate-500 tabular-nums">{fiscalRows.length} ปี</span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-xs">
                  <thead className="bg-slate-50/90 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-2.5 text-left">ปีงบประมาณ</th>
                      <th className="px-4 py-2.5 text-center w-24">จำนวน</th>
                      <th className="px-4 py-2.5 text-right w-36">มูลค่ารวม (บาท)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {fiscalRows.map(([fy, d]) => (
                      <tr key={fy} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-bold text-[#005691]">พ.ศ. {fy}</td>
                        <td className="px-4 py-2.5 text-center tabular-nums">
                          <span className="bg-sky-50 text-[#005691] border border-sky-200 font-bold px-2 py-0.5 rounded">{d.count}</span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-800 tabular-nums">{d.value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 font-bold">
                      <td className="px-4 py-2.5 text-slate-700">รวมทั้งหมด</td>
                      <td className="px-4 py-2.5 text-center text-[#005691] tabular-nums">{eqList.length}</td>
                      <td className="px-4 py-2.5 text-right text-[#002D62] tabular-nums">{totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* สรุปตามหน่วยงาน */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-extrabold text-xs uppercase tracking-wide text-[#002D62]">สรุปตามหน่วยงาน</h3>
              <span className="text-xs text-slate-500 tabular-nums">{deptRows.length} หน่วยงาน</span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-xs">
                <thead className="bg-slate-50/90 text-slate-500 font-bold text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-2.5 text-left">หน่วยงาน</th>
                    <th className="px-5 py-2.5 text-center w-28">จำนวน (รายการ)</th>
                    <th className="px-5 py-2.5 text-right w-40">มูลค่ารวม (บาท)</th>
                    <th className="px-5 py-2.5 text-right w-32">สัดส่วน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {deptRows.map(([dept, d]) => {
                    const pct = totalValue > 0 ? ((d.value / totalValue) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={dept} className="hover:bg-slate-50">
                        <td className="px-5 py-2.5 font-semibold text-slate-700 max-w-[300px]">
                          <div className="truncate">{dept}</div>
                        </td>
                        <td className="px-5 py-2.5 text-center tabular-nums">
                          <span className="bg-slate-100 text-[#002D62] font-bold px-2 py-0.5 rounded">{d.count}</span>
                        </td>
                        <td className="px-5 py-2.5 text-right font-semibold text-slate-800 tabular-nums">{d.value.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                        <td className="px-5 py-2.5 text-right tabular-nums">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-[#005691] h-1.5" style={{ width: `${pct}%` }}></div>
                            </div>
                            <span className="text-slate-500 w-10 text-right">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="bg-slate-50 font-bold">
                    <td className="px-5 py-2.5 text-slate-700">รวมทั้งหมด</td>
                    <td className="px-5 py-2.5 text-center text-[#005691] tabular-nums">{eqList.length}</td>
                    <td className="px-5 py-2.5 text-right text-[#002D62] tabular-nums">{totalValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td className="px-5 py-2.5 text-right text-slate-500 tabular-nums">100.0%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ===== USERS TAB ===== */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex gap-3 text-xs">
            <input 
              type="text" placeholder="🔍 ค้นหาผู้ใช้..." 
              value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[#005691]"
            />
            <select 
              value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 cursor-pointer outline-none"
            >
              <option value="ทั้งหมด">สิทธิ์ทั้งหมด</option>
              <option value="admin">ผู้ดูแลระบบ</option>
              <option value="staff">เจ้าหน้าที่พัสดุ</option>
              <option value="committee">คณะกรรมการตรวจสอบ</option>
              <option value="viewer">ผู้ใช้ทั่วไป</option>
            </select>
          </div>

          <div className="overflow-auto max-h-[62vh]">
            <table className="min-w-full divide-y divide-slate-100 text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 text-slate-500 font-semibold shadow-[inset_0_-1px_0_#e2e8f0]">
                <tr>
                  <th className="px-6 py-3 text-left">ผู้ใช้งาน</th>
                <th className="px-6 py-3 text-left">ชื่อ-นามสกุล</th>
                <th className="px-6 py-3 text-left">หน่วยงาน / แผนก</th>
                <th className="px-6 py-3 text-left">สิทธิ์การเข้าถึง (ROLE)</th>
                <th className="px-6 py-3 text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredUsers.map(u => {
                const roleInfo = ROLE_DEFINITIONS[u.role] || ROLE_DEFINITIONS.staff;
                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3.5 font-bold text-slate-800">{u.username}</td>
                    <td className="px-6 py-3.5 text-slate-600">{u.full_name || '-'}</td>
                    <td className="px-6 py-3.5 text-slate-600">{u.department || 'สำนักงานอธิการบดี'}</td>
                    <td className="px-6 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${roleInfo.badgeColor}`}>
                        {roleInfo.icon} {roleInfo.label}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-center space-x-2">
                      <button onClick={() => handleOpenEdit(u)} className="text-[#005691] hover:underline font-semibold cursor-pointer">✏️ แก้ไข</button>
                      <button onClick={() => handleDelete(u)} className="text-red-600 hover:underline font-semibold cursor-pointer">🗑️ ลบ</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {/* ===== SYSTEM LOGS TAB (บันทึกระบบแยกตามช่วงเวลาและการกระทำ) ===== */}
      {activeTab === 'audit' && (() => {
        const SYSTEM_CATEGORIES = [
          { key: 'all', label: 'ทั้งหมด' },
          { key: 'auth', label: 'เข้าใช้งาน / ผู้ใช้' },
          { key: 'asset', label: 'ทะเบียนครุภัณฑ์' },
          { key: 'transfer', label: 'โอนย้าย / ยืม-คืน' },
          { key: 'maintenance_audit', label: 'แจ้งซ่อม / ตรวจนับ' },
          { key: 'disposal', label: 'จำหน่ายครุภัณฑ์' }
        ];
        const timeSlots = Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
        const toMinutes = (hhmm) => {
          const [h, m] = String(hhmm || '00:00').split(':').map(Number);
          return (h || 0) * 60 + (m || 0);
        };
        const minMinutes = toMinutes(logStartTime);
        const maxMinutes = toMinutes(logEndTime);

        const formatThaiShortDate = (dateStr) => {
          if (!dateStr) return '-';
          const [y, m, d] = dateStr.split('-').map(Number);
          const dt = new Date(y, (m || 1) - 1, d || 1);
          return dt.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
        };
        const spanDays = (() => {
          const s = new Date(logStartDate);
          const e = new Date(logEndDate);
          return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
        })();

        const q = auditSearch.trim().toLowerCase();
        const logsInTimeAndSearch = allAuditLogs.filter(log => {
          if (!log.created_at) return false;
          const dt = new Date(log.created_at);
          if (Number.isNaN(dt.getTime())) return false;
          const localDay = toLocalDateInput(dt);
          if (logStartDate && localDay < logStartDate) return false;
          if (logEndDate && localDay > logEndDate) return false;

          const mins = dt.getHours() * 60 + dt.getMinutes();
          if (mins < minMinutes || mins > maxMinutes) return false;

          if (!q) return true;
          return (
            (log.actor_name || '').toLowerCase().includes(q) ||
            (log.actor_username || '').toLowerCase().includes(q) ||
            (log.action || '').toLowerCase().includes(q) ||
            (log.target_code || '').toLowerCase().includes(q) ||
            (log.target_name || '').toLowerCase().includes(q) ||
            (log.details || '').toLowerCase().includes(q)
          );
        });

        const categoryCounts = {
          all: logsInTimeAndSearch.length,
          auth: 0,
          asset: 0,
          transfer: 0,
          maintenance_audit: 0,
          disposal: 0
        };
        logsInTimeAndSearch.forEach(l => {
          const cat = categoryCounts[l.category] !== undefined ? l.category : 'asset';
          categoryCounts[cat] += 1;
        });

        const filteredSystemLogs = logCategoryFilter === 'all'
          ? logsInTimeAndSearch
          : logsInTimeAndSearch.filter(l => (l.category || 'asset') === logCategoryFilter);

        // จัดกลุ่มตามวันที่ (ใหม่สุดขึ้นก่อน)
        const groupedDays = [];
        const dayMap = new Map();
        filteredSystemLogs.forEach(log => {
          const dayKey = toLocalDateInput(log.created_at);
          if (!dayMap.has(dayKey)) {
            const arr = [];
            dayMap.set(dayKey, arr);
            groupedDays.push({ dayKey, items: arr });
          }
          dayMap.get(dayKey).push(log);
        });

        const getActionBadgeStyle = (log) => {
          if (log.action === 'เข้าสู่ระบบ') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
          if (log.action === 'ออกจากระบบ') return 'bg-slate-100 text-slate-700 border-slate-300';
          if (log.category === 'auth') return 'bg-violet-50 text-violet-700 border-violet-200';
          if (log.category === 'transfer') return 'bg-indigo-50 text-indigo-700 border-indigo-200';
          if (log.category === 'maintenance_audit') return 'bg-amber-50 text-amber-800 border-amber-200';
          if (log.category === 'disposal') return 'bg-rose-50 text-rose-700 border-rose-200';
          return 'bg-sky-50 text-[#005691] border-sky-200';
        };

        return (
          <div className="space-y-4">
            {/* Filter Card Header ตามรูปแบบภาพอ้างอิง */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-3.5">
              {/* Top Row: Badge + Title + Date Range Summary + Refresh */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[#002D62] font-extrabold text-base shrink-0">
                    📋
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-[#002D62] leading-tight">บันทึกระบบ</h2>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {logStartDate === logEndDate
                        ? formatThaiShortDate(logStartDate)
                        : `${formatThaiShortDate(logStartDate)} — ${formatThaiShortDate(logEndDate)}`}{' '}
                      · {spanDays} วัน · {filteredSystemLogs.length} รายการ
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={fetchAllAuditLogs}
                  disabled={loadingAllLogs}
                  className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-300 shadow-2xs transition cursor-pointer flex items-center gap-1.5"
                >
                  <span className={loadingAllLogs ? 'animate-spin' : ''}>🔄</span>
                  <span>รีเฟรชข้อมูล</span>
                </button>
              </div>

              {/* Row 1: Preset buttons + Range shift arrows + Date inputs */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl gap-1">
                  {[
                    { key: 'today', label: 'วันนี้' },
                    { key: 'yesterday', label: 'เมื่อวาน' },
                    { key: '7d', label: '7 วัน' },
                    { key: '30d', label: '30 วัน' }
                  ].map(p => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => applyDatePreset(p.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                        datePreset === p.key
                          ? 'bg-[#005691] text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="hidden sm:block h-6 w-px bg-slate-200 mx-1"></div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => shiftRangeWindow(-1)}
                    className="w-8 h-8 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold cursor-pointer"
                    title="ช่วงก่อนหน้า"
                  >
                    ‹
                  </button>
                  <input
                    type="date"
                    value={logStartDate}
                    onChange={e => {
                      const val = e.target.value;
                      setDatePreset('custom');
                      setLogStartDate(val);
                      if (val && logEndDate && val > logEndDate) setLogEndDate(val);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                  <span className="text-slate-400 text-xs">—</span>
                  <input
                    type="date"
                    value={logEndDate}
                    onChange={e => {
                      const val = e.target.value;
                      setDatePreset('custom');
                      setLogEndDate(val);
                      if (val && logStartDate && val < logStartDate) setLogStartDate(val);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                  <button
                    type="button"
                    onClick={() => shiftRangeWindow(1)}
                    className="w-8 h-8 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold cursor-pointer"
                    title="ช่วงถัดไป"
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Row 2: Time Range Selectors + Search */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <span className="font-medium">ช่วงเวลา</span>
                  <select
                    value={logStartTime}
                    onChange={e => {
                      const v = e.target.value;
                      setLogStartTime(v);
                      if (toMinutes(v) > toMinutes(logEndTime)) setLogEndTime(v);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#005691] cursor-pointer"
                  >
                    {timeSlots.map(t => (
                      <option key={`start-${t}`} value={t}>{t}</option>
                    ))}
                  </select>
                  <span className="text-slate-400">—</span>
                  <select
                    value={logEndTime}
                    onChange={e => {
                      const v = e.target.value;
                      setLogEndTime(v);
                      if (toMinutes(v) < toMinutes(logStartTime)) setLogStartTime(v);
                    }}
                    className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#005691] cursor-pointer"
                  >
                    {timeSlots.map(t => (
                      <option key={`end-${t}`} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div className="hidden sm:block h-6 w-px bg-slate-200 mx-0.5"></div>

                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <input
                    type="text"
                    placeholder="ค้นหาชื่อผู้ใช้งาน รหัส หรือรายการ..."
                    value={auditSearch}
                    onChange={e => setAuditSearch(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-1.5 pl-9 text-xs outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                  <span className="absolute left-3 top-2 text-slate-400 text-xs">🔍</span>
                  {auditSearch && (
                    <button
                      type="button"
                      onClick={() => setAuditSearch('')}
                      className="absolute right-3 top-1.5 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Row 3: Action Category Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {SYSTEM_CATEGORIES.map(cat => {
                  const isActive = logCategoryFilter === cat.key;
                  const count = categoryCounts[cat.key] || 0;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setLogCategoryFilter(cat.key)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-[#0f172a] text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`text-[11px] tabular-nums ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grouped Log Timeline / Table */}
            {loadingAllLogs ? (
              <div className="bg-white rounded-2xl border border-slate-200 py-12 text-center text-slate-400 text-xs shadow-2xs">
                <span className="inline-block animate-spin mr-2">⏳</span> กำลังโหลดบันทึกระบบ...
              </div>
            ) : filteredSystemLogs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 py-14 text-center text-slate-400 text-xs shadow-2xs">
                ไม่พบบันทึกระบบในช่วงวัน-เวลา หรือหมวดหมู่ที่เลือก
              </div>
            ) : (
              <div className="space-y-4">
                {groupedDays.map(group => {
                  const [gy, gm, gd] = group.dayKey.split('-').map(Number);
                  const groupDateObj = new Date(gy, (gm || 1) - 1, gd || 1);
                  const groupHeading = groupDateObj.toLocaleDateString('th-TH', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  });
                  return (
                    <div key={group.dayKey} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                      <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#002D62]">{groupHeading}</span>
                        <span className="text-[11px] font-semibold text-slate-500 tabular-nums">{group.items.length} รายการ</span>
                      </div>
                      <div className="overflow-auto max-h-[55vh]">
                        <table className="w-full text-left text-xs">
                          <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px] shadow-[inset_0_-1px_0_#e2e8f0]">
                            <tr>
                              <th className="px-5 py-2.5 whitespace-nowrap w-28">เวลา</th>
                              <th className="px-5 py-2.5 whitespace-nowrap w-44">การกระทำ</th>
                              <th className="px-5 py-2.5 whitespace-nowrap w-48">ผู้ใช้งาน / ช่วงล็อกอิน</th>
                              <th className="px-5 py-2.5 whitespace-nowrap w-56">เป้าหมาย / รายการ</th>
                              <th className="px-5 py-2.5">รายละเอียด</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {group.items.map(log => {
                              const dt = new Date(log.created_at);
                              const timeStr = dt.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                              const sessionTimeStr = log.session_started_at
                                ? new Date(log.session_started_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
                                : '';
                              return (
                                <tr key={log.id} className="hover:bg-slate-50/80 transition">
                                  <td className="px-5 py-3 whitespace-nowrap text-slate-500 font-mono text-[11px] tabular-nums">
                                    {timeStr} น.
                                  </td>
                                  <td className="px-5 py-3 whitespace-nowrap">
                                    <span className={`px-2.5 py-0.5 rounded border text-[11px] font-semibold ${getActionBadgeStyle(log)}`}>
                                      {log.action || 'ดำเนินการ'}
                                    </span>
                                  </td>
                                  <td className="px-5 py-3 whitespace-nowrap">
                                    <div className="font-semibold text-slate-800">{log.actor_name || 'ผู้ดูแลระบบ'}</div>
                                    <div className="flex flex-wrap items-center gap-1 mt-0.5 text-[10px] text-slate-500">
                                      {log.actor_username && <span>@{log.actor_username}</span>}
                                      {sessionTimeStr && (
                                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded">
                                          ล็อกอิน {sessionTimeStr} น.
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="px-5 py-3 whitespace-nowrap">
                                    {log.target_code || log.target_name ? (
                                      <div>
                                        {log.target_code && (
                                          <div className="font-bold text-[#005691] font-mono">{log.target_code}</div>
                                        )}
                                        <div className="text-slate-700 text-[11px] truncate max-w-[220px]">
                                          {log.target_name || '-'}
                                        </div>
                                      </div>
                                    ) : (
                                      <span className="text-slate-400">-</span>
                                    )}
                                  </td>
                                  <td className="px-5 py-3 text-slate-600 text-[11px] leading-relaxed">
                                    {(() => {
                                      const raw = log.details;
                                      if (!raw) return '-';
                                      if (typeof raw === 'string' && raw.trim().startsWith('[')) {
                                        try {
                                          const parsed = JSON.parse(raw);
                                          if (Array.isArray(parsed)) {
                                            return (
                                              <div className="space-y-0.5">
                                                {parsed.map((c, ci) => (
                                                  <div key={ci}>
                                                    <span className="font-semibold text-slate-700">{c.field}:</span>{' '}
                                                    <span className="text-slate-400">{c.oldValue || '-'}</span> →{' '}
                                                    <span className="font-medium text-slate-800">{c.newValue || '-'}</span>
                                                  </div>
                                                ))}
                                              </div>
                                            );
                                          }
                                        } catch {}
                                      }
                                      return raw;
                                    })()}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {/* Modal เพิ่ม / แก้ไข ผู้ใช้งาน */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#071d36] text-white p-4 flex justify-between items-center">
              <h3 className="font-bold text-sm">
                {editingUser ? `แก้ไขผู้ใช้: ${editingUser.username}` : 'เพิ่มผู้ใช้งานใหม่ ม.อ.'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white font-bold cursor-pointer">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {formError && <div className="text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">⚠️ {formError}</div>}
              <div>
                <label className="block font-bold text-slate-700 mb-1">ชื่อผู้ใช้งาน (Username)</label>
                <input 
                  type="text" required value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  รหัสผ่าน {editingUser && <span className="font-normal text-slate-400">(เว้นว่างไว้หากไม่ต้องการเปลี่ยน)</span>}
                </label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"}
                    required={!editingUser}
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                    placeholder={editingUser ? "🔒 รหัสผ่านถูกเข้ารหัสแล้ว — ระบุใหม่เพื่อเปลี่ยน" : ""}
                    className="w-full border border-slate-300 rounded-xl p-2.5 pr-10 outline-none focus:ring-2 focus:ring-[#005691]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer text-base"
                    title={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
                {editingUser && !formData.password && (
                  <p className="text-xs text-amber-600 mt-1">⚠️ รหัสผ่านเดิมถูกเข้ารหัส (bcrypt) ไม่สามารถแสดงได้ — เว้นว่างไว้เพื่อคงรหัสผ่านเดิม</p>
                )}
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">ชื่อ-นามสกุลจริง</label>
                <input 
                  type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none focus:ring-2 focus:ring-[#005691]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">ระดับสิทธิ์ (Role)</label>
                <select 
                  value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})}
                  className="w-full border border-slate-300 rounded-xl p-2.5 outline-none bg-white focus:ring-2 focus:ring-[#005691]"
                >
                  <option value="admin">🛡️ ผู้ดูแลระบบ (Administrator)</option>
                  <option value="staff">📋 เจ้าหน้าที่พัสดุ (Staff)</option>
                  <option value="committee">📋 คณะกรรมการตรวจสอบ (Committee)</option>
                  <option value="viewer">👁️ ผู้ใช้งานทั่วไป (Viewer)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl cursor-pointer hover:bg-slate-200 transition">ยกเลิก</button>
                <button type="submit" disabled={loading} className="px-5 py-2 bg-[#005691] hover:bg-[#003B71] text-white rounded-xl font-bold cursor-pointer transition disabled:opacity-50">
                  {loading ? 'กำลังบันทึก...' : 'บันทึก'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================================
// 8. MODAL พิมพ์ป้ายเดี่ยว & พิมพ์แผ่นรวม
// =========================================================================
function SingleTagModal({ equipment, onClose }) {
  const [size, setSize] = useState('standard');

  if (!equipment) return null;
  const tagWidth = size === 'compact' ? '48mm' : '54mm';
  const tagHeight = size === 'compact' ? '38mm' : '43mm';

  return (
    <div className="single-tag-overlay fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <style>{`
        @media print {
          @page {
            size: auto;
            margin: 8mm;
          }
          .single-tag-overlay, .single-tag-card, .single-tag-content {
            position: static !important;
            inset: auto !important;
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            display: flex !important;
            justify-content: center !important;
            align-items: flex-start !important;
          }
          #printable-single-tag {
            position: static !important;
            transform: none !important;
            width: ${tagWidth} !important;
            min-width: ${tagWidth} !important;
            max-width: ${tagWidth} !important;
            height: ${tagHeight} !important;
            min-height: ${tagHeight} !important;
            border: 1.5px solid #002D62 !important;
            padding: 2mm !important;
            background: #ffffff !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            break-inside: avoid-page !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>
      <div className="single-tag-card bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
        <div className="bg-[#071d36] text-white p-4 flex justify-between items-center no-print">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm">🏷️ ป้ายครุภัณฑ์ (5.4 × 4.3 ซม.)</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-bold cursor-pointer">✕</button>
        </div>
        <div className="single-tag-content p-6 bg-slate-100 flex flex-col items-center gap-3">
          <AssetTag id="printable-single-tag" equipment={equipment} size={size} />
          <span className="text-[11px] text-slate-500 no-print">ขนาดจริงเมื่อพิมพ์: {size === 'compact' ? '4.8 × 3.8 ซม.' : '5.4 × 4.3 ซม.'}</span>
        </div>
        <div className="p-4 bg-white border-t border-slate-200 flex gap-2 no-print">
          <button onClick={() => window.print()} className="flex-1 bg-[#005691] hover:bg-[#003B71] text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer">
            🖨️ สั่งพิมพ์ป้ายนี้ออกเครื่องพิมพ์
          </button>
          <button onClick={onClose} className="px-5 py-2.5 bg-slate-100 text-slate-700 font-semibold rounded-xl text-xs cursor-pointer">ปิด</button>
        </div>
      </div>
    </div>
  );
}

function BatchPrintModal({ equipments, defaultSize = "standard", onClose }) {
  const [layoutPreset, setLayoutPreset] = useState('a4-portrait-15');

  const isLandscape = layoutPreset.startsWith('a4-landscape');
  const cols = layoutPreset === 'a4-landscape-12' ? 4 : layoutPreset === 'a4-portrait-10' ? 2 : 3;
  const tagsPerPage = layoutPreset === 'a4-portrait-15' ? 15 : layoutPreset === 'a4-portrait-10' ? 10 : layoutPreset === 'a4-landscape-12' ? 12 : 9;
  const estimatedPages = Math.ceil(equipments.length / tagsPerPage);
  const tagW = defaultSize === 'compact' ? '48mm' : '54mm';
  const tagH = defaultSize === 'compact' ? '38mm' : '43mm';

  return (
    <div className="batch-print-overlay fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <style>{`
        @media print {
          @page {
            size: ${isLandscape ? 'A4 landscape' : 'A4 portrait'};
            margin: 8mm 6mm;
          }
          .batch-print-overlay, .batch-print-card, .batch-print-content {
            position: static !important;
            inset: auto !important;
            width: 100% !important;
            max-width: 100% !important;
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            display: block !important;
          }
          #printable-batch-area {
            position: static !important;
            display: grid !important;
            grid-template-columns: repeat(${cols}, auto) !important;
            justify-content: center !important;
            column-gap: 5mm !important;
            row-gap: 4mm !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: visible !important;
          }
          .batch-tag-item {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            break-inside: avoid-page !important;
            display: flex !important;
            justify-content: center !important;
            align-items: flex-start !important;
            margin: 0 !important;
            padding: 0 !important;
            box-sizing: border-box !important;
          }
          .asset-tag-card {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            break-inside: avoid-page !important;
            box-shadow: none !important;
            border: 1.5px solid #002D62 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            background-color: #ffffff !important;
            width: ${tagW} !important;
            min-width: ${tagW} !important;
            max-width: ${tagW} !important;
            height: ${tagH} !important;
            min-height: ${tagH} !important;
          }
          .no-print { display: none !important; }
        }
      `}</style>
      <div className="batch-print-card bg-white rounded-2xl max-w-5xl w-full shadow-2xl overflow-hidden border border-slate-200 flex flex-col h-[92vh]">
        {/* Modal Header */}
        <div className="bg-[#071d36] text-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">🖨️</span>
              <h3 className="font-bold text-sm">พิมพ์ป้ายครุภัณฑ์ขนาด 5.4 × 4.3 ซม. ({equipments.length} ป้าย)</h3>
              <span className="bg-[#005691] text-sky-200 text-[11px] font-bold px-2 py-0.5 rounded-full">
                ประมาณ {estimatedPages} แผ่น A4
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">จัดหน้ากระดาษ A4 ตามขนาดสติกเกอร์มาตรฐาน 5.4 × 4.3 ซม. สแกนคมชัดทั้ง QR และ Barcode</p>
          </div>
          <button onClick={onClose} className="self-end md:self-auto text-slate-400 hover:text-white font-bold text-lg px-2 cursor-pointer">✕</button>
        </div>

        {/* Toolbar ปรับ Preset การจัดหน้า A4 */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-600 font-bold">📄 รูปแบบบนกระดาษ A4:</span>
            <button
              onClick={() => setLayoutPreset('a4-portrait-15')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                layoutPreset === 'a4-portrait-15'
                  ? 'bg-[#002D62] text-white shadow-xs'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>📄 A4 แนวตั้ง (15 ป้าย/แผ่น)</span>
              <span className="text-[10px] opacity-80 font-normal">3×5 พอดี 5.4×4.3</span>
            </button>
            <button
              onClick={() => setLayoutPreset('a4-portrait-10')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                layoutPreset === 'a4-portrait-10'
                  ? 'bg-[#002D62] text-white shadow-xs'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>📄 A4 แนวตั้ง (10 ป้าย/แผ่น)</span>
              <span className="text-[10px] opacity-80 font-normal">2×5 เว้นขอบตัดง่าย</span>
            </button>
            <button
              onClick={() => setLayoutPreset('a4-landscape-12')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                layoutPreset === 'a4-landscape-12'
                  ? 'bg-[#002D62] text-white shadow-xs'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>📄 A4 แนวนอน (12 ป้าย/แผ่น)</span>
              <span className="text-[10px] opacity-80 font-normal">4×3 เต็มหน้า</span>
            </button>
            <button
              onClick={() => setLayoutPreset('a4-landscape-9')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                layoutPreset === 'a4-landscape-9'
                  ? 'bg-[#002D62] text-white shadow-xs'
                  : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>📄 A4 แนวนอน (9 ป้าย/แผ่น)</span>
              <span className="text-[10px] opacity-80 font-normal">3×3</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="batch-print-content p-6 overflow-y-auto flex-1 bg-slate-100">
          <div 
            id="printable-batch-area" 
            className={`grid gap-4 justify-center ${
              cols === 4 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' :
              cols === 3 ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {equipments.map(eq => (
              <div key={eq.id} className="batch-tag-item flex justify-center">
                <AssetTag equipment={eq} size={defaultSize} />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 no-print">
          <div className="text-xs text-slate-500">
            💡 <strong>คำแนะนำ:</strong> ในหน้าต่างพิมพ์ ให้เลือกขนาด <strong>A4</strong> และการวางแนวเป็น <strong>{isLandscape ? 'แนวนอน (Landscape)' : 'แนวตั้ง (Portrait)'}</strong> (ระบบกำหนดค่าให้อัตโนมัติ)
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <button 
              onClick={() => window.print()} 
              className="flex-1 sm:flex-none bg-[#005691] hover:bg-[#003B71] text-white font-bold px-6 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow transition"
            >
              <span>🖨️</span>
              <span>สั่งพิมพ์เต็มหน้า A4 ({equipments.length} ป้าย • ~{estimatedPages} แผ่น)</span>
            </button>
            <button onClick={onClose} className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition">
              ปิด
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 8b. MODAL นำเข้าครุภัณฑ์จากไฟล์ Excel / CSV (IMPORT ASSETS MODAL)
// =========================================================================
function ImportAssetsModal({ onClose, onImportSuccess, equipments = [], categoriesData = [], departmentsData = [], locationsData = [], fiscalYearsData = [] }) {
  const [fileName, setFileName] = useState('');
  const [parsedItems, setParsedItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const HEADER_MAP = {
    'รหัสครุภัณฑ์': 'code',
    'code': 'code',
    'ชื่อครุภัณฑ์': 'name',
    'name': 'name',
    'ประเภทครุภัณฑ์': 'category',
    'หมวดหมู่': 'category',
    'category': 'category',
    'รายละเอียดครุภัณฑ์': 'details',
    'details': 'details',
    'ยี่ห้อ': 'brand',
    'brand': 'brand',
    'serial_no': 'serial_no',
    'serial no': 'serial_no',
    'serial no.': 'serial_no',
    'หมายเลขป้ายทะเบียนรถ': 'license_plate',
    'ทะเบียนรถจัดส่ง': 'license_plate',
    'license_plate': 'license_plate',
    'ราคาต่อหน่วย': 'price',
    'มูลค่า (บาท)': 'price',
    'ราคา': 'price',
    'ราคา (บาท)': 'price',
    'price': 'price',
    'ค่าขนส่ง': 'shipping_cost',
    'ค่าติดตั้ง': 'installation_cost',
    'ค่าใช้จ่ายอื่น': 'other_cost',
    'สถานที่ใช้งาน': 'location',
    'สถานที่ติดตั้ง': 'location',
    'สถานที่': 'location',
    'location': 'location',
    'รหัสส่วนงาน': 'dept_code',
    'ชื่อส่วนงาน': 'department',
    'หน่วยงาน': 'department',
    'หน่วยงานรับผิดชอบ': 'department',
    'department': 'department',
    'ปีงบประมาณ': 'fiscal_year',
    'fiscal_year': 'fiscal_year',
    'รหัสแหล่งเงิน': 'fund_code',
    'แหล่งเงิน': 'fund_source',
    'เลขที่ใบเบิก': 'requisition_no',
    'วันที่ใบเบิกครุภัณฑ์': 'requisition_date',
    'เลขที่เอกสารขอนุมัติซื้อ': 'purchase_approval_no',
    'เลขที่เอกสารขออนุมัติซื้อ': 'purchase_approval_no',
    'วันที่เอกสารขอนุมัติซื้อ': 'purchase_approval_date',
    'วันที่เอกสารขออนุมัติซื้อ': 'purchase_approval_date',
    'วิธีการจัดซื้อ': 'purchase_method',
    'ซื้อจาก': 'vendor',
    'เลขที่เอกสารเบิกจ่าย': 'payment_doc_no',
    'เลขที่สัญญา': 'contract_no',
    'วันเริ่มสัญญา': 'contract_start_date',
    'วันสิ้นสุดสัญญา': 'contract_end_date',
    'วันที่ตรวจรับ': 'received_date',
    'อายุการใช้งาน': 'useful_life',
    'มูลค่าคงเหลือ': 'salvage_value',
    'ระยะเวลาประกัน': 'warranty_period',
    'วันสิ้นสุดประกัน': 'warranty_end_date',
    'สถานะ': 'status',
    'สถานะปัจจุบัน': 'status',
    'status': 'status',
    'วันที่ตัดจำหน่าย': 'disposal_date',
    'เลขที่เอกสารตัดจำหน่าย': 'disposal_doc_no',
    'หมายเหตุการตัดจำหน่าย': 'disposal_note',
    'หมายเหตุ': 'remark',
    'หมายเหต': 'remark',
    'remark': 'remark'
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array', cellDates: false });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (!rows || rows.length === 0) {
          setErrorMsg('ไม่พบข้อมูลในไฟล์ที่อัปโหลด');
          setParsedItems([]);
          return;
        }

        // ค้นหาแถวหัวตารางอัตโนมัติ (รองรับไฟล์ที่มีหัวเรื่อง 1-2 แถวบน เช่น ทะเบียนคุมครุภัณฑ์_ปีงบ_70.xlsx)
        let headerRowIdx = -1;
        for (let i = 0; i < Math.min(rows.length, 15); i++) {
          const normalized = rows[i].map(cell => String(cell || '').trim().toLowerCase());
          const hasName = normalized.some(h => h === 'ชื่อครุภัณฑ์' || h === 'name');
          const hasCode = normalized.some(h => h === 'รหัสครุภัณฑ์' || h === 'code');
          if (hasName || hasCode) {
            headerRowIdx = i;
            break;
          }
        }

        if (headerRowIdx === -1) {
          setErrorMsg('ไม่พบหัวคอลัมน์ "ชื่อครุภัณฑ์" หรือ "รหัสครุภัณฑ์" ในไฟล์ กรุณาตรวจสอบรูปแบบหรือดาวน์โหลดไฟล์ตัวอย่าง');
          setParsedItems([]);
          return;
        }

        const headerRow = rows[headerRowIdx].map(c => String(c || '').trim());
        const colMapping = headerRow.map(h => HEADER_MAP[h.toLowerCase()] || HEADER_MAP[h] || null);

        const items = [];
        for (let r = headerRowIdx + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!row || row.every(cell => String(cell ?? '').trim() === '')) continue;
          const obj = {};
          colMapping.forEach((field, colIdx) => {
            if (field && row[colIdx] !== undefined && row[colIdx] !== null) {
              const val = String(row[colIdx]).trim();
              if (val !== '') obj[field] = val;
            }
          });
          if (obj.name) {
            items.push({
              ...obj,
              category: obj.category || 'คอมพิวเตอร์และอุปกรณ์',
              department: obj.department || 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร',
              fiscal_year: obj.fiscal_year || '2570',
              status: obj.status || 'พร้อมใช้งาน',
              price: parseFloat(String(obj.price ?? 0).replace(/,/g, '')) || 0
            });
          }
        }

        if (items.length === 0) {
          setErrorMsg('ไม่พบแถวข้อมูลที่มี "ชื่อครุภัณฑ์" ในไฟล์นี้');
          setParsedItems([]);
          return;
        }
        setParsedItems(items);
      } catch (err) {
        console.error(err);
        setErrorMsg('ไม่สามารถอ่านไฟล์ได้ กรุณาใช้ไฟล์ .xlsx, .xls หรือ .csv (UTF-8)');
        setParsedItems([]);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleDownloadTemplate = () => {
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
    const fyOptions = (fiscalYearsData || []).map(f => String(f.year || '').trim()).filter(Boolean);
    const activeFy = fyOptions.includes('2570') ? '2570' : (fyOptions[0] || String(new Date().getFullYear() + 543));

    const deptNames = (departmentsData || []).map(d => d.name).filter(Boolean);
    const dept1 = deptNames[0] || 'สำนักทรัพยากรการเรียนรู้คุณหญิงหลง อรรถกระวีสุนทร';
    const dept2 = deptNames[1] || dept1;
    const dept3 = deptNames[2] || dept2;

    const locNames = (locationsData || []).map(l => l.name).filter(Boolean);
    const loc1 = locNames.find(n => n.includes('คอมพิวเตอร์')) || locNames[0] || 'ห้องปฏิบัติการคอมพิวเตอร์ ชั้น 5';
    const loc2 = locNames.find(n => n.includes('ประชุม')) || locNames[1] || loc1;
    const loc3 = locNames.find(n => n.includes('สำนักงาน')) || locNames[2] || loc1;

    const getNextSampleCode = (prefix) => {
      const pattern = new RegExp(`^KYL-${prefix}-(\\d+)-${activeFy}$`, 'i');
      let maxSeq = 0;
      (equipments || []).forEach(eq => {
        const m = String(eq.code || '').trim().match(pattern);
        if (m) {
          const n = parseInt(m[1], 10);
          if (n > maxSeq) maxSeq = n;
        }
      });
      return `KYL-${prefix}-${String(maxSeq + 1).padStart(3, '0')}-${activeFy}`;
    };

    const nextYearPlus = (yearsToAdd) => {
      const d = new Date();
      d.setFullYear(d.getFullYear() + yearsToAdd);
      return d.toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });
    };

    const headers = [
      'ลำดับ', 'รหัสครุภัณฑ์', 'ชื่อครุภัณฑ์', 'ประเภทครุภัณฑ์', 'รายละเอียดครุภัณฑ์', 'ยี่ห้อ', 'SERIAL_NO',
      'หมายเลขป้ายทะเบียนรถ', 'ราคาต่อหน่วย', 'ค่าขนส่ง', 'ค่าติดตั้ง', 'ค่าใช้จ่ายอื่น',
      'สถานที่ใช้งาน', 'รหัสส่วนงาน', 'ชื่อส่วนงาน', 'ปีงบประมาณ',
      'รหัสแหล่งเงิน', 'แหล่งเงิน', 'เลขที่ใบเบิก', 'วันที่ใบเบิกครุภัณฑ์',
      'เลขที่เอกสารขออนุมัติซื้อ', 'วันที่เอกสารขออนุมัติซื้อ', 'วิธีการจัดซื้อ', 'ซื้อจาก',
      'เลขที่เอกสารเบิกจ่าย', 'เลขที่สัญญา', 'วันเริ่มสัญญา', 'วันสิ้นสุดสัญญา', 'วันที่ตรวจรับ',
      'อายุการใช้งาน', 'มูลค่าคงเหลือ', 'ระยะเวลาประกัน', 'วันสิ้นสุดประกัน',
      'สถานะ', 'วันที่ตัดจำหน่าย', 'เลขที่เอกสารตัดจำหน่าย', 'หมายเหตุการตัดจำหน่าย', 'หมายเหตุ'
    ];

    const sampleRows = [
      headers,
      [
        1, getNextSampleCode('IT'), 'เครื่องคอมพิวเตอร์ตั้งโต๊ะ All-in-One', 'คอมพิวเตอร์และอุปกรณ์', 'Core i7 RAM 16GB SSD 512GB', 'HP', 'SN-HP257001',
        '', 28900, 0, 0, 0,
        loc1, 'LRC-01', dept1, activeFy,
        `BG-${activeFy.slice(-2)}`, 'เงินงบประมาณแผ่นดิน', `บ.${activeFy.slice(-2)}/001`, todayIso,
        `อซ.${activeFy.slice(-2)}/001`, todayIso, 'เฉพาะเจาะจง', 'บริษัท ไอทีโซลูชั่น จำกัด',
        `บจ.${activeFy.slice(-2)}/001`, `สญ.${activeFy.slice(-2)}/001`, todayIso, nextYearPlus(1), todayIso,
        '5 ปี', 1, '3 ปี', nextYearPlus(3),
        'พร้อมใช้งาน', '', '', '', ''
      ],
      [
        2, getNextSampleCode('AV'), 'เครื่องฉายภาพโปรเจคเตอร์ 4000 Lumens', 'โสตทัศนูปกรณ์', 'ความละเอียด Full HD รองรับ HDMI', 'Epson', 'SN-EP257002',
        '', 34500, 0, 0, 0,
        loc2, 'LRC-01', dept2, activeFy,
        `BG-${activeFy.slice(-2)}`, 'เงินรายได้ส่วนงาน', `บ.${activeFy.slice(-2)}/002`, todayIso,
        `อซ.${activeFy.slice(-2)}/002`, todayIso, 'เฉพาะเจาะจง', 'หจก. โสตทัศน์ภาคใต้',
        `บจ.${activeFy.slice(-2)}/002`, `สญ.${activeFy.slice(-2)}/002`, todayIso, nextYearPlus(1), todayIso,
        '5 ปี', 1, '2 ปี', nextYearPlus(2),
        'พร้อมใช้งาน', '', '', '', ''
      ],
      [
        3, getNextSampleCode('VEH'), 'รถยนต์นั่งส่วนกลาง', 'ยานพาหนะและขนส่ง', 'รถตู้โดยสาร 11 ที่นั่ง เครื่องยนต์ดีเซล', 'Toyota', 'MR0BA3CD001234567',
        '1ขข 1234 สงขลา', 1250000, 0, 0, 0,
        loc3, 'LRC-01', dept3, activeFy,
        `BG-${activeFy.slice(-2)}`, 'เงินงบประมาณแผ่นดิน', `บ.${activeFy.slice(-2)}/003`, todayIso,
        `อซ.${activeFy.slice(-2)}/003`, todayIso, 'ประกวดราคาอิเล็กทรอนิกส์ (e-bidding)', 'บริษัท โตโยต้าสงขลา จำกัด',
        `บจ.${activeFy.slice(-2)}/003`, `สญ.${activeFy.slice(-2)}/003`, todayIso, nextYearPlus(1), todayIso,
        '8 ปี', 1, '3 ปี', nextYearPlus(3),
        'พร้อมใช้งาน', '', '', '', 'ระบุป้ายทะเบียนรถเฉพาะหมวดยานพาหนะและขนส่ง'
      ]
    ];

    const ws = XLSX.utils.aoa_to_sheet(sampleRows);
    ws['!cols'] = headers.map((h) => ({ wch: Math.max(String(h).length + 6, 16) }));

    // แท็บอ้างอิงข้อมูลปัจจุบันในระบบ (หมวดหมู่ / หน่วยงาน / สถานที่ / ปีงบประมาณ)
    const refRows = [
      ['รหัสหมวดหมู่', 'ประเภทครุภัณฑ์ที่มีในระบบ', 'หน่วยงานรับผิดชอบที่มีในระบบ', 'สถานที่ใช้งานที่มีในระบบ', 'ปีงบประมาณที่มีในระบบ']
    ];
    const cats = (categoriesData || []).length > 0 ? categoriesData : [{ code: 'IT', name: 'คอมพิวเตอร์และอุปกรณ์' }];
    const maxLen = Math.max(cats.length, deptNames.length, locNames.length, fyOptions.length);
    for (let i = 0; i < maxLen; i++) {
      refRows.push([
        cats[i]?.code || '',
        cats[i]?.name || '',
        deptNames[i] || '',
        locNames[i] || '',
        fyOptions[i] || ''
      ]);
    }
    const wsRef = XLSX.utils.aoa_to_sheet(refRows);
    wsRef['!cols'] = [{ wch: 16 }, { wch: 28 }, { wch: 48 }, { wch: 36 }, { wch: 22 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'ทะเบียนครุภัณฑ์');
    XLSX.utils.book_append_sheet(wb, wsRef, 'ข้อมูลอ้างอิงปัจจุบัน');
    XLSX.writeFile(wb, 'ตัวอย่างไฟล์นำเข้าครุภัณฑ์_ม.อ.xlsx');
  };

  const handleConfirmImport = async () => {
    if (parsedItems.length === 0) return;
    setIsImporting(true);
    try {
      const res = await axios.post('http://localhost:5000/api/equipments/import', { items: parsedItems });
      alert(res.data?.message || `นำเข้าข้อมูลสำเร็จ ${parsedItems.length} รายการ`);
      if (onImportSuccess) await onImportSuccess();
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'เกิดข้อผิดพลาดในการนำเข้าข้อมูล');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#071d36] text-white p-4 px-6 flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <span>📤</span> นำเข้าครุภัณฑ์จากไฟล์ Excel / CSV
            </h3>
            <p className="text-[11px] text-sky-300 mt-0.5">
              รองรับไฟล์ .xlsx, .xls และ .csv รวมถึงไฟล์ทะเบียนคุมครุภัณฑ์ 39 คอลัมน์โดยอัตโนมัติ
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white font-bold p-1 text-lg cursor-pointer">✕</button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Upload Zone + Template Download */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-dashed border-slate-300">
            <div className="space-y-1">
              <div className="font-bold text-slate-800 text-sm">เลือกไฟล์ Excel (.xlsx / .xls) หรือ CSV</div>
              <div className="text-[11px] text-slate-500">
                ระบบจะตรวจจับหัวคอลัมน์ให้อัตโนมัติ (ไม่จำเป็นต้องมีคอลัมน์ "สถานะ" ในไฟล์ ระบบจะตั้งค่าเริ่มต้นเป็น <span className="font-semibold text-emerald-700">"พร้อมใช้งาน"</span> ให้อัตโนมัติทุกรายการ)
              </div>
              {fileName && (
                <div className="text-[11px] font-bold text-[#005691] pt-1">
                  📎 ไฟล์ที่เลือก: {fileName}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                📄 ดาวน์โหลดไฟล์ตัวอย่าง (.xlsx)
              </button>
              <label className="bg-[#005691] hover:bg-[#003B71] text-white font-bold px-4 py-2 rounded-xl shadow-sm transition cursor-pointer">
                <span>📂 เลือกไฟล์</span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-3 font-semibold">
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Preview Table */}
          {parsedItems.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-bold text-emerald-700 text-sm">
                  ✅ พบข้อมูลพร้อมนำเข้าทั้งหมด {parsedItems.length} รายการ
                </div>
                {parsedItems.length > 10 && (
                  <span className="text-[11px] text-slate-400">แสดงตัวอย่าง 10 รายการแรก</span>
                )}
              </div>
              <div className="border border-slate-200 rounded-xl overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-[11px]">
                  <thead className="bg-slate-50 text-slate-500 font-semibold">
                    <tr>
                      <th className="px-3 py-2 text-center w-10">ลำดับ</th>
                      <th className="px-3 py-2 text-left">รหัส</th>
                      <th className="px-3 py-2 text-left">ชื่อครุภัณฑ์</th>
                      <th className="px-3 py-2 text-left">หมวดหมู่</th>
                      <th className="px-3 py-2 text-left">ยี่ห้อ</th>
                      <th className="px-3 py-2 text-left">หน่วยงาน</th>
                      <th className="px-3 py-2 text-left">สถานที่</th>
                      <th className="px-3 py-2 text-center">ปีงบ</th>
                      <th className="px-3 py-2 text-right">ราคา (บาท)</th>
                      <th className="px-3 py-2 text-center">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {parsedItems.slice(0, 10).map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="px-3 py-2 text-center text-slate-400 font-mono">{idx + 1}</td>
                        <td className="px-3 py-2 font-mono font-bold text-[#005691]">{item.code || '(สร้างอัตโนมัติ)'}</td>
                        <td className="px-3 py-2 font-semibold text-slate-800">{item.name}</td>
                        <td className="px-3 py-2 text-slate-600">{item.category}</td>
                        <td className="px-3 py-2 text-slate-600">{item.brand || '-'}</td>
                        <td className="px-3 py-2 text-slate-600 max-w-[160px] truncate">{item.department}</td>
                        <td className="px-3 py-2 text-slate-500">{item.location || '-'}</td>
                        <td className="px-3 py-2 text-center font-bold text-[#005691]">{item.fiscal_year}</td>
                        <td className="px-3 py-2 text-right font-semibold text-slate-700">
                          {(parseFloat(item.price) || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                            {item.status || 'พร้อมใช้งาน'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-xl font-semibold cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={parsedItems.length === 0 || isImporting}
            onClick={handleConfirmImport}
            className={`px-5 py-2.5 rounded-xl font-bold shadow-md transition flex items-center gap-1.5 ${
              parsedItems.length === 0 || isImporting
                ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
            }`}
          >
            <span>{isImporting ? '⏳ กำลังนำเข้า...' : `✓ ยืนยันนำเข้า ${parsedItems.length} รายการ`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// 9. COMPONENT หลัก (APP)
// =========================================================================
function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('user_profile');
    const savedSessionStart = localStorage.getItem('session_started_at') || '';
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...parsed, session_started_at: parsed.session_started_at || savedSessionStart };
      } catch (e) {}
    }
    const uname = localStorage.getItem('username');
    const role = localStorage.getItem('role') || 'admin';
    return uname ? { username: uname, role, full_name: 'ผู้ดูแลระบบ ม.อ.', session_started_at: savedSessionStart } : null;
  });

  const [equipments, setEquipments] = useState([]);
  const [logs, setLogs] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [departmentsData, setDepartmentsData] = useState([]);
  const [locationsData, setLocationsData] = useState([]);
  const [audits, setAudits] = useState([]);
  const [disposals, setDisposals] = useState([]);
  const [fiscalYearsData, setFiscalYearsData] = useState([]);
  const [singleTagItem, setSingleTagItem] = useState(null);
  const [batchPrintData, setBatchPrintData] = useState(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Dialog ยืนยันการดำเนินการ (Confirm Modal)
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'ยืนยัน',
    cancelText: 'ยกเลิก',
    type: 'danger',
    onConfirm: null
  });

  const showConfirm = ({ title, message, confirmText = 'ยืนยัน', cancelText = 'ยกเลิก', type = 'danger', onConfirm }) => {
    setConfirmDialog({
      isOpen: true,
      title,
      message,
      confirmText,
      cancelText,
      type,
      onConfirm: async () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        if (onConfirm) await onConfirm();
      }
    });
  };

  const fetchAllData = async () => {
    try {
      const [eqRes, logsRes, repRes, catRes, deptRes, locRes, audRes, dispRes, fyRes] = await Promise.all([
        axios.get('http://localhost:5000/api/equipments').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/logs').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/maintenance').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/categories').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/departments').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/locations').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/audits').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/disposals').catch(() => ({ data: [] })),
        axios.get('http://localhost:5000/api/fiscal-years').catch(() => ({ data: [] }))
      ]);
      setEquipments(Array.isArray(eqRes.data) ? eqRes.data : []);
      setLogs(Array.isArray(logsRes.data) ? logsRes.data : []);
      setRepairs(Array.isArray(repRes.data) ? repRes.data : []);
      setCategories(Array.isArray(catRes.data) ? catRes.data : []);
      setDepartmentsData(Array.isArray(deptRes.data) ? deptRes.data : []);
      setLocationsData(Array.isArray(locRes.data) ? locRes.data : []);
      setAudits(Array.isArray(audRes.data) ? audRes.data : []);
      setDisposals(Array.isArray(dispRes.data) ? dispRes.data : []);
      setFiscalYearsData(Array.isArray(fyRes.data) ? fyRes.data : []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (currentUser) {
      const sessionStart = currentUser.session_started_at || localStorage.getItem('session_started_at') || new Date().toISOString();
      if (!localStorage.getItem('session_started_at')) {
        localStorage.setItem('session_started_at', sessionStart);
      }
      axios.defaults.headers.common['x-user-name'] = encodeURIComponent(currentUser.full_name || currentUser.username || '');
      axios.defaults.headers.common['x-user-username'] = encodeURIComponent(currentUser.username || '');
      axios.defaults.headers.common['x-user-role'] = encodeURIComponent(currentUser.role || '');
      axios.defaults.headers.common['x-session-start'] = encodeURIComponent(sessionStart);
      fetchAllData();
    } else {
      delete axios.defaults.headers.common['x-user-name'];
      delete axios.defaults.headers.common['x-user-username'];
      delete axios.defaults.headers.common['x-user-role'];
      delete axios.defaults.headers.common['x-session-start'];
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/api/logout', {
        username: currentUser?.username,
        full_name: currentUser?.full_name,
        role: currentUser?.role,
        session_started_at: currentUser?.session_started_at || localStorage.getItem('session_started_at') || ''
      });
    } catch {}
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    localStorage.removeItem('user_profile');
    localStorage.removeItem('session_started_at');
    setCurrentUser(null);
  };

  const handleOpenBatchPrint = (items, defaultSize = "standard") => {
    if (!items || items.length === 0) {
      alert('กรุณาเลือกครุภัณฑ์ที่ต้องการพิมพ์อย่างน้อย 1 รายการ');
      return;
    }
    setBatchPrintData({ items, size: defaultSize });
  };

  if (!currentUser) {
    return <LoginPage onLoginSuccess={u => setCurrentUser(u)} equipmentsCount={equipments.length || 1248} />;
  }

  const role = currentUser?.role || 'viewer';
  const isAdmin = role === 'admin';
  const isStaff = role === 'staff';
  const isCommittee = role === 'committee';
  const canManage = isAdmin || isStaff;
  const canAudit = isAdmin || isStaff || isCommittee;
  const canRepair = true; // ทุกสิทธิ์รวมถึงผู้ใช้งานทั่วไป (Viewer) สามารถเข้าดูและส่งแจ้งซ่อมได้

  return (
    <ConfirmContext.Provider value={{ showConfirm }}>
      <Router>
        <div className="flex h-screen overflow-hidden bg-slate-50 font-sans text-slate-800">
          {/* Sidebar — อยู่คงที่ fixed บนมือถือ, static/fixed ใน container บน desktop */}
          <Sidebar
            currentUser={currentUser}
            onLogout={handleLogout}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          {/* Right Main Content — เลื่อนเฉพาะส่วน main ด้านใน */}
          <div className={`flex-1 flex flex-col h-screen overflow-hidden min-w-0 ${(batchPrintData || singleTagItem) ? 'no-print' : ''}`}>
            <Topbar
              currentUser={currentUser}
              onLogout={handleLogout}
              onMenuToggle={() => setSidebarOpen(o => !o)}
              equipments={equipments}
              repairs={repairs}
              logs={logs}
              disposals={disposals}
            />

            <main className="flex-1 overflow-y-auto">
              <Routes>
                {/* หน้าที่ทุกสิทธิ์เข้าดูได้ */}
                <Route path="/" element={<Dashboard equipments={equipments} logs={logs} repairs={repairs} disposals={disposals} currentUser={currentUser} />} />
                <Route path="/manage" element={<Management equipments={equipments} categoriesData={categories} departmentsData={departmentsData} fetchAllData={fetchAllData} currentUser={currentUser} onOpenSingleTag={eq => setSingleTagItem(eq)} onOpenBatchPrint={handleOpenBatchPrint} onOpenImport={() => setIsImportModalOpen(true)} allowAdd={false} />} />
                <Route path="/tags" element={canManage ? <AssetTagsPage equipments={equipments} onOpenSingleTag={eq => setSingleTagItem(eq)} onOpenBatchPrint={handleOpenBatchPrint} /> : <Navigate to="/manage" replace />} />

                {/* หน้าเฉพาะ Admin และ เจ้าหน้าที่พัสดุ (Staff) */}
                <Route path="/purchase" element={canManage ? <PurchaseDetailsPage equipments={equipments} fiscalYearsData={fiscalYearsData} fetchAllData={fetchAllData} currentUser={currentUser} /> : <Navigate to="/manage" replace />} />
                <Route path="/categories" element={canManage ? <CategoriesPage equipments={equipments} categories={categories} fetchAllData={fetchAllData} currentUser={currentUser} onOpenSingleTag={eq => setSingleTagItem(eq)} /> : <Navigate to="/manage" replace />} />
                <Route path="/departments" element={canManage ? <DepartmentsPage equipments={equipments} departmentsData={departmentsData} locationsData={locationsData} fetchAllData={fetchAllData} currentUser={currentUser} onOpenSingleTag={eq => setSingleTagItem(eq)} /> : <Navigate to="/manage" replace />} />
                <Route path="/receive" element={canManage ? <ReceivePage equipments={equipments} categories={categories} departmentsData={departmentsData} locationsData={locationsData} fiscalYearsData={fiscalYearsData} fetchAllData={fetchAllData} currentUser={currentUser} onOpenSingleTag={eq => setSingleTagItem(eq)} onOpenBatchPrint={handleOpenBatchPrint} onOpenImport={() => setIsImportModalOpen(true)} /> : <Navigate to="/manage" replace />} />
                <Route path="/transfer" element={canManage ? <TransferPage equipments={equipments} logs={logs} departmentsData={departmentsData} locationsData={locationsData} fetchAllData={fetchAllData} currentUser={currentUser} /> : <Navigate to="/manage" replace />} />
                <Route path="/audit" element={canAudit ? <AuditPage equipments={equipments} audits={audits} fetchAllData={fetchAllData} currentUser={currentUser} /> : <Navigate to="/manage" replace />} />
                <Route path="/disposal" element={canManage ? <DisposalPage equipments={equipments} disposals={disposals} fetchAllData={fetchAllData} currentUser={currentUser} /> : <Navigate to="/manage" replace />} />
                <Route path="/logs" element={canManage ? <ReceivePage equipments={equipments} categories={categories} departmentsData={departmentsData} locationsData={locationsData} fiscalYearsData={fiscalYearsData} fetchAllData={fetchAllData} currentUser={currentUser} onOpenSingleTag={eq => setSingleTagItem(eq)} onOpenBatchPrint={handleOpenBatchPrint} onOpenImport={() => setIsImportModalOpen(true)} /> : <Navigate to="/manage" replace />} />

                {/* หน้าแจ้งซ่อม & ซ่อมบำรุง ทุกสิทธิ์รวมถึงผู้ใช้งานทั่วไป (Viewer) สามารถเข้าดูและส่งแจ้งซ่อมได้ */}
                <Route path="/repairs" element={<RepairsPage equipments={equipments} repairs={repairs} fetchAllData={fetchAllData} currentUser={currentUser} />} />

                {/* หน้าจัดการผู้ใช้ & สิทธิ์ เฉพาะ Admin เท่านั้น */}
                <Route 
                  path="/users" 
                  element={
                    isAdmin 
                      ? <UserManagement currentUser={currentUser} equipments={equipments} /> 
                      : <Navigate to="/manage" replace />
                  } 
                />

                <Route path="*" element={<Navigate to="/manage" replace />} />
              </Routes>
            </main>
          </div>

          {/* Single Print Modal */}
          {singleTagItem && <SingleTagModal equipment={singleTagItem} onClose={() => setSingleTagItem(null)} />}

          {/* Batch Print Modal */}
          {batchPrintData && (
            <BatchPrintModal equipments={batchPrintData.items} defaultSize={batchPrintData.size} onClose={() => setBatchPrintData(null)} />
          )}

          {/* Import Excel / CSV Modal */}
          {isImportModalOpen && (
            <ImportAssetsModal
              onClose={() => setIsImportModalOpen(false)}
              onImportSuccess={fetchAllData}
              equipments={equipments}
              categoriesData={categories}
              departmentsData={departmentsData}
              locationsData={locationsData}
              fiscalYearsData={fiscalYearsData}
            />
          )}

          {/* Confirmation Modal */}
          <ConfirmModal
            isOpen={confirmDialog.isOpen}
            title={confirmDialog.title}
            message={confirmDialog.message}
            confirmText={confirmDialog.confirmText}
            cancelText={confirmDialog.cancelText}
            type={confirmDialog.type}
            onConfirm={confirmDialog.onConfirm}
            onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
          />
        </div>
      </Router>
    </ConfirmContext.Provider>
  );
}

export default App;


import React, { useState } from 'react';
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle, Link as LinkIcon, Globe, FileUp } from 'lucide-react';
import { extractCandidateInfo } from '../services/gemini';
import { Candidate, ExtractionResult } from '../types';
import { generateId } from '../utils/uuid';
import { motion, AnimatePresence } from 'motion/react';

interface CVScannerProps {
  onCandidateAdded: (candidate: Candidate) => void;
}

type ScanMode = 'text' | 'file' | 'link';

export default function CVScanner({ onCandidateAdded }: CVScannerProps) {
  const [scanMode, setScanMode] = useState<ScanMode>('file');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [jobPosition, setJobPosition] = useState('Thiết kế Kiến trúc');
  const [jobTitle, setJobTitle] = useState('Nhân viên');
  const [department, setDepartment] = useState('JCA 1');
  const [location, setLocation] = useState('Hà Nội');
  const [source, setSource] = useState('TopCV');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        if (result && result.includes(',')) {
          const base64String = result.split(',')[1];
          resolve(base64String);
        } else {
          reject(new Error("Không thể đọc định dạng file."));
        }
      };
      reader.onerror = () => reject(new Error("Lỗi khi đọc file."));
    });
  };

  const handleScan = async () => {
    if (!jobPosition.trim()) {
      alert('Vui lòng nhập vị trí công việc.');
      return;
    }

    if (scanMode === 'text' && !text.trim()) {
      alert('Vui lòng dán nội dung CV.');
      return;
    }

    if (scanMode === 'file' && !file) {
      alert('Vui lòng chọn file CV.');
      return;
    }

    if (scanMode === 'link' && !url.trim()) {
      alert('Vui lòng nhập link CV.');
      return;
    }

    // Check for unsupported file types for inlineData
    if (scanMode === 'file' && file) {
      const unsupportedTypes = [
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      if (unsupportedTypes.includes(file.type)) {
        alert('Hiện tại hệ thống hỗ trợ tốt nhất cho file PDF và Text. Vui lòng chuyển đổi file Word sang PDF để tiếp tục.');
        return;
      }
    }
    
    setIsScanning(true);
    setError(null);
    setResult(null);
    
    try {
      let fileData;
      let base64;
      if (scanMode === 'file' && file) {
        base64 = await fileToBase64(file);
        fileData = { data: base64, mimeType: file.type || 'application/pdf' };
      }

      const extracted = await extractCandidateInfo(
        scanMode === 'text' ? text : '',
        jobPosition,
        fileData,
        scanMode === 'link' ? url : undefined
      );

      // Bundle CV data with the result
      const fullResult: ExtractionResult = {
        ...extracted,
        cvSource: scanMode === 'file' ? 'File' : (scanMode === 'link' ? 'URL' : 'Text'),
        cvData: scanMode === 'file' ? base64 : (scanMode === 'link' ? url : text),
        cvFileName: scanMode === 'file' ? file?.name : undefined
      };

      setResult(fullResult);
    } catch (err: any) {
      const errorMessage = err.message || 'Không thể trích xuất thông tin. Vui lòng thử lại.';
      setError(errorMessage);
      console.error("Scan error:", err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleConfirm = () => {
    if (!result) return;
    
    const newCandidate: Candidate = {
      ...result,
      id: generateId(),
      jobPosition,
      jobTitle,
      department,
      location,
      source,
      stage: 'Applied',
      appliedAt: new Date().toISOString(),
      rawText: result.cvSource === 'File' ? result.cvFileName : (result.cvSource === 'URL' ? result.cvData : result.cvData),
      cvSource: result.cvSource,
      cvData: result.cvData,
      cvFileName: result.cvFileName,
      evaluation: result.evaluation
    };
    
    try {
      onCandidateAdded(newCandidate);
      setResult(null);
      setText('');
      setUrl('');
      setFile(null);
      setJobPosition('Thiết kế Kiến trúc');
      setJobTitle('Nhân viên');
      setDepartment('JCA 1');
      setLocation('Hà Nội');
      setSource('TopCV');
      alert('Đã thêm ứng viên vào hệ thống!');
    } catch (err) {
      console.error("Error adding candidate:", err);
      alert('Lỗi: Không thể lưu ứng viên. Có thể do dung lượng bộ nhớ trình duyệt đã đầy (vượt quá 5MB). Vui lòng xóa bớt ứng viên cũ hoặc sử dụng link CV thay vì tải file.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900">CV Scanner</h2>
        <p className="text-slate-500">Tải lên file, dán link hoặc nội dung CV để AI tự động trích xuất dữ liệu.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Vị trí công việc</label>
              <select
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                value={jobPosition}
                onChange={(e) => setJobPosition(e.target.value)}
              >
                {['Thiết kế Kiến trúc', 'Thiết kế Cảnh quan', 'Thiết kế Nội thất', 'Thiết kế Quy hoạch', 'Kết cấu', 'Dự toán', 'Triển khai Kiến trúc', 'Triển khai Cảnh quan', 'HCNS Tổng hợp', 'Graphic Designer', 'Marcom', 'Kế toán', 'Kinh doanh'].map(pos => (
                  <option key={pos} value={pos}>{pos}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Chức vụ</label>
              <select
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
              >
                {['Nhân viên', 'Chuyên viên', 'KTS', 'Kỹ sư', 'Chủ trì', 'Teamleader', 'Phó Trưởng phòng', 'Trưởng phòng'].map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Phòng ban</label>
              <select
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              >
                {['JCA 1', 'JCA 2', 'JCP 1', 'JCP 2', 'JCL', 'JCVIZ', 'Triển khai', 'Kế toán', 'HCNS', 'Marcom', 'Kinh doanh'].map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Khu vực</label>
              <select
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              >
                <option value="Hà Nội">Hà Nội</option>
                <option value="TP. HCM">TP. HCM</option>
                <option value="Đà Nẵng">Đà Nẵng</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-md overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-slate-100 bg-slate-50/50">
              <button
                onClick={() => setScanMode('file')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-wider transition-all ${
                  scanMode === 'file' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <FileUp className="w-4 h-4" />
                File CV
              </button>
              <button
                onClick={() => setScanMode('link')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-wider transition-all ${
                  scanMode === 'link' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <LinkIcon className="w-4 h-4" />
                Link CV
              </button>
              <button
                onClick={() => setScanMode('text')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold uppercase tracking-wider transition-all ${
                  scanMode === 'text' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <FileText className="w-4 h-4" />
                Dán Text
              </button>
            </div>

            <div className="p-6 h-80 flex flex-col justify-center">
              {scanMode === 'file' && (
                <div className="space-y-4 text-center">
                  <div className="relative group cursor-pointer">
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 group-hover:border-blue-400 group-hover:bg-blue-50/30 transition-all">
                      <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Upload className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-medium text-slate-600">
                        {file ? file.name : 'Kéo thả hoặc chọn file CV'}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">Hỗ trợ PDF, TXT (Word vui lòng chuyển sang PDF)</p>
                    </div>
                  </div>
                </div>
              )}

              {scanMode === 'link' && (
                <div className="space-y-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div className="text-center mb-4">
                    <p className="text-sm font-medium text-slate-600">Nhập link CV trực tuyến</p>
                    <p className="text-xs text-slate-400">LinkedIn, Portfolio, Cloud Drive...</p>
                  </div>
                  <input
                    type="url"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                    placeholder="https://example.com/cv-candidate"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
              )}

              {scanMode === 'text' && (
                <textarea
                  className="w-full h-full p-4 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none font-sans"
                  placeholder="Dán nội dung CV tại đây..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              )}
            </div>

            <div className="px-6 pb-6">
              <button
                onClick={handleScan}
                disabled={isScanning || !jobPosition.trim() || (scanMode === 'text' && !text.trim()) || (scanMode === 'file' && !file) || (scanMode === 'link' && !url.trim())}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/20"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang quét...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Quét CV
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 min-h-[400px] flex flex-col shadow-md">
          <AnimatePresence mode="wait">
            {!result && !isScanning && !error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-4"
              >
                <Upload className="w-12 h-12 stroke-1" />
                <p className="text-sm">Kết quả sẽ hiển thị tại đây</p>
              </motion.div>
            )}

            {isScanning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center space-y-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-blue-50 border-t-blue-600 rounded-full animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-600">AI đang phân tích dữ liệu...</p>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-red-500 space-y-2"
              >
                <AlertCircle className="w-8 h-8" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6 flex-1"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-bold text-slate-900">Thông tin trích xuất</h3>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                      result.matchScore >= 80 ? 'bg-green-100 text-green-700' : 
                      result.matchScore >= 50 ? 'bg-amber-100 text-amber-700' : 
                      'bg-red-100 text-red-700'
                    }`}>
                      Match: {result.matchScore}%
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <ResultField label="Họ và tên" value={result.fullName} />
                    <ResultField label="Email" value={result.email} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <ResultField label="Vị trí ứng tuyển" value={jobPosition} />
                    <ResultField label="Chức vụ" value={jobTitle} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <ResultField label="Kinh nghiệm" value={`${result.yearsOfExperience} năm`} />
                    <ResultField label="Khu vực" value={result.location || 'N/A'} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phòng ban</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        placeholder="Nhập phòng ban..."
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nguồn ứng tuyển</label>
                      <select
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                      >
                        <option value="Vietnamworks">Vietnamworks</option>
                        <option value="TopCV">TopCV</option>
                        <option value="Linkedin">Linkedin</option>
                        <option value="Facebook">Facebook</option>
                        <option value="Giới thiệu Nội bộ">Giới thiệu Nội bộ</option>
                        <option value="Careerlink">Careerlink</option>
                        <option value="CareerViet">CareerViet</option>
                        <option value="Headhunt">Headhunt</option>
                      </select>
                    </div>
                  </div>

                  <ResultField label="Học vấn" value={result.education} />
                  {result.evaluation && (
                    <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 mt-2">
                      <label className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Đánh giá tóm tắt</label>
                      <p className="text-xs text-slate-700 leading-relaxed mt-1 italic">"{result.evaluation}"</p>
                    </div>
                  )}
                  <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Kỹ năng</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {result.skills.map((skill, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-md border border-blue-100">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-6 mt-auto">
                  <button
                    onClick={handleConfirm}
                    className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                  >
                    Xác nhận & Thêm ứng viên
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function ResultField({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="border-b border-gray-100 pb-2">
      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</label>
      <p className="text-sm text-gray-900 font-medium mt-0.5">{value || 'N/A'}</p>
    </div>
  );
}

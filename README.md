# youngpa
import React, { useState, useEffect } from 'react';
import { Camera, Ticket, Users, QrCode, CheckCircle, XCircle, Music, Map, HelpCircle, Gift } from 'lucide-react';

const FestivalBoothSystem = () => {
  const [mode, setMode] = useState('select');
  const [adminTab, setAdminTab] = useState('register');
  const [studentId, setStudentId] = useState('');
  const [boothId, setBoothId] = useState('');
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState('');
  const [studentData, setStudentData] = useState(null);
  const [stats, setStats] = useState({ totalStudents: 0, totalTickets: 0, usedTickets: 0 });
  const [performances, setPerformances] = useState([]);
  const [newPerformance, setNewPerformance] = useState({ time: '', title: '', performer: '' });
  const [performanceImage, setPerformanceImage] = useState('');
  const [boothMapImage, setBoothMapImage] = useState('');
  const [booths, setBooths] = useState([]);
  const [newBooth, setNewBooth] = useState({ id: '', name: '', description: '' });
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasswordError, setAdminPasswordError] = useState('');
  const [editingPerformance, setEditingPerformance] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const statsData = await window.storage.get('festival_stats', true);
      if (statsData) {
        setStats(JSON.parse(statsData.value));
      }
      
      const scheduleData = await window.storage.get('performance_schedule', true);
      if (scheduleData) {
        setPerformances(JSON.parse(scheduleData.value));
      }
      
      const perfImageData = await window.storage.get('performance_image', true);
      if (perfImageData) {
        setPerformanceImage(perfImageData.value);
      }
      
      const mapImageData = await window.storage.get('booth_map_image', true);
      if (mapImageData) {
        setBoothMapImage(mapImageData.value);
      }
      
      const boothsData = await window.storage.get('booths_info', true);
      if (boothsData) {
        setBooths(JSON.parse(boothsData.value));
      }
    } catch (error) {
      console.log('초기 데이터 로드 중...');
    }
  };

  const checkStudentTickets = async () => {
    if (!studentId.trim()) {
      setMessage('학번을 입력해주세요.');
      return;
    }

    try {
      const result = await window.storage.get(`student_${studentId}`, false);
      if (result) {
        const data = JSON.parse(result.value);
        setStudentData(data);
        setMessage('');
      } else {
        setMessage('등록되지 않은 학번입니다. 관리자에게 문의하세요.');
        setStudentData(null);
      }
    } catch (error) {
      console.error('학생 조회 오류:', error);
      setMessage('등록되지 않은 학번입니다. 관리자에게 문의하세요.');
      setStudentData(null);
    }
  };

  const useTicket = async () => {
    if (!studentId.trim() || !boothId.trim()) {
      setMessage('학번과 부스 ID를 모두 입력해주세요.');
      return;
    }

    try {
      const result = await window.storage.get(`student_${studentId}`, false);
      if (!result) {
        setMessage('등록되지 않은 학생입니다.');
        return;
      }

      const studentInfo = JSON.parse(result.value);
      
      if (studentInfo.tickets <= 0) {
        setMessage('❌ 사용 가능한 티켓이 없습니다.');
        return;
      }

      studentInfo.tickets -= 1;
      studentInfo.history.push({
        boothId: boothId,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleString('ko-KR')
      });

      await window.storage.set(`student_${studentId}`, JSON.stringify(studentInfo), false);

      // 통계 업데이트
      let currentStats = { totalStudents: 0, totalTickets: 0, usedTickets: 0 };
      try {
        const statsData = await window.storage.get('festival_stats', true);
        if (statsData) {
          currentStats = JSON.parse(statsData.value);
        }
      } catch (error) {
        // 통계가 없으면 초기값 사용
      }

      currentStats.usedTickets += 1;
      await window.storage.set('festival_stats', JSON.stringify(currentStats), true);
      setStats(currentStats);

      setMessage(`✅ 티켓 사용 완료! 남은 티켓: ${studentInfo.tickets}개`);
      setStudentData(studentInfo);
      setStudentId('');
      
    } catch (error) {
      console.error('티켓 사용 오류:', error);
      setMessage('티켓 사용 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  const registerStudent = async () => {
    if (!studentId.trim()) {
      setMessage('학번을 입력해주세요.');
      return;
    }

    try {
      let existingStudent = null;
      try {
        const result = await window.storage.get(`student_${studentId}`, false);
        existingStudent = result;
      } catch (error) {
        // 학생이 없는 경우는 정상
      }

      if (existingStudent) {
        setMessage('이미 등록된 학생입니다.');
        return;
      }

      const studentInfo = {
        studentId: studentId,
        tickets: 1,
        history: [],
        registeredAt: new Date().toISOString()
      };

      await window.storage.set(`student_${studentId}`, JSON.stringify(studentInfo), false);

      // 통계 업데이트
      let currentStats = { totalStudents: 0, totalTickets: 0, usedTickets: 0 };
      try {
        const statsData = await window.storage.get('festival_stats', true);
        if (statsData) {
          currentStats = JSON.parse(statsData.value);
        }
      } catch (error) {
        // 통계가 없으면 초기값 사용
      }

      currentStats.totalStudents += 1;
      currentStats.totalTickets += 1;
      await window.storage.set('festival_stats', JSON.stringify(currentStats), true);
      setStats(currentStats);

      setMessage(`✅ 학생 ${studentId} 등록 완료! (티켓 1개 지급)`);
      setStudentId('');
    } catch (error) {
      console.error('등록 오류:', error);
      setMessage('학생 등록 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  const addPerformance = async () => {
    if (!newPerformance.time || !newPerformance.title || !newPerformance.performer) {
      setMessage('모든 항목을 입력해주세요.');
      return;
    }

    try {
      const updatedPerformances = [...performances, { ...newPerformance, id: Date.now() }].sort((a, b) => a.time.localeCompare(b.time));
      await window.storage.set('performance_schedule', JSON.stringify(updatedPerformances), true);
      setPerformances(updatedPerformances);
      setNewPerformance({ time: '', title: '', performer: '' });
      setMessage('✅ 공연이 추가되었습니다.');
    } catch (error) {
      setMessage('공연 추가 중 오류가 발생했습니다.');
    }
  };

  const deletePerformance = async (id) => {
    try {
      const updatedPerformances = performances.filter(p => p.id !== id);
      await window.storage.set('performance_schedule', JSON.stringify(updatedPerformances), true);
      setPerformances(updatedPerformances);
      setMessage('✅ 공연이 삭제되었습니다.');
    } catch (error) {
      setMessage('공연 삭제 중 오류가 발생했습니다.');
    }
  };

  const startEditPerformance = (perf) => {
    setEditingPerformance({...perf});
  };

  const saveEditPerformance = async () => {
    if (!editingPerformance.time || !editingPerformance.title || !editingPerformance.performer) {
      setMessage('모든 항목을 입력해주세요.');
      return;
    }

    try {
      const updatedPerformances = performances.map(p => 
        p.id === editingPerformance.id ? editingPerformance : p
      ).sort((a, b) => a.time.localeCompare(b.time));
      
      await window.storage.set('performance_schedule', JSON.stringify(updatedPerformances), true);
      setPerformances(updatedPerformances);
      setEditingPerformance(null);
      setMessage('✅ 공연이 수정되었습니다.');
    } catch (error) {
      setMessage('공연 수정 중 오류가 발생했습니다.');
    }
  };

  const uploadPerformanceImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target.result;
      try {
        await window.storage.set('performance_image', base64, true);
        setPerformanceImage(base64);
        setMessage('✅ 공연 순서 이미지가 업로드되었습니다.');
      } catch (error) {
        setMessage('이미지 업로드 중 오류가 발생했습니다.');
      }
    };
    reader.readAsDataURL(file);
  };

  const uploadBoothMapImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target.result;
      try {
        await window.storage.set('booth_map_image', base64, true);
        setBoothMapImage(base64);
        setMessage('✅ 부스 배치도 이미지가 업로드되었습니다.');
      } catch (error) {
        setMessage('이미지 업로드 중 오류가 발생했습니다.');
      }
    };
    reader.readAsDataURL(file);
  };

  const addBooth = async () => {
    if (!newBooth.id || !newBooth.name || !newBooth.description) {
      setMessage('모든 항목을 입력해주세요.');
      return;
    }

    try {
      const updatedBooths = [...booths, { ...newBooth }].sort((a, b) => a.id.localeCompare(b.id));
      await window.storage.set('booths_info', JSON.stringify(updatedBooths), true);
      setBooths(updatedBooths);
      setNewBooth({ id: '', name: '', description: '' });
      setMessage('✅ 부스가 추가되었습니다.');
    } catch (error) {
      setMessage('부스 추가 중 오류가 발생했습니다.');
    }
  };

  const deleteBooth = async (id) => {
    try {
      const updatedBooths = booths.filter(b => b.id !== id);
      await window.storage.set('booths_info', JSON.stringify(updatedBooths), true);
      setBooths(updatedBooths);
      setMessage('✅ 부스가 삭제되었습니다.');
    } catch (error) {
      setMessage('부스 삭제 중 오류가 발생했습니다.');
    }
  };

  const getBoothInfo = (boothId) => {
    return booths.find(b => b.id === boothId);
  };

  const checkAdminPassword = () => {
    const correctPassword = '123456789';
    if (adminPassword === correctPassword) {
      setIsAdminAuthenticated(true);
      setAdminPasswordError('');
      setAdminPassword('');
    } else {
      setAdminPasswordError('비밀번호가 올바르지 않습니다.');
      setAdminPassword('');
    }
  };

  const resetAllData = async () => {
    if (!confirm('정말 모든 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return;
    }

    try {
      await window.storage.set('festival_stats', JSON.stringify({ totalStudents: 0, totalTickets: 0, usedTickets: 0 }), true);
      setStats({ totalStudents: 0, totalTickets: 0, usedTickets: 0 });
      setMessage('✅ 모든 통계가 초기화되었습니다.');
    } catch (error) {
      setMessage('데이터 초기화 중 오류가 발생했습니다.');
    }
  };

  if (mode === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 p-4">
        <div className="max-w-md mx-auto pt-20">
          <h1 className="text-4xl font-bold text-white text-center mb-12">
            🎪 학교 축제
          </h1>
          <div className="space-y-3">
            {/* 첫 번째 줄 */}
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setMode('guide')}
                className="bg-white text-blue-600 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <HelpCircle className="w-8 h-8 mx-auto mb-1" />
                <div className="text-sm font-bold">사용방법</div>
              </button>
              <button
                onClick={() => setMode('event')}
                className="bg-white text-purple-600 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <Gift className="w-8 h-8 mx-auto mb-1" />
                <div className="text-sm font-bold">이벤트</div>
                <div className="text-xs text-gray-600">안내</div>
              </button>
              <button
                onClick={() => setMode('admin')}
                className="bg-white text-red-600 rounded-2xl p-4 shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <Users className="w-8 h-8 mx-auto mb-1" />
                <div className="text-sm font-bold">관리자</div>
                <div className="text-xs text-gray-600">모드</div>
              </button>
            </div>

            {/* 두 번째 줄 */}
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setMode('booth')}
                className="bg-white text-pink-600 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <QrCode className="w-10 h-10 mx-auto mb-2" />
                <div className="text-lg font-bold">호떡 모드</div>
                <div className="text-xs text-gray-600">티켓 사용</div>
              </button>
              <button
                onClick={() => setMode('boothmap')}
                className="bg-white text-green-600 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <Map className="w-10 h-10 mx-auto mb-2" />
                <div className="text-lg font-bold">부스 위치</div>
                <div className="text-xs text-gray-600">안내</div>
              </button>
              <button
                onClick={() => setMode('performance')}
                className="bg-white text-orange-600 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <Music className="w-10 h-10 mx-auto mb-2" />
                <div className="text-lg font-bold">공연 순서</div>
                <div className="text-xs text-gray-600">안내</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'booth') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500 to-teal-600 p-4">
        <div className="max-w-md mx-auto pt-8">
          <button
            onClick={() => { setMode('select'); setMessage(''); setBoothId(''); setStudentId(''); }}
            className="text-white mb-4"
          >
            ← 뒤로 가기
          </button>
          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <QrCode className="text-green-500" />
              호떡 모드
            </h2>
            
            {/* 사용 안내 */}
            <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4 mb-6">
              <h3 className="font-bold text-yellow-800 mb-2">📌 사용 방법</h3>
              <ol className="text-sm text-gray-700 space-y-1 ml-4 list-decimal">
                <li>학생들은 부여받은 각각의 고유번호를 '고유번호' 칸에 입력한 채로 기다립니다.</li>
                <li>호떡 부스에서 관리자가 확인 후 호떡을 받으면 됩니다.</li>
                <li>고유 번호를 <span className="text-red-600 font-bold">정확하게</span> 입력해주세요.</li>
              </ol>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="부스 ID (예: BOOTH001)"
                value={boothId}
                onChange={(e) => setBoothId(e.target.value)}
                className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none"
              />
              <input
                type="text"
                placeholder="고유 번호"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none"
              />
              <button
                onClick={useTicket}
                disabled={scanning}
                className="w-full bg-green-500 text-white rounded-xl p-4 font-bold hover:bg-green-600 transition-colors disabled:bg-gray-400 flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                티켓 사용하기
              </button>
              {message && (
                <div className={`p-4 rounded-xl text-sm font-semibold ${
                  message.includes('✅') ? 'bg-green-100 text-green-800' : 
                  message.includes('❌') ? 'bg-red-100 text-red-800' : 
                  'bg-blue-100 text-blue-800'
                }`}>
                  {message}
                </div>
              )}
              {studentData && (
                <div className="bg-gray-50 rounded-2xl p-4 mt-4">
                  <div className="text-sm text-gray-600">현재 학생</div>
                  <div className="text-xl font-bold">고유번호: {studentData.studentId}</div>
                  <div className="text-lg mt-2">남은 티켓: <span className="font-bold text-green-600">{studentData.tickets}개</span></div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'admin') {
    // 비밀번호 인증 화면
    if (!isAdminAuthenticated) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-gray-700 to-gray-900 p-4">
          <div className="max-w-md mx-auto pt-20">
            <button
              onClick={() => { setMode('select'); setAdminPassword(''); setAdminPasswordError(''); }}
              className="text-white mb-4"
            >
              ← 뒤로 가기
            </button>
            <div className="bg-white rounded-3xl p-8 shadow-xl">
              <div className="text-center mb-8">
                <div className="bg-red-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="text-red-600 w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">관리자 인증</h2>
                <p className="text-gray-600 text-sm mt-2">관리자 비밀번호를 입력하세요</p>
              </div>
              
              <div className="space-y-4">
                <input
                  type="password"
                  placeholder="비밀번호 입력"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      checkAdminPassword();
                    }
                  }}
                  className="w-full p-4 border-2 border-gray-300 rounded-xl focus:border-red-500 focus:outline-none text-center text-lg"
                />
                
                {adminPasswordError && (
                  <div className="p-3 bg-red-100 text-red-800 rounded-xl text-sm text-center">
                    {adminPasswordError}
                  </div>
                )}
                
                <button
                  onClick={checkAdminPassword}
                  className="w-full bg-red-600 text-white rounded-xl p-4 font-bold hover:bg-red-700 transition-colors"
                >
                  로그인
                </button>
              </div>
              
              <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                <h4 className="font-semibold text-gray-800 mb-2">📋 관리자 기능</h4>
                <ul className="text-xs text-gray-600 space-y-1 ml-4 list-disc">
                  <li>학생 등록 및 고유번호 지급 (1인 당 1개)</li>
                  <li>전체 통계 확인 (등록 학생, 발급/사용 티켓)</li>
                  <li>공연 순서 이미지 및 일정 관리</li>
                  <li>부스 배치도 이미지 업로드</li>
                  <li>부스 정보 등록 및 관리</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // 인증 후 관리자 패널
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-700 to-gray-900 p-4">
        <div className="max-w-md mx-auto pt-8">
          <div className="flex justify-between items-center mb-4">
            <button
              onClick={() => { 
                setMode('select'); 
                setMessage(''); 
                setStudentId(''); 
                setAdminTab('register');
                setIsAdminAuthenticated(false);
              }}
              className="text-white"
            >
              ← 로그아웃
            </button>
            <span className="text-white text-sm">✅ 관리자 로그인됨</span>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Users className="text-gray-700" />
              관리자 패널
            </h2>
            
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => { setAdminTab('register'); setMessage(''); }}
                className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-colors text-sm ${
                  adminTab === 'register' 
                    ? 'bg-gray-800 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                학생 등록
              </button>
              <button
                onClick={() => { setAdminTab('schedule'); setMessage(''); }}
                className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-colors text-sm ${
                  adminTab === 'schedule' 
                    ? 'bg-gray-800 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                공연 순서
              </button>
              <button
                onClick={() => { setAdminTab('booths'); setMessage(''); }}
                className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-colors text-sm ${
                  adminTab === 'booths' 
                    ? 'bg-gray-800 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                부스 관리
              </button>
            </div>

            {adminTab === 'register' && (
              <>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-blue-100 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.totalStudents}</div>
                    <div className="text-xs text-blue-800">등록 학생</div>
                  </div>
                  <div className="bg-green-100 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.totalTickets}</div>
                    <div className="text-xs text-green-800">발급 티켓</div>
                  </div>
                  <div className="bg-red-100 rounded-xl p-3 text-center">
                    <div className="text-2xl font-bold text-red-600">{stats.usedTickets}</div>
                    <div className="text-xs text-red-800">사용 티켓</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold text-gray-700">학생 등록</h3>
                  <input
                    type="text"
                    placeholder="고유 번호 입력"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-gray-500 focus:outline-none"
                  />
                  <button
                    onClick={registerStudent}
                    className="w-full bg-gray-800 text-white rounded-xl p-3 font-bold hover:bg-gray-900 transition-colors"
                  >
                    학생 등록 (티켓 1개 지급)
                  </button>
                  <button
                    onClick={resetAllData}
                    className="w-full bg-red-600 text-white rounded-xl p-3 font-bold hover:bg-red-700 transition-colors"
                  >
                    전체 통계 초기화
                  </button>
                  {message && (
                    <div className={`p-3 rounded-xl text-sm ${
                      message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {message}
                    </div>
                  )}
                </div>
              </>
            )}

            {adminTab === 'schedule' && (
              <div className="space-y-4">
                <div className="bg-purple-50 rounded-2xl p-4 space-y-3">
                  <h3 className="font-bold text-gray-700">공연 순서 이미지 업로드</h3>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={uploadPerformanceImage}
                    className="w-full text-sm"
                  />
                  {performanceImage && (
                    <div className="mt-2">
                      <img src={performanceImage} alt="공연 순서" className="w-full rounded-lg" />
                    </div>
                  )}
                </div>

                <div className="bg-green-50 rounded-2xl p-4 space-y-3">
                  <h3 className="font-bold text-gray-700">부스 배치도 이미지 업로드</h3>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={uploadBoothMapImage}
                    className="w-full text-sm"
                  />
                  {boothMapImage && (
                    <div className="mt-2">
                      <img src={boothMapImage} alt="부스 배치도" className="w-full rounded-lg" />
                    </div>
                  )}
                </div>

                <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                  <h3 className="font-bold text-gray-700">공연 추가</h3>
                  <input
                    type="time"
                    value={newPerformance.time}
                    onChange={(e) => setNewPerformance({...newPerformance, time: e.target.value})}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-gray-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="공연 제목"
                    value={newPerformance.title}
                    onChange={(e) => setNewPerformance({...newPerformance, title: e.target.value})}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-gray-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="공연자"
                    value={newPerformance.performer}
                    onChange={(e) => setNewPerformance({...newPerformance, performer: e.target.value})}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-gray-500 focus:outline-none"
                  />
                  <button
                    onClick={addPerformance}
                    className="w-full bg-gray-800 text-white rounded-lg p-2 font-semibold hover:bg-gray-900 transition-colors"
                  >
                    공연 추가
                  </button>
                </div>

                {message && (
                  <div className={`p-3 rounded-xl text-sm ${
                    message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {message}
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="font-bold text-gray-700">공연 일정 ({performances.length})</h3>
                  {performances.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      등록된 공연이 없습니다
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {editingPerformance ? (
                        <div className="bg-blue-50 rounded-xl p-4 space-y-3">
                          <h4 className="font-bold text-blue-800">공연 수정</h4>
                          <input
                            type="time"
                            value={editingPerformance.time}
                            onChange={(e) => setEditingPerformance({...editingPerformance, time: e.target.value})}
                            className="w-full p-2 border-2 border-blue-300 rounded-lg focus:border-blue-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="공연 제목"
                            value={editingPerformance.title}
                            onChange={(e) => setEditingPerformance({...editingPerformance, title: e.target.value})}
                            className="w-full p-2 border-2 border-blue-300 rounded-lg focus:border-blue-500 focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="공연자"
                            value={editingPerformance.performer}
                            onChange={(e) => setEditingPerformance({...editingPerformance, performer: e.target.value})}
                            className="w-full p-2 border-2 border-blue-300 rounded-lg focus:border-blue-500 focus:outline-none"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={saveEditPerformance}
                              className="flex-1 bg-blue-600 text-white rounded-lg p-2 font-semibold hover:bg-blue-700 transition-colors"
                            >
                              저장
                            </button>
                            <button
                              onClick={() => setEditingPerformance(null)}
                              className="flex-1 bg-gray-400 text-white rounded-lg p-2 font-semibold hover:bg-gray-500 transition-colors"
                            >
                              취소
                            </button>
                          </div>
                        </div>
                      ) : null}
                      
                      {performances.map((perf) => (
                        <div key={perf.id} className="bg-gray-50 rounded-xl p-3 flex justify-between items-center">
                          <div>
                            <div className="font-bold text-gray-800">{perf.time} - {perf.title}</div>
                            <div className="text-sm text-gray-600">{perf.performer}</div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => startEditPerformance(perf)}
                              className="text-blue-500 hover:text-blue-700 font-bold text-sm px-2"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => deletePerformance(perf.id)}
                              className="text-red-500 hover:text-red-700 font-bold"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {adminTab === 'booths' && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                  <h3 className="font-bold text-gray-700">부스 추가</h3>
                  <input
                    type="text"
                    placeholder="부스 ID (예: BOOTH001)"
                    value={newBooth.id}
                    onChange={(e) => setNewBooth({...newBooth, id: e.target.value})}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-gray-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="부스 이름 (예: 과학 동아리 WISE)"
                    value={newBooth.name}
                    onChange={(e) => setNewBooth({...newBooth, name: e.target.value})}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-gray-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="부스 설명 (예: 중화반응과 양적 관계 확인하기)"
                    value={newBooth.description}
                    onChange={(e) => setNewBooth({...newBooth, description: e.target.value})}
                    className="w-full p-2 border-2 border-gray-300 rounded-lg focus:border-gray-500 focus:outline-none"
                  />
                  <button
                    onClick={addBooth}
                    className="w-full bg-gray-800 text-white rounded-lg p-2 font-semibold hover:bg-gray-900 transition-colors"
                  >
                    부스 추가
                  </button>
                </div>

                {message && (
                  <div className={`p-3 rounded-xl text-sm ${
                    message.includes('✅') ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {message}
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="font-bold text-gray-700">부스 목록 ({booths.length})</h3>
                  {booths.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      등록된 부스가 없습니다
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {booths.map((booth) => (
                        <div key={booth.id} className="bg-gray-50 rounded-xl p-3 flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-bold text-gray-800">{booth.id}</div>
                            <div className="text-sm font-semibold text-purple-600">{booth.name}</div>
                            <div className="text-xs text-gray-600 mt-1">{booth.description}</div>
                          </div>
                          <button
                            onClick={() => deleteBooth(booth.id)}
                            className="text-red-500 hover:text-red-700 font-bold ml-2"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'boothmap') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 to-emerald-500 p-4">
        <div className="max-w-md mx-auto pt-8">
          <button
            onClick={() => setMode('select')}
            className="text-white mb-4"
          >
            ← 뒤로 가기
          </button>
          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Map className="text-green-500" />
              부스 배치도
            </h2>
            
            {boothMapImage ? (
              <div className="space-y-4">
                <img 
                  src={boothMapImage} 
                  alt="부스 배치도" 
                  className="w-full rounded-2xl shadow-lg"
                />
              </div>
            ) : (
              <div className="text-center py-12">
                <Map className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">아직 부스 배치도가 등록되지 않았습니다.</p>
                <p className="text-sm text-gray-400 mt-2">관리자가 배치도를 등록하면 여기에 표시됩니다.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'event') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-500 p-4">
        <div className="max-w-md mx-auto pt-8">
          <button
            onClick={() => setMode('select')}
            className="text-white mb-4"
          >
            ← 뒤로 가기
          </button>
          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Gift className="text-purple-500" />
              이벤트 안내
            </h2>
            
            <div className="space-y-4">
              {/* 이벤트 1 - 가장 크게 */}
              <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-3xl p-6 shadow-lg">
                <div className="text-center mb-4">
                  <div className="text-3xl font-black text-white mb-2">🍯 영파가 오늘 직접 쏜다! 🍯</div>
                  <div className="inline-block bg-white bg-opacity-90 rounded-full px-4 py-2 mt-2">
                    <span className="text-orange-600 font-bold">📍 장소: 운동장</span>
                  </div>
                </div>
                <div className="bg-white bg-opacity-95 rounded-2xl p-4 text-center">
                  <p className="text-xl font-bold text-gray-800">뜨끈바삭 호떡 먹고</p>
                  <p className="text-xl font-bold text-gray-800">축제 더 신나게 즐기자!</p>
                </div>
              </div>

              {/* 이벤트 2 */}
              <div className="bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl p-5 shadow-lg">
                <h3 className="text-2xl font-bold text-white mb-2">🔍 범인은 바로 너!</h3>
                <div className="bg-white bg-opacity-90 rounded-xl p-4 space-y-2">
                  <p className="text-sm font-semibold text-red-600">📍 영파관 1층 포토부스 옆</p>
                  <p className="text-sm text-gray-800 leading-relaxed">
                    영파여고의 금괴가 사라졌다?! 범인을 찾아라! (교사 2명) 
                    힌트는 크라임 씬에 숨어있어요. 정확하게! 많이! 빨리 찾을수록 
                    <span className="font-bold text-yellow-600"> 경품 당첨 확률 UP!</span>
                  </p>
                </div>
              </div>

              {/* 이벤트 3 */}
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl p-5 shadow-lg">
                <h3 className="text-2xl font-bold text-white mb-2">🏆 우리 반이 최고야!</h3>
                <div className="bg-white bg-opacity-90 rounded-xl p-4 space-y-2">
                  <p className="text-sm font-semibold text-blue-600">📍 영파관 2층 복도</p>
                  <p className="text-sm text-gray-800 leading-relaxed">
                    우리 반의 매력을 뽐내라! '우리 반이 최고야!' 작품 전시. 
                    교사투표로 <span className="font-bold text-yellow-600">TOP 3</span>를 뽑아요. 
                    순위에 오른 반은 큐티뽀짝 상품 <span className="font-bold text-yellow-600">GET!</span>
                  </p>
                </div>
              </div>

              {/* 이벤트 4 */}
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 shadow-lg">
                <h3 className="text-2xl font-bold text-white mb-2">👤 WHO ARE YOU?</h3>
                <div className="bg-white bg-opacity-90 rounded-xl p-4 space-y-2">
                  <p className="text-sm font-semibold text-indigo-600">📍 동암관 2층 학년운영부 게시판</p>
                  <p className="text-sm text-gray-800 leading-relaxed">
                    "이 그림...설마 000쌤?!" 교사 10명을 캐리커처로 표현! 
                    누구인지 맞혀보세요! <span className="font-bold text-yellow-600">5명 이상 맞추면</span> 추첨으로 선물을!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'performance') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-500 to-pink-600 p-4">
        <div className="max-w-md mx-auto pt-8">
          <button
            onClick={() => setMode('select')}
            className="text-white mb-4"
          >
            ← 뒤로 가기
          </button>
          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Music className="text-orange-500" />
              공연 순서
            </h2>
            
            {performanceImage ? (
              <div className="space-y-4">
                {performances.length > 0 && (
                  <div className="space-y-4">
                    {/* 1부 공연 */}
                    <div className="bg-gradient-to-r from-orange-50 to-pink-50 rounded-2xl p-4">
                      <h3 className="font-bold text-gray-800 mb-3 text-center text-lg">🎭 1부 공연</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {performances.filter(perf => {
                          const hour = parseInt(perf.time.split(':')[0]);
                          return hour >= 13 && hour < 14;
                        }).map((perf) => (
                          <div key={perf.id} className="bg-white rounded-lg p-3 shadow-sm">
                            <div className="text-center">
                              <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold block mb-2">
                                {perf.time}
                              </span>
                              <div className="font-bold text-gray-800 text-sm">{perf.title}</div>
                              <div className="text-xs text-gray-600 mt-1">{perf.performer}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 2부 공연 */}
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4">
                      <h3 className="font-bold text-gray-800 mb-3 text-center text-lg">🎪 2부 공연</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {performances.filter(perf => {
                          const hour = parseInt(perf.time.split(':')[0]);
                          return hour >= 14 && hour < 16;
                        }).map((perf) => (
                          <div key={perf.id} className="bg-white rounded-lg p-3 shadow-sm">
                            <div className="text-center">
                              <span className="bg-purple-500 text-white px-3 py-1 rounded-full text-sm font-bold block mb-2">
                                {perf.time}
                              </span>
                              <div className="font-bold text-gray-800 text-sm">{perf.title}</div>
                              <div className="text-xs text-gray-600 mt-1">{perf.performer}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                
                <img 
                  src={performanceImage} 
                  alt="공연 순서표" 
                  className="w-full rounded-2xl shadow-lg"
                />
              </div>
            ) : (
              <div className="text-center py-12">
                <Music className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500">아직 공연 순서가 등록되지 않았습니다.</p>
                <p className="text-sm text-gray-400 mt-2">관리자가 공연 일정을 등록하면 여기에 표시됩니다.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'guide') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-cyan-500 p-4">
        <div className="max-w-md mx-auto pt-8">
          <button
            onClick={() => setMode('select')}
            className="text-white mb-4"
          >
            ← 뒤로 가기
          </button>
          <div className="bg-white rounded-3xl p-6 shadow-xl">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <HelpCircle className="text-blue-500" />
              사용방법
            </h2>
            
            <div className="space-y-4">
              <div className="bg-pink-50 rounded-2xl p-4 border-2 border-pink-200">
                <div className="flex items-center gap-2 mb-2">
                  <QrCode className="text-pink-600 w-6 h-6" />
                  <h3 className="font-bold text-pink-800 text-lg">호떡 모드</h3>
                </div>
                <ol className="text-sm text-gray-700 space-y-1 ml-8 list-decimal">
                  <li>학생들은 부여받은 각각의 고유번호를 '고유번호' 칸에 입력한 채로 기다립니다.</li>
                  <li>호떡 부스에서 관리자가 확인 후 호떡을 받으면 됩니다.</li>
                  <li>고유 번호를 <span className="text-red-600 font-bold">정확하게</span> 입력해주세요.</li>
                </ol>
              </div>

              <div className="bg-green-50 rounded-2xl p-4 border-2 border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <Map className="text-green-600 w-6 h-6" />
                  <h3 className="font-bold text-green-800 text-lg">부스 위치 안내</h3>
                </div>
                <ul className="text-sm text-gray-700 space-y-1 ml-8 list-disc">
                  <li>학교 건물 배치도 확인</li>
                  <li>각 부스의 위치 파악</li>
                </ul>
              </div>

              <div className="bg-orange-50 rounded-2xl p-4 border-2 border-orange-200">
                <div className="flex items-center gap-2 mb-2">
                  <Music className="text-orange-600 w-6 h-6" />
                  <h3 className="font-bold text-orange-800 text-lg">공연 순서 안내</h3>
                </div>
                <ul className="text-sm text-gray-700 space-y-1 ml-8 list-disc">
                  <li>축제 공연 일정표 확인</li>
                  <li>공연 시간, 제목, 공연자 정보 보기</li>
                  <li>시간대별 공연 순서 확인</li>
                </ul>
              </div>

              <div className="bg-purple-50 rounded-2xl p-4 border-2 border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Gift className="text-purple-600 w-6 h-6" />
                  <h3 className="font-bold text-purple-800 text-lg">이벤트 안내</h3>
                </div>
                <ul className="text-sm text-gray-700 space-y-1 ml-8 list-disc">
                  <li>축제 기간 중 진행되는 특별 이벤트</li>
                  <li>경품 및 상품 정보</li>
                  <li>이벤트 참여 방법 안내</li>
                </ul>
              </div>

              <div className="bg-gray-100 rounded-2xl p-4 mt-4">
                <h3 className="font-bold text-gray-800 mb-2">💡 참고사항</h3>
                <ul className="text-sm text-gray-700 space-y-1 ml-4 list-disc">
                  <li>티켓은 한 번 사용하면 복구할 수 없습니다</li>
                  <li>고유 번호를 <span className="text-red-600 font-bold">정확하게</span> 입력해주세요</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default FestivalBoothSystem;

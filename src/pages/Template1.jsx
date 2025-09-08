import React, { useState, useEffect, useRef } from 'react';

// Helper function to calculate prizes from a 5-digit number
const getPrizes = (number) => {
  if (!number || number.length < 5 || number.includes(' ')) {
    return [
      { label: 'ເລກ 5 ໂຕ', value: '...' },
      { label: 'ເລກ 4 ໂຕ', value: '...' },
      { label: 'ເລກ 3 ໂຕ', value: '...' },
      { label: 'ເລກ 2 ໂຕເທິງ', value: '...' },
      { label: 'ເລກ 2 ໂຕລຸ່ມ', value: '...' },
    ];
  }
  return [
    { label: 'ເລກ 5 ໂຕ', value: number },
    { label: 'ເລກ 4 ໂຕ', value: number.slice(-4) },
    { label: 'ເລກ 3 ໂຕ', value: number.slice(-3) },
    { label: 'ເລກ 2 ໂຕເທິງ', value: number.slice(-2) },
    { label: 'ເລກ 2 ໂຕລຸ່ມ', value: number.slice(0, 2) },
  ];
};

// Default data for when no props are passed
const defaultLatestResult = {
  date: 'ງວດປະຈຳວັນທີ່ 4 ກັນຍາ 2025',
  mainNumber: '10572', // เลขที่จะหยุดที่ตำแหน่งนี้
  time: 'ອອກຜົນລາງວັນ 10:30',
};

const defaultHistoryResults = [
    { date: '2025-09-04', num5: '00000', num3: '000', num2top: '00', num2bottom: '00' },
];

const defaultBanners = {
    header: 'https://placehold.jp/1030x250.png',
    side: [
        'https://placehold.co/600x400/EEE/31343C',
        'https://placehold.co/600x400/EEE/31343C',
        'https://placehold.co/600x400/EEE/31343C',
    ]
}

// Local storage helpers per-domain
const loadDomainConfig = (domain) => {
  try {
    const raw = localStorage.getItem(`domain-config:${domain}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const saveDomainConfig = (domain, cfg) => {
  try { localStorage.setItem(`domain-config:${domain}`, JSON.stringify(cfg)); } catch {}
};

function LaoLotteryTemplate({ 
    latestResult = defaultLatestResult, 
    historyResults = defaultHistoryResults, 
    banners: bannersProp = defaultBanners,
    onAnimationComplete = () => {},
    domain = 'localhost',
    isAdmin = false,
}) {
  const [displayDigits, setDisplayDigits] = useState([' ', ' ', ' ', ' ', ' ']);
  const [banners, setBanners] = useState(bannersProp);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [stepDelayMs, setStepDelayMs] = useState(1000); // default 1s between stops for demo
  const [autoStartTime, setAutoStartTime] = useState('');
  const timersRef = useRef([]);

  // Load per-domain config on mount/domain change
  useEffect(() => {
    const cfg = loadDomainConfig(domain);
    if (cfg) {
      if (cfg.banners) setBanners(cfg.banners);
      if (cfg.stepDelayMs) setStepDelayMs(cfg.stepDelayMs);
      if (cfg.autoStartTime) setAutoStartTime(cfg.autoStartTime);
    }
  }, [domain]);

  // Auto start by time (HH:mm)
  useEffect(() => {
    if (!autoStartTime) return;
    const tick = setInterval(() => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const cur = `${hh}:${mm}`;
      if (cur === autoStartTime && !shouldAnimate) {
        startAnimation();
      }
    }, 1000);
    return () => clearInterval(tick);
  }, [autoStartTime, shouldAnimate]);

  // Core animation when shouldAnimate toggles true
  useEffect(() => {
    timersRef.current.forEach(id => clearInterval(id));
    timersRef.current = [];

    if (!shouldAnimate) return;

    // สร้างเลขสุ่มใหม่ทุกครั้งที่เริ่มแอนิเมชัน
    const generateRandomNumber = () => {
      return Array.from({length: 5}, () => Math.floor(Math.random() * 10)).join('');
    };

    const finalNumber = generateRandomNumber();

    // Start all spinners - สุ่มทุกตัวอย่างต่อเนื่อง
    for (let i = 0; i < 5; i++) {
      const spinner = setInterval(() => {
        setDisplayDigits(currentDigits => {
          const newDigits = [...currentDigits];
          // สุ่มเลขใหม่ทุกครั้ง ไม่เช็คเงื่อนไข
          newDigits[i] = Math.floor(Math.random() * 10);
          return newDigits;
        });
      }, 100); // เพิ่มความช้าเล็กน้อยให้เห็นการสุ่มชัดเจนขึ้น
      timersRef.current.push(spinner);
    }

    // Staggered stops - หยุดที่เลขสุ่มใหม่
    for (let i = 0; i < 5; i++) {
      const stopper = setTimeout(() => {
        clearInterval(timersRef.current[i]);
        setDisplayDigits(currentDigits => {
          const newDigits = [...currentDigits];
          newDigits[i] = parseInt(finalNumber[i]); // หยุดที่เลขสุ่มใหม่
          return newDigits;
        });
        if (i === 4) { // ตัวสุดท้าย (index 4)
          // บันทึกผลลัพธ์เลขสุ่มใหม่
          const today = new Date();
          const formattedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
          const newHistoryEntry = {
            date: formattedDate,
            num5: finalNumber,
            num3: finalNumber.slice(-3),
            num2top: finalNumber.slice(-2),
            num2bottom: finalNumber.slice(0, 2),
          };
          onAnimationComplete(newHistoryEntry);
          setShouldAnimate(false);
        }
      }, (i + 1) * stepDelayMs);
      timersRef.current.push(stopper);
    }

    return () => {
      timersRef.current.forEach(id => clearInterval(id));
      timersRef.current = [];
    };
  }, [shouldAnimate, stepDelayMs, onAnimationComplete]);

  const prizes = getPrizes(displayDigits.join(''));

  const saveBanners = () => {
    const cfg = loadDomainConfig(domain) || {};
    cfg.banners = banners;
    saveDomainConfig(domain, cfg);
  };
  const saveSchedule = () => {
    const cfg = loadDomainConfig(domain) || {};
    cfg.stepDelayMs = stepDelayMs;
    cfg.autoStartTime = autoStartTime;
    saveDomainConfig(domain, cfg);
  };
  const startAnimation = () => setShouldAnimate(true);
  const stopAnimation = () => {
    // stop all timers and finalize immediately
    timersRef.current.forEach(id => clearInterval(id));
    timersRef.current = [];
    const target = latestResult.mainNumber;
    setDisplayDigits(target.split(''));
    setShouldAnimate(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-4 font-['Saysettha_OT']">
      <div className="w-full max-w-4xl">
        {/* Header Banner */}
        <div className="mb-4">
            <img src={banners.header} alt="Header Banner" className="w-full h-auto max-h-60 object-cover"/>
        </div>

        <div className="flex flex-col md:flex-row gap-3">
            {/* Left Column: Lottery Content */}
            <div className="w-full md:w-3/5 lg:w-2/3 pr-0 md:pr-2">
                <div className="bg-white p-3 border-2 border-black space-y-3">
                    <div className="border-2 border-black">
                        <div className="text-center p-3">
                            <h1 className="text-lg font-semibold">ງວດປະຈຳວັນທີ່ 4 ກັນຍາ 2025</h1>
                            <p className="text-7xl font-bold my-1 tracking-wider h-24 flex justify-center items-center">
                            {displayDigits.map((digit, index) => (
                                <span key={index} className="inline-block">{digit}</span>
                            ))}
                            </p>
                            <h2 className="text-lg">ອອກຜົນລາງວັນ 10:30</h2>
                            <h2 className="text-lg">{latestResult.time}</h2>
                        </div>
                        <table className="w-full border-collapse border-t-2 border-black">
                            <tbody>
                            {prizes.map((prize) => (
                                <tr key={prize.label}>
                                <td className="border border-black p-1.5 text-center w-1/2">{prize.label}</td>
                                <td className="border border-black p-1.5 text-center w-1/2 font-bold">{prize.value}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Admin controls */}
                    {isAdmin && (
                      <div className="border-2 border-dashed border-indigo-300 rounded p-3 space-y-3">
                        <h3 className="font-bold text-indigo-700">Admin: ຈັດການ Banner & ຕາຕະລາງອອກເລກ</h3>
                        <div className="grid grid-cols-1 gap-2">
                          <label className="text-sm">Header Banner URL
                            <input value={banners.header} onChange={(e)=>setBanners(prev=>({...prev, header:e.target.value}))} className="w-full border rounded p-2 text-sm"/>
                          </label>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {banners.side.map((u,idx)=> (
                              <input key={idx} value={u} onChange={(e)=>setBanners(prev=>{ const side=[...prev.side]; side[idx]=e.target.value; return {...prev, side}; })} className="border rounded p-2 text-sm"/>
                            ))}
                          </div>
                          <button onClick={saveBanners} className="px-3 py-2 bg-indigo-600 text-white rounded text-sm w-full md:w-auto">บันทึก Banner</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                          <label className="text-sm">เวลาเริ่มอัตโนมัติ (HH:mm)
                            <input type="time" value={autoStartTime} onChange={(e)=>setAutoStartTime(e.target.value)} className="w-full border rounded p-2 text-sm"/>
                          </label>
                          <label className="text-sm">ดีเลย์หยุดแต่ละหลัก (วินาที)
                            <input type="number" min={1} value={Math.round(stepDelayMs/1000)} onChange={(e)=>setStepDelayMs(Number(e.target.value)*1000)} className="w-full border rounded p-2 text-sm"/>
                          </label>
                          <button onClick={saveSchedule} className="px-3 py-2 bg-indigo-600 text-white rounded text-sm w-full md:w-auto">บันทึกตารางเวลา</button>
                        </div>
                        <div className="bg-green-50 p-3 rounded border border-green-200 mb-4">
                          <p className="text-sm text-green-800">
                            <span className="font-bold">🎲 โหมดสุ่มเลขใหม่:</span> ทุกครั้งที่กดเริ่มสุ่ม จะได้เลข 5 หลักที่แตกต่างกันไปเสมอ
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={startAnimation} className="px-3 py-2 bg-emerald-600 text-white rounded text-sm">เริ่มสุ่ม/หมุน</button>
                          <button onClick={stopAnimation} className="px-3 py-2 bg-rose-600 text-white rounded text-sm">หยุดทันที</button>
                        </div>
                      </div>
                    )}

                    <div className="border-2 border-black">
                        <div className="bg-gray-200 p-2 border-b-2 border-black">
                            <h3 className="text-center font-bold">ຜົນການອອກເລກລາວງວດກ່ອນ</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr>
                                    <th className="border border-black p-1 text-xs">ງວດວັນທີ</th>
                                    <th className="border border-black p-1 text-xs">ເລກ 5 ໂຕ</th>
                                    <th className="border border-black p-1 text-xs">ເລກ 3 ໂຕ</th>
                                    <th className="border border-black p-1 text-xs">ເລກ 2 ໂຕເທິງ</th>
                                    <th className="border border-black p-1 text-xs">ເລກ 2 ໂຕລຸ່ມ</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historyResults.map((row, index) => (
                                        <tr key={index}>
                                        <td className="border border-black p-1 text-center text-xs whitespace-nowrap">{row.date}</td>
                                        <td className="border border-black p-1 text-center text-xs">{row.num5}</td>
                                        <td className="border border-black p-1 text-center text-xs">{row.num3}</td>
                                        <td className="border border-black p-1 text-center text-xs">{row.num2top}</td>
                                        <td className="border border-black p-1 text-center text-xs">{row.num2bottom}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Side Banners */}
            <div className="w-full md:w-2/5 lg:w-1/3 space-y-3">
                {banners.side.map((url, index) => (
                    <img key={index} src={url} alt={`Side Banner ${index + 1}`} className="w-full h-auto max-h-72 object-cover"/>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
}

export default LaoLotteryTemplate;
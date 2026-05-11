import React, { useState, useRef, useEffect } from 'react';

// --- 더미 데이터 생성 ---
const generateDummyData = () => {
    const titles = ['모모타로', '카구야 공주', '우라시마 타로', '츠루노 온가에시', '카치카치 야마', '하나사카 지산', '잇슨보시', '킨타로', '유키온나', '원숭이와 게의 전투'];
    const genres = ['액션', '로맨스', '판타지', '드라마', '코미디', '미스터리', '호러', 'SF', '모험', '일상'];
    const tags = ['감동적인', '무서운', '유쾌한', '슬픈', '흥미로운', '기괴한', '아름다운', '철학적인'];

    return Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        title: titles[Math.floor(Math.random() * titles.length)],
        englishTitle: 'Japanese Folklore',
        genre: genres[Math.floor(Math.random() * genres.length)],
        tag1: tags[Math.floor(Math.random() * tags.length)],
        tag2: tags[Math.floor(Math.random() * tags.length)],
        color: `hsl(${Math.random() * 360}, 60%, 40%)`, // 썸네일 대신 사용할 고유 배경색
    }));
};

const cardsData = generateDummyData();

export default function App() {
    const containerRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [startY, setStartY] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const [scrollTop, setScrollTop] = useState(0);

    // 커스텀 커서 상태
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isHoveringCard, setIsHoveringCard] = useState(false);

    // 마우스 이동 추적 (커스텀 커서용)
    useEffect(() => {
        const handleGlobalMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };
        window.addEventListener('mousemove', handleGlobalMouseMove);
        return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
    }, []);

    // --- 패닝(드래그 스크롤) 로직 ---
    const handleMouseDown = (e) => {
        setIsDragging(true);
        setStartX(e.pageX - containerRef.current.offsetLeft);
        setStartY(e.pageY - containerRef.current.offsetTop);
        setScrollLeft(containerRef.current.scrollLeft);
        setScrollTop(containerRef.current.scrollTop);
        // 텍스트 선택 방지
        document.body.style.userSelect = 'none';
    };

    const handleMouseLeave = () => {
        setIsDragging(false);
        document.body.style.userSelect = '';
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        document.body.style.userSelect = '';
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - containerRef.current.offsetLeft;
        const y = e.pageY - containerRef.current.offsetTop;
        const walkX = (x - startX) * 1.5; // 스크롤 속도 배율
        const walkY = (y - startY) * 1.5;
        containerRef.current.scrollLeft = scrollLeft - walkX;
        containerRef.current.scrollTop = scrollTop - walkY;
    };

    // 컬럼 기반 레이아웃을 위해 데이터를 5개의 열로 나눔
    const columns = [[], [], [], [], []];
    cardsData.forEach((card, index) => {
        columns[index % 5].push(card);
    });

    return (
        <div className="relative w-full h-screen overflow-hidden bg-[#121212] font-sans text-white cursor-none">

            {/* 1. Header Navigation */}
            <header className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-40 pointer-events-none">
                <div className="flex items-center gap-4 pointer-events-auto cursor-pointer">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-black font-bold text-xl">M</div>
                    <span className="text-xl font-bold tracking-widest">ONCE UPON A TIME</span>
                </div>
                <nav className="hidden md:flex gap-8 pointer-events-auto">
                    <a href="#" className="hover:text-gray-400 transition-colors">ABOUT</a>
                    <a href="#" className="hover:text-gray-400 transition-colors">COMPANY</a>
                    <a href="#" className="hover:text-gray-400 transition-colors">NEWS</a>
                    <a href="#" className="hover:text-gray-400 transition-colors">CONTACT</a>
                </nav>
            </header>

            {/* 2. Custom Cursor (Follower) */}
            <div
                className={`fixed top-0 left-0 pointer-events-none z-50 flex items-center justify-center transition-opacity duration-300 ${isHoveringCard ? 'opacity-0' : 'opacity-100'}`}
                style={{
                    transform: `translate(${mousePos.x}px, ${mousePos.y}px) translate(-50%, -50%)`,
                }}
            >
                <div className="flex flex-col items-center">
                    <span className="text-white font-bold text-lg drop-shadow-lg select-none">Drag</span>
                    <span className="text-white text-sm opacity-80 drop-shadow-md select-none">to Discover</span>
                </div>
            </div>

            {/* 3. Pannable Canvas Area */}
            <div
                ref={containerRef}
                className={`w-full h-full overflow-hidden ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
                onMouseDown={handleMouseDown}
                onMouseLeave={handleMouseLeave}
                onMouseUp={handleMouseUp}
                onMouseMove={handleMouseMove}
            >
                {/* 실제 콘텐츠가 담기는 매우 큰 영역 */}
                <div className="w-[3000px] h-[2000px] p-24 flex gap-6" style={{ transform: 'translate(10%, 10%)' }}>

                    {/* 컬럼 렌더링 (지그재그 배치를 위해 마진 적용) */}
                    {columns.map((col, colIndex) => (
                        <div
                            key={colIndex}
                            className="flex flex-col gap-6 flex-1"
                            style={{ marginTop: colIndex % 2 === 0 ? '0px' : '100px' }} // 짝수/홀수 열 높낮이 다르게 배치
                        >
                            {col.map((card) => (
                                <div
                                    key={card.id}
                                    className="relative group rounded-[2rem] overflow-hidden bg-gray-800 h-[380px] w-full shrink-0 shadow-2xl transition-transform duration-300 hover:scale-[1.02]"
                                    onMouseEnter={() => setIsHoveringCard(true)}
                                    onMouseLeave={() => setIsHoveringCard(false)}
                                >
                                    {/* 카드 배경 (이미지 대체 그라데이션) */}
                                    <div
                                        className="absolute inset-0 w-full h-full opacity-80 group-hover:scale-110 transition-transform duration-700 ease-out"
                                        style={{ background: `linear-gradient(to bottom, transparent, ${card.color}), url('https://source.unsplash.com/random/400x600/?anime,nature&sig=${card.id}')`, backgroundSize: 'cover', backgroundPosition: 'center' }}
                                    />

                                    {/* 호버 오버레이 (VIEW MORE) */}
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
                                        <button className="px-6 py-2 bg-white text-black font-bold rounded-full cursor-pointer hover:bg-gray-200 transition-colors">
                                            VIEW MORE
                                        </button>
                                    </div>

                                    {/* 카드 하단 정보 */}
                                    <div className="absolute bottom-0 w-full p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-10 flex flex-col justify-end h-1/2">
                                        <p className="text-xs text-gray-300 mb-1">{card.englishTitle}</p>
                                        <h3 className="text-2xl font-bold text-white mb-3">{card.title}</h3>

                                        <div className="flex flex-wrap gap-2 mb-3">
                                            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs border border-white/10">{card.genre}</span>
                                            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs border border-white/10">{card.tag1}</span>
                                            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs border border-white/10">{card.tag2}</span>
                                        </div>

                                        <div className="flex gap-4 text-xs text-gray-400 mt-auto">
                                            <span>감독: 익명</span>
                                            <span>제작: 2026</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ))}

                </div>
            </div>

            {/* 4. Floating Action Bar (Bottom) */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 px-6 py-3 rounded-full flex items-center gap-6 shadow-2xl">
                    <button className="flex items-center gap-2 hover:text-gray-300 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
                        ALL LIST
                    </button>

                    <div className="h-6 w-px bg-white/30"></div>

                    <div className="flex gap-2 bg-black/40 rounded-full p-1">
                        <button className="px-4 py-1.5 bg-white text-black rounded-full text-sm font-semibold">작품 목록</button>
                        <button className="px-4 py-1.5 text-white hover:text-gray-300 rounded-full text-sm transition-colors">장르</button>
                    </div>
                </div>
            </div>

        </div>
    );
}

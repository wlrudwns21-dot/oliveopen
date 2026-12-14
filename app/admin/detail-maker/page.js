'use client';
import { useState } from 'react';

const MAKER_URL = '/detail-maker.html';

export default function AdminDetailMaker() {
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1>상세페이지 제작</h1>
          <span className="sub">DETAIL PAGE MAKER</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn btn-line" onClick={() => setReloadKey((k) => k + 1)}>
            ↻ 편집기 새로고침
          </button>
          <a className="btn btn-green" href={MAKER_URL} target="_blank" rel="noopener noreferrer">
            ⛶ 전체 화면으로 열기
          </a>
        </div>
      </div>

      <div
        style={{
          background: '#FFF7EE',
          border: '1px solid #F2DCC4',
          borderRadius: 14,
          padding: '16px 18px',
          marginBottom: 16,
          fontSize: 13.5,
          lineHeight: 1.75,
          color: '#5B4F40',
        }}
      >
        <b style={{ color: '#E85D04', fontSize: 14 }}>트렌디 상세페이지를 직접 만들어 올리는 도구예요</b>
        <ol style={{ margin: '10px 0 0', paddingLeft: 20 }}>
          <li>
            아래 편집기 오른쪽 위 <b>⚙ 관리 창</b>을 열고 <b>문구 · 색상 · 이미지 · 섹션</b>을 상품에 맞게 바꾸세요.
            (여러 상품은 <b>엑셀</b> 탭에서 양식을 받아 한 번에 작성할 수 있어요.)
          </li>
          <li>
            완성되면 상단의 <b>⬇ 긴 이미지 저장</b>을 눌러 상세페이지 이미지를 내려받으세요. (PDF · HTML 저장도 가능)
          </li>
          <li>
            <b>상품 관리 → 해당 상품 → 상세페이지 이미지</b>에 방금 내려받은 긴 이미지를 올리면 실제 상품 상세에 그대로 보입니다.
          </li>
        </ol>
        <p style={{ margin: '10px 0 0', fontSize: 12.5, color: '#897C6D' }}>
          ※ 직접 올린 사진·수정한 내용은 이 브라우저에만 임시 저장돼요. 작업 중인 디자인을 보관하려면 <b>HTML 저장</b>으로 파일을 받아두세요.
          편집기가 처음 뜰 때 모든 디자인·폰트를 불러오느라 몇 초 걸릴 수 있어요.
        </p>
      </div>

      <div
        style={{
          border: '1px solid #E3DCD0',
          borderRadius: 14,
          overflow: 'hidden',
          background: '#E6E1D8',
          boxShadow: '0 8px 30px -18px rgba(60,40,20,.4)',
        }}
      >
        <iframe
          key={reloadKey}
          src={MAKER_URL}
          title="상세페이지 제작 편집기"
          style={{ width: '100%', height: 'calc(100vh - 230px)', minHeight: 560, border: 'none', display: 'block' }}
        />
      </div>
    </div>
  );
}

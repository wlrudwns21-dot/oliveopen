'use client';
import { useEffect, useRef, useState } from 'react';
import { list, create, update } from '@/lib/adminApi';

const MAKER_URL = '/detail-maker.html';

export default function AdminDetailMaker() {
  const iframeRef = useRef(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null); // { kind:'info'|'ok'|'err', msg }
  const [saved, setSaved] = useState(null); // { url, name }
  const [products, setProducts] = useState([]);
  const [targetPk, setTargetPk] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadProducts = () => list('product').then((rows) => setProducts(rows || [])).catch(() => {});
  useEffect(() => { loadProducts(); }, []);

  async function captureAndSave() {
    setBusy(true);
    setStatus({ kind: 'info', msg: '편집기 내용을 읽는 중…' });
    try {
      const ifr = iframeRef.current;
      const win = ifr && ifr.contentWindow;
      const doc = ifr && ifr.contentDocument;
      if (!win || !doc || !win.PageExporter) {
        throw new Error('편집기가 아직 로딩 중이에요. 몇 초 뒤 다시 눌러주세요.');
      }
      const page = doc.getElementById('page');
      if (!page) throw new Error('편집기 페이지를 찾지 못했어요. 새로고침 후 다시 시도해주세요.');

      setStatus({ kind: 'info', msg: '이미지로 변환 중… (페이지가 길면 몇 초 걸려요)' });
      const canvas = await win.PageExporter.capture(page);

      // 업로드 한도(10MB) 안에 들도록 품질을 단계적으로 낮춰가며 blob 생성
      let blob = null;
      for (const q of [0.92, 0.82, 0.72, 0.62, 0.5]) {
        blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', q));
        if (blob && blob.size <= 9.5 * 1024 * 1024) break;
      }
      if (!blob) throw new Error('이미지 변환에 실패했어요.');

      const name = (doc.getElementById('pName')?.textContent || '상품').trim().replace(/\s+/g, '_') || '상품';
      setStatus({ kind: 'info', msg: `서버에 업로드 중… (${(blob.size / 1024 / 1024).toFixed(1)}MB)` });
      const fd = new FormData();
      fd.append('file', blob, `${name}_상세페이지.jpg`);
      const r = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || '업로드에 실패했어요.');

      setSaved({ url: j.url, name });
      setCopied(false);
      setStatus({ kind: 'ok', msg: '저장 완료! 아래에서 URL을 복사하거나 상품에 바로 지정할 수 있어요.' });
    } catch (e) {
      setStatus({ kind: 'err', msg: '오류: ' + (e.message || e) });
    } finally {
      setBusy(false);
    }
  }

  async function copyUrl() {
    if (!saved) return;
    try {
      await navigator.clipboard.writeText(saved.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard 차단 환경 — 수동 복사 */ }
  }

  async function assignToProduct() {
    if (!saved || !targetPk) return;
    setAssigning(true);
    try {
      const prod = products.find((p) => String(p.pk) === String(targetPk));
      const existing = (prod?.product_image || []).find((i) => i.purpose === 'detail');
      if (existing) await update('product_image', existing.pk, { storage_key: saved.url });
      else await create('product_image', { product_pk: Number(targetPk), storage_key: saved.url, purpose: 'detail', sort_order: 0 });
      await loadProducts();
      setStatus({ kind: 'ok', msg: `'${prod?.name || '상품'}'의 상세페이지 이미지로 지정했어요. 실제 상품 상세에 바로 반영됩니다.` });
    } catch (e) {
      setStatus({ kind: 'err', msg: '상품 지정 오류: ' + (e.message || e) });
    } finally {
      setAssigning(false);
    }
  }

  const statusColor = status?.kind === 'ok' ? '#2F6E2A' : status?.kind === 'err' ? '#B3261E' : '#897C6D';

  return (
    <div>
      <div className="adm-head">
        <div>
          <h1>상세페이지 제작</h1>
          <span className="sub">DETAIL PAGE MAKER</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn btn-green" onClick={captureAndSave} disabled={busy}>
            {busy ? '저장 중…' : '💾 서버에 저장'}
          </button>
          <button className="btn btn-line" onClick={() => setReloadKey((k) => k + 1)} disabled={busy}>
            ↻ 편집기 새로고침
          </button>
          <a className="btn btn-line" href={MAKER_URL} target="_blank" rel="noopener noreferrer">
            ⛶ 전체 화면
          </a>
        </div>
      </div>

      <div
        style={{
          background: '#FFF7EE', border: '1px solid #F2DCC4', borderRadius: 14,
          padding: '16px 18px', marginBottom: 14, fontSize: 13.5, lineHeight: 1.75, color: '#5B4F40',
        }}
      >
        <b style={{ color: '#E85D04', fontSize: 14 }}>트렌디 상세페이지를 직접 만들어 올리는 도구예요</b>
        <ol style={{ margin: '10px 0 0', paddingLeft: 20 }}>
          <li>아래 편집기 오른쪽 위 <b>⚙ 관리 창</b>에서 <b>문구 · 색상 · 이미지 · 섹션</b>을 상품에 맞게 바꾸세요. (여러 상품은 <b>엑셀</b> 탭에서 양식을 받아 한 번에 작성)</li>
          <li>완성되면 위의 <b>💾 서버에 저장</b>을 누르세요. 긴 상세페이지가 한 장의 이미지로 서버에 저장되고 주소(URL)가 생겨요.</li>
          <li>바로 아래에서 <b>상품을 골라 "상세페이지로 지정"</b> 하면 실제 상품 상세에 그대로 보입니다. (또는 URL을 복사해 상품 관리에서 직접 붙여넣기)</li>
        </ol>
        <p style={{ margin: '10px 0 0', fontSize: 12.5, color: '#897C6D' }}>
          ※ 편집기 안의 <b>⬇ 긴 이미지 저장 / PDF / HTML 저장</b>은 내 컴퓨터로 내려받는 기능이고, 위의 <b>💾 서버에 저장</b>은 사이트 서버에 올려 상품에 바로 쓸 수 있게 하는 기능이에요.
          편집기가 처음 뜰 때 폰트·디자인을 불러오느라 몇 초 걸릴 수 있어요.
        </p>
      </div>

      {(status || saved) && (
        <div
          style={{
            background: '#fff', border: '1px solid #E3DCD0', borderRadius: 14,
            padding: '14px 16px', marginBottom: 14,
          }}
        >
          {status && (
            <p style={{ margin: saved ? '0 0 12px' : 0, fontSize: 13.5, fontWeight: 700, color: statusColor }}>
              {status.msg}
            </p>
          )}
          {saved && (
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <a href={saved.url} target="_blank" rel="noopener noreferrer" style={{ flexShrink: 0 }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={saved.url} alt="저장된 상세페이지"
                  style={{ width: 120, maxHeight: 220, objectFit: 'cover', objectPosition: 'top', borderRadius: 10, border: '1px solid #E3DCD0', background: '#F6EFE3' }}
                />
              </a>
              <div style={{ flex: '1 1 320px', minWidth: 260, display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    readOnly value={saved.url} onFocus={(e) => e.target.select()}
                    style={{ flex: 1, fontFamily: 'ui-monospace,Menlo,monospace', fontSize: 12.5, padding: '9px 11px', border: '1px solid #D9D2C6', borderRadius: 9, background: '#FCF9F3', color: '#5B4F40' }}
                  />
                  <button className="btn btn-line" onClick={copyUrl}>{copied ? '✓ 복사됨' : 'URL 복사'}</button>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#5B4F40' }}>상품에 지정:</span>
                  <select
                    value={targetPk} onChange={(e) => setTargetPk(e.target.value)}
                    style={{ flex: '1 1 220px', fontSize: 13.5, padding: '9px 11px', border: '1px solid #D9D2C6', borderRadius: 9, background: '#fff', color: '#1C1714' }}
                  >
                    <option value="">상품 선택…</option>
                    {products.map((p) => (
                      <option key={p.pk} value={p.pk}>
                        {p.name}{(p.product_image || []).some((i) => i.purpose === 'detail') ? ' (상세 있음)' : ''}
                      </option>
                    ))}
                  </select>
                  <button className="btn btn-green" onClick={assignToProduct} disabled={!targetPk || assigning}>
                    {assigning ? '지정 중…' : '상세페이지로 지정'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div
        style={{
          border: '1px solid #E3DCD0', borderRadius: 14, overflow: 'hidden',
          background: '#E6E1D8', boxShadow: '0 8px 30px -18px rgba(60,40,20,.4)',
        }}
      >
        <iframe
          key={reloadKey}
          ref={iframeRef}
          src={MAKER_URL}
          title="상세페이지 제작 편집기"
          style={{ width: '100%', height: 'calc(100vh - 320px)', minHeight: 520, border: 'none', display: 'block' }}
        />
      </div>
    </div>
  );
}

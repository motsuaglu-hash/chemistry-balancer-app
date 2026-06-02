import { useState, useCallback } from 'react'

// ── 元素カラー（辞典アプリと共通） ──────────────────────────────────────────
const elementColors = {
  H:  { name:'水素',         color:'#ffffff', textColor:'#111111', border:'#bbbbbb' },
  O:  { name:'酸素',         color:'#ef4444', textColor:'#ffffff', border:'#b91c1c' },
  C:  { name:'炭素',         color:'#1f2937', textColor:'#ffffff', border:'#000000' },
  N:  { name:'窒素',         color:'#3b82f6', textColor:'#ffffff', border:'#1d4ed8' },
  Cl: { name:'塩素',         color:'#16a34a', textColor:'#ffffff', border:'#14532d' },
  Na: { name:'ナトリウム',   color:'#7c3aed', textColor:'#ffffff', border:'#4c1d95' },
  Mg: { name:'マグネシウム', color:'#84cc16', textColor:'#1a2e05', border:'#4d7c0f' },
  Cu: { name:'銅',           color:'#92400e', textColor:'#ffffff', border:'#451a03' },
  Zn: { name:'亜鉛',         color:'#6b7280', textColor:'#ffffff', border:'#374151' },
  Ag: { name:'銀',           color:'#c0c0c0', textColor:'#111111', border:'#9ca3af' },
  Fe: { name:'鉄',           color:'#4b5563', textColor:'#ffffff', border:'#1f2937' },
  S:  { name:'硫黄',         color:'#facc15', textColor:'#1a1a00', border:'#ca8a04' },
  Ca: { name:'カルシウム',   color:'#f97316', textColor:'#1a0a00', border:'#c2410c' },
  Ba: { name:'バリウム',     color:'#7dd3fc', textColor:'#0c1a2e', border:'#0284c7' },
  K:  { name:'カリウム',     color:'#d946ef', textColor:'#ffffff', border:'#a21caf' },
}

// ── パーサー ──────────────────────────────────────────────────────────
function expandParentheses(formula) {
  let result = formula
  const re = /\(([^()]+)\)(\d+)/
  while (re.test(result)) {
    result = result.replace(re, (_, inner, num) => {
      const n = parseInt(num)
      return inner.replace(/([A-Z][a-z]?)(\d*)/g, (__, el, cnt) =>
        el + ((cnt ? parseInt(cnt) : 1) * n)
      )
    })
  }
  return result
}

function parseFormula(formula) {
  const counts = {}
  const expanded = expandParentheses(formula)
  const regex = /([A-Z][a-z]?)(\d*)/g
  let m
  while ((m = regex.exec(expanded)) !== null) {
    if (!m[1]) continue
    const el = m[1]
    const n = m[2] ? parseInt(m[2]) : 1
    counts[el] = (counts[el] || 0) + n
  }
  return counts
}

function countAtoms(side) {
  const total = {}
  for (const { coeff, formula } of side) {
    const atoms = parseFormula(formula)
    for (const [el, n] of Object.entries(atoms)) {
      total[el] = (total[el] || 0) + coeff * n
    }
  }
  return total
}

// ── 反応式データ ──────────────────────────────────────────────────────
const REACTIONS = [
  // 初級
  {
    id: 'c_burn', level: '初級', title: '炭素の燃焼',
    left:  [{ formula:'C', label:'C' }, { formula:'O2', label:'O₂' }],
    right: [{ formula:'CO2', label:'CO₂' }],
    answer: [1, 1, 1],
    hints: ['炭素原子Cの数を左右で合わせよう', '酸素原子Oの数に注目してみよう'],
  },
  {
    id: 'fe_s', level: '初級', title: '鉄と硫黄の化合',
    left:  [{ formula:'Fe', label:'Fe' }, { formula:'S', label:'S' }],
    right: [{ formula:'FeS', label:'FeS' }],
    answer: [1, 1, 1],
    hints: ['鉄原子Feの数を左右で合わせよう', '硫黄原子Sの数も確認してみよう'],
  },
  // 中級
  {
    id: 'h2_burn', level: '中級', title: '水素の燃焼',
    left:  [{ formula:'H2', label:'H₂' }, { formula:'O2', label:'O₂' }],
    right: [{ formula:'H2O', label:'H₂O' }],
    answer: [2, 1, 2],
    hints: ['水1分子にはH2個とO1個が含まれる', 'O₂を1個とすると、H₂Oは何個必要？', '最後にH₂の係数を合わせよう'],
  },
  {
    id: 'mg_burn', level: '中級', title: 'マグネシウムの燃焼',
    left:  [{ formula:'Mg', label:'Mg' }, { formula:'O2', label:'O₂' }],
    right: [{ formula:'MgO', label:'MgO' }],
    answer: [2, 1, 2],
    hints: ['O₂の中にはO原子が2個ある', 'MgO1個にはO原子が1個だから…', 'Mgの係数も同じ数にしてみよう'],
  },
  {
    id: 'cu_ox', level: '中級', title: '銅の酸化',
    left:  [{ formula:'Cu', label:'Cu' }, { formula:'O2', label:'O₂' }],
    right: [{ formula:'CuO', label:'CuO' }],
    answer: [2, 1, 2],
    hints: ['O₂には酸素が2個ある', 'CuO1個ではO原子が1個だから…'],
  },
  {
    id: 'water_elec', level: '中級', title: '水の電気分解',
    left:  [{ formula:'H2O', label:'H₂O' }],
    right: [{ formula:'H2', label:'H₂' }, { formula:'O2', label:'O₂' }],
    answer: [2, 2, 1],
    hints: ['O₂を1個とすると、O原子が2個必要', 'H₂Oに含まれるO原子は1個だから…', 'H₂の係数はH原子の数で決まる'],
  },
  // 上級
  {
    id: 'ag2o', level: '上級', title: '酸化銀の熱分解',
    left:  [{ formula:'Ag2O', label:'Ag₂O' }],
    right: [{ formula:'Ag', label:'Ag' }, { formula:'O2', label:'O₂' }],
    answer: [2, 4, 1],
    hints: ['O₂を1個とすると、O原子が2個必要', 'Ag₂Oに含まれるO原子は1個だから…', 'Ag原子の総数を左右で合わせよう'],
  },
  {
    id: 'cuo_c', level: '上級', title: '酸化銅の還元',
    left:  [{ formula:'CuO', label:'CuO' }, { formula:'C', label:'C' }],
    right: [{ formula:'Cu', label:'Cu' }, { formula:'CO2', label:'CO₂' }],
    answer: [2, 1, 2, 1],
    hints: ['CO₂には炭素Cが1個、酸素Oが2個', 'Cを1個とするとO原子が2個右辺に行く', 'CuOのOとバランスを考えよう'],
  },
  {
    id: 'nahco3_decomp', level: '上級', title: '炭酸水素ナトリウムの熱分解',
    left:  [{ formula:'NaHCO3', label:'NaHCO₃' }],
    right: [{ formula:'Na2CO3', label:'Na₂CO₃' }, { formula:'CO2', label:'CO₂' }, { formula:'H2O', label:'H₂O' }],
    answer: [2, 1, 1, 1],
    hints: ['Na原子：左は1個ずつ、右のNa₂CO₃には2個', 'まずNaの数を合わせてみよう', 'あとはC、O、Hを確認しよう'],
  },
  // 水溶液・中和
  {
    id: 'nahco3_hcl', level: '水溶液', title: '炭酸水素ナトリウムと塩酸',
    left:  [{ formula:'NaHCO3', label:'NaHCO₃' }, { formula:'HCl', label:'HCl' }],
    right: [{ formula:'NaCl', label:'NaCl' }, { formula:'CO2', label:'CO₂' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 1, 1, 1, 1],
    hints: ['Na原子：左右ともに1個', 'Cl原子：HClから1個来る', 'C、O、Hも確認しよう'],
  },
  {
    id: 'h2so4_bacl2', level: '水溶液', title: '硫酸と塩化バリウム',
    left:  [{ formula:'H2SO4', label:'H₂SO₄' }, { formula:'BaCl2', label:'BaCl₂' }],
    right: [{ formula:'BaSO4', label:'BaSO₄' }, { formula:'HCl', label:'HCl' }],
    answer: [1, 1, 1, 2],
    hints: ['Ba原子：左右それぞれ1個', 'Cl原子：BaCl₂に2個、HClには1個', 'HClの係数を合わせよう'],
  },
  {
    id: 'hcl_naoh', level: '水溶液', title: '塩酸と水酸化ナトリウム',
    left:  [{ formula:'HCl', label:'HCl' }, { formula:'NaOH', label:'NaOH' }],
    right: [{ formula:'NaCl', label:'NaCl' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 1, 1, 1],
    hints: ['中和反応：H⁺とOH⁻がH₂Oになる', 'すべての係数は1'],
  },
  {
    id: 'hcl_koh', level: '水溶液', title: '塩酸と水酸化カリウム',
    left:  [{ formula:'HCl', label:'HCl' }, { formula:'KOH', label:'KOH' }],
    right: [{ formula:'KCl', label:'KCl' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 1, 1, 1],
    hints: ['K原子：左右ともに1個', 'H・O原子でH₂Oが作られる'],
  },
  {
    id: 'hcl_baoh2', level: '水溶液', title: '塩酸と水酸化バリウム',
    left:  [{ formula:'HCl', label:'HCl' }, { formula:'Ba(OH)2', label:'Ba(OH)₂' }],
    right: [{ formula:'BaCl2', label:'BaCl₂' }, { formula:'H2O', label:'H₂O' }],
    answer: [2, 1, 1, 2],
    hints: ['Ba(OH)₂にはOHが2個ある', 'BaCl₂に2個のClが必要なのでHClは？', 'H₂Oの数はHとOの数で決める'],
  },
  {
    id: 'h2so4_naoh', level: '水溶液', title: '硫酸と水酸化ナトリウム',
    left:  [{ formula:'H2SO4', label:'H₂SO₄' }, { formula:'NaOH', label:'NaOH' }],
    right: [{ formula:'Na2SO4', label:'Na₂SO₄' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 2, 1, 2],
    hints: ['Na₂SO₄にはNaが2個', 'NaOHを何個使えばNaが2個になる？'],
  },
  {
    id: 'h2so4_koh', level: '水溶液', title: '硫酸と水酸化カリウム',
    left:  [{ formula:'H2SO4', label:'H₂SO₄' }, { formula:'KOH', label:'KOH' }],
    right: [{ formula:'K2SO4', label:'K₂SO₄' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 2, 1, 2],
    hints: ['K₂SO₄にはKが2個', 'KOHを何個使えばKが2個になる？'],
  },
  {
    id: 'h2so4_baoh2', level: '水溶液', title: '硫酸と水酸化バリウム',
    left:  [{ formula:'H2SO4', label:'H₂SO₄' }, { formula:'Ba(OH)2', label:'Ba(OH)₂' }],
    right: [{ formula:'BaSO4', label:'BaSO₄' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 1, 1, 2],
    hints: ['Ba・SO₄は左右ともに1個ずつ', 'H₂Oの係数はHとOの数で決める'],
  },
  {
    id: 'hno3_naoh', level: '水溶液', title: '硝酸と水酸化ナトリウム',
    left:  [{ formula:'HNO3', label:'HNO₃' }, { formula:'NaOH', label:'NaOH' }],
    right: [{ formula:'NaNO3', label:'NaNO₃' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 1, 1, 1],
    hints: ['中和反応', 'Na・N・O・Hを一つずつ確認しよう'],
  },
  {
    id: 'hno3_koh', level: '水溶液', title: '硝酸と水酸化カリウム',
    left:  [{ formula:'HNO3', label:'HNO₃' }, { formula:'KOH', label:'KOH' }],
    right: [{ formula:'KNO3', label:'KNO₃' }, { formula:'H2O', label:'H₂O' }],
    answer: [1, 1, 1, 1],
    hints: ['中和反応', 'K・N・O・Hを確認しよう'],
  },
  {
    id: 'hno3_baoh2', level: '水溶液', title: '硝酸と水酸化バリウム',
    left:  [{ formula:'HNO3', label:'HNO₃' }, { formula:'Ba(OH)2', label:'Ba(OH)₂' }],
    right: [{ formula:'Ba(NO3)2', label:'Ba(NO₃)₂' }, { formula:'H2O', label:'H₂O' }],
    answer: [2, 1, 1, 2],
    hints: ['Ba(NO₃)₂にはNO₃が2個必要', 'HNO₃が2個必要→Nが2個', 'H₂Oの係数はH原子の数で決まる'],
  },
]

const LEVELS = ['すべて', '初級', '中級', '上級', '水溶液']
const LEVEL_COLORS = {
  '初級':  'bg-green-100 text-green-800 border-green-300',
  '中級':  'bg-yellow-100 text-yellow-800 border-yellow-300',
  '上級':  'bg-orange-100 text-orange-800 border-orange-300',
  '水溶液':'bg-blue-100 text-blue-800 border-blue-300',
}

// ── 原子ボール ────────────────────────────────────────────────────────
function AtomBall({ el, size = 32 }) {
  const info = elementColors[el] || { color:'#e5e7eb', textColor:'#111', border:'#9ca3af' }
  const fontSize = size <= 24 ? 9 : size <= 32 ? 11 : 13
  return (
    <div
      className="atom-ball"
      style={{ width: size, height: size, backgroundColor: info.color, color: info.textColor, borderColor: info.border, fontSize }}
    >
      {el}
    </div>
  )
}

// ── 分子モデル ────────────────────────────────────────────────────────
function MoleculeModel({ formula, coeff }) {
  const atoms = parseFormula(formula)
  const display = Math.min(coeff, 6)
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {Array.from({ length: display }).map((_, i) => (
        <div key={i} className="flex flex-wrap gap-0.5 p-1 bg-white rounded-lg border border-gray-200 shadow-sm">
          {Object.entries(atoms).map(([el, n]) =>
            Array.from({ length: n }).map((__, j) => <AtomBall key={`${el}-${j}`} el={el} size={28} />)
          )}
        </div>
      ))}
      {coeff > 6 && <div className="flex items-center text-gray-400 text-sm">…+{coeff - 6}</div>}
    </div>
  )
}

// ── 係数付き物質コンポーネント（係数が化学式の左側） ──────────────────────
// 修正2: 係数ボックスを化学式の左に配置
function TermInput({ value, onChange, label, disabled = false }) {
  return (
    <div className="flex items-center gap-2">
      {/* 係数エリア: ＋ボタン・入力欄・－ボタンを縦に並べる */}
      <div className="flex flex-col items-center gap-0.5">
        <button
          onClick={() => onChange(Math.min(9, value + 1))}
          disabled={disabled}
          className="w-7 h-7 rounded-full bg-green-500 text-white font-bold text-base leading-none hover:bg-green-600 active:scale-95 transition-transform shadow disabled:opacity-40"
        >+</button>
        <input
          type="number" min="1" max="9" value={value}
          disabled={disabled}
          onChange={e => { const v = parseInt(e.target.value); if (!isNaN(v) && v >= 1 && v <= 9) onChange(v) }}
          className="w-10 h-10 text-center text-xl font-bold border-2 border-green-400 rounded-lg focus:outline-none focus:border-green-600 bg-white disabled:bg-gray-50 disabled:border-gray-300"
        />
        <button
          onClick={() => onChange(Math.max(1, value - 1))}
          disabled={disabled}
          className="w-7 h-7 rounded-full bg-red-400 text-white font-bold text-base leading-none hover:bg-red-500 active:scale-95 transition-transform shadow disabled:opacity-40"
        >－</button>
      </div>
      {/* 化学式ラベル */}
      <div className="text-xl font-bold text-gray-800 min-w-[2rem]">{label}</div>
    </div>
  )
}

// ── 原子カウント表 ────────────────────────────────────────────────────
function AtomCountTable({ leftCounts, rightCounts }) {
  const allElements = [...new Set([...Object.keys(leftCounts), ...Object.keys(rightCounts)])]
  return (
    <div className="overflow-x-auto">
      <table className="text-sm mx-auto border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="px-3 py-1.5 border border-gray-300 text-center">元素</th>
            <th className="px-3 py-1.5 border border-gray-300 text-center">反応前</th>
            <th className="px-3 py-1.5 border border-gray-300 text-center">反応後</th>
            <th className="px-3 py-1.5 border border-gray-300 text-center">一致</th>
          </tr>
        </thead>
        <tbody>
          {allElements.map(el => {
            const l = leftCounts[el] || 0
            const r = rightCounts[el] || 0
            const ok = l === r && l > 0
            return (
              <tr key={el} className={ok ? 'bg-green-50' : 'bg-red-50'}>
                <td className="px-3 py-1.5 border border-gray-300 font-bold text-center">
                  <div className="flex items-center gap-1.5 justify-center">
                    <AtomBall el={el} size={22} />
                    <span>{elementColors[el]?.name || el}</span>
                  </div>
                </td>
                <td className={`px-3 py-1.5 border border-gray-300 text-center text-lg font-bold ${ok ? 'text-green-700' : 'text-gray-700'}`}>{l}</td>
                <td className={`px-3 py-1.5 border border-gray-300 text-center text-lg font-bold ${ok ? 'text-green-700' : 'text-red-600'}`}>{r}</td>
                <td className="px-3 py-1.5 border border-gray-300 text-center text-xl">{ok ? '✅' : '❌'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ── 反応式表示（係数入力付き） ─────────────────────────────────────────
// 修正2: TermInput を使って係数を化学式の左に置く
function EquationRow({ reaction, getCoeff, setCoeff }) {
  const parts = []

  reaction.left.forEach((m, i) => {
    if (i > 0) parts.push(
      <span key={`lp${i}`} className="text-2xl font-bold text-gray-400 self-center px-1">+</span>
    )
    parts.push(
      <TermInput key={`l${i}`} value={getCoeff(i)} onChange={v => setCoeff(i, v)} label={m.label} />
    )
  })

  parts.push(
    <div key="arrow" className="self-center px-3 text-3xl text-gray-500 font-bold">→</div>
  )

  reaction.right.forEach((m, i) => {
    const idx = reaction.left.length + i
    if (i > 0) parts.push(
      <span key={`rp${i}`} className="text-2xl font-bold text-gray-400 self-center px-1">+</span>
    )
    parts.push(
      <TermInput key={`r${i}`} value={getCoeff(idx)} onChange={v => setCoeff(idx, v)} label={m.label} />
    )
  })

  return (
    <div className="flex flex-wrap items-center justify-center gap-y-3 gap-x-1">
      {parts}
    </div>
  )
}

// ── 練習モード ────────────────────────────────────────────────────────
// 修正1: 「判定する」ボタンを押すまで結果を表示しない
function PracticeMode() {
  const [levelFilter, setLevelFilter] = useState('すべて')
  const [selectedId, setSelectedId] = useState(REACTIONS[0].id)
  const [coeffs, setCoeffs] = useState({})
  const [hintIdx, setHintIdx] = useState(0)
  const [showHint, setShowHint] = useState(false)
  const [showModel, setShowModel] = useState(false)
  // 判定状態
  const [judged, setJudged] = useState(false)
  const [judgedLeft, setJudgedLeft] = useState(null)
  const [judgedRight, setJudgedRight] = useState(null)

  const filtered = levelFilter === 'すべて' ? REACTIONS : REACTIONS.filter(r => r.level === levelFilter)
  const reaction = REACTIONS.find(r => r.id === selectedId) || filtered[0]

  const getCoeff = (i) => coeffs[`${reaction.id}-${i}`] ?? 1

  const setCoeff = useCallback((i, v) => {
    setCoeffs(prev => ({ ...prev, [`${reaction.id}-${i}`]: v }))
    // 係数を変更したら判定リセット
    setJudged(false)
    setJudgedLeft(null)
    setJudgedRight(null)
  }, [reaction.id])

  const selectReaction = (id) => {
    setSelectedId(id)
    setShowHint(false)
    setHintIdx(0)
    setJudged(false)
    setJudgedLeft(null)
    setJudgedRight(null)
  }

  const resetCoeffs = () => {
    const next = {}
    ;[...reaction.left, ...reaction.right].forEach((_, i) => { next[`${reaction.id}-${i}`] = 1 })
    setCoeffs(prev => ({ ...prev, ...next }))
    setShowHint(false)
    setHintIdx(0)
    setJudged(false)
    setJudgedLeft(null)
    setJudgedRight(null)
  }

  const handleJudge = () => {
    const left = countAtoms(reaction.left.map((m, i) => ({ coeff: getCoeff(i), formula: m.formula })))
    const right = countAtoms(reaction.right.map((m, i) => ({ coeff: getCoeff(reaction.left.length + i), formula: m.formula })))
    setJudgedLeft(left)
    setJudgedRight(right)
    setJudged(true)
  }

  // 判定後の結果
  const isComplete = judged && judgedLeft && judgedRight && (() => {
    const els = [...new Set([...Object.keys(judgedLeft), ...Object.keys(judgedRight)])]
    return els.length > 0 && els.every(el => (judgedLeft[el] || 0) === (judgedRight[el] || 0) && judgedLeft[el] > 0)
  })()

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      {/* 問題リスト */}
      <div className="lg:w-56 flex-shrink-0">
        <div className="bg-white rounded-2xl shadow p-3">
          <div className="flex flex-wrap gap-1 mb-3">
            {LEVELS.map(lv => (
              <button key={lv}
                onClick={() => {
                  setLevelFilter(lv)
                  const r = (lv === 'すべて' ? REACTIONS : REACTIONS.filter(x => x.level === lv))[0]
                  if (r) selectReaction(r.id)
                }}
                className={`px-2 py-1 rounded-full text-xs font-bold border transition-all ${levelFilter === lv ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-600 border-gray-300 hover:bg-green-50'}`}
              >{lv}</button>
            ))}
          </div>
          <div className="flex flex-col gap-1 max-h-64 lg:max-h-[calc(100vh-240px)] overflow-y-auto">
            {filtered.map(r => (
              <button key={r.id} onClick={() => selectReaction(r.id)}
                className={`text-left px-3 py-2 rounded-xl text-sm transition-all ${r.id === selectedId ? 'bg-green-100 border-2 border-green-400 font-bold' : 'hover:bg-gray-50 border-2 border-transparent'}`}
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-bold ${LEVEL_COLORS[r.level]}`}>{r.level}</span>
                  <span>{r.title}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* メイン */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* タイトル */}
        <div className="bg-white rounded-2xl shadow px-4 py-3 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className={`text-xs px-2 py-1 rounded border font-bold ${LEVEL_COLORS[reaction.level]}`}>{reaction.level}</span>
            <h2 className="text-lg font-bold text-gray-800">{reaction.title}</h2>
          </div>
          <button onClick={resetCoeffs} className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold transition">リセット</button>
        </div>

        {/* 反応式入力 */}
        <div className="bg-white rounded-2xl shadow p-4">
          <p className="text-xs text-gray-400 mb-4 text-center">係数を決めたら「判定する」を押そう</p>
          <EquationRow reaction={reaction} getCoeff={getCoeff} setCoeff={setCoeff} />
          {/* 判定ボタン */}
          <div className="mt-4 flex justify-center">
            <button
              onClick={handleJudge}
              className="px-8 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white text-base font-bold shadow transition active:scale-95"
            >
              判定する
            </button>
          </div>
        </div>

        {/* 完成バナー（判定後のみ） */}
        {judged && isComplete && (
          <div className="celebrate bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-2xl shadow-lg p-4 text-center">
            <div className="text-3xl mb-1">🎉</div>
            <div className="text-xl font-bold">完成！バランスが取れました！</div>
            <div className="text-sm mt-1 opacity-90">左辺と右辺の原子の数がすべて一致しています</div>
          </div>
        )}

        {/* 不一致バナー（判定後・不正解のみ） */}
        {judged && !isComplete && (
          <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl p-4 text-center">
            <div className="text-2xl mb-1">🔍</div>
            <div className="text-base font-bold text-orange-700">まだ合っていない元素があります</div>
            <div className="text-sm text-orange-600 mt-1">下の原子数チェックを見て、係数を調整しよう</div>
          </div>
        )}

        {/* 原子カウント（判定後のみ） */}
        <div className="bg-white rounded-2xl shadow p-4">
          <h3 className="text-sm font-bold text-gray-600 mb-3 text-center">原子数チェック</h3>
          {judged && judgedLeft && judgedRight ? (
            <AtomCountTable leftCounts={judgedLeft} rightCounts={judgedRight} />
          ) : (
            <p className="text-center text-gray-400 text-sm py-4">「判定する」を押すと表示されます</p>
          )}
        </div>

        {/* ヒント（判定後のみ） */}
        <div className="bg-white rounded-2xl shadow p-4">
          {judged ? (
            <>
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <button
                  onClick={() => {
                    if (!showHint) { setShowHint(true) }
                    else { setHintIdx(i => Math.min(i + 1, reaction.hints.length - 1)) }
                  }}
                  disabled={showHint && hintIdx >= reaction.hints.length - 1}
                  className="px-4 py-2 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold text-sm transition disabled:opacity-50"
                >
                  💡 {!showHint ? 'ヒントを見る' : hintIdx < reaction.hints.length - 1 ? '次のヒント' : 'ヒントはここまで'}
                </button>
                {showHint && (
                  <button onClick={() => { setShowHint(false); setHintIdx(0) }} className="text-xs text-gray-400 hover:text-gray-600">非表示</button>
                )}
              </div>
              {showHint && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-amber-900 font-medium text-sm">
                  💬 {reaction.hints[hintIdx]}
                </div>
              )}
            </>
          ) : (
            <p className="text-center text-gray-400 text-sm py-1">💡 ヒントは「判定する」を押した後に使えます</p>
          )}
        </div>

        {/* 分子モデル */}
        <div className="bg-white rounded-2xl shadow p-4">
          <button onClick={() => setShowModel(v => !v)} className="text-sm font-bold text-gray-600 hover:text-green-700 flex items-center gap-1 transition">
            <span>{showModel ? '▼' : '▶'}</span> 分子モデルで確認
          </button>
          {showModel && (
            <div className="mt-3 space-y-4">
              <div>
                <div className="text-xs text-gray-400 mb-2 font-bold">反応前（左辺）</div>
                <div className="flex flex-wrap gap-4 justify-center">
                  {reaction.left.map((m, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div className="text-sm font-bold text-gray-700">{getCoeff(i) > 1 ? getCoeff(i) : ''}{m.label}</div>
                      <MoleculeModel formula={m.formula} coeff={getCoeff(i)} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-center text-2xl text-gray-400">↓</div>
              <div>
                <div className="text-xs text-gray-400 mb-2 font-bold">反応後（右辺）</div>
                <div className="flex flex-wrap gap-4 justify-center">
                  {reaction.right.map((m, i) => {
                    const idx = reaction.left.length + i
                    return (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <div className="text-sm font-bold text-gray-700">{getCoeff(idx) > 1 ? getCoeff(idx) : ''}{m.label}</div>
                        <MoleculeModel formula={m.formula} coeff={getCoeff(idx)} />
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── クイズモード ──────────────────────────────────────────────────────
function QuizMode() {
  const [score, setScore] = useState(0)
  const [total, setTotal] = useState(0)
  const [orderIdx, setOrderIdx] = useState(0)
  const [order] = useState(() => {
    const arr = REACTIONS.map((_, i) => i)
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  })
  const [coeffs, setCoeffs] = useState([1, 1, 1, 1, 1])
  const [judged, setJudged] = useState(false)
  const [correct, setCorrect] = useState(false)
  const [judgedLeft, setJudgedLeft] = useState(null)
  const [judgedRight, setJudgedRight] = useState(null)

  const reaction = REACTIONS[order[orderIdx % order.length]]

  const getCoeff = (i) => coeffs[i] ?? 1
  const setCoeff = (i, v) => {
    setCoeffs(prev => { const next = [...prev]; next[i] = v; return next })
    setJudged(false)
    setJudgedLeft(null)
    setJudgedRight(null)
  }

  const handleJudge = () => {
    if (judged) return
    const left = countAtoms(reaction.left.map((m, i) => ({ coeff: getCoeff(i), formula: m.formula })))
    const right = countAtoms(reaction.right.map((m, i) => ({ coeff: getCoeff(reaction.left.length + i), formula: m.formula })))
    const els = [...new Set([...Object.keys(left), ...Object.keys(right)])]
    const balanced = els.length > 0 && els.every(el => (left[el] || 0) === (right[el] || 0) && left[el] > 0)
    setJudgedLeft(left)
    setJudgedRight(right)
    setJudged(true)
    setTotal(t => t + 1)
    setCorrect(balanced)
    if (balanced) setScore(s => s + 1)
  }

  const nextQuestion = () => {
    setOrderIdx(i => i + 1)
    setCoeffs([1, 1, 1, 1, 1])
    setJudged(false)
    setCorrect(false)
    setJudgedLeft(null)
    setJudgedRight(null)
  }

  const reset = () => {
    setScore(0); setTotal(0); setOrderIdx(0)
    setCoeffs([1, 1, 1, 1, 1]); setJudged(false); setCorrect(false)
    setJudgedLeft(null); setJudgedRight(null)
  }

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-4">
      {/* スコア */}
      <div className="bg-white rounded-2xl shadow px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-sm text-gray-500">正解数</div>
          <div className="text-2xl font-bold text-green-600">{score}</div>
          <div className="text-gray-400">/</div>
          <div className="text-2xl font-bold text-gray-700">{total}</div>
          <div className="text-sm text-gray-500">問</div>
          {total > 0 && <div className="text-sm font-bold text-blue-600">({Math.round(score / total * 100)}%)</div>}
        </div>
        <button onClick={reset} className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold">リセット</button>
      </div>

      {/* 問題 */}
      <div className="bg-white rounded-2xl shadow p-4">
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <span className={`text-xs px-2 py-1 rounded border font-bold ${LEVEL_COLORS[reaction.level]}`}>{reaction.level}</span>
          <h2 className="text-lg font-bold text-gray-800">{reaction.title}</h2>
        </div>
        <p className="text-xs text-gray-400 mb-4 text-center">係数を合わせて「判定する」を押そう</p>
        <EquationRow reaction={reaction} getCoeff={getCoeff} setCoeff={setCoeff} />
      </div>

      {/* 判定ボタン／結果 */}
      {!judged ? (
        <button onClick={handleJudge} className="py-3 rounded-2xl bg-green-500 hover:bg-green-600 text-white text-lg font-bold shadow transition active:scale-95">
          判定する
        </button>
      ) : (
        <div className={`rounded-2xl p-4 text-center ${correct ? 'bg-green-100 border-2 border-green-400' : 'bg-red-100 border-2 border-red-400'}`}>
          {correct ? (
            <div className="text-green-700">
              <div className="text-3xl mb-1">🎉</div>
              <div className="text-xl font-bold">正解！</div>
            </div>
          ) : (
            <div className="text-red-700">
              <div className="text-3xl mb-1">😢</div>
              <div className="text-xl font-bold">不正解</div>
              <div className="text-sm mt-2">正解の係数：{reaction.answer.join(' : ')}</div>
            </div>
          )}
          <button onClick={nextQuestion} className="mt-3 px-6 py-2 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm shadow transition">
            次の問題
          </button>
        </div>
      )}

      {/* 原子カウント */}
      <div className="bg-white rounded-2xl shadow p-4">
        <h3 className="text-sm font-bold text-gray-500 mb-3 text-center">原子数チェック</h3>
        {judged && judgedLeft && judgedRight ? (
          <AtomCountTable leftCounts={judgedLeft} rightCounts={judgedRight} />
        ) : (
          <p className="text-center text-gray-400 text-sm py-4">「判定する」を押すと表示されます</p>
        )}
      </div>
    </div>
  )
}

// ── アプリ本体 ────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('practice')

  return (
    <div className="min-h-screen bg-green-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="text-2xl">⚗️</div>
          <div>
            <h1 className="text-lg font-bold text-gray-800 leading-tight">化学反応式バランサー</h1>
            <p className="text-xs text-gray-400 leading-tight">係数を学んで原子保存の法則を理解しよう</p>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={() => setTab('practice')}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition ${tab === 'practice' ? 'bg-green-500 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >練習</button>
            <button
              onClick={() => setTab('quiz')}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition ${tab === 'quiz' ? 'bg-blue-500 text-white shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >クイズ</button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-4">
        {tab === 'practice' ? <PracticeMode /> : <QuizMode />}
      </main>
    </div>
  )
}

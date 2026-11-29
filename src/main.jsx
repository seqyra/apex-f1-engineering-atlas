import React, { Suspense, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Html, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { ArrowDown, ArrowLeft, ArrowRight, ChevronDown, Crosshair, Gauge, Menu, Rotate3D, Settings2, Share2, SlidersHorizontal, ZoomIn } from 'lucide-react'
import './styles.css'

const teams = [
  { id:'ferrari', name:'Ferrari', car:'SF-25', country:'ИТАЛИЯ', color:'#e73527', accent:'#ffce43', drivers:[['16','Шарль Леклер','LEC'],['44','Льюис Хэмилтон','HAM']], power:'Ferrari 066/15', speed:'312', downforce:'+4.8%', weight:'800 кг' },
  { id:'mclaren', name:'McLaren', car:'MCL39', country:'ВЕЛИКОБРИТАНИЯ', color:'#f47724', accent:'#57d6cf', drivers:[['81','Оскар Пиастри','PIA'],['04','Ландо Норрис','NOR']], power:'MCL39 / PU', speed:'318', downforce:'+5.2%', weight:'800 кг' },
  { id:'redbull', name:'Red Bull Racing', car:'RB21', country:'АВСТРИЯ', color:'#172c67', accent:'#e52e45', drivers:[['01','Макс Ферстаппен','VER'],['22','Юки Цунода','TSU']], power:'RBPT / Honda', speed:'316', downforce:'+4.4%', weight:'800 кг' },
  { id:'mercedes', name:'Mercedes', car:'W16', country:'ГЕРМАНИЯ', color:'#00a99a', accent:'#d4dbe0', drivers:[['63','Джордж Расселл','RUS'],['12','Андреа Кими Антонелли','ANT']], power:'M16 E / AMG', speed:'314', downforce:'+4.6%', weight:'800 кг' },
  { id:'aston', name:'Aston Martin', car:'AMR25', country:'ВЕЛИКОБРИТАНИЯ', color:'#08765c', accent:'#c2aa72', drivers:[['14','Фернандо Алонсо','ALO'],['18','Лэнс Стролл','STR']], power:'AMR / Honda', speed:'311', downforce:'+4.1%', weight:'800 кг' },
  { id:'alpine', name:'Alpine', car:'A525', country:'ФРАНЦИЯ', color:'#fa6596', accent:'#2187d5', drivers:[['10','Пьер Гасли','GAS'],['43','Франко Колапинто','COL']], power:'Renault E-Tech', speed:'310', downforce:'+4.0%', weight:'800 кг' },
  { id:'williams', name:'Williams', car:'FW47', country:'ВЕЛИКОБРИТАНИЯ', color:'#1876d2', accent:'#b7d6ff', drivers:[['23','Алекс Элбон','ALB'],['55','Карлос Сайнс','SAI']], power:'Mercedes-AMG', speed:'313', downforce:'+4.2%', weight:'800 кг' },
  { id:'racing-bulls', name:'Racing Bulls', car:'VCARB 02', country:'ИТАЛИЯ', color:'#17274e', accent:'#63ccdf', drivers:[['30','Лиам Лоусон','LAW'],['06','Исак Аджар','HAD']], power:'RBPT / Honda', speed:'312', downforce:'+4.1%', weight:'800 кг' },
  { id:'sauber', name:'Kick Sauber', car:'C45', country:'ШВЕЙЦАРИЯ', color:'#218d66', accent:'#d7ecdc', drivers:[['27','Нико Хюлькенберг','HUL'],['05','Габриэл Бортолето','BOR']], power:'Ferrari 066/15', speed:'309', downforce:'+3.9%', weight:'800 кг' },
  { id:'haas', name:'Haas', car:'VF-25', country:'США', color:'#e5e6e2', accent:'#ca282d', drivers:[['31','Эстебан Окон','OCO'],['87','Оливер Берман','BEA']], power:'Ferrari 066/15', speed:'310', downforce:'+4.0%', weight:'800 кг' },
]

const parts = [
  { id:'aero', label:'Аэродинамика', tag:'01', headline:'Воздух — это сцепление.', copy:'Переднее и заднее антикрылья формируют прижимную силу, а днище создаёт значительную часть аэродинамической нагрузки. Поток должен оставаться стабильным и чистым на разной скорости и в поворотах.', metric:'≈ 5×', unit:'прижимной силы от массы автомобиля', color:'#e83727', point:[0, .58, .82] },
  { id:'power', label:'Силовая установка', tag:'02', headline:'Два источника. Один импульс.', copy:'Гибридная силовая установка сочетает 1,6-литровый двигатель V6 с турбонаддувом, мотор-генераторы, накопитель энергии и управляющую электронику. Энергия возвращается при торможении и помогает на разгоне.', metric:'1,6 л', unit:'V6 turbo hybrid', color:'#54b4c1', point:[-.1, .63, -.2] },
  { id:'chassis', label:'Монокок', tag:'03', headline:'Защита в одном слое.', copy:'Углепластиковая ванна кокпита объединяет крепления подвески, силовой установки и защитной структуры. Вокруг неё располагаются энергоёмкие элементы и дополнительные зоны безопасности.', metric:'Углерод', unit:'основа силовой структуры шасси', color:'#dce2e5', point:[.12, .44, 0] },
  { id:'suspension', label:'Подвеска', tag:'04', headline:'Каждый миллиметр — контакт.', copy:'Кинематика передней и задней подвески управляет положением колеса, высотой шасси и поведением шин. Геометрия особенно важна для работы пола: дорожный просвет меняет прижимную силу.', metric:'Push / Pull', unit:'тяги и рычаги подвески', color:'#dbad74', point:[.45, .25, .5] },
  { id:'brakes', label:'Тормоза', tag:'05', headline:'Замедление — тоже энергия.', copy:'Углеродные тормозные диски и многопоршневые суппорты работают при экстремальной температуре. При торможении кинетическая энергия также участвует в рекуперации гибридной системы.', metric:'800 °C+', unit:'рабочая температура тормозов', color:'#ef5b42', point:[-.45, .22, .7] },
  { id:'tires', label:'Шины', tag:'06', headline:'Четыре пятна контакта.', copy:'Гладкие шины дают механическое сцепление и чувствительны к температуре, давлению, нагрузке и износу. Подбор темпа и управления ресурсом шин — часть стратегии на весь гоночный уикенд.', metric:'18″', unit:'диаметр колёсного диска', color:'#aaa3a0', point:[.7, .18, 0] },
]

function Shape({args, position, rotation, color, material = {}, onClick}) {
  return <mesh position={position} rotation={rotation} onClick={onClick} castShadow receiveShadow>
    <boxGeometry args={args}/><meshStandardMaterial color={color} metalness={.46} roughness={.32} {...material}/>
  </mesh>
}
function Wing({color, y, z, width}) {
  return <group position={[0,y,z]}>
    <mesh rotation={[.04,0,0]} castShadow><boxGeometry args={[width,.055,.36]}/><meshStandardMaterial color={color} metalness={.52} roughness={.28}/></mesh>
    <Shape args={[.06,.3,.38]} position={[-width*.39,-.12,.02]} color={color}/>
    <Shape args={[.06,.3,.38]} position={[width*.39,-.12,.02]} color={color}/>
  </group>
}
function Wheel({position, accent}) {
  return <group position={position} rotation={[0,0,Math.PI/2]}>
    <mesh castShadow receiveShadow><cylinderGeometry args={[.37,.37,.21,40]}/><meshStandardMaterial color="#101113" roughness={.94}/></mesh>
    <mesh position={[0,.111,0]}><cylinderGeometry args={[.205,.205,.009,32]}/><meshStandardMaterial color="#73777a" metalness={.83} roughness={.23}/></mesh>
    <mesh position={[0,.117,0]}><cylinderGeometry args={[.065,.065,.014,20]}/><meshStandardMaterial color={accent} metalness={.6} roughness={.3}/></mesh>
  </group>
}
function Car({team, selectedPart, cutaway, exploded, onPart}) {
  const g = useRef(); const color=team.color, accent=team.accent
  useFrame((_,delta)=>{if(g.current && !g.current.userData.dragging) g.current.rotation.y += delta*.13})
  const shell = cutaway ? '#333c40' : color
  const sMat = {transparent: cutaway, opacity: cutaway ? .64 : 1, metalness:.56, roughness:.28, side:THREE.DoubleSide}
  const shift = exploded ? .27 : 0
  return <group ref={g} rotation={[.04,-.38,0]} scale={1.05}>
    {/* central carbon monocoque and sculpted upper body */}
    <mesh position={[0,.46,-.04]} scale={[1,.72,1]} castShadow receiveShadow onClick={()=>onPart('chassis')}>
      <capsuleGeometry args={[.39,.94,5,16]}/><meshStandardMaterial color={shell} {...sMat}/>
    </mesh>
    <mesh position={[0,.43,.48]} scale={[.79,.48,1.55]} castShadow onClick={()=>onPart('chassis')}>
      <sphereGeometry args={[.48,28,18]}/><meshStandardMaterial color={shell} {...sMat}/>
    </mesh>
    {/* tapered nose, front wing and end plates */}
    <mesh position={[0,.29,1.06]} rotation={[-Math.PI/2,0,0]} scale={[.27,.31,1.12]} castShadow onClick={()=>onPart('aero')}>
      <coneGeometry args={[.46,1.48,16]}/><meshStandardMaterial color={color} {...sMat}/>
    </mesh>
    <Wing color={color} y={.25} z={1.48+shift} width={2.5}/>
    <Wing color={color} y={.38} z={-1.03-shift} width={1.67}/>
    {/* cockpit and halo */}
    <mesh position={[0,.7,.14]} scale={[.3,.14,.35]} castShadow><sphereGeometry args={[1,24,12]}/><meshStandardMaterial color="#0b1015" roughness={.15} metalness={.4}/></mesh>
    <mesh position={[0,.82,.18]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.31,.032,8,40]}/><meshStandardMaterial color="#c4c9ca" metalness={.8} roughness={.2}/></mesh>
    <Shape args={[.055,.3,.05]} position={[0,.86,.47]} color="#c4c9ca"/>
    {/* side pods and floor */}
    <mesh position={[-.55,.39,.06]} scale={[1.18,.47,1.38]} castShadow onClick={()=>onPart('aero')}><sphereGeometry args={[.4,22,16]}/><meshStandardMaterial color={shell} {...sMat}/></mesh>
    <mesh position={[.55,.39,.06]} scale={[1.18,.47,1.38]} castShadow onClick={()=>onPart('aero')}><sphereGeometry args={[.4,22,16]}/><meshStandardMaterial color={shell} {...sMat}/></mesh>
    <Shape args={[1.16,.065,2.17+shift]} position={[0,.13,0]} color="#262a2c" onClick={()=>onPart('aero')}/>
    <Shape args={[1.52,.045,.44]} position={[0,.12,-.74]} color={accent}/>
    {/* engine cover and dorsal fin */}
    <mesh position={[0,.65,-.43]} scale={[.32,.74,1.25]} castShadow><sphereGeometry args={[.43,24,18]}/><meshStandardMaterial color={accent} {...sMat}/></mesh>
    <mesh position={[0,.85,-.48]} rotation={[0,0,0]}><boxGeometry args={[.035,.18,.74]}/><meshStandardMaterial color={color} {...sMat}/></mesh>
    {/* suspension wishbones */}
    {[-1,1].map((side)=><React.Fragment key={side}>
      <mesh position={[side*.8,.4,.68]} rotation={[0,side*.13,-.22]}><boxGeometry args={[.52,.025,.035]}/><meshStandardMaterial color="#b7babc" metalness={.6}/></mesh>
      <mesh position={[side*.8,.45,-.68]} rotation={[0,-side*.12,.18]}><boxGeometry args={[.49,.025,.035]}/><meshStandardMaterial color="#b7babc" metalness={.6}/></mesh>
    </React.Fragment>)}
    {/* four wheels */}
    <Wheel position={[-.91,.39,.77]} accent={accent}/><Wheel position={[.91,.39,.77]} accent={accent}/>
    <Wheel position={[-.94,.39,-.79]} accent={accent}/><Wheel position={[.94,.39,-.79]} accent={accent}/>
    {/* highlighted inspection pin */}
    {selectedPart && <mesh position={parts.find(p=>p.id===selectedPart)?.point ?? [0,.6,.7]}>
      <sphereGeometry args={[.07,14,14]}/><meshBasicMaterial color={parts.find(p=>p.id===selectedPart)?.color ?? '#fff'}/>
      <Html distanceFactor={9} position={[.1,.1,0]}><span className="model-pin">{parts.find(p=>p.id===selectedPart)?.tag}</span></Html>
    </mesh>}
  </group>
}
function Scene({team, selectedPart, cutaway, exploded, onPart}) {
  return <Canvas shadows dpr={[1,1.7]} gl={{antialias:true, alpha:true}}>
    <PerspectiveCamera makeDefault position={[4.4,3.2,5.8]} fov={34}/>
    <ambientLight intensity={1.25}/><directionalLight position={[4,7,5]} intensity={3.1} castShadow shadow-mapSize={[1024,1024]}/><pointLight position={[-4,2,2]} intensity={2} color={team.accent}/>
    <Suspense fallback={null}><Environment preset="city"/></Suspense>
    <Car team={team} selectedPart={selectedPart} cutaway={cutaway} exploded={exploded} onPart={onPart}/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.08,0]} receiveShadow><circleGeometry args={[4,64]}/><meshStandardMaterial color="#141a1d" roughness={.78} metalness={.12}/></mesh>
    <gridHelper args={[9,36,'#30393d','#20282c']} position={[0,-.065,0]}/>
    <OrbitControls makeDefault enablePan={false} minDistance={4} maxDistance={9} minPolarAngle={.45} maxPolarAngle={1.48} target={[0,.45,0]}/>
  </Canvas>
}

function App(){
  const [teamIndex,setTeamIndex]=useState(0),[driverIndex,setDriverIndex]=useState(0),[partId,setPartId]=useState('aero'),[mode,setMode]=useState('Обзор'),[section,setSection]=useState('Машина'),[mobileMenu,setMobileMenu]=useState(false)
  const team=teams[teamIndex], part=parts.find(p=>p.id===partId) ?? parts[0]
  const changeTeam=(i)=>{setTeamIndex((i+teams.length)%teams.length);setDriverIndex(0)}
  const changePart=(id)=>{setPartId(id);document.querySelector('#engineering')?.scrollIntoView({behavior:'smooth',block:'center'})}
  const cutaway=mode==='Разрез', exploded=mode==='Слои'
  return <main style={{'--accent':team.color,'--team-accent':team.accent}}>
    <header className="topbar">
      <a className="brand" href="#top"><span className="brand-mark">A</span><span>APEX<small>ИНЖЕНЕРНЫЙ АТЛАС</small></span></a>
      <nav className={mobileMenu?'nav open':'nav'}>{['Машина','Инженерия','Команды'].map(x=><a key={x} className={section===x?'active':''} href={x==='Команды'?'#teams':x==='Инженерия'?'#engineering':'#top'} onClick={()=>{setSection(x);setMobileMenu(false)}}>{x}</a>)}</nav>
      <div className="top-right"><span className="season">СЕЗОН 2025</span><span className="live-dot"/><button className="icon-button menu-button" aria-label="Открыть меню" onClick={()=>setMobileMenu(!mobileMenu)}><Menu size={19}/></button></div>
    </header>
    <section id="top" className="hero">
      <div className="hero-copy">
        <div className="overline"><span className="line"/> 2025 · FIA FORMULA ONE WORLD CHAMPIONSHIP</div>
        <h1>ГОНКА.<br/><span>ПОД КОЖУ.</span></h1>
        <p className="intro">Исследуйте технику, которая превращает каждую тысячную секунды в преимущество.</p>
        <div className="team-stamp"><span className="team-crest" style={{background:team.color}}>{team.name.slice(0,1)}</span><div><strong>{team.name.toUpperCase()}</strong><small>{team.car} <i>·</i> {team.country}</small></div><ChevronDown size={15} className="stamp-chevron"/></div>
        <div className="hero-meta"><span><i className="live-dot"/> МАШИНА {String(teamIndex+1).padStart(2,'0')} / 10</span><span>ПОВЕРНИТЕ, ЧТОБЫ ОСМОТРЕТЬ <Rotate3D size={14}/></span></div>
      </div>
      <div className="hero-stage">
        <div className="stage-index">{team.car}<span> / 2025</span></div>
        <div className="stage-glow"/>
        <div className="car-canvas"><Scene team={team} selectedPart={partId} cutaway={cutaway} exploded={exploded} onPart={setPartId}/></div>
        <div className="callout callout-a"><span>01</span><i/>ПЕРЕДНЕЕ КРЫЛО</div><div className="callout callout-b"><span>02</span><i/>КОКПИТ / HALO</div>
        <div className="stage-controls"><button aria-label="Масштаб" onClick={()=>setMode(mode==='Разрез'?'Обзор':'Разрез')}><ZoomIn size={16}/></button><button aria-label="Повернуть вид" onClick={()=>setMode(mode==='Слои'?'Обзор':'Слои')}><Rotate3D size={16}/></button><button aria-label="Настройки вида" onClick={()=>setMode('Обзор')}><SlidersHorizontal size={16}/></button></div>
        <div className="stage-bottom"><span><Crosshair size={13}/> ИНТЕРАКТИВНАЯ 3D-МОДЕЛЬ</span><span>ВИД 01 <b>—</b> 03</span></div>
      </div>
      <div className="hero-footer"><div className="scroll-hint"><ArrowDown size={15}/> ПРОКРУТИТЕ, ЧТОБЫ ИССЛЕДОВАТЬ</div><div className="quick-specs"><span><b>1 000+</b><small>Л.С. В ГИБРИДНОЙ СИСТЕМЕ</small></span><span><b>≈ 330</b><small>КМ/Ч МАКС. СКОРОСТЬ</small></span><span><b>798<span> кг</span></b><small>МИНИМАЛЬНАЯ МАССА · 2025</small></span></div><div className="scroll-count">01 <i/> 04</div></div>
    </section>

    <section className="garage" id="teams">
      <div className="section-head"><div><div className="overline"><span className="line"/> СТАРТОВАЯ РЕШЁТКА · 2025</div><h2>ДЕСЯТЬ КОМАНД.<br/><span>ДЕСЯТЬ ХАРАКТЕРОВ.</span></h2></div><p>У каждой команды — собственная философия аэродинамики и десятки тысяч инженерных решений.</p></div>
      <div className="team-rail">{teams.map((t,i)=><button key={t.id} className={'team-tab '+(i===teamIndex?'selected':'')} onClick={()=>changeTeam(i)} style={{'--team-color':t.color}}><span className="team-number">{String(i+1).padStart(2,'0')}</span><span className="team-color"/><span className="team-tab-name">{t.name}</span><span className="team-tab-car">{t.car}</span>{i===teamIndex&&<ArrowRight size={15} className="tab-arrow"/>}</button>)}</div>
      <div className="driver-bar"><span className="driver-label">ПИЛОТЫ</span>{team.drivers.map((d,i)=><button key={d[0]} className={'driver-chip '+(driverIndex===i?'chosen':'')} onClick={()=>setDriverIndex(i)}><b>{d[0]}</b><span>{d[1]}</span><em>{d[2]}</em></button>)}<span className="driver-current">{team.name} <i>/</i> {team.car}</span><button className="arrow-control" aria-label="Предыдущая команда" onClick={()=>changeTeam(teamIndex-1)}><ArrowLeft size={17}/></button><button className="arrow-control" aria-label="Следующая команда" onClick={()=>changeTeam(teamIndex+1)}><ArrowRight size={17}/></button></div>
    </section>

    <section id="engineering" className="engineering">
      <div className="engineering-head"><div><div className="overline"><span className="line"/> ИНЖЕНЕРНЫЙ РАЗБОР · {team.car}</div><h2>ВНУТРИ<br/><span>КОНСТРУКЦИИ.</span></h2></div><div className="view-modes">{['Обзор','Разрез','Слои'].map(m=><button className={mode===m?'mode-active':''} key={m} onClick={()=>setMode(m)}>{m==='Слои'&&<Settings2 size={14}/>} {m}</button>)}</div></div>
      <div className="engineering-layout">
        <div className="systems-list"><div className="list-heading">СИСТЕМЫ БОЛИДА <span>06</span></div>{parts.map((p)=><button key={p.id} onClick={()=>setPartId(p.id)} className={'system-row '+(p.id===partId?'row-selected':'')}><span className="row-tag">{p.tag}</span><span>{p.label}</span><ArrowRight size={15}/></button>)}<div className="data-note">ДЕМО-МОДЕЛЬ<br/>СХЕМА УЗЛОВ — ОБЩАЯ АРХИТЕКТУРА F1</div></div>
        <div className="engineering-visual"><div className="visual-topline"><span><Crosshair size={13}/> ИНТЕРАКТИВНАЯ СХЕМА</span><span>{team.car} <i>·</i> {parts.findIndex(x=>x.id===partId)+1} / 06</span></div><div className="eng-canvas"><Scene team={team} selectedPart={partId} cutaway={cutaway} exploded={exploded} onPart={setPartId}/><div className="model-caption"><span>{part.tag}</span><strong>{part.label.toUpperCase()}</strong></div><div className="orientation">ВИД СБОКУ <i>↗</i></div></div><div className="visual-legend"><span><i className="legend-dot selected-dot"/> ВЫБРАННЫЙ УЗЕЛ</span><span><i className="legend-dot"/> МОНОКОК / КОМПОЗИТ</span><span><i className="legend-dot metal-dot"/> МЕТАЛЛИЧЕСКИЕ ДЕТАЛИ</span></div></div>
        <article className="system-detail"><div className="detail-number">{part.tag} <span>/ 06</span></div><h3>{part.headline}</h3><p>{part.copy}</p><div className="detail-rule"/><div className="detail-metric"><strong>{part.metric}</strong><span>{part.unit}</span></div><button className="learn-link" onClick={()=>setMode(mode==='Разрез'?'Обзор':'Разрез')}>ПОКАЗАТЬ НА МОДЕЛИ <ArrowRight size={15}/></button></article>
      </div>
    </section>

    <section className="spec-strip"><div className="spec-title"><span className="line"/><span>ТЕХНИЧЕСКИЙ ПАСПОРТ</span><strong>{team.car}</strong></div><div className="spec-cell"><span>СИЛОВАЯ УСТАНОВКА</span><b>{team.power}</b></div><div className="spec-cell"><span>МАКС. СКОРОСТЬ*</span><b>{team.speed} <i>км/ч</i></b></div><div className="spec-cell"><span>МИНИМАЛЬНАЯ МАССА FIA</span><b>{team.weight}</b></div><div className="spec-cell"><span>ПРИЖИМНАЯ СИЛА*</span><b>{team.downforce}</b></div></section>
    <section className="disclaimer"><span>*</span><p>Стилизованная демонстрационная 3D-модель и справочные значения. Реальные CAD-чертежи, аэродинамические характеристики и точные спецификации команд являются закрытыми или меняются в ходе сезона. Некоторые технические и командные сведения могут требовать актуализации.</p><button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>НАВЕРХ ↑</button></section>
    <footer className="footer"><a className="brand" href="#top"><span className="brand-mark">A</span><span>APEX<small>ИНЖЕНЕРНЫЙ АТЛАС</small></span></a><span>ТЕХНИКА. СКОРОСТЬ. ДЕТАЛИ.</span><span>КОНЦЕПТУАЛЬНЫЙ ПРОЕКТ · 2025</span></footer>
  </main>
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>)

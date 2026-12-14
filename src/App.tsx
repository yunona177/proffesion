import { createContext, useContext, useState, type ReactNode } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import professionals from './data/professionals.json'
import opportunities from './data/opportunities.json'
import './App.css'

type Application = {
  id: string
  title: string
  place: string
  status: 'На рассмотрении' | 'Одобрено'
}

type AppState = {
  applications: Application[]
  addApplication: (application: Application) => void
  favorites: string[]
  toggleFavorite: (id: string) => void
}

const AppContext = createContext<AppState | null>(null)

function AppProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(() => {
    const saved = localStorage.getItem('future-me-applications')
    return saved ? JSON.parse(saved) : []
  })
  const [favorites, setFavorites] = useState<string[]>([])

  const addApplication = (application: Application) => {
    setApplications((current) => {
      const next = current.some((item) => item.id === application.id) ? current : [application, ...current]
      localStorage.setItem('future-me-applications', JSON.stringify(next))
      return next
    })
  }

  const toggleFavorite = (id: string) => {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  return (
    <AppContext.Provider value={{ applications, addApplication, favorites, toggleFavorite }}>
      {children}
    </AppContext.Provider>
  )
}

function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}

function Icon({ name, size = 20 }: { name: 'test' | 'people' | 'spark' | 'applications' | 'search' | 'heart' | 'arrow' | 'calendar' | 'pin' | 'check' | 'bell'; size?: number }) {
  const paths: Record<typeof name, ReactNode> = {
    test: <><path d="M9 3h6M9 7h6M8 21h8a3 3 0 0 0 3-3V10a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3Z"/><path d="m9 14 2 2 4-4"/></>,
    people: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    spark: <><path d="m12 3-1.7 4.3L6 9l4.3 1.7L12 15l1.7-4.3L18 9l-4.3-1.7L12 3Z"/><path d="m5 15-.8 2.2L2 18l2.2.8L5 21l.8-2.2L8 18l-2.2-.8L5 15Z"/></>,
    applications: <><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 9h8M8 13h5M8 17h3"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    heart: <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Layout() {
  const nav = [
    { to: '/test', label: 'Тест', icon: 'test' as const },
    { to: '/professionals', label: 'Профессионалы', icon: 'people' as const },
    { to: '/opportunities', label: 'Возможности', icon: 'spark' as const },
    { to: '/applications', label: 'Мои заявки', icon: 'applications' as const },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/" className="brand" aria-label="Future Me на главную">
          <span className="brand-mark">F</span>
          <span>Future Me</span>
        </NavLink>
        <nav className="side-nav" aria-label="Основная навигация">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="profile-mini">
          <div className="avatar">А</div>
          <div><strong>Амина</strong><span>9 класс</span></div>
        </div>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/test" element={<Test />} />
          <Route path="/professionals" element={<Professionals />} />
          <Route path="/professionals/:id" element={<ProfessionalProfile />} />
          <Route path="/opportunities" element={<Opportunities />} />
          <Route path="/applications" element={<Applications />} />
        </Routes>
      </main>

      <nav className="bottom-nav" aria-label="Основная навигация">
        {nav.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => `bottom-link ${isActive ? 'active' : ''}`}>
            <Icon name={item.icon} size={21} />
            <span>{item.label === 'Профессионалы' ? 'Люди' : item.label === 'Возможности' ? 'Опыт' : item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="page-header">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      <div className="header-actions">{action}<button className="icon-button" aria-label="Уведомления"><Icon name="bell" /></button><div className="avatar small">А</div></div>
    </header>
  )
}

function Home() {
  const navigate = useNavigate()
  return (
    <div className="page home-page">
      <PageHeader title="Привет, Амина!" subtitle="Сегодня идеальный день, чтобы узнать больше о себе." />

      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow">ТВОЙ ПУТЬ К ПРОФЕССИИ</span>
          <h2>Не угадывай.<br /><em>Увидь профессию изнутри.</em></h2>
          <p>Посмотри рабочий день, спроси у реальных специалистов и попробуй профессию на практике.</p>
          <button className="primary-button" onClick={() => navigate('/test')}>Пройти тест <Icon name="arrow" /></button>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
          <div className="hero-photo">
            <img src="/portraits/amina.svg" alt="" />
          </div>
          <div className="floating-tag tag-one">+ новые встречи</div>
          <div className="floating-tag tag-two">мечта = план</div>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><span className="overline">ПОДБОРКИ</span><h2>С чего начать?</h2></div></div>
        <div className="start-grid">
          <button className="start-card lime" onClick={() => navigate('/test')}><div className="start-icon"><Icon name="test" size={25} /></div><div><h3>Узнай свой тип</h3><p>7 минут · 12 вопросов</p></div><span className="card-arrow"><Icon name="arrow" /></span></button>
          <button className="start-card lavender" onClick={() => navigate('/professionals')}><div className="start-icon"><Icon name="people" size={25} /></div><div><h3>Спросить у профи</h3><p>Онлайн и вживую</p></div><span className="card-arrow"><Icon name="arrow" /></span></button>
          <button className="start-card peach" onClick={() => navigate('/opportunities')}><div className="start-icon"><Icon name="spark" size={25} /></div><div><h3>Попробовать</h3><p>От 1 до 7 дней</p></div><span className="card-arrow"><Icon name="arrow" /></span></button>
        </div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><span className="overline">ИСТОРИИ ЛЮДЕЙ</span><h2>Популярные профессионалы</h2></div><button className="text-button" onClick={() => navigate('/professionals')}>Все люди <Icon name="arrow" /></button></div>
        <div className="cards-row">
          {professionals.slice(0, 3).map((person) => <ProfessionalCard key={person.id} person={person} />)}
        </div>
      </section>
    </div>
  )
}

function ProfessionalCard({ person }: { person: typeof professionals[number] }) {
  const navigate = useNavigate()
  const { favorites, toggleFavorite } = useApp()
  const liked = favorites.includes(person.id)
  return (
    <article className="professional-card" onClick={() => navigate(`/professionals/${person.id}`)}>
      <div className="photo-wrap">
        <img src={person.image} alt={person.name} />
        <button className={`heart-button ${liked ? 'liked' : ''}`} aria-label="Сохранить" onClick={(event) => { event.stopPropagation(); toggleFavorite(person.id) }}><Icon name="heart" size={18} /></button>
        <span className="experience">{person.experience}</span>
      </div>
      <div className="professional-info">
        <span className="role">{person.role}</span>
        <h3>{person.name}</h3>
        <p>{person.company} · {person.location}</p>
        <div className="tag-row">{person.tags.slice(0, 2).map((tag) => <span key={tag}>{tag}</span>)}</div>
      </div>
    </article>
  )
}

function Professionals() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Все')
  const visible = professionals.filter((person) => {
    const matchesSearch = `${person.name} ${person.role} ${person.tags.join(' ')}`.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'Все' || person.tags.some((tag) => tag.toLowerCase().includes(filter.toLowerCase())) || person.role.toLowerCase().includes(filter.toLowerCase())
    return matchesSearch && matchesFilter
  })
  return (
    <div className="page">
      <PageHeader title="Профессионалы" subtitle="Живые истории и честные ответы." />
      <div className="filter-bar">
        <label className="search-box"><Icon name="search" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск по профессии или имени" /></label>
        <div className="filter-pills">
          {['Все', 'Медицина', 'Технологии', 'Творчество', 'Обучение'].map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
      </div>
      {visible.length ? <div className="professional-grid">{visible.map((person) => <ProfessionalCard key={person.id} person={person} />)}</div> : <div className="empty-state"><h2>Ничего не нашли</h2><p>Попробуйте изменить запрос или фильтр.</p></div>}
    </div>
  )
}

function ProfessionalProfile() {
  const { id } = useParams()
  const navigate = useNavigate()
  const person = professionals.find((item) => item.id === id)
  const { addApplication } = useApp()
  if (!person) return <div className="page"><h1>Профессионал не найден</h1></div>

  const requestCall = () => {
    addApplication({ id: `call-${person.id}`, title: `Разговор с ${person.role.toLowerCase()}`, place: person.name, status: 'На рассмотрении' })
    navigate('/applications')
  }

  return (
    <div className="page profile-page">
      <button className="back-button" onClick={() => navigate(-1)}>← Назад</button>
      <section className="profile-hero">
        <img src={person.image} alt={person.name} />
        <div className="profile-main">
          <span className="role">{person.role}</span>
          <h1>{person.name}</h1>
          <p className="company"><Icon name="pin" size={17} /> {person.company} · {person.location}</p>
          <p className="profile-about">{person.about}</p>
          <div className="profile-tags">{person.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
        </div>
        <button className="primary-button profile-cta" onClick={requestCall}>Записаться на разговор <Icon name="arrow" /></button>
      </section>

      <div className="profile-stats">
        <div><span>Опыт</span><strong>{person.experience}</strong></div>
        <div><span>Зарплата</span><strong>{person.salary}</strong></div>
        <div><span>Нагрузка</span><strong>{person.stress}</strong></div>
        <div><span>График</span><strong>{person.schedule}</strong></div>
      </div>

      <section className="profile-details">
        <div className="day-card"><div className="section-heading"><div><span className="overline">РЕАЛЬНЫЙ ДЕНЬ</span><h2>Как проходит работа</h2></div></div><div className="timeline">{person.day.map((item, index) => <div key={item}><span>{index + 1}</span><p>{item}</p></div>)}</div></div>
        <div className="path-card"><span className="overline">ПУТЬ В ПРОФЕССИЮ</span><h2>{person.path}</h2><blockquote>«{person.quote}»</blockquote></div>
      </section>
    </div>
  )
}

function Opportunities() {
  const [category, setCategory] = useState('Все')
  const [search, setSearch] = useState('')
  const filtered = opportunities.filter((item) => (category === 'Все' || item.category === category) && `${item.title} ${item.place}`.toLowerCase().includes(search.toLowerCase())
  )
  return (
    <div className="page">
      <PageHeader title="Возможности" subtitle="Посмотри профессию со стороны дел." />
      <div className="filter-bar">
        <label className="search-box"><Icon name="search" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Поиск возможности" /></label>
        <div className="filter-pills">{['Все', 'Разговор', 'Волонтерство', 'Стажировка'].map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
      </div>
      <div className="opportunity-grid">
        {filtered.map((item) => <OpportunityCard key={item.id} item={item} />)}
      </div>
    </div>
  )
}

function OpportunityCard({ item }: { item: typeof opportunities[number] }) {
  const { addApplication } = useApp()
  const [sent, setSent] = useState(false)
  const apply = () => {
    addApplication({ id: item.id, title: item.title, place: item.place, status: 'На рассмотрении' })
    setSent(true)
  }
  return (
    <article className="opportunity-card">
      <div className="opportunity-image" style={{ background: item.color }}><img src={item.image} alt="" /><span>{item.category}</span></div>
      <div className="opportunity-copy">
        <h3>{item.title}</h3>
        <p className="opportunity-place"><Icon name="pin" size={16} /> {item.place}</p>
        <div className="opportunity-meta"><span><Icon name="calendar" size={16} /> {item.date}</span><span>{item.duration}</span></div>
        <div className="opportunity-footer"><span>Осталось мест: <strong>{item.spots}</strong></span><button className={sent ? 'sent' : ''} onClick={apply} disabled={sent}>{sent ? <><Icon name="check" size={17} /> Заявка отправлена</> : 'Откликнуться'}</button></div>
      </div>
    </article>
  )
}

function Test() {
  const questions = [
    { text: 'Что тебе интереснее делать в свободное время?', options: ['Разбирать, как устроены вещи', 'Помогать другим понять сложное', 'Создавать что-то красивое', 'Организовывать людей и идеи'] },
    { text: 'В какой обстановке чувствуешь себя сильнее?', options: ['В лаборатории или мастерской', 'Где много общения', 'В творческой студии', 'В динамичном проекте'] },
    { text: 'Что важнее в будущей работе?', options: ['Точность и технология', 'Вклад в людей', 'Свобода выражения', 'Видимый результат'] },
  ]
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const navigate = useNavigate()

  const choose = (index: number) => {
    const next = [...answers]
    next[step] = index
    setAnswers(next)
  }

  const next = () => {
    if (answers[step] === undefined) return
    if (step === questions.length - 1) setFinished(true)
    else setStep(step + 1)
  }

  if (finished) {
    const result = answers.every((answer) => answer === 0) ? professionals[1] : answers.some((answer) => answer === 1) ? professionals[0] : answers.some((answer) => answer === 2) ? professionals[2] : professionals[3]
    return (
      <div className="page test-page">
        <PageHeader title="Твой результат" />
        <div className="result-card">
          <div className="result-photo"><img src={result.image} alt={result.name} /></div>
          <div className="result-copy"><span className="eyebrow">СИЛЬНАЯ СОВМЕСТИМОСТЬ</span><h2>Тебе может подойти:<br /><em>{result.role}</em></h2><p>{result.about}</p><div className="profile-tags">{result.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><button className="primary-button" onClick={() => navigate(`/professionals/${result.id}`)}>Посмотреть профессию <Icon name="arrow" /></button></div>
        </div>
      </div>
    )
  }

  const progress = ((step + 1) / questions.length) * 100
  return (
    <div className="page test-page">
      <PageHeader title="Тест профориентации" subtitle="Нет правильных или неправильных ответов." />
      <div className="test-card">
        <div className="test-progress"><span>Вопрос {step + 1} из {questions.length}</span><div><i style={{ width: `${progress}%` }} /></div></div>
        <h2>{questions[step].text}</h2>
        <div className="test-options">{questions[step].options.map((option, index) => <button key={option} className={answers[step] === index ? 'active' : ''} onClick={() => choose(index)}><span>{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
        <div className="test-actions">{step > 0 && <button className="secondary-button" onClick={() => setStep(step - 1)}>Назад</button>}<button className="primary-button" onClick={next} disabled={answers[step] === undefined}>{step === questions.length - 1 ? 'Узнать результат' : 'Далее'} <Icon name="arrow" /></button></div>
      </div>
    </div>
  )
}

function Applications() {
  const { applications } = useApp()
  return (
    <div className="page">
      <PageHeader title="Мои заявки" subtitle="Все твоё, всё в одном месте." />
      {applications.length ? (
        <div className="applications-list">
          {applications.map((item) => <article className="application-card" key={item.id}><div className="application-icon"><Icon name="check" /></div><div><span className="status">{item.status}</span><h2>{item.title}</h2><p>{item.place}</p></div><button className="secondary-button">Подробнее</button></article>)}
        </div>
      ) : (
        <div className="empty-applications"><div className="empty-art"><Icon name="applications" size={42} /></div><h2>Заявок пока нет</h2><p>Найди профессионала или возможность и сделай первый шаг.</p><NavLink to="/opportunities" className="primary-button">Смотреть возможности <Icon name="arrow" /></NavLink></div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout />
      </AppProvider>
    </BrowserRouter>
  )
}

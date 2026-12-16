import { useTranslation } from 'react-i18next'
import { Link, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import MyRequests from './pages/MyRequests'
import NewRequest from './pages/NewRequest'
import RequestDetail from './pages/RequestDetail'

function NotFound() {
  const { t } = useTranslation()
  return (
    <div className="container page">
      <h1>{t('notFound.title')}</h1>
      <p>
        {t('notFound.text')} <Link to="/">{t('notFound.back')}</Link>
      </p>
    </div>
  )
}

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/requests/new" element={<NewRequest />} />
        <Route path="/requests" element={<MyRequests />} />
        <Route path="/requests/:id" element={<RequestDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}

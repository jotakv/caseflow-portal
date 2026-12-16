import { Link, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import MyRequests from './pages/MyRequests'
import NewRequest from './pages/NewRequest'
import RequestDetail from './pages/RequestDetail'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/requests/new" element={<NewRequest />} />
        <Route path="/requests" element={<MyRequests />} />
        <Route path="/requests/:id" element={<RequestDetail />} />
        <Route
          path="*"
          element={
            <div className="container page">
              <h1>Página no encontrada</h1>
              <p>
                La dirección no existe. <Link to="/">Volver al inicio</Link>
              </p>
            </div>
          }
        />
      </Routes>
    </Layout>
  )
}

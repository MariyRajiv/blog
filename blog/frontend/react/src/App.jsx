import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Articles from './pages/Articles';
import ArticleView from './pages/ArticleView';
import Enrichment from './pages/Enrichment';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:id" element={<ArticleView />} />
          <Route path="/enrichment" element={<Enrichment />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
